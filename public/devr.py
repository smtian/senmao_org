"""Install or update DevRail for the current user."""

import os
from pathlib import Path
import shlex
import shutil
import stat
import subprocess
import sys

REPO = "https://github.com/smtian/dev-rail.git"
MANAGED_MARKERS = ("# devrail-managed", ":: devrail-managed")


def git_env():
    env = os.environ.copy()
    env["GIT_TERMINAL_PROMPT"] = "0"
    return env


def run_git(root, *args, check=True):
    return subprocess.run(
        ["git", "-C", str(root), *args],
        stdin=subprocess.DEVNULL,
        capture_output=True,
        text=True,
        env=git_env(),
        check=check,
    )


def git(root, *args):
    return run_git(root, *args).stdout.strip()


def current_branch(root):
    res = run_git(root, "symbolic-ref", "--quiet", "--short", "HEAD", check=False)
    return res.stdout.strip() if res.returncode == 0 else ""


def check_git():
    if not shutil.which("git"):
        return False
    res = subprocess.run(
        ["git", "--version"],
        stdin=subprocess.DEVNULL,
        capture_output=True,
        text=True,
        env=git_env(),
        check=False,
    )
    return res.returncode == 0


def is_managed_command(path, entry):
    if path.is_symlink():
        try:
            target = Path(os.readlink(str(path)))
        except OSError:
            return False
        resolved = (path.parent / target).resolve() if not target.is_absolute() else target.resolve()
        return resolved == entry.resolve()
    if not path.is_file():
        return False
    try:
        if path.stat().st_size > 1024:
            return False
        text = path.read_text(encoding="utf-8")
    except (OSError, UnicodeDecodeError):
        return False
    candidates = {str(entry), entry.as_posix(), str(entry.resolve()), entry.resolve().as_posix()}
    return any(marker in text for marker in MANAGED_MARKERS) and any(c in text for c in candidates)


def python3_on_path_compatible():
    py3 = shutil.which("python3")
    if not py3:
        return False
    res = subprocess.run(
        [py3, "-c", "import sys; raise SystemExit(0 if sys.version_info >= (3, 7) else 1)"],
        stdin=subprocess.DEVNULL,
        capture_output=True,
        check=False,
    )
    return res.returncode == 0


def write_posix_wrapper(command, entry):
    py = Path(sys.executable).as_posix() if os.name == "nt" else sys.executable
    target = entry.as_posix() if os.name == "nt" else str(entry)
    content = f"#!/bin/sh\n# devrail-managed\nexec {shlex.quote(py)} {shlex.quote(target)} \"$@\"\n"
    if command.is_symlink():
        command.unlink()
    command.write_text(content, encoding="utf-8")
    if os.name != "nt":
        command.chmod(command.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)


def write_windows_cmd(command_cmd, entry):
    content = f'@echo off\r\n:: devrail-managed\r\n"{sys.executable}" "{entry}" %*\r\n'
    if command_cmd.is_symlink():
        command_cmd.unlink()
    command_cmd.write_text(content, encoding="utf-8")


def install():
    if sys.version_info < (3, 7):
        ver = ".".join(str(x) for x in sys.version_info[:3])
        sys.exit(f"DevRail requires Python 3.7+ (found {ver}).")
    if not check_git():
        hint = " (run: xcode-select --install)" if sys.platform == "darwin" else ""
        sys.exit(f"DevRail requires a working Git installation{hint}.")

    home = Path.home()
    root = home / ".local/share/dev-rail"
    bin_dir = home / ".local/bin"
    command = bin_dir / "devr"
    command_cmd = bin_dir / "devr.cmd"
    entry = root / "init.py"

    for target in ((command, command_cmd) if os.name == "nt" else (command,)):
        if (target.is_symlink() or target.exists()) and not is_managed_command(target, entry):
            kind = "an unrelated link" if target.is_symlink() else "existing file"
            sys.exit(f"Refusing to replace {kind} at {target}")

    if root.is_symlink():
        sys.exit(f"Refusing to install through a symlink at {root}")
    if root.exists():
        if not (root / ".git").is_dir() or git(root, "config", "--get", "remote.origin.url") != REPO:
            sys.exit(f"Expected a DevRail checkout at {root}")
        if current_branch(root) != "main" or git(root, "status", "--porcelain"):
            sys.exit(f"Expected a clean main branch at {root}")
        git(root, "fetch", "origin", "main")
        git(root, "merge-base", "--is-ancestor", "HEAD", "FETCH_HEAD")
        git(root, "merge", "--ff-only", "FETCH_HEAD")
    else:
        root.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            ["git", "clone", "--branch", "main", "--single-branch", REPO, str(root)],
            stdin=subprocess.DEVNULL,
            env=git_env(),
            check=True,
        )

    if not entry.is_file() or not (root / "templates").is_dir():
        sys.exit(f"Incomplete DevRail installation at {root}")
    if os.name != "nt" and not os.access(str(entry), os.X_OK):
        entry.chmod(entry.stat().st_mode | stat.S_IXUSR | stat.S_IXGRP | stat.S_IXOTH)

    bin_dir.mkdir(parents=True, exist_ok=True)
    if os.name == "nt":
        write_windows_cmd(command_cmd, entry)
        write_posix_wrapper(command, entry)
        installed = command_cmd
    else:
        if python3_on_path_compatible():
            if command.exists() and not command.is_symlink():
                command.unlink()
            if not command.is_symlink():
                try:
                    command.symlink_to(entry)
                except OSError:
                    write_posix_wrapper(command, entry)
        else:
            write_posix_wrapper(command, entry)
        installed = command

    print(f"DevRail installed at {installed}")
    found = shutil.which("devr")
    if not found or Path(found).resolve() != installed.resolve():
        if os.name == "nt":
            print(f'To use this installation, add "{bin_dir}" to your PATH.')
        else:
            print('To use this installation, run: export PATH="$HOME/.local/bin:$PATH"')
    print("In your project, run: devr --dry-run")


if __name__ == "__main__":
    try:
        install()
    except (OSError, RuntimeError, subprocess.CalledProcessError) as error:
        sys.exit(f"DevRail installation failed: {error}")
