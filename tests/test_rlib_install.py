"""Offline checks for the installer published by the Lab page."""

from pathlib import Path
import sys
import tempfile
import unittest
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "public"))
import rlib


def fake_build(release):
    (release / "bin").mkdir()
    for tool in rlib.TOOLS:
        (release / "bin" / tool).touch()


class InstallerTest(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        home = Path(temp.name)
        paths = patch.multiple(rlib, ROOT=home / "lib", BIN=home / "bin")
        paths.start()
        self.addCleanup(paths.stop)

    def test_install_and_upgrade(self):
        with patch.object(rlib, "build", fake_build):
            rlib.install()
            old = (rlib.BIN / "rlib").resolve(strict=True)
            rlib.install()
        for name in rlib.TOOLS:
            path = (rlib.BIN / name).resolve(strict=True)
            self.assertNotEqual(path.parent, old.parent)
            self.assertEqual(path, (rlib.ROOT / "current/bin" / name).resolve())

    def test_failed_upgrade_keeps_both_commands(self):
        with patch.object(rlib, "build", fake_build):
            rlib.install()
        old = (rlib.ROOT / "current").readlink()
        with patch.object(rlib, "build", side_effect=OSError), self.assertRaises(OSError):
            rlib.install()
        for name in rlib.TOOLS:
            self.assertEqual((rlib.BIN / name).resolve(strict=True), old / "bin" / name)
        self.assertEqual(list(rlib.ROOT.glob("release-*")), [old])

    def test_protect_existing_commands(self):
        rlib.BIN.mkdir()
        conflict = rlib.BIN / "rlib-mcp"
        conflict.write_text("keep")
        with self.assertRaisesRegex(SystemExit, "Refusing"):
            rlib.install()
        self.assertEqual(conflict.read_text(), "keep")
        self.assertFalse((rlib.BIN / "rlib").is_symlink())
        conflict.unlink()
        conflict.symlink_to("missing")
        with self.assertRaisesRegex(SystemExit, "Refusing"):
            rlib.install()


if __name__ == "__main__":
    unittest.main()
