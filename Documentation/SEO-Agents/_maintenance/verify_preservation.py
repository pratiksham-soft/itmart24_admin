"""Hash-only local preservation check. Writes its result only inside SEO-Agents."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import datetime,hashlib,json,subprocess
D=Path(__file__).resolve().parents[1];R=D.parents[2]
b=json.loads((D/'_maintenance/SOURCE_INTEGRITY_BASELINE.json').read_text(encoding='utf-8'))
def digest(p):
 with p.open('rb') as f:return hashlib.file_digest(f,'sha256').hexdigest()
tasks=[]
for project,meta in b['projects'].items():
 for path,h in meta['files'].items():tasks.append((project,R/project/path,h))
for path,h in b['auditFiles'].items():tasks.append(('historical-audit',R/'itmart24_seo_audit'/path,h))
def check(t):
 label,p,h=t
 try:return (label,None if digest(p)==h else str(p),'changed' if p.exists() else 'missing')
 except Exception as e:return (label,str(p),type(e).__name__)
counts={};changed=[]
with ThreadPoolExecutor(max_workers=8) as pool:
 for label,path,kind in pool.map(check,tasks):
  counts[label]=counts.get(label,0)+1
  if path:changed.append({'category':label,'path':path,'status':kind})
heads={}
for name,meta in b['projects'].items():
 if meta.get('HEAD'):
  p=subprocess.run(['git','rev-parse','HEAD'],cwd=R/name,capture_output=True,text=True)
  heads[name]=p.returncode==0 and p.stdout.strip()==meta['HEAD']
  if not heads[name]:changed.append({'category':'git-HEAD','project':name})
config=Path(r'C:\Users\PRATIKSHAM\.codex\config.toml');configok=digest(config)==b['configurationSHA256']
if not configok:changed.append({'category':'configuration','path':str(config)})
result={'at':datetime.datetime.now(datetime.timezone.utc).isoformat(),'baselineAt':b['at'],'status':'PASS' if not changed else 'FAIL','protectedFileCounts':counts,'protectedFilesTotal':len(tasks),'changedOrMissing':changed,'gitHEADUnchanged':heads,'configurationUnchanged':configok,'authorizedWriteDirectory':str(D),'limitations':['Checks only the explicitly inventoried source and historical files; no claim about every unrelated file on the computer.','No application/source/config writes were issued; all task-generated files reside under the authorized documentation directory.','Hashes establish preservation, not application correctness or production state.']}
(D/'_maintenance/PRESERVATION_VALIDATION.json').write_text(json.dumps(result,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'status':result['status'],'protectedFilesTotal':len(tasks),'counts':counts,'changedOrMissingCount':len(changed),'configurationUnchanged':configok},indent=2))
