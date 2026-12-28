"""Bootstrap DevRail installer from GitHub main."""

import sys
import urllib.error
import urllib.request

URL = "https://raw.githubusercontent.com/smtian/dev-rail/main/scripts/install.py"


def main():
    try:
        with urllib.request.urlopen(URL, timeout=30) as response:
            code = response.read().decode("utf-8")
    except (OSError, urllib.error.URLError) as error:
        sys.exit(f"Failed to download DevRail installer from {URL}: {error}")
    exec(compile(code, URL, "exec"), {"__name__": "__main__", "__file__": URL})


if __name__ == "__main__":
    main()
