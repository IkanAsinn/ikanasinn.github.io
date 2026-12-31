// RetroTape: 12 s at 120 BPM. record, then the picture ages with every format.
const NAVY='#10131f';
const bg=el(`width:1920px;height:1080px;background:${NAVY}`);
const p1=rise('Press',330,'#fff'),p2=rise('record.',330,'#fff');
const dot=el('width:120px;height:120px;border-radius:50%;background:#f0322b;');
const ph=Phone(1240);
const wide=el(`width:${SH}px;height:${SW}px;transform-origin:0 0;transform:translate(${SW}px,0) rotate(90deg);`,ph.scr);img('a/shots/t_vhs.png',`width:${SH}px;height:${SW}px;`,wide);
const lib=screen(ph,'a/shots/t_lib.png');
const F=[['t_vhs','VHS','Tracking noise included'],['t_film','Super 8','18 frames a second'],['t_dv','MiniDV','Early digital, hard edges'],['t_phone','Camera phone','176×144 at 15 fps']];
const fr=F.map(([s,n,l],i)=>{const box=el('width:1920px;height:1080px;overflow:hidden;background:#4a5468;');const im=img(`a/shots/${s}.png`,i<3?'width:2430px;height:1094px;':'width:1236px;height:2745px;',box);return{box,im}});
// slices used for tracking errors
const glitch=el('width:1920px;height:1080px;overflow:hidden;');const nz=document.createElement('canvas');nz.width=480;nz.height=270;nz.style.cssText='position:absolute;inset:0;width:1920px;height:1080px;image-rendering:pixelated;mix-blend-mode:screen';stage.appendChild(nz);const nx=nz.getContext('2d');
const lab=F.map(([s,n,l])=>({a:rise(n,320,'#fff',stage,'text-shadow:0 8px 50px rgba(0,0,0,.65);'),b:rise(l,66,'#fff',stage,'font-weight:600;font-family:Sofia;letter-spacing:0;text-shadow:0 2px 22px rgba(0,0,0,.85);')}));
const blue=el('width:1920px;height:1080px;background:#1d35d6');
const g1=rise('Seven formats,',230,'#fff'),g2=rise('1974 to 2004.',230,'#fff');
const last=el(`width:1920px;height:1080px;background:${NAVY}`);
stage.appendChild(ph.root);[g1,g2].forEach(g=>stage.appendChild(g.box));stage.appendChild(last);
const end=endCard('RetroTape','Old video formats for Android','a/work/retrotape-logo.webp','#fff');
const rnd=s=>{let x=Math.sin(s*127.1)*43758.5453;return x-Math.floor(x)};
const S0=2.5,DT=1.5;
window.film={duration:12,async seek(t){
  // A 0-2.5
  const A=t<2.55;show(bg,true);p1.at(110,190,eo(lin(t,.05,.45)),ei(lin(t,1.75,1.95)));p2.at(110,480,eo(lin(t,.18,.58)),ei(lin(t,1.78,1.98)));
  put(dot,985,745,spring(t-.55,2,8)*(1+.12*Math.exp(-Math.max(0,t-1)*9)*(t>=1?1:0)),0,A&&t>.55&&t<1.8&&(t<1||Math.floor((t-1)*4)%2===0)?1:0);
  const D=t>=8.4&&t<11;const P=A||D;show(ph.root,P);
  if(A){await ph.set(mix(34,62.6,eo(lin(t,.2,1.1))));const v=ph.scr.style.visibility==='visible';show(wide,v);show(lib,false);const r=io(lin(t,1.0,1.75)),z=ei(lin(t,1.85,2.5));put(ph.root,mix(1420,960,io(lin(t,1.3,2.1))),mix(1600,540,eo(lin(t,.2,.8))),mix(1,3.1,z)*mix(1,1.05,r),-90*r)}
  // B formats
  const k=clamp(Math.floor((t-S0)/DT),0,3),B=t>=S0&&t<8.5,u=t-S0-k*DT;
  fr.forEach((f,i)=>{const on=B&&i===k;show(f.box,on);show(f.im,on);if(!on)return;const g=Math.exp(-u*7);const jx=u<.35?(rnd(Math.floor(t*30))-.5)*90*g:0;
    if(i<3)f.im.style.transform=`translate(${-255+jx+(i-1)*-40*u}px,${-7-60*u*0}px) scale(${1.12+.05*u})`;else f.im.style.transform=`translate(${780+jx}px,${mix(-150,-310,io(lin(u,.1,1.4)))}px) scale(1)`;
    f.im.style.filter=`saturate(${1+g*1.5}) hue-rotate(${jx*.4}deg)`});
  lab.forEach((l,i)=>{const s=S0+i*DT,q=ei(lin(t,s+DT-.16,s+DT));const two=i===3;l.a.box.style.whiteSpace=two?'normal':'nowrap';if(two)l.a.box.style.width='760px';l.a.at(100,two?250:i===0?200:570,B?eo(lin(t,s+.1,s+.45)):0,i<3?q:ei(lin(t,8.2,8.4)));l.b.at(112,two?905:i===0?545:915,B?eo(lin(t,s+.25,s+.6)):0,i<3?q:ei(lin(t,8.2,8.4)))});
  // noise burst on each cut, a light bed on VHS
  let n=0;for(let i=0;i<4;i++){const d=t-(S0+i*DT);if(d>=-.12&&d<.45)n=Math.max(n,d<0?.6:Math.exp(-d*8))}if(B&&k===0)n=Math.max(n,.1);if(t>=8.38&&t<8.6)n=.0;
  show(nz,n>.02);if(n>.02){const im=nx.createImageData(480,270),f=Math.floor(t*30);for(let y=0;y<270;y++){const band=Math.max(0,1-Math.abs(((y/270+f*.013)%1)-.72)*9)+(y>258?1:0);const a=n*(.25+band*1.1);for(let x=0;x<480;x++){const v=rnd(x*1.37+y*311.7+f*17.3);const j=(y*480+x)*4;const w=v>1-a*.55?255:0;im.data[j]=im.data[j+1]=im.data[j+2]=w;im.data[j+3]=w?200*Math.min(1,a+.2):0}}nx.putImageData(im,0,0)}
  // D
  show(blue,D);if(D){blue.style.clipPath=`inset(0 0 ${(1-eo(lin(t,8.4,8.75)))*100}% 0)`;await ph.set(mix(30,63,eo(lin(t,8.45,9.2))));const v=ph.scr.style.visibility==='visible';show(lib,v);show(wide,false);put(ph.root,1460,mix(1700,545,eo(lin(t,8.45,9.05))),1)}
  if(!P){show(wide,false);show(lib,false);ph.scr.style.visibility='hidden'}
  g1.at(110,310,D?eo(lin(t,8.65,9.05)):0,ei(lin(t,10.4,10.6)));g2.at(110,540,D?eo(lin(t,8.8,9.2)):0,ei(lin(t,10.43,10.63)));
  show(last,t>=10.6);if(t>=10.6){last.style.clipPath=`inset(${(1-eo(lin(t,10.6,10.95)))*100}% 0 0 0)`}
  end(t-10.75,230);
}};
