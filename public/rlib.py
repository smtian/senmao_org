"""Install ResearchLib from GitHub main in a per-user virtual environment."""

import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile

REPO = "https://github.com/smtian/research-lib.git"
ROOT = Path.home() / ".local/share/researchlib"
BIN = Path.home() / ".local/bin"
TOOLS = ("rlib", "rlib-mcp")


def build(release):
    src = release / "src"
    python = release / "bin/python"
    subprocess.run(["git", "clone", "--depth=1", "--branch=main", REPO, src], check=True)
    subprocess.run([sys.executable, "-m", "venv", release], check=True)
    # Keep the checkout for the journal catalog and watchlist presets.
    subprocess.run([python, "-m", "pip", "install", "--no-input", "-e", src], check=True)
    subprocess.run([python, "-I", "-c", "import researchlib.mcp_server"], check=True)
    for tool in TOOLS:
        if not os.access(release / "bin" / tool, os.X_OK):
            sys.exit(f"Missing executable: {tool}")
    subprocess.run([release / "bin/rlib", "--help"], cwd=release,
                   stdout=subprocess.DEVNULL, check=True)


def install():
    if sys.version_info < (3, 11) or os.name != "posix" or not shutil.which("git"):
        sys.exit("ResearchLib requires Python 3.11+, Git and a POSIX system.")
    current = ROOT / "current"
    if ROOT.is_symlink() or (current.exists() and not current.is_symlink()):
        sys.exit(f"Unexpected installation path: {ROOT}")
    previous = current.readlink() if current.is_symlink() else None
    if previous and (previous.parent != ROOT or not previous.name.startswith("release-")):
        sys.exit(f"Unrelated link: {current}")
    links = {BIN / name: current / "bin" / name for name in TOOLS}
    for link, target in links.items():
        if link.is_symlink() and link.readlink() == target:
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
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"ResearchLib installation failed: {error}")
