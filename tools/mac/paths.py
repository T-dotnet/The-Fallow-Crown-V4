"""Make inline dynamic imports explicit for WebKit in the bundled copy."""
from pathlib import Path
import re
import sys
from urllib.parse import urljoin

for page in Path(sys.argv[1]).rglob('*.html'):
    text = page.read_text()
    base = re.search(r'<base href="(/[^"]*)"', text)
    if base:
        fixed = re.sub(r"""import\(['"](\.{1,2}/[^'"]+)['"]\)""",
                       lambda m: "import('" + urljoin(base[1], m[1]) + "')", text)
        if fixed != text:
            page.write_text(fixed)
