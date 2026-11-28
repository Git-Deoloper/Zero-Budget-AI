from pathlib import Path
root = Path(__file__).resolve().parents[1]
page = (root/'src/page.html').read_text(encoding='utf-8')
for marker,name in [('/* STYLE */','style.css'),('/* CORE */','core.js'),('/* APP */','app.js')]:
    source=(root/'src'/name).read_text(encoding='utf-8')
    if marker != '/* STYLE */' and '</script' in source.lower():
        raise ValueError('Unexpected script end tag in source')
    page=page.replace(marker,source)
(root/'index.html').write_text(page,encoding='utf-8')
