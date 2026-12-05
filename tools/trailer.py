# M27: 45s trailer: Ken Burns over captures + title cards + original synth score (numpy). Output steam/trailer.mp4
import numpy as np,subprocess,os,wave
from PIL import Image,ImageDraw,ImageFont
W,H,FPS=1920,1080,30;F='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
def card(t,s=''):
  im=Image.new('RGB',(W,H),(8,8,10));d=ImageDraw.Draw(im);f=ImageFont.truetype(F,110);g=ImageFont.truetype(F,44)
  d.text(((W-d.textlength(t,font=f))/2,420),t,font=f,fill=(235,200,110));d.text(((W-d.textlength(s,font=g))/2,580),s,font=g,fill=(230,230,230));return im
def raw(n):return Image.open(f'steam/raw/{n}.png').convert('RGB').crop((0,60,1920,940))
seq=[(card('US vs IRAN','A voxel chess game'),3),(raw('desert-clean'),4),(card('14 BATTLEFIELDS','desert · arctic · volcano · cyber'),2.5),(raw('arctic'),3.5),(raw('volcano'),3.5),(raw('cyber'),3.5),(raw('nightops'),3.5),
 (card('BATTLE MODE · POWERS · CAMPAIGN','59 achievements · map editor · photo mode'),3),(raw('capture'),3),(raw('menu'),4),(card('US vs IRAN','Wishlist on Steam'),4)]
os.makedirs('/tmp/tr',exist_ok=True);n=0
for im,dur in seq:
  fr=int(dur*FPS);iw,ih=im.size
  for i in range(fr):
    t=i/fr;z=1+.12*t if im.size!=(W,H) or True else 1
    cw,ch=iw/z,ih/z;x=(iw-cw)*(.3+.4*t);y=(ih-ch)/2
    f=im.crop((int(x),int(y),int(x+cw),int(y+ch))).resize((W,H),Image.BILINEAR)
    a=min(1,i/8,(fr-i)/8)
    if a<1:f=Image.eval(f,lambda v:int(v*a))
    f.save(f'/tmp/tr/{n:05d}.jpg',quality=88);n+=1
T=n/FPS;sr=44100;t=np.arange(int(T*sr))/sr
bpm=96;beat=60/bpm;roots=[55,43.65,49,41.2]
au=np.zeros_like(t)
for k,r in enumerate(roots*20):
  s=k*beat*4
  if s>T:break
  m=(t>=s)&(t<s+beat*4);tt=t[m]-s
  au[m]+=.25*np.sin(2*np.pi*r*tt)*np.exp(-tt*.4)+.12*np.sin(2*np.pi*r*1.5*tt)+.08*np.sin(2*np.pi*r*4*tt)*np.exp(-tt)
for b in np.arange(0,T,beat):
  m=(t>=b)&(t<b+.3);tt=t[m]-b;au[m]+=.6*np.sin(2*np.pi*(60+80*np.exp(-tt*30))*tt)*np.exp(-tt*12)
env=np.minimum(1,np.minimum(t/2,(T-t)/3));au=np.tanh(au*env*1.2)*.8
with wave.open('/tmp/tr.wav','w') as w:w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr);w.writeframes((au*32767).astype(np.int16).tobytes())
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate',str(FPS),'-i','/tmp/tr/%05d.jpg','-i','/tmp/tr.wav','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-c:a','aac','-shortest','steam/trailer.mp4'],check=True)
print('frames',n,'sec',T)
