from fontTools import subset
from fontTools.ttLib import TTFont
from pathlib import Path
p=Path(__file__).resolve().parent
import sys
font=TTFont(sys.argv[1] if len(sys.argv)>1 else p.parent/'_work'/'noto.ttf')
options=subset.Options()
options.flavor="woff2"
options.hinting=False
sub=subset.Subsetter(options)
s=''.join(f.read_text(encoding='utf8') for f in [p/'app.js',p.parent/'index.html',p/'style.css'])+'声音的产生与传播声波实验室实验一二三四五六七八九物理学响高中低传声振动一〇二三四五六七八九十例'
sub.populate(text=''.join(sorted(set(c for c in s if ord(c)>=0x3000))))
sub.subset(font)
font.flavor="woff2"
font.save(p/'type.woff2')