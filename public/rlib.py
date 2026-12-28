"""Install ResearchLib from GitHub main in a per-user virtual environment."""

import os
from pathlib import Path
import platform
import shutil
import subprocess
import sys
import tempfile
import urllib.error
import urllib.request

REPO = "https://github.com/smtian/research-lib.git"
GET_PIP_URL = "https://bootstrap.pypa.io/get-pip.py"
ROOT = Path.home() / ".local/share/researchlib"
BIN = Path.home() / ".local/bin"
TOOLS = ("rlib", "rlib-mcp")
MIN_PYTHON = (3, 11)


def _os_hint(tool):
    system = platform.system().lower()
    if system == "darwin":
        if tool == "git":
            return "Install Git with: xcode-select --install"
        return "Install Python 3.12 or uv with: brew install python@3.12  (or: brew install uv)"
    if shutil.which("apt-get") or shutil.which("apt"):
        if tool == "git":
            return "Install Git with: sudo apt update && sudo apt install -y git"
        return (
            "Install uv (recommended, no sudo needed): "
            "curl -LsSf https://astral.sh/uv/install.sh | sh\n"
            "Or install Python 3.11+ with apt / pyenv."
        )
    if shutil.which("dnf"):
        if tool == "git":
            return "Install Git with: sudo dnf install -y git"
        return "Install Python 3.12 or uv with: sudo dnf install -y python3.12"
    if tool == "git":
        return "Install Git using your system package manager, then re-run this installer."
    return (
        "Install Python 3.11+ or uv "
        "(https://docs.astral.sh/uv/getting-started/installation/), then re-run this installer."
    )


def _find_uv():
    candidates = [
        shutil.which("uv"),
        str(Path.home() / ".local/bin/uv"),
        str(Path.home() / ".cargo/bin/uv"),
    ]
    for path in candidates:
        if path and os.access(path, os.X_OK):
            return path
    return None


def _python_version(executable):
    try:
        out = subprocess.check_output(
            [executable, "-c", "import sys; print(sys.version_info[0], sys.version_info[1])"],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=10,
        ).strip()
        major, minor = out.split()[:2]
        return (int(major), int(minor))
    except (OSError, ValueError, subprocess.SubprocessError):
        return None


def _find_python311():
    if sys.version_info >= MIN_PYTHON and sys.executable:
        return sys.executable, (sys.version_info[0], sys.version_info[1])

    names = ("python3.13", "python3.12", "python3.11", "python3")
    extra_dirs = (
        Path("/opt/homebrew/bin"),
        Path("/usr/local/bin"),
        Path.home() / ".pyenv/shims",
        Path.home() / ".local/bin",
    )
    seen = set()
    candidates = []
    for name in names:
        found = shutil.which(name)
        if found and found not in seen:
            seen.add(found)
            candidates.append(found)
    for directory in extra_dirs:
        for name in names:
            path = str(directory / name)
            if path not in seen and os.access(path, os.X_OK):
                seen.add(path)
                candidates.append(path)

    for candidate in candidates:
        version = _python_version(candidate)
        if version and version >= MIN_PYTHON:
            return candidate, version
    return None, None


def _clean_venv_files(release):
    """Remove partial virtualenv files in release while preserving src/."""
    for entry in release.iterdir():
        if entry.name == "src":
            continue
        if entry.is_dir() and not entry.is_symlink():
            shutil.rmtree(entry, ignore_errors=True)
        else:
            entry.unlink(missing_ok=True)


def _install_with_uv(uv, release, src):
    print(f"Creating environment with uv ({uv})...")
    subprocess.run(
        [uv, "venv", "--python", ">=3.11", str(release)],
        check=True,
    )
    subprocess.run(
        [uv, "pip", "install", "--python", str(release / "bin/python"), "-e", str(src)],
        check=True,
    )


def _host_pip_supports_target_python(py):
    try:
        out = subprocess.check_output(
            [py, "-m", "pip", "--version"],
            stderr=subprocess.DEVNULL,
            text=True,
            timeout=10,
        )
    except (OSError, subprocess.SubprocessError):
        return False
    # pip >= 22.3 supports `pip --python <path> install ...`
    parts = out.split()
    if len(parts) < 2:
        return False
    ver_parts = parts[1].split(".")
    try:
        return (int(ver_parts[0]), int(ver_parts[1])) >= (22, 3)
    except (ValueError, IndexError):
        return False


def _bootstrap_pip(venv_python, release):
    print("ensurepip unavailable; bootstrapping pip from PyPA...")
    script = release / ".get-pip.py"
    try:
        with urllib.request.urlopen(GET_PIP_URL, timeout=60) as response:
            script.write_bytes(response.read())
        subprocess.run([str(venv_python), str(script), "--no-input"], check=True)
    finally:
        script.unlink(missing_ok=True)


