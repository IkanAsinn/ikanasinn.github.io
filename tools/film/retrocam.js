// RetroCam: 12 s at 120 BPM. one photo, many films; then the phone becomes each camera.
const INK='#15110f';
const bg=el('width:1920px;height:1080px;');const setBg=c=>bg.style.background=c;
const looks=[['a/scenes/fruit_a.png','Pick a<br>camera.','#efe6d4',INK],['a/photos/alley_a__night_800t.png','Night<br>800T','#12304f','#7fd0ff'],['a/photos/beach_c__faded_70s.png','Faded<br>70s','#d98d4f',INK],['a/photos/sunset_a__slide_100.png','Slide<br>100','#5a2a6b','#ffd0a0'],
 ['a/photos/cake_a__luxe_compact.png','Luxe<br>Compact','#24201d','#fff'],['a/photos/fruit_b__silver_100.png','Silver<br>100','#d9d9d6',INK],['a/photos/sunset_c__redscale_200.png','Redscale<br>200','#7d1d12','#fff'],['a/photos/beach_a__gold_snap.png','Gold<br>Snap','#c5281c','#ffd23a']]
 .map(([s,n,c,f])=>({n:img(s,'width:864px;height:1152px;object-fit:cover;'),w:rise(n,300,f),c}));
const at=[0,1.5,2,2.5,3,3.25,3.5,3.75,4];
const cams=[['gold','Gold Snap','#c5281c','#ffd23a'],['vhs','Tape 88','#143f3a','#8fe3cd'],['print','Instant Square','#e9dcc0',INK],['night','Night 800T','#12304f','#7fd0ff']];
const ph=Phone(1240);const scr=cams.map(c=>screen(ph,`a/shots/${c[0]}.png`));const cw=cams.map(c=>rise(c[1].replace(' ','<br>'),300,c[3]));
const T0=4,DT=1.25;
const wood=el('width:1920px;height:1080px;background:#f3b51c');
const prints=['beach_a__gold_snap','sunset_a__slide_100','alley_a__night_800t','fruit_a__chrome_64','cake_a__luxe_compact','sunset_b__purple_haze','beach_b__vivid_100','fruit_b__silver_100','alley_c__cinema_250','cake_b__digicam_ccd','fruit_c__airy_400','sunset_c__redscale_200'].map(n=>{const c=el('width:330px;height:470px;background:#fbfaf5;padding:18px;box-shadow:0 24px 40px -10px rgba(50,30,0,.45);border-radius:3px;');img(`a/photos/${n}.png`,'left:18px;top:18px;width:294px;height:372px;object-fit:cover;',c);return c});
const pos=[[1190,280,-9],[1500,230,7],[1790,330,-5],[1130,640,6],[1360,610,-4],[1700,690,9],[1240,930,-7],[1540,960,4],[1830,960,-8],[1290,330,5],[1620,470,-8],[1440,800,8]];
const f1=rise('Forty film',250,INK),f2=rise('cameras.',250,INK);
const red=el('width:1920px;height:1080px;background:#c5281c');
const flash=el('width:1920px;height:1080px;background:#fff');
const end=endCard('RetroCam','Film camera app for Android','a/work/retrocam-logo.webp','#fff');
window.film={duration:12,async seek(t){
  let k=0;while(k<looks.length-1&&t>=at[k+1])k++;const A=t<4;
  looks.forEach((l,i)=>{const on=A&&i===k;show(l.n,on);const d=t-at[i];if(on){setBg(l.c);put(l.n,1500,540,mix(1.06,1,eo(clamp(d/.6)))+d*.012,0,1)}l.w.at(120,270,on?eo(clamp(d/(i>3?.12:.28)+(i>3?.35:0))):0)});
  // phone cameras
  const B=t>=T0&&t<9.05;show(ph.root,B);const c=clamp(Math.floor((t-T0)/DT),0,3);const u=t-T0-c*DT;
  if(B){const spin=io(clamp(u/.62+.0));const base=c*60;const turn=c===0?mix(30,62,eo(clamp(u/.6))):base+mix(5,62,spin);await ph.set(turn);const back=ph.scr.style.visibility!=='visible';
    const cur=c>0&&spin<.5?c-1:c;scr.forEach((s,i)=>show(s,!back&&i===cur));const wipe=c===0?1:eo(clamp((u-.2)/.35));setBg(u>.3||c===0?cams[c][2]:cams[c-1][2]);
    const go=ei(lin(t,8.75,9.05));put(ph.root,1400,(c===0?mix(1650,540,eo(clamp(u/.5))):540)-go*1300,1-.06*Math.sin(Math.PI*spin)*(c>0?1:0))}else scr.forEach(s=>show(s,false));
  cw.forEach((w,i)=>{const s=T0+i*DT+(i?.3:.12);w.at(120,270,B?eo(lin(t,s,s+.38)):0,ei(lin(t,T0+(i+1)*DT-.02,T0+(i+1)*DT+.14)))});
  // prints
  const C=t>=8.95&&t<10.7;show(wood,C);if(C)wood.style.transform=`translateY(${(1-eo(lin(t,8.95,9.35)))*1080}px)`;
  prints.forEach((p,i)=>{const s=9.1+i*.09,d=t-s;const e=eo(clamp(d/.38));const[x,y,r]=pos[i];put(p,mix(x+120,x,e),mix(y-900,y,e),mix(1.35,1,e),mix(r*4,r,e),C&&d>0?1:0)});
  f1.at(110,300,eo(lin(t,9.15,9.55)));f2.at(110,540,eo(lin(t,9.3,9.7)));if(!C){f1.at(0,0,0);f2.at(0,0,0)}
  show(red,t>=10.6);if(t>=10.6)red.style.clipPath=`circle(${eo(lin(t,10.6,11.05))*2300}px at 1920px 1080px)`;
  let fl=0;at.slice(1).forEach(b=>{if(t>=b)fl=Math.max(fl,.75*Math.exp(-(t-b)*(b>=3?26:16)))});flash.style.opacity=fl;show(flash,fl>.01);
  end(t-10.75,240);
}};
