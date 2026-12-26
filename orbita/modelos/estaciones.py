"""Genera las dos maquetas editables en Sculta. Coordenadas en metros, proporciones ilustrativas."""
from pathlib import Path
from math import *
base=Path(__file__).parent
def start():
 global lines,sets
 lines=['# Vista superior en XY. Modelo ilustrativo para Órbita.','units("m")']
 sets={}
 for m,c,p,r in [('Casco',(.92,.941,.975),.22,.39),('Acero',(.48,.57,.67),.69,.34),('Aislante',(.89,.55,.21),.68,.32),('Carbono',(.082,.119,.20),.45,.58),('Cristal',(.10,.45,.71),.42,.18),('Celulas',(.14,.29,.57),.22,.39),('Banda',(.91,.225,.077),.24,.46),('Radiador',(.78,.84,.92),.31,.48)]:
  lines.append(f'def {m}(p) = p | mat("{m}",color={c},metallic={p},roughness={r})')
def add(group,geo,mat,x,y,z,rot=(0,0,0)):
 sets.setdefault((group,geo,mat),[]).append((tuple(round(a,4) for a in [x,y,z]),rot))
def box(g,m,x,y,z,w,h,d,a=0):
 add(g,f'box({w},{h},{d})',m,x,y,z,(0,0,a))
def cyl(g,m,x,y,z,r,h,axis='y'):
 add(g,f'cyl({r},{h},segs=20,axis={axis}) | bevel(sharp,{min(.09,h*.21,r*.16):.3f},segs=2) | smooth(35)',m,x,y,z)
def module(g,x,y,z,r,l,axis='y',foil=False):
 def band(m,o,rad,h):cyl(g,m,x+(o if axis=='x' else 0),y+(o if axis=='y' else 0),z,rad,h,axis)
 band('Aislante' if foil else 'Casco',0,r,l)
 for s in [-1,1]:
  band('Acero',s*(l/2-.37),r+.06,.32)
  band('Carbono',s*(l/2+.06),r*.83,.15)
  band('Casco',s*(l/2+.25),r*.71,.23)
  band('Acero',s*(l/2+.47),r*.53,.22)
  band('Casco',s*l*.24,r+.018,.15)
 band('Banda',l*.32,r+.035,.19)
 for s in [-1,1]:
  cyl(g,'Carbono',x+s*.61*(axis=='x'),y+s*.61*(axis=='y'),z+r,.47,.13,'z')
  cyl(g,'Cristal',x+s*.61*(axis=='x'),y+s*.61*(axis=='y'),z+r+.09,.35,.09,'z')
def wings(x,y,w,h,split):
 g='Paneles'
 for s in [-1,1]:
  mid=y+s*(h/2+1.6)
  box(g,'Acero',x,mid-s*.83,0,.46,h+1.9,.49)
  for i in range(split):
   dx=x+(i-(split-1)/2)*(w/split+.25)
   box(g,'Aislante',dx,mid,0,w/split,h,.16)
   box(g,'Celulas',dx,mid,0,w/split-.35,h-.38,.23)
   for j in range(1,10):
    box(g,'Acero',dx,mid+h*(j/10-.5),0,w/split-.26,.075,.25)
   for d in [-1,1]:box(g,'Casco',dx,mid+d*h/2,0,w/split,.14,.27)
  cyl(g,'Aislante',x,y+s*1.22,0,.80,1.12)
def save(name):
 for i,((group,geo,m),items) in enumerate(sets.items()):
  ident=m+str(i)
  lines.append(f'_{ident} = {m}({geo})')
  pts,rots=zip(*items)
  lines.append(f'inst(_{ident},at={list(pts)},rot={list(rots)},group="{group}",name="{ident}")')
 (base/(name+'.sculta')).write_text('\n'.join(lines)+'\n')
