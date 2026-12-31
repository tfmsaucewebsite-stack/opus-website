"""Makes the phone and tablet copies of every photo in assets/t/. Run after adding or changing photos: python3 tools/thumbs.py"""
import glob, os
from PIL import Image
for d in ['photos', 'work', 'portfolio', 'gallery']:
    for f in glob.glob(f'assets/{d}/**/*.webp', recursive=True):
        for w in (480, 960):
            o = f.replace('assets/', f'assets/t/{w}/', 1)
            if os.path.exists(o) and os.path.getmtime(o) >= os.path.getmtime(f): continue
            im = Image.open(f); os.makedirs(os.path.dirname(o), exist_ok=True)
            (im if im.width <= w else im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)).save(o, 'WEBP', quality=77, method=6)