def _install_with_python(py, version, release, src):
    print(f"Creating environment with Python {version[0]}.{version[1]} ({py})...")
    venv_python = release / "bin/python"
    used_host_pip = False

    venv_attempt = subprocess.run([py, "-m", "venv", str(release)])
    if venv_attempt.returncode != 0:
        _clean_venv_files(release)
        no_pip = subprocess.run([py, "-m", "venv", "--without-pip", str(release)])
        if no_pip.returncode == 0:
            if _host_pip_supports_target_python(py):
                subprocess.run(
                    [py, "-m", "pip", "--python", str(venv_python), "install", "--no-input", "-e", str(src)],
                    check=True,
                )
                used_host_pip = True
            else:
                _bootstrap_pip(venv_python, release)
        else:
            _clean_venv_files(release)
            virtualenv_bin = shutil.which("virtualenv")
            if virtualenv_bin:
                subprocess.run([virtualenv_bin, "-p", py, str(release)], check=True)
            else:
                subprocess.run([py, "-m", "virtualenv", str(release)], check=True)

    if not used_host_pip:
        # Keep the checkout for the journal catalog and watchlist presets.
        subprocess.run(
            [str(venv_python), "-m", "pip", "install", "--no-input", "-e", str(src)],
            check=True,
        )


def build(release):
    src = release / "src"
    python = release / "bin/python"
    subprocess.run(["git", "clone", "--depth=1", "--branch=main", REPO, str(src)], check=True)

    installed = False
    uv = _find_uv()
    if uv:
        try:
            _install_with_uv(uv, release, src)
            installed = True
        except (OSError, subprocess.CalledProcessError) as err:
            print(f"uv installation failed ({err}); falling back to Python venv...")
            _clean_venv_files(release)

    if not installed:
        py, version = _find_python311()
        if not py:
            sys.exit(
                "ResearchLib requires Python 3.11+ (or uv), which was not found.\n"
                + _os_hint("python")
            )
        _install_with_python(py, version, release, src)

    subprocess.run([str(python), "-I", "-c", "import researchlib.mcp_server"], check=True)
    for tool in TOOLS:
        if not os.access(release / "bin" / tool, os.X_OK):
            sys.exit(f"Missing executable: {tool}")
    subprocess.run(
        [str(release / "bin/rlib"), "--help"],
        cwd=str(release),
        stdout=subprocess.DEVNULL,
        check=True,
    )


def install():
    if os.name != "posix":
        sys.exit("ResearchLib installer currently supports Linux and macOS (POSIX).")
    if hasattr(os, "geteuid") and os.geteuid() == 0 and os.environ.get("SUDO_USER") and not os.environ.get("RESEARCHLIB_ALLOW_ROOT"):
        sys.exit(
            "Do not run the ResearchLib installer with sudo.\n"
            "Run as your normal user: curl -fsSL https://senmao.org/rlib.py | python3 -"
        )
    if not shutil.which("git"):
        sys.exit("Git is required to install ResearchLib.\n" + _os_hint("git"))

    # Fail fast before cloning or creating directories if neither uv nor Python 3.11+ exists.
    if not _find_uv():
        py, _ = _find_python311()
        if not py:
            sys.exit(
                "ResearchLib requires Python 3.11+ (or uv), which was not found.\n"
                + _os_hint("python")
            )

    current = ROOT / "current"
    if ROOT.is_symlink() or (current.exists() and not current.is_symlink()):
        sys.exit(f"Unexpected installation path: {ROOT}")
    previous = Path(os.readlink(str(current))) if current.is_symlink() else None
    if previous and (previous.parent != ROOT or not previous.name.startswith("release-")):
        sys.exit(f"Unrelated link: {current}")
    links = {BIN / name: current / "bin" / name for name in TOOLS}
    for link, target in links.items():
        if link.is_symlink() and Path(os.readlink(str(link))) == target:
            continue
        if link.exists() or link.is_symlink():
            sys.exit(f"Refusing to overwrite {link}")

    ROOT.mkdir(parents=True, exist_ok=True)
    BIN.mkdir(parents=True, exist_ok=True)
    release = Path(tempfile.mkdtemp(prefix="release-", dir=ROOT))
    created = []
    try:
        build(release)
        for link, target in links.items():
            if not link.is_symlink():
                link.symlink_to(target)
                created.append(link)
        pending = release / "activate-link"
        pending.symlink_to(release)
        pending.replace(current)
    except BaseException:
        for link in created:
            link.unlink(missing_ok=True)
        shutil.rmtree(release, ignore_errors=True)
        raise

    print(f"Installed {BIN / 'rlib'} and {BIN / 'rlib-mcp'}")
    if shutil.which("rlib") != str(BIN / "rlib"):
        print('Run: export PATH="$HOME/.local/bin:$PATH"')
    print("Check configuration: rlib doctor")
    if previous:
        print(f"After restarting MCP clients, you can remove the old environment: {previous}")


if __name__ == "__main__":
    try:
        install()
    except urllib.error.URLError as error:
        sys.exit(f"ResearchLib installation failed (network error): {error}")
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"ResearchLib installation failed: {error}")
