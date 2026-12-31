// Stikerin: 12 s at 120 BPM. photo -> cutout -> sticker, wreck one on purpose, send the pack.
const INK='#15110f';
const bg=el('width:1920px;height:1080px;background:#ff8a3c');
// A 0-3: the plate leaves the table
const table=img('a/ma/rice.png','width:2100px;height:2100px;');
const dim=el('width:1920px;height:1080px;background:#ff8a3c');
const plate=img('a/ma/rice_mask.png','width:900px;height:900px;');
const outline=img('a/ma/rice_mask.png','width:900px;height:900px;');
outline.style.filter='drop-shadow(14px 0 0 #fff) drop-shadow(-14px 0 0 #fff) drop-shadow(0 14px 0 #fff) drop-shadow(0 -14px 0 #fff) drop-shadow(0 18px 26px rgba(60,20,0,.45))';
const w1=rise('Take a photo.',220,INK),w2=rise('Keep the good part.',220,INK);
// B 3-6: phone and a crowd of cats
const ph=Phone(1240);const s4=screen(ph,'a/work/stikerin-4.webp'),s3=screen(ph,'a/work/stikerin-3.webp');
const cats=['halo','santuy','love','kaget','siap','lembur','laper','ngintip','bobo','marah'].map(n=>img(`a/art/${n}.png`,'width:430px;height:430px;'));
const spots=[[250,250,-9],[500,170,6],[1690,240,8],[1410,160,-6],[250,820,7],[540,930,-5],[1690,850,-8],[1400,930,6],[90,540,4],[1850,560,-6]];
// C 6-9: burik
const wall=el('width:1920px;height:1080px;background:#2f6bff');
const shiba=img('a/art/smeme.png','width:860px;height:860px;');
const cv=document.createElement('canvas');cv.style.cssText='position:absolute;left:0;top:0;width:860px;height:860px;image-rendering:pixelated';stage.appendChild(cv);
const w3=rise('Or ruin it',250,'#fff'),w4=rise('on purpose.',250,'#fff');
const hah=word('HAH?!',190,'#fff',stage,`-webkit-text-stroke:26px ${INK};paint-order:stroke fill;`);
// D 9-10.4 send
const wall2=el('width:1920px;height:1080px;background:#23b15b');
const pack=['oyen'];const minis=['halo','santuy','love','siap','laper','bobo','lembur','kaget','marah','ngintip','nangis','bakso'].map(n=>img(`a/art/${n}.png`,'width:300px;height:300px;'));
const w5=rise('Straight into WhatsApp.',230,'#fff');
const wall3=el(`width:1920px;height:1080px;background:#ff8a3c`);
const end=endCard('Stikerin','WhatsApp sticker maker for Android','a/work/stikerin-logo.svg',INK);
const endCat=img('a/art/halo.png','width:720px;height:720px;');
const src=new Image();src.src='a/art/smeme.png';jobs.push(src.decode());
window.film={duration:12,async seek(t){
  // A
  const cut=eo(lin(t,1,1.55)),pop=spring(t-1.5,2.2,7);
  const A=t<3.05;[table,dim,plate,outline].forEach(n=>show(n,A));
  if(A){const z=mix(1.13,1,eo(lin(t,0,1.4)));put(table,960,540,z,0,1);dim.style.clipPath=`circle(${mix(1300,0,1)*0+cut*1300}px at 960px 540px)`;dim.style.opacity=1;show(dim,cut>0);
    const s0=2100/900*z;const ps=t<1?s0:mix(s0,1.02,io(lin(t,1,1.7)));const leave=ei(lin(t,2.75,3.05));
    const px=mix(960,1430,io(lin(t,1.05,1.75))),py=540;put(plate,px,py+leave*1300,ps,0,t>=1&&t<1.5?1:0);
    put(outline,px,py+leave*1300,ps*(t<1.5?1:mix(.93,1,pop)),t>1.5?-7*spring(t-1.5,1.6,6):0,t>=1.5?1:0)}
  w1.box.style.color='#fff';w1.box.style.textShadow='0 6px 40px rgba(0,0,0,.5)';
  w1.at(120,790,eo(lin(t,.05,.45)),ei(lin(t,.85,1.05)));w2.at(120,430,0);
  w2.box.style.whiteSpace='normal';w2.box.style.width='900px';w2.at(120,330,eo(lin(t,1.35,1.8)),ei(lin(t,2.75,2.95)));
  // B
  const B=t>=2.85&&t<6.05;show(ph.root,B);const e=eo(lin(t,2.85,3.6));
  if(B){const turn=mix(30,62,eo(lin(t,2.85,3.75)))+Math.sin((t-3.6)*1.6)*1.4;await ph.set(turn);show(s4,ph.scr.style.visibility==='visible');show(s3,false);
    const go=ei(lin(t,5.75,6.05));put(ph.root,960,mix(1500,540,e)-go*1200,1+.02*Math.sin(t*2))}
  cats.forEach((c,i)=>{const s=3.75+i*.125,p=spring(t-s,2.1,6.5),[x,y,r]=spots[i];const go=ei(lin(t,5.72+i*.01,6.05));
    if(t<s||t>6.05){put(c,0,0,0,0,0);return}const a=eo(lin(t,s,s+.5));put(c,mix(960,x,a),mix(560,y,a)-go*1300,p,r*p+3*Math.sin(t*3+i),1)});
  // C
  const C=t>=6&&t<9.05;[wall,shiba].forEach(n=>show(n,C));show(cv,false);
  if(C){wall.style.clipPath=`circle(${eo(lin(t,6,6.5))*2300}px at 1400px 560px)`;const p=spring(t-6.1,2,7);const steps=[1,.32,.17,.1,.0625,.047];const k=t<7?0:Math.min(5,1+Math.floor((t-7)/.25));
    const jolt=t>=7?Math.exp(-((t-7)%.25)*18)*(t<8.25?1:0):0;const sx=1370+jolt*14*(k%2?1:-1),sc=p*(1+jolt*.03);
    if(k===0)put(shiba,sx,560,sc,-4*p);else{show(shiba,false);const n=Math.round(1024*steps[k]);if(cv.width!==n){cv.width=cv.height=n}const c=cv.getContext('2d');c.clearRect(0,0,n,n);c.filter=`saturate(${1+k*.22}) contrast(${1+k*.08})`;c.drawImage(src,0,0,n,n);show(cv,true);put(cv,sx,560,sc,0)}
    put(hah,1370,930,spring(t-8.25,2.4,7),-5,t>=8.25?1:0)}else put(hah,0,0,0,0,0);
  w3.at(120,310,eo(lin(t,6.35,6.8)),ei(lin(t,8.8,9)));w4.at(120,540,eo(lin(t,6.95,7.35)),ei(lin(t,8.85,9.05)));
  // D
  const D=t>=9&&t<10.6;show(wall2,D);if(D)wall2.style.clipPath=`circle(${eo(lin(t,9,9.5))*2300}px at 960px 1080px)`;
  minis.forEach((m,i)=>{const s=9.1+i*.05,q=lin(t,s,s+1.15);if(q<=0||q>=1){put(m,0,0,0,0,0);return}
    const x=mix(-200+i*30,2150,q)+0,y=1180-Math.sin(q*Math.PI)*(330+(i%4)*95);put(m,x,y,mix(.75,1.1,Math.sin(q*Math.PI)),mix(-30,40,q)+(i%3-1)*14,1)});
  w5.at(120,110,eo(lin(t,9.2,9.65)),ei(lin(t,10.35,10.55)));
  // E
  show(wall3,t>=10.5);if(t>=10.5)wall3.style.clipPath=`circle(${eo(lin(t,10.5,11))*2300}px at 1560px 1080px)`;
  end(t-10.65,170);put(endCat,1600,mix(1500,690,spring(t-10.7,1.4,6)),1,5+3*Math.sin(t*4),t>10.7?1:0);
}};
