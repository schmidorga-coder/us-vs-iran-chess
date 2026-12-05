# prepend a changelog entry file after 'export default [\n'
import sys;p='src/changelog.js';s=open(p).read();e=open(sys.argv[1]).read().rstrip()+'\n';k='export default [\n';assert k in s;open(p,'w').write(s.replace(k,k+e,1))