start()
for s in [-1,1]:
 for x in [31.9,48.1]:wings(x*s,0,12.4,34.6,2)
 for z in [-1.25,1.25]:
  for y in [-1.48,1.48]:box('Viga','Casco',25*s,y,z,50,.34,.34)
  for j in range(16):
   box('Viga','Acero',(j+.5)*3.1*s,0,z,4.31,.27,.25,44*(-1)**j*s)
   box('Viga','Casco',(j+1)*3.1*s,0,z,.23,3.05,.25)
 for x in [8,17,24,40,49.5]:
  box('Viga','Acero',x*s,0,0,1.3,3.6,3.1)
  box('Viga','Aislante',x*s,0,1.63,1.18,3.2,.21)
 for j in range(3):
  x=(10+j*4.5)*s
  box('Radiadores','Acero',x,-9,-1,4.25,18,.4)
  for k in range(7): box('Radiadores','Radiador',x,-2.64-2.35*k,-1,4.1,2.2,.49)
 module('Laboratorios',s*7.6,-9,3.8,2.18,9.65,'x')
 cyl('Servicio','Acero',s*6.7,18.2,3.8,.32,10,'x')
 for j in range(3):
  x=s*(5.4+j*3.2)
  box('Servicio','Acero',x,18.2,3.8,3.2,4.4,.22)
  box('Servicio','Celulas',x,18.2,3.8,3.03,4.18,.28)
for y in [-12.5,-5,3.5,10.8,15.6]:
 cyl('Modulos','Acero',0,y,3.8,1.28,2.2)
cyl('Modulos','Acero',0,-9,3.8,1.31,7.4,'x')
cyl('Modulos','Acero',0,1,2,1.55,2,'z')
for i,(y,l,r) in enumerate([(-16,6,2.25),(-9,6,2.42),(-1,8,2.29),(7.2,6.4,2.18),(13,3.2,1.91),(19.2,7.2,2.22)]):
 module('Modulos',0,y,3.8,r,l,foil=i==2)
cyl('Cupula','Acero',-5.2,-9,6.1,1.65,.96,'z')
cyl('Cupula','Cristal',-5.2,-9,6.68,1.38,.35,'z')
for j in range(3):box('Cupula','Casco',-5.2,-9,6.93,2.95,.15,.14,60*j)
for x,y,z,ang in [(7,3.5,5,29),(13.4,3.55,5,-29)]:
 box('Brazo','Casco',x,y,z,7.48,.67,.7,ang)
for x,y in [(3.8,1.7),(10.2,5.3),(16.6,1.7)]:cyl('Brazo','Acero',x,y,5,.8,1.03,'z')
save('iss')
start()
for s in [-1,1]:
 module('Laboratorios',s*9,5,0,2.3,12.4,'x')
 module('Extremos',s*17.25,5,0,1.63,2,'x',True)
 wings(s*18.7,5,5.3,26.8,1)
 for j in range(4):
  box('Equipos','Radiador',s*(4+j*2.8),5,2.21,2.42,2.5,.33)
  box('Equipos','Acero',s*(4+j*2.8),5,2.43,2.08,.27,.16)
 for j in range(2):
  box('Auxiliares','Acero',s*(5+5*j),-10,0,5,3.8,.21)
  box('Auxiliares','Celulas',s*(5+5*j),-10,0,4.78,3.61,.24)
cyl('Acoplamiento','Acero',0,5,0,1.47,33,'x')
cyl('Acoplamiento','Acero',0,-5.5,0,1.46,19)
module('Tianhe',0,-2.3,0,2.12,8.95)
module('Tianhe',0,-10,0,2.57,5)
module('Carga',0,-17,0,1.88,7,'y',True)
module('Acoplamiento',0,5,0,2.25,3.8)
cyl('Acoplamiento','Acero',0,5,2.46,1.6,1,'z')
cyl('Acoplamiento','Carbono',0,5,3.04,1.22,.23,'z')
cyl('Acoplamiento','Aislante',0,5,3.18,.72,.14,'z')
save('tiangong')
