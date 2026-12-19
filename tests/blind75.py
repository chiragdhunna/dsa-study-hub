"""Run randomized examples on the Python 3 code in the Blind 75 guides."""
from pathlib import Path
import json

def guides():
 root=Path(__file__).resolve().parent.parent/'public'
 catalog=json.loads((root/'catalog.json').read_text('utf8'))
 for row in next(s for s in catalog if s['id']=='blind75')['rows']:
  yield json.loads((root/'problems'/(row['key']+'.json')).read_text('utf8'))

from copy import deepcopy
from itertools import combinations,product
import random,traceback,collections
random.seed(5)
class ListNode:
 def __init__(self,val=0,next=None):self.val=val;self.next=next
class TreeNode:
 def __init__(self,val=0,left=None,right=None):self.val=val;self.left=left;self.right=right
class Node:
 def __init__(self,val=0,neighbors=None):self.val=val;self.neighbors=neighbors or []
def ll(a):
 root=None
 for x in reversed(a):root=ListNode(x,root)
 return root
def aslist(node):
 out=[]
 while node:
  out.append(node.val)
  node=node.next
  assert len(out)<500
 return out
def tree(t):
 if t is None:return '#'
 return (t.val,tree(t.left),tree(t.right))
def inorder(t):return inorder(t.left)+[t.val]+inorder(t.right) if t else []
def pre(t):return [t.val]+pre(t.left)+pre(t.right) if t else []
def randomtree(values):
 if not values:return None
 i=random.randrange(len(values))
 return TreeNode(values[i],randomtree(values[:i]),randomtree(values[i+1:]))
