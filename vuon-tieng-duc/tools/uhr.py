# Đồng hồ nổi cho phần nói: mỗi cặp giờ (chuẩn bị, nói) một đoạn video đếm ngược không tiếng → app/aud/uhr-<p>-<s>.mp4
# Trang web không vẽ được gì lên trên app khác, còn video nổi (Picture in Picture) thì được.
import io,os,subprocess,sys
from fontTools.ttLib import TTFont
from PIL import Image,ImageDraw,ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
W,H=480,270
def font(pkg,sub,w,size):
    f=TTFont(f'node_modules/@fontsource/{pkg}/files/{pkg}-{sub}-{w}-normal.woff2'); f.flavor=None; b=io.BytesIO(); f.save(b); b.seek(0); return ImageFont.truetype(b,size)
BIG=font('phudu','latin','800',150); LAB=font('phudu','vietnamese','800',44); LAT=font('phudu','latin','800',44)
def word(d,xy,t,fill):  # chữ có dấu nằm ở bộ chữ riêng
    x,y=xy
    for c in t:
        f=LAB if LAB.getmask(c).getbbox() and ord(c)>255 else LAT; d.text((x,y),c,font=f,fill=fill,anchor='ls'); x+=f.getlength(c)
def frame(lab,sec,part,bg,ink):
    im=Image.new('RGB',(W,H),bg); d=ImageDraw.Draw(im); word(d,(26,56),lab,ink)
    d.text((W/2,154),f'{sec//60}:{sec%60:02d}',font=BIG,fill=ink,anchor='mm'); d.rounded_rectangle((26,232,W-26,248),8,fill=tuple(int(c*.75) for c in bg)); d.rounded_rectangle((26,232,26+max(16,int((W-52)*part)),248),8,fill=ink); return im
INK,SKY,SUN,CORAL=(20,48,47),(130,212,255),(255,197,61),(255,107,94)
for p,s in sorted({(30,30),(60,60),(60,90),(180,120),(120,90),(90,90)}):
    out=f'app/aud/uhr-{p}-{s}.mp4'
    x=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','1','-i','-','-r','5','-c:v','libx264','-profile:v','baseline','-crf','26','-g','25','-pix_fmt','yuv420p','-movflags','+faststart',out],stdin=subprocess.PIPE)
    for i in range(p): x.stdin.write(frame('Chuẩn bị',p-i,1-i/p,SKY,INK).tobytes())
    for i in range(s): x.stdin.write(frame('Nói',s-i,1-i/s,CORAL if s-i<=10 else SUN,INK).tobytes())
    e=frame('Hết giờ',0,0,CORAL,INK).tobytes()
    for i in range(20): x.stdin.write(e)
    x.stdin.close(); x.wait(); print(out,os.path.getsize(out)//1024,'KB')
