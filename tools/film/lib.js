const W=1920,H=1080;
const clamp=(v,a=0,b=1)=>v<a?a:v>b?b:v;
const lin=(t,a,b)=>clamp((t-a)/(b-a));
const eo=p=>1-Math.pow(1-p,4), ei=p=>p*p*p, io=p=>p<.5?8*p**4:1-Math.pow(-2*p+2,4)/2;
const mix=(a,b,p)=>a+(b-a)*p;
// damped spring from 0 to 1, x = seconds since start
const spring=(x,f=2.4,d=7)=>x<=0?0:1-Math.exp(-d*x)*Math.cos(2*Math.PI*f*x);
const stage=document.getElementById('stage');
const jobs=[];
function el(css,parent=stage,html){const n=document.createElement('div');n.style.cssText='position:absolute;left:0;top:0;'+css;if(html!=null)n.innerHTML=html;parent.appendChild(n);return n}
function img(src,css,parent=stage){const n=new Image();n.style.cssText='position:absolute;left:0;top:0;'+css;n.src=src;jobs.push(n.decode());parent.appendChild(n);return n}
// place by centre
function put(n,x,y,s=1,r=0,o=1){n.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) rotate(${r}deg) scale(${Math.max(s,.0001)})`;n.style.opacity=o;n.style.visibility=o<=0.001||s<=.001?'hidden':'visible'}
const show=(n,v)=>{n.style.visibility=v?'visible':'hidden'};
function word(txt,size,color,parent=stage,extra=''){return el(`font:850 ${size}px/.86 XC;letter-spacing:-.02em;color:${color};white-space:nowrap;`+extra,parent,txt)}
// text that wipes up from behind its own baseline
function rise(txt,size,color,parent=stage,extra=''){const box=el(`overflow:hidden;padding:.06em .04em .12em;font:850 ${size}px/.92 XC;letter-spacing:-.02em;color:${color};white-space:nowrap;`+extra,parent);const inner=document.createElement('div');inner.innerHTML=txt;box.appendChild(inner);
  return {box,at(x,y,p,q=0){box.style.transform=`translate(${x}px,${y}px)`;inner.style.transform=`translateY(${(1-p)*112-q*112}%)`;show(box,p>0&&q<1)}}}
const SW=618,SH=1372;
function homog(q,w,h){const[x0,y0,x1,y1,x2,y2,x3,y3]=q;const dx1=x1-x2,dx2=x3-x2,sx=x0-x1+x2-x3,dy1=y1-y2,dy2=y3-y2,sy=y0-y1+y2-y3,det=dx1*dy2-dx2*dy1,g=(sx*dy2-dx2*sy)/det,k=(dx1*sy-sx*dy1)/det;
  return `matrix3d(${[(x1-x0+g*x1)/w,(y1-y0+g*y1)/w,0,g/w,(x3-x0+k*x3)/h,(y3-y0+k*y3)/h,0,k/h,0,0,1,0,x0,y0,0,1]})`}
const cache=new Map();
async function frameBmp(i){if(!cache.has(i)){if(cache.size>14){const k=cache.keys().next().value;cache.get(k).close();cache.delete(k)}
  cache.set(i,await createImageBitmap(await(await fetch(`a/phone/${String(i).padStart(4,'0')}.webp`)).blob()))}return cache.get(i)}
function Phone(size,parent=stage){
  const root=el(`width:${size}px;height:${size}px;transform-origin:50% 50%;isolation:isolate;`,parent);
  const cv=document.createElement('canvas');cv.width=cv.height=1400;cv.style.cssText='position:absolute;inset:0;width:100%;height:100%';root.appendChild(cv);const cx=cv.getContext('2d');
  const scr=el(`width:${SW}px;height:${SH}px;transform-origin:0 0;overflow:hidden;border-radius:86px;mix-blend-mode:screen;background:#000;`,root);
  let last=-1;
  return {root,scr,async set(turn){const f=((Math.round(turn)%60)+60)%60;if(f!==last){const b=await frameBmp(f);cx.clearRect(0,0,1400,1400);cx.drawImage(b,0,0,1400,1400);last=f}
    const q=PHONE_CORNERS[f];if(!q){scr.style.visibility='hidden';return}scr.style.visibility='visible';scr.style.transform=homog(q.map(v=>v*size),SW,SH)}}}
function screen(ph,src){return img(src,`width:${SW}px;height:${SH}px;object-fit:cover;`,ph.scr)}
function endCard(name,line,logo,fg,parent=stage,round=true){const l=img(logo,`width:210px;height:210px;${round?'border-radius:23%;':''}`,parent);const n=rise(name,250,fg,parent);const s=rise(line,58,fg,parent,'font-weight:600;font-family:Sofia;letter-spacing:0;');
  return (t,x=300)=>{put(l,x+105,H/2-40,spring(t,1.9,8),(1-spring(t,1.5,7))*-25,t>0?1:0);n.at(x+260,H/2-190,eo(lin(t,.12,.6)));s.at(x+268,H/2+75,eo(lin(t,.3,.8)))}}
function browser(w,srcs,parent=stage){const h=Math.round(w*.625)+Math.round(w*.03),b=Math.round(w*.03);const n=el(`width:${w}px;height:${h}px;border-radius:${Math.round(w*.012)}px;overflow:hidden;background:#fff;box-shadow:0 60px 120px -20px rgba(0,10,8,.55);`,parent);
  el(`width:${w}px;height:${b}px;background:#e6e9e6;`,n,`<svg width="150" height="${b}">${[0,1,2].map(i=>`<circle cx="${28+i*26}" cy="${b/2}" r="7.5" fill="#bcc3be"/>`).join('')}</svg>`);
  const im=srcs.map(s=>img(s,`top:${b}px;width:${w}px;height:${h-b}px;object-fit:cover;object-position:top;`,n));return{n,im}}
function tilt(n,x,y,s,ry=0,rx=0,o=1){n.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) perspective(2600px) rotateY(${ry}deg) rotateX(${rx}deg) scale(${s})`;n.style.opacity=o;show(n,o>0)}
function endWord(name,url,fg){const a=rise(name,340,fg),b=rise(url,64,fg,stage,'font-weight:600;font-family:Sofia;letter-spacing:0;');return t=>{a.at(130,300,eo(lin(t,0,.5)));b.at(146,680,eo(lin(t,.2,.7)))}}
