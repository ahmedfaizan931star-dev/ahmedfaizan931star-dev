from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from xml.etree import ElementTree as ET
import re
root=Path(__file__).resolve().parents[1]
im=Image.new("RGB",(1200,630),"#151a12");d=ImageDraw.Draw(im)
fontroot=Path("/usr/share/fonts/truetype/dejavu")
def font(face,size):
    return ImageFont.truetype(str(fontroot / face),size)
mono=font("DejaVuSansMono.ttf",17); bold=font("DejaVuSans-Bold.ttf",74); sub=font("DejaVuSans.ttf",25)
for x in range(660,1200,31): d.line((x,0,x,630),fill="#263020")
for y in range(0,630,31): d.line((660,y,1200,y),fill="#263020")
d.rectangle((43,44,1156,586),outline="#4c5a3d",width=2)
d.text((80,84),"FA / INDEPENDENT STUDIO",font=mono,fill="#d9f978")
d.text((79,183),"Faizan",font=bold,fill="#f6f4e9")
d.text((79,262),"Ahmed.",font=bold,fill="#d9f978")
d.text((85,390),"Web developer & motion designer",font=sub,fill="#f1f2e4")
d.text((85,518),"PAKISTAN / REMOTE WORLDWIDE",font=mono,fill="#bfcbab")
obj=Image.new("RGBA",(620,515))
od=ImageDraw.Draw(obj)
for segment in ET.parse(root / "public/assets/mesh.svg").iter("{http://www.w3.org/2000/svg}path"):
    x1,y1,x2,y2=map(float,re.findall(r"[-.0-9]+",segment.get("d")))
    a=int(float(segment.get("opacity"))*224)
    od.line((x1*620/600,y1*515/500,x2*620/600,y2*515/500),fill=(217,249,120,a),width=1)
im.paste(obj,(585,58),obj)
im.save(root/"public/assets/social.png",optimize=True)
