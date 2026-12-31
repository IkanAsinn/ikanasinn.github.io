// node render.js app [--sheet t1,t2,...] | [--fps 60 --workers 3]
const {chromium}=require('playwright');const fs=require('fs');const {execFileSync}=require('child_process');
const http=require('http'),path=require('path');
(async()=>{const app=process.argv[2];const arg=n=>{const i=process.argv.indexOf('--'+n);return i>0?process.argv[i+1]:null};
const types={'.html':'text/html','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ttf':'font/ttf'};
const srv=http.createServer((q,r)=>{const p=path.join(__dirname,decodeURIComponent(q.url.split('?')[0]));fs.readFile(p,(e,d)=>{if(e){r.writeHead(404);r.end();return}r.writeHead(200,{'content-type':types[path.extname(p)]||'application/octet-stream'});r.end(d)})}).listen(0);
const port=srv.address().port;const b=await chromium.launch();
const open=async()=>{const p=await b.newPage({viewport:{width:1920,height:1080}});p.on('pageerror',e=>console.log('ERR',e.message));p.on('response',r=>{if(r.status()>=400)console.log(r.status(),r.url())});await p.goto(`http://localhost:${port}/film.html?app=${app}`);await p.waitForFunction(()=>window.ready&&window.film);await p.evaluate(()=>window.ready);return p};
if(arg('sheet')){const p=await open();const ts=arg('sheet').split(',').map(Number);fs.mkdirSync('out/s',{recursive:true});const fsn=[];for(const[i,t]of ts.entries()){await p.evaluate(t=>film.seek(t),t);const f=`out/s/${app}-${String(i).padStart(2,'0')}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:85});fsn.push(f)}
 execFileSync(process.env.PYTHON||'python3',['-c',`
import sys;from PIL import Image
fs=sys.argv[2:];c=4;w,h=480,270;r=-(-len(fs)//c);W=Image.new('RGB',(c*(w+6),r*(h+6)),'white')
for i,f in enumerate(fs): W.paste(Image.open(f).resize((w,h),Image.LANCZOS),((i%c)*(w+6),(i//c)*(h+6)))
W.save(sys.argv[1])`,`out/${app}-sheet.png`,...fsn])}
else{const fps=+(arg('fps')||60),k=+(arg('workers')||3);const dir=`out/f-${app}`;fs.mkdirSync(dir,{recursive:true});const t0=Date.now();let n;
 await Promise.all([...Array(k)].map(async(_,w)=>{const p=await open();n=Math.round(await p.evaluate(()=>film.duration)*fps);const a=Math.floor(n*w/k),z=Math.floor(n*(w+1)/k);for(let i=a;i<z;i++){const f=`${dir}/${String(i).padStart(5,'0')}.jpg`;if(fs.existsSync(f))continue;await p.evaluate(t=>film.seek(t),i/fps);await p.screenshot({path:f,type:'jpeg',quality:96})}}));
 console.log(app,n,'frames',((Date.now()-t0)/1000).toFixed(0)+'s')}
await b.close();srv.close()})();
