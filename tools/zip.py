# zip git-tracked files (minus shots/) plus dist installer for a version -> /workspace/us-iran-chess.zip and dist/US-Iran-Chess-<v>.zip
import sys,subprocess,zipfile,os
v=sys.argv[1];os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
fs=[f for f in subprocess.check_output(['git','ls-files']).decode().splitlines() if not f.startswith('shots/')]
inst=f'dist/US-Iran-Chess-Setup-{v}.exe';assert os.path.exists(inst),inst
with zipfile.ZipFile('/workspace/us-iran-chess.zip','w',zipfile.ZIP_DEFLATED) as z:
  for f in fs+[inst]:
    if os.path.isfile(f):z.write(f,'us-iran-chess/'+f)
import shutil,glob
out=f'dist/US-Iran-Chess-{v}.zip';shutil.copyfile('/workspace/us-iran-chess.zip',out)
for g in (glob.glob('dist/US-Iran-Chess-*.zip') if os.environ.get('PRUNE') else []):
  if g!=out:os.remove(g)
print(os.path.getsize(out)/1e6)
