# Renders commander voice lines offline with Piper TTS (voices: rhasspy/piper-voices) -> Opus -> src/voice-data.js
# US speaks the English bubble text; IR/RU/CN speak our own translations of their (original) bubble lines.
import json,subprocess,base64,os,sys,tempfile
V='/tmp/voices/';PIPER='/tmp/tts/bin/piper'
# Licenses: IR amir CC0, RU denis CC0 (Piper); US + CN use Kokoro-82M (Apache-2.0 model + voices am_michael / zm_yunjian).
# M16: IL/UK/KP speak English via Kokoro (Apache-2.0): am_eric / bm_george (en-gb) / am_onyx. Piper he_IL-saspeech (non-commercial, no political use)
# and ko_KR-kss (CC BY-NC-SA 4.0) were checked and rejected as not license-safe.
M={'us':'kokoro:am_michael','ir':'fa_IR-amir-medium','ru':'ru_RU-denis-medium','cn':'kokoro:zm_yunjian','il':'kokoro:am_eric','uk':'kokoro:bm_george','kp':'kokoro:am_onyx','fr':'kokoro:bm_lewis','tr':'kokoro:am_adam','in':'kokoro:bm_daniel','sa':'kokoro:am_fenrir','br':'kokoro:am_santa'}
KOK=None
def kokoro(voice,text,w):
    global KOK
    import numpy as np,wave
    from kokoro_onnx import Kokoro
    if KOK is None: KOK=Kokoro('/tmp/kok/kokoro-v1.0.int8.onnx','/tmp/kok/voices-v1.0.bin')
    if voice.startswith('z'):
        from misaki import zh
        r=zh.ZHG2P()(text);ph=r[0] if isinstance(r,tuple) else r
        a,sr=KOK.create(ph,voice=voice,is_phonemes=True)
    else: a,sr=KOK.create(text,voice=voice,lang='en-gb' if voice.startswith('b') else 'en-us')
    a=(np.clip(a,-1,1)*32767).astype('<i2');f=wave.open(w,'wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(sr);f.writeframes(a.tobytes());f.close()
L={
'us':None,'il':None,'uk':None,'kp':None,'fr':None,'tr':None,'in':None,'sa':None,'br':None,
'ir':{'As written.':'همان‌طور که نوشته شده.','Patience pays.':'صبر جواب می‌دهد.','One less.':'یکی کمتر.','A small price.':'بهای کوچکی است.','Hm. Noted.':'هوم. یادداشت شد.',
 'NO!':'نه!','You will regret this!':'پشیمان خواهی شد!','Impossible!':'غیرممکن است!','Check. Think carefully.':'کیش. خوب فکر کن.','Your king trembles.':'شاهت می‌لرزد.',
 'This is... inconvenient.':'این... ناخوشایند است.','Hold the line!':'خط را نگه دارید!','As I foresaw.':'همان‌طور که پیش‌بینی کردم.','Victory.':'پیروزی.',
 'How...?':'چطور...؟','Again! We play again!':'دوباره! دوباره بازی می‌کنیم!','Take your time. I have tea.':'عجله نکن. من چای دارم.','Hmm.':'هوم.','Every move is a story.':'هر حرکت یک داستان است.'},
'ru':{'Da.':'Да.','Another for the furnace.':'Ещё один в печку.','Hah!':'Ха!','Pff. Peasant.':'Пфф. Крестьянин.','Is nothing.':'Это ничего.','NYET!':'Нет!',
 'My beautiful queen!':'Мой прекрасный ферзь!','Who did this?!':'Кто это сделал?!','Check, comrade.':'Шах, товарищ.','Hah! Run.':'Ха! Беги.','Is fine. Is fine!':'Всё хорошо. Всё хорошо!',
 'Bah!':'Ба!','Vodka for everyone!':'Всем водки!','Glorious.':'Славно.','Bozhe moy...':'Боже мой...','Rematch. Now.':'Реванш. Сейчас же.','In winter, we wait.':'Зимой мы ждём.',
 'You play like summer.':'Ты играешь как лето.','Hmph.':'Хм.'},
'cn':{'Calculated.':'都在计算之中。','As expected.':'不出所料。','Efficient.':'高效。','An acceptable loss.':'可以接受的损失。','Interesting.':'有意思。','What?!':'什么？！',
 'This was not the plan!':'这不在计划之内！','Check.':'将军。','Your position collapses.':'你的阵地要崩溃了。','Recalculating...':'重新计算中……','Hm!':'嗯！',
 'Precisely as planned.':'完全按照计划。','The numbers never lie.':'数字从不说谎。','...I need to review this.':'……我需要复盘一下。','Impossible. Simply impossible.':'不可能。简直不可能。',
 'Every move has a cost.':'每一步都有代价。','I see twelve moves ahead.':'我能看到十二步之后。','Hm.':'嗯。'}}
for _f,_d in {'ir': {'Like a verse well read.': 'مثل شعری که خوب خوانده شده.', 'The board agrees with me.': 'صفحه با من موافق است.', 'The tea is getting cold.': 'چای دارد سرد می\u200cشود.', 'Even the pawns are bored.': 'حتی سربازها هم حوصله\u200cشان سر رفته.'}, 'ru': {'Bear hug for you!': 'Медвежьи объятия тебе!', 'Ha! Like chopping wood.': 'Ха! Как дрова рубить.', 'I knit faster than you move.': 'Я вяжу быстрее, чем ты ходишь.', 'Wake me when you decide.': 'Разбуди меня, когда решишь.'}, 'cn': {'Optimal.': '最优解。', 'Forty-two percent faster.': '快了百分之四十二。', 'Your clock is my ally.': '你的时钟是我的盟友。', 'I already won in simulation.': '我在模拟中已经赢了。'}}.items(): L[_f].update(_d)
import re
src=open('src/commanders.js',encoding='utf8').read()
def eng(f):
    m=re.search(r"\n "+f+r":\{.*?lines:\{(.*?)\}\}",src,re.S);return re.findall(r"'((?:[^'\\]|\\.)*)'",m.group(1))
out={};tot=0
ONLY=[a for a in sys.argv[1:] if a!='--all'] or list(M)
import json as _j
prev=_j.loads(open('src/voice-data.js',encoding='utf8').read().split('export default ',1)[1].rstrip().rstrip(';'))
for f,mod in M.items():
    if f not in ONLY: out[f]=prev[f];continue
    E=[s.replace("\\'","'") for s in eng(f)];E=[e for e in E if e not in ('cap','lost')]
    tr=L[f];out[f]={}
    for e in E:
        if e in prev.get(f,{}) and '--all' not in sys.argv: out[f][e]=prev[f][e];continue
        say=e if tr is None else tr.get(e)
        if not say: print('MISSING',f,e,file=sys.stderr);continue
        w=tempfile.mktemp(suffix='.wav');o=w+'.ogg'
        if mod.startswith('kokoro:'): kokoro(mod[7:],say,w)
        else: subprocess.run([PIPER,'-m',V+mod+'.onnx','-f',w],input=say.encode(),check=True,capture_output=True)
        subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-ar','24000','-c:a','libopus','-b:a','20k',o],check=True)
        b=open(o,'rb').read();tot+=len(b);out[f][e]=base64.b64encode(b).decode();os.remove(w);os.remove(o)
    print(f,len(out[f]),file=sys.stderr)
open('src/voice-data.js','w').write('// generated by tools/gen-voice.py (Piper TTS, offline). Opus clips keyed by bubble text.\nexport default '+json.dumps(out)+';\n')
print('bytes',tot,file=sys.stderr)
