import math, random
from PIL import Image, ImageDraw
random.seed(7)
O,WD,W,G,GL,R,P,B,BL,GR,GN='#3b2224 #6b3f2a #9a6038 #d9a441 #ffe08a #b83a3a #f2dfb8 #2f4a78 #6fa8dc #2f6b45 #4f8f55'.split()
ROOT='assets/events/new_year/'
def outline(im):
    a=im.getchannel('A'); o=im.copy(); w,h=im.size
    for y in range(h):
        for x in range(w):
            if not a.getpixel((x,y)) and any(0<=x+i<w and 0<=y+j<h and a.getpixel((x+i,y+j)) for i,j in((1,0),(-1,0),(0,1),(0,-1))): o.putpixel((x,y),(59,34,36,255))
    return o
def save(name,w,h,fn,n=1,line=True):
    sheet=Image.new('RGBA',(w*n,h))
    for f in range(n):
        im=Image.new('RGBA',(w,h)); fn(ImageDraw.Draw(im),f)
        sheet.paste(outline(im) if line else im,(w*f,0))
    sheet.resize((w*n*2,h*2),Image.NEAREST).save(ROOT+name+'.png')
def lantern(d,f):
    d.line((12,1,12,5),fill=WD); d.rectangle((7,5,17,8),fill=G); d.rectangle((5,9,19,24),fill=R)
    d.rectangle((8,11,16,22),fill=[G,GL,G,'#f0bd55'][f]); d.ellipse((10,[15,14,15,13][f],14,20),fill='#fff6cf')
    d.line((12,9,12,11),fill=WD); d.rectangle((7,25,17,27),fill=G); d.line((12,28,12,30),fill=R,width=3)
leaves=[(random.randint(8,39),random.randint(8,34)) for _ in range(46)]
def tree(d,f):
    d.polygon([(19,62),(22,34),(27,34),(30,62)],fill=W); d.line((21,60,23,36),fill=WD,width=2)
    for x,y in leaves: d.ellipse((x-6,y-5,x+6,y+5),fill=GR)
    for i,(x,y) in enumerate(leaves[::2]):
        d.point([(x-2,y-2),(x-1,y-2),(x,y-3)],fill=GN)
        if i%3==0: d.line((x,y,x,y+2),fill=O); d.rectangle((x-1,y+3,x+1,y+7),fill=[P,R,BL][i%9//3])
        elif (i+f)%4<2: d.line((x-1,y,x+1,y),fill=GL); d.line((x,y-1,x,y+1),fill=GL)
def firework(d,f):
    rad=[4,10,17,23,27,29][f]
    for k in range(16):
        a=k*math.pi/8; rr=rad if k%2 else rad*.65
        for t,c in((1,'#ffffff'),(.82,GL),(.62,G)):
            x=32+math.cos(a)*rr*t; y=32+math.sin(a)*rr*t+f*f*.2
            if f<5 or (k+int(t*10))%2: d.rectangle((x,y,x+(f<4),y+(f<4)),fill=c)
def garland(d,f):
    for x in range(0,96,3):
        y=4+int(8*math.sin(math.pi*(x%48)/48)); d.ellipse((x-2,y-2,x+3,y+3),fill=GR if x%6 else GN)
        if x%12==6: d.polygon([(x-3,y+3),(x+3,y+3),(x,y+11)],fill=[R,G,B][x//12%3])
def letter(d,f):
    d.rectangle((3,9,28,25),fill=P); d.line([(3,9),(15,18),(28,9)],fill=W); d.ellipse((13,15,18,20),fill=R); d.point((15,17),fill=GL)
def music_box(d,f):
    d.polygon([(5,13),(8,4),(24,4),(27,13)],fill=W); d.rectangle((10,6,22,11),fill=B); d.rectangle((5,15,27,27),fill=WD)
    d.line((5,18,27,18),fill=G); d.rectangle((14,19,18,23),fill=G); d.line((28,20,30,17),fill=G)
def star_map(d,f):
    d.rectangle((5,6,27,26),fill=B); d.rectangle((3,4,29,6),fill=P); d.rectangle((3,26,29,28),fill=P)
    pts=[(9,21),(12,13),(18,16),(23,9),(24,20)]; d.line(pts,fill=BL)
    for p in pts: d.rectangle((p[0]-1,p[1]-1,p[0],p[1]),fill=GL)
save('animations/lantern',24,32,lantern,4); save('animations/wishing_tree',48,64,tree,4); save('animations/firework',64,64,firework,6,False)
save('decorations/garland',96,24,garland)
for n,fn in (('letter',letter),('music_box',music_box),('star_map',star_map)): save('story_items/'+n,32,32,fn)
