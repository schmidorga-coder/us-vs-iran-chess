# M27: build Steam store asset kit from steam/raw captures (original art only).
import os,json,re
from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
R='steam/raw';O='steam/store';os.makedirs(O,exist_ok=True);os.makedirs('steam/achievements',exist_ok=True)
F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def font(s):return ImageFont.truetype(F,s)
def cover(im,w,h,fx=.5,fy=.5):
  s=max(w/im.width,h/im.height);im=im.resize((int(im.width*s)+1,int(im.height*s)+1),Image.LANCZOS)
  x=int((im.width-w)*fx);y=int((im.height-h)*fy);return im.crop((x,y,x+w,y+h))
def logo(w,h,bg=None):
  L=Image.new('RGBA',(w,h),(0,0,0,0));d=ImageDraw.Draw(L);s=int(min(h*.42,w/5.2))
  t1,t2='US','IRAN';f=font(s);fv=font(int(s*.38));fs=font(int(s*.2))
  w1=d.textlength(t1,font=f);wv=d.textlength(' VS ',font=fv);w2=d.textlength(t2,font=f);x=(w-w1-wv-w2)/2;y=h*.18
  for dx,dy in((4,4),):d.text((x+dx,y+dy),t1+'',font=f,fill=(0,0,0,160))
  d.text((x,y),t1,font=f,fill=(235,200,110,255),stroke_width=max(2,s//30),stroke_fill=(30,20,5,255))
  d.text((x+w1,y+s*.42),' VS ',font=fv,fill=(255,255,255,255))
  d.text((x+w1+wv,y),t2,font=f,fill=(235,200,110,255),stroke_width=max(2,s//30),stroke_fill=(30,20,5,255))
  sub='VOXEL CHESS';ws=d.textlength(sub,font=fs);d.text(((w-ws)/2,y+s*1.15),sub,font=fs,fill=(255,255,255,230))
  return L
def comp(name,w,h,src,fx=.5,fy=.5,lg=.9,dark=.55):
  im=cover(Image.open(f'{R}/{src}.png').convert('RGB').crop((0,60,1920,940)),w,h,fx,fy)
  g=Image.new('L',(1,h));[g.putpixel((0,y),int(255*dark*(y/h))) for y in range(h)];g=g.resize((w,h))
  im.paste((0,0,0),mask=g);im=im.convert('RGBA')
  if lg:lw,lh=int(w*lg),int(min(h*.55,w*lg*.4));L=logo(lw,lh);im.alpha_composite(L,((w-lw)//2,h-lh-int(h*.06)))
  im.convert('RGB').save(f'{O}/{name}.png');return im
S=[('header_capsule',920,430,'desert-clean'),('small_capsule',462,174,'nightops'),('main_capsule',1232,706,'desert-clean'),
 ('vertical_capsule',748,896,'volcano'),('library_capsule',600,900,'arctic')]
for n,w,h,s in S:comp(n,w,h,s)
comp('library_hero',3840,1240,'cyber',lg=0,dark=.2)
logo(1280,720).save(f'{O}/library_logo.png')
bg=cover(Image.open(f'{R}/desert-mid.png').convert('RGB'),1438,810).filter(ImageFilter.GaussianBlur(6));ImageEnhance.Brightness(bg).enhance(.45).save(f'{O}/page_background.png')
os.makedirs('steam/screenshots',exist_ok=True)
for i,f in enumerate(sorted(os.listdir(R))):Image.open(f'{R}/{f}').convert('RGB').save(f'steam/screenshots/ss_{i+1:02d}_{f[:-4]}.jpg',quality=92)
# achievements: icons + CSV + VDF
A=[(a['id'],a['cat'],a['name'],a['desc'].replace('"',"'")) for a in json.load(open('steam/ach.json'))]
CC={'career':(200,160,60),'combat':(190,60,50),'mastery':(120,80,200),'modes':(50,140,200),'battle':(200,100,40),'explore':(60,160,90),'create':(220,120,180),'secret':(90,90,90)}
rows=['api_name,display_name,description,hidden,icon,icon_gray']
for id,cat,nm,de in A:
  for lock in(0,1):
    I=Image.new('RGB',(64,64),(20,20,24));d=ImageDraw.Draw(I);c=CC.get(cat,(150,150,150))
    if lock:c=tuple(int(sum(c)/3*.5) for _ in c)
    d.ellipse((4,4,60,60),fill=c,outline=(240,220,150) if not lock else (90,90,90),width=3)
    t=''.join(w[0] for w in nm.split()[:2]).upper();f=font(22);tw=d.textlength(t,font=f);d.text(((64-tw)/2,19),t,font=f,fill=(255,255,255) if not lock else (150,150,150))
    I.save(f'steam/achievements/ACH_{id.upper()}{"_locked" if lock else ""}.jpg',quality=95)
  rows.append(f'ACH_{id.upper()},"{nm}","{de}",{1 if cat=="secret" else 0},ACH_{id.upper()}.jpg,ACH_{id.upper()}_locked.jpg')
open('steam/achievements.csv','w').write('\n'.join(rows)+'\n')
print('ach',len(A))
