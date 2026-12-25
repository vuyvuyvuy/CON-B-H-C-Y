# Máy chủ thử ở cổng 8123. File aud/img chưa chép từ artifact về thì trả tiếng im lặng và ảnh trống,
# nên chỉ cần app/data là chạy được mọi bài kiểm tra.
import http.server,os,subprocess,tempfile
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../app')
T=tempfile.mkdtemp(); SIL,IMG=T+'/x.mp3',T+'/x.jpg'
for a in (['-f','lavfi','-t','1500','-i','anullsrc=r=22050:cl=mono','-b:a','8k',SIL],['-f','lavfi','-i','color=c=gray:s=600x400','-frames:v','1',IMG]): subprocess.run(['ffmpeg','-y','-loglevel','error']+a,check=True)
class H(http.server.SimpleHTTPRequestHandler):
    def translate_path(self,p):
        f=super().translate_path(p)
        return f if os.path.exists(f) else SIL if p.startswith('/aud/') else IMG if p.startswith('/img/') else f
    def log_message(self,*a): pass
http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
