"""Install or update DevRail for the current user."""

import os
from pathlib import Path
import shutil
import subprocess
import sys

REPO = "https://github.com/smtian/dev-rail.git"
ROOT = Path.home() / ".local/share/dev-rail"
COMMAND = Path.home() / ".local/bin/devr"


def git(*args):
    return subprocess.check_output(["git", "-C", ROOT, *args], text=True).strip()


def install():
    if sys.version_info < (3, 9) or os.name != "posix" or not shutil.which("git"):
        sys.exit("DevRail requires Python 3.9+, Git and a POSIX system.")

    entry = ROOT / "init.py"
    if COMMAND.is_symlink():
        if COMMAND.readlink() != entry:
            sys.exit(f"Refusing to replace an unrelated link at {COMMAND}")
    elif COMMAND.exists():
        sys.exit(f"Refusing to overwrite {COMMAND}")

    if ROOT.is_symlink():
        sys.exit(f"Refusing to install through a symlink at {ROOT}")
    if ROOT.exists():
        if not (ROOT / ".git").is_dir() or git("config", "--get", "remote.origin.url") != REPO:
            sys.exit(f"Expected a DevRail checkout at {ROOT}")
        if git("branch", "--show-current") != "main" or git("status", "--porcelain"):
            sys.exit(f"Expected a clean main branch at {ROOT}")
        git("fetch", "origin", "main")
        git("merge-base", "--is-ancestor", "HEAD", "FETCH_HEAD")
        git("merge", "--ff-only", "FETCH_HEAD")
    else:
        ROOT.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(["git", "clone", "--branch", "main", "--single-branch", REPO, ROOT], check=True)

    if not os.access(entry, os.X_OK) or not (ROOT / "templates").is_dir():
        sys.exit(f"Incomplete DevRail installation at {ROOT}")
    COMMAND.parent.mkdir(parents=True, exist_ok=True)
    if not COMMAND.is_symlink():
        COMMAND.symlink_to(entry)
    print(f"DevRail installed at {COMMAND}")
    if shutil.which("devr") != str(COMMAND):
        print('To use this installation, run: export PATH="$HOME/.local/bin:$PATH"')
    print("In your project, run: devr --dry-run")


if __name__ == "__main__":
    try:
        install()
    except (OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"DevRail installation failed: {error}")