def rarray(k=8):return [random.randint(-4,5) for _ in range(random.randint(1,k))]
def rword(n=8):return ''.join(random.choices('abc',k=random.randint(1,n)))
def sortedgroups(a):return sorted(sorted(b) for b in a)
T=TreeNode
test=collections.defaultdict(list)
def put(n,expected,*args):test[n].append((args,expected))
for _ in range(25):
 a=rarray();s=rword();t=rword(3)
 put(217,len(set(a))!=len(a),a)
 put(242,sorted(s)==sorted(t),s,t)
 put(242,True,s,s[::-1])
 v=list(set(a));random.shuffle(v)
 if len(v)>=2:put(1,v[0]+v[1],v,v[0]+v[1])
 put(15,sortedgroups(set(tuple(sorted(c)) for c in combinations(a,3) if not sum(c))),a)
 import math
 put(238,[math.prod(a[:i]+a[i+1:]) for i in range(len(a))],a)
 put(128,max([0]+[k for x in a for k in range(1,len(a)+1) if set(range(x,x+k))<=set(a)]),a)
 put(121,max([0]+[j-i for i,j in combinations(a,2)]),a)
 subs=[s[i:j] for i in range(len(s)) for j in range(i+1,len(s)+1)]
 put(3,max(len(x) for x in subs if len(set(x))==len(x)),s)
 for k in [0,1,2]:
  put(424,max(len(x) for x in subs if len(x)-max(collections.Counter(x).values())<=k),s.upper(),k)
 put(76,min((x for x in subs if not collections.Counter(t)-collections.Counter(x)),key=len,default=''),s,t)
 put(5,max(len(x) for x in subs if x==x[::-1]),s)
 put(647,sum(x==x[::-1] for x in subs),s)
 b=[a[i:j] for i in range(len(a)) for j in range(i+1,len(a)+1)]
 put(152,max(map(math.prod,b)),a)
 put(53,max(map(sum,b)),a)
 sets=[c for k in range(len(a)+1) for c in combinations(a,k)]
 put(300,max(len(c) for c in sets if sorted(set(c))==list(c)),a)
 aa=list(map(abs,a))
 for num in (198,213):
  put(num,max(sum(aa[i] for i in c) for k in range(len(aa)+1) for c in combinations(range(len(aa)),k) if all(j>i+1 and (num==198 or j-i<len(aa)-1) for i,j in combinations(c,2))),aa)
 for k in range(len(v)):
  z=sorted(v);z=z[k:]+z[:k]
  put(153,min(z),z)
  for x in [z[0],z[-1],z[len(z)//2],100]:
   put(33,z.index(x) if x in v else -1,z,x)
 r=randomtree(v)
 put(105,tree(r),pre(r),inorder(r))
 put(297,tree(r),r)
 bst=randomtree(sorted(v))
 put(98,True,bst)
 put(230,sorted(v)[-1],bst,len(v))
 put(230,sorted(v)[0],bst,1)
 put(206,a[::-1],ll(a))
 put(21,sorted(a),ll(sorted(a[:3])),ll(sorted(a[3:])))
 put(23,sorted(a),[ll(sorted(a[i::4])) for i in range(4)])
 put(143,[x for i in range((len(a)+1)//2) for x in [a[i],a[-1-i]]][:len(a)],ll(a))
 k=random.randint(1,len(a));j=len(a)-k
 put(19,a[:j]+a[j+1:],ll(a),k)
 put(371,a[0]+a[-1],a[0],a[-1])
 for n in (191,190):
  x=random.randrange(2**31)
  put(n,x.bit_count() if n==191 else int(f'{x:032b}'[::-1],2),x)
 put(268,2,[3,0,1])
 put(338,[x.bit_count() for x in range(22)],21)
 m,n=random.randint(1,5),random.randint(1,5)
 put(62,math.comb(m+n-2,n-1),m,n)
 mat=[[random.randint(0,4) for i in range(n)] for j in range(m)]
 temp=deepcopy(mat);out=[]
 while temp:
  out.extend(temp[0]);temp=list(zip(*temp[1:]))[::-1]
 put(54,out,mat)
 put(73,[[0 if 0 in row or any(r[j]==0 for r in mat) else x for j,x in enumerate(row)] for row in mat],mat)
 z=[r[:min(m,n)] for r in mat[:min(m,n)]]
 put(48,list(map(list,zip(*z[::-1]))),z)
put(1,6,[3,3],6)
put(49,[['ab','ba'],[''],['zz']],['ab','ba','','zz'])
put(347,[1,4],[4,1,4,2,1,4],2)
for a in [[],[''],['#',',4#','a'*24,'', '🔥']]:put(271,a,a)
put(125,True,'A, b a!')
put(125,False,'0P')
put(11,6,[1,4,2,3])
put(11,49,[1,8,6,2,5,4,8,3,7])
put(20,False,'([)]')
put(20,True,'{[]}')
put(141,False,ll([1,1]))
c=ll([1,2,3]);c.next.next.next=c.next
put(141,True,c)
r=T(5,T(2),T(8,None,T(9)))
put(226,tree(T(5,T(8,T(9)),T(2))),r)
put(104,3,r);put(104,0,None)
put(100,False,r,r.left);put(100,True,r,deepcopy(r))
put(572,True,r,r.right);put(572,False,r,T(8))
put(235,5,r,r.left,r.right.right)
put(102,[[5],[2,8],[9]],r)
put(98,False,T(5,None,T(8,T(4))))
put(124,13,T(-5,None,T(6,T(3),T(4))))
put(124,-3,T(-3));put(297,'#',None)
for n in [295,208,211,133]:put(n,True)
put(39,[[2,3],[5]],[2,3,5],5);put(39,[[2,2,2]],[2,5],6)
put(79,True,[list('AB'),list('DC')],'ABC');put(79,False,[list('AB'),list('DC')],'ABA')
put(212,['ca','cat'],[list('ca'),list('rt')],['ca','cat','car'])
put(200,2,[list('110'),list('001')])
put(417,[[0,1],[1,0],[1,1]],[[1,2],[4,3]])
put(207,True,3,[[1,0],[2,1]]);put(207,False,3,[[1,0],[2,1],[0,2]])
put(261,True,4,[[0,1],[1,2],[1,3]]); put(261,False,4,[[0,1],[1,2],[0,2]])
put(323,3,5,[[0,1],[1,2]])
put(269,'ok',['za','zb','ca']);put(269,'',['ab','a']);put(269,'',['a','b','a'])
put(70,5,4);put(70,89,10)
for s,count in [('226',3),('06',0),('10',1),('100',0),('11106',2)]:put(91,count,s)
put(322,2,[1,3,4],6);put(322,-1,[2],3);put(322,0,[5],0)
put(139,True,'catsand',['cat','cats','and']);put(139,False,'catsandog',['cats','and','dog','cat','sand'])
put(1143,2,'abc','ac');put(1143,0,'abc','def')
put(55,True,[2,0,1,0]);put(55,False,[3,2,1,0,4])
put(57,[[1,7]],[[1,2],[5,7]],[2,6]);put(57,[[1,2]],[],[1,2])
put(56,[[1,6],[8,9]],[[4,6],[1,5],[8,9]])
put(435,1,[[1,4],[2,3],[3,5]])
for x,y in [([],0),([[1,3],[3,4],[5,8]],1),([[1,5],[2,3],[3,6]],2)]:
 put(252,y<=1,x);put(253,y,x)
def run(n,g,args):
 if n==271:
  c=g['Codec']();return c.decode(c.encode(*args))
 if n==297:
  c=g['Codec']();return tree(c.deserialize(c.serialize(*args)))
 if n==295:
  c=g['MedianFinder']()
  for x,y in [(6,6),(2,4),(9,6),(-10,4),(0,2)]:
   c.addNum(x);assert c.findMedian()==y
  return True
 if n==208:
  t=g['Trie']();t.insert('car')
  return t.startsWith('ca') and not t.search('ca') and t.search('car') and not t.startsWith('da')
 if n==211:
  t=g['WordDictionary']();t.addWord('cat');t.addWord('car')
  return t.search('c.t') and t.search('..r') and not t.search('c.') and not t.search('bar')
 obj=g['Solution']()
 fn=getattr(obj,next(k for k in vars(g['Solution']) if not k.startswith('_')))
 if n==133:
  a,b=Node(1),Node(2);a.neighbors=[b];b.neighbors=[a];c=fn(a);d=c.neighbors[0]
  return c is not a and d is not b and d.neighbors[0] is c and d.val==2 and c.val==1 and fn(None) is None
 if n in (79,212):before=deepcopy(args[0])
 if n==230:before=tree(args[0])
 ret=fn(*args)
 if n==230:assert before==tree(args[0])
 if n in (79,212):assert before==args[0]
 if n in (206,19,21,23,143):return aslist(args[0] if n==143 else ret)
 if n in (226,105):return tree(ret)
 if n in (48,73):return args[0]
 if n==1:
  i,j=ret;assert i!=j;return args[0][i]+args[0][j]
 if n==5:assert ret==ret[::-1] and ret in args[0];return len(ret)
 if n==235:return ret.val
 if n==269 and ret:
  assert sorted(ret)==sorted('abzc') and ret.index('a')<ret.index('b') and ret.index('z')<ret.index('c')
  return 'ok'
 if n in (39,15,49):return sortedgroups(ret)
 if n in (347,212,417):return sorted(ret)
 return ret
count=fail=0
for p in guides():
 n=p['id'];assert test[n],n
 for m in p['methods']:
  g=dict(ListNode=ListNode,TreeNode=TreeNode,Node=Node)
  exec(m['python'],g)
  for args,expected in test[n]:
   if n in (39,15,49):expected=sortedgroups(expected)
   try:
    actual=run(n,g,deepcopy(args))
    assert actual==expected,(args,actual,expected)
    count+=1
   except Exception:
    print('FAIL',n,m['label']);traceback.print_exc(limit=4);fail+=1;break
print(count,'cases passed',fail,'failed')
assert not fail
