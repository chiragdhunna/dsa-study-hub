from itertools import product,combinations
import json
from pathlib import Path as P
def funcs(key):
 ms=json.loads((P(__file__).resolve().parents[1]/'public'/'problems'/('tuf-'+key+'.json')).read_text('utf8'))['methods']
 for m in ms:
  scope={}
  exec(m['python'],scope)
  yield scope['solve']
a,b=funcs('count-inversions')
total=0
for n in range(8):
 for row in product([-1,0,1],repeat=n):
  assert a(row)==b(row),row
  total+=1
print('arrays',total)
a,b=funcs('articulation-point-in-graph')
total=0
for n in range(7):
 edges=list(combinations(range(n),2))
 for mask in range(1<<len(edges)):
  adj=[[] for _ in range(n)]
  for i,(u,v) in enumerate(edges):
   if mask>>i&1:adj[u].append(v);adj[v].append(u)
  assert a(adj)==b(adj),adj
  total+=1
print('graphs',total)

