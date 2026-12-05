# Package the hosting-ready server -> dist/usir-server-<version>.tar.gz (no deploy)
import tarfile,json,os
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
v=json.load(open('server/package.json'))['version'];out=f'dist/usir-server-{v}.tar.gz';os.makedirs('dist',exist_ok=True)
fs=['server.mjs','check.mjs','package.json','Dockerfile','.dockerignore','README.md']+['deploy/'+f for f in sorted(os.listdir('server/deploy'))]
with tarfile.open(out,'w:gz') as t:
  for f in fs:t.add('server/'+f,'usir-server/'+f)
print(out,os.path.getsize(out))
