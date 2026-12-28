"""The sheet of twelve (docs/world3/sheet.md): lays the stills of World 3 beside those of the finished places and says how far apart their colours are.
python3 tools/sheet.py <folder of World 3, one <id>.png each> <folder of the older places> <out.jpg>   Take the stills with tools/sheet.cjs."""
import sys, itertools
from PIL import Image,ImageDraw,ImageFont
import numpy as np
B, OLD, OUT = sys.argv[1] + '/', sys.argv[2] + '/', sys.argv[3]
new=[('town','1 The Town That Slept Through'),('beds','2 The Fleet of Beds'),('ferry','3 The Late Ferry'),('doors','D The House with Too Many Front Doors'),('upstairs','4 The Sea Upstairs'),('pears','5 The Ringing Orchard'),('letters','6 Dear Night'),('market','7 The Rattling Market'),('gorge','8 The Deep End'),('cloaks','M The Cloakroom at the Bottom'),('stairs','9 The Sea on the Stairs'),('fathom','K Nana Fathom')]
old=[(n,OLD + n + '.png') for n in 'orchard downs sorting fall nest glasshouse harbor hauler stare sheep folds stones hours flats toes reef legs'.split()]
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',15)
def rgb(p): return Image.open(p).convert('RGB').resize((320,180),Image.LANCZOS)
S=Image.new('RGB',(1920,1700),(14,18,24)); d=ImageDraw.Draw(S); y=6
for i,(n,t) in enumerate(new):
    x=(i%4)*480; yy=y+(i//4)*296; S.paste(Image.open(B+n+'.png').convert('RGB').resize((476,268),Image.LANCZOS),(x+2,yy)); d.text((x+8,yy+270),t,font=F,fill=(255,230,190))
y+=3*296; 
for i,(n,t) in enumerate(new): S.paste(Image.open(B+n+'.png').convert('RGB').resize((160,90),Image.LANCZOS),(i*160,y))
y+=98; 
for i,(n,p) in enumerate(old):
    x=(i%6)*320; yy=y+(i//6)*204; S.paste(rgb(p),(x,yy)); d.text((x+6,yy+182),n,font=F,fill=(170,180,190))
y+=3*204; S=S.crop((0,0,1920,y)); S.save(OUT,quality=90)
# distances: colours of a 6x4 grid (where the colours stand), and a histogram that forgets where
def lab(im):
    a=np.asarray(im,float)/255; a=np.where(a>.04045,((a+.055)/1.055)**2.4,a/12.92); m=np.array([[.4124,.3576,.1805],[.2126,.7152,.0722],[.0193,.1192,.9505]]); X=a@m.T/np.array([.9505,1,1.089]); f=np.where(X>.008856,np.cbrt(X),7.787*X+16/116); return np.stack([116*f[...,1]-16,500*(f[...,0]-f[...,1]),200*(f[...,1]-f[...,2])],-1)
allp=[(n,B+n+'.png') for n,_ in new]+old; G={}
for n,p in allp: G[n]=lab(Image.open(p).convert('RGB').resize((6,4),Image.BOX))
N=[n for n,_ in allp]; P=sorted((float(np.sqrt(((G[a]-G[b])**2).sum(-1)).mean()),a,b) for i,a in enumerate(N) for b in N[i+1:] if a in dict(new))
print('nearest pairs',[(round(q,1),a,b) for q,a,b in P[:12]])
for n,_ in new:
    L=lab(Image.open(B+n+'.png').convert('RGB').resize((160,90))); print(n,'light %.0f chroma %.0f'%(L[...,0].mean(),np.hypot(L[...,1],L[...,2]).mean()))
I=[(round(q,1),a,b) for q,a,b in sorted((float(np.sqrt(((G[a]-G[b])**2).sum(-1)).mean()),a,b) for i,(a,_) in enumerate(new) for b,_ in new[i+1:])]; print('inside',I[:8]); O=[(round(float(np.sqrt(((G[a]-G[b])**2).sum(-1)).mean()),1),a,b) for a,b in itertools.combinations([n for n,_ in old],2)]; print('old among old',sorted(O)[:6])
