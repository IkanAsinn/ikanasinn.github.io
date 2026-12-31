// Waypost: 14 s at 120 BPM. a round, no signal, nothing lost, the dashboard fills.
const NAVY='#0c1f3d',YEL='#ffd83a',TEAL='#0e7c72';
const bg=el(`width:1920px;height:1080px;background:${TEAL}`);
const night=el(`width:1920px;height:1080px;background:${NAVY}`);
const day=el(`width:1920px;height:1080px;background:${TEAL}`);
// route
const P=[[-80,930],[140,820],[400,900],[640,770],[880,880],[1010,700],[790,590],[930,480]];
const route=el('width:1920px;height:1080px;',stage,`<svg width="1920" height="1080" fill="none"><path class="b" stroke="rgba(255,255,255,.22)" stroke-width="12" stroke-linecap="round" stroke-dasharray="1 30"/><path class="f" stroke="${YEL}" stroke-width="12" stroke-linecap="round" pathLength="1" stroke-dasharray="1 1"/></svg>`);
let d=`M${P[0]}`;for(let i=1;i<P.length;i++){const[a,b]=[P[i-1],P[i]];const mx=(a[0]+b[0])/2;d+=` C${mx},${a[1]} ${mx},${b[1]} ${b[0]},${b[1]}`}
route.querySelectorAll('path').forEach(p=>p.setAttribute('d',d));const fp=route.querySelector('.f');
const pins=P.slice(1).map((p,i)=>el(`width:84px;height:84px;border-radius:50%;display:grid;place-items:center;font:800 46px/1 XC;`,stage,String(i+1)));
const t1=rise('Guards scan',180,'#fff'),t2=rise('every checkpoint.',180,'#fff');
// signal
const bars=[0,1,2,3].map(i=>el(`width:64px;height:${90+i*70}px;border-radius:12px;background:#fff;`));
const n1=rise('Then the signal',210,'#fff'),n2=rise('drops out.',210,YEL);
const k1=rise('The round',210,'#fff'),k2=rise('carries on.',210,YEL);
// browser
const web=el('width:1500px;height:982px;border-radius:18px;overflow:hidden;background:#fff;box-shadow:0 60px 120px -20px rgba(0,20,30,.6);transform-origin:50% 50%;');
el('width:1500px;height:44px;background:#e9edf2;',web,'<svg width="120" height="44"><circle cx="28" cy="22" r="7" fill="#c3cad4"/><circle cx="52" cy="22" r="7" fill="#c3cad4"/><circle cx="76" cy="22" r="7" fill="#c3cad4"/></svg>');
const dash=img('a/work/waypost-dashboard.webp','top:44px;width:1500px;height:938px;',web),pat=img('a/work/waypost-patrol.webp','top:44px;width:1500px;height:938px;',web);
const s1=rise('Back online,',190,'#fff'),s2=rise('it all arrives.',190,YEL);
const e1=rise('Photo, place',155,'#fff'),e2=rise('and time.',155,YEL);
const ph=Phone(1240);const home=screen(ph,'a/work/waypost-field-home.webp'),patrol=screen(ph,'a/work/waypost-field-patrol.webp'),hist=screen(ph,'a/work/waypost-field-history.webp');
const recs=[['Generator Room','10:21'],['Pump House','10:28'],['East Fire Exit','10:35']].map(([a,b])=>{const c=el('width:640px;height:150px;border-radius:22px;background:#fff;box-shadow:0 30px 50px -14px rgba(0,8,25,.55);color:#0c1f3d;font:650 42px/1.15 Sofia;',stage,`<div style="position:absolute;left:28px;top:33px;width:84px;height:84px;border-radius:20px;background:${TEAL};display:grid;place-items:center"><svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></div><div style="position:absolute;left:142px;top:29px">${a}<br><span class="st" style="font-weight:500;font-size:33px;color:#56657c">Saved on phone</span></div><div style="position:absolute;right:30px;top:33px;font-size:33px;font-weight:500;color:#56657c">${b}</div>`);return c});
const yel=el(`width:1920px;height:1080px;background:${YEL}`);
const end=endCard('Waypost','Guard patrols that survive a dead zone','a/logos/waypost-icon.svg',NAVY);
window.film={duration:14,async seek(t){
  // A 0-3
  const A=t<3.4;show(route,A);route.style.opacity=1-lin(t,2.92,3.08);if(A){fp.style.strokeDashoffset=1-lin(t,.2,2.7)*.86;fp.style.opacity=t>.2?1:0}
  pins.forEach((p,i)=>{const on=lin(t,.2,2.7)*.86*7.2>i+.75;const h=.2+2.5*((i+.75)/7.2)/.86;p.style.background=on?YEL:'#fff';p.style.color=NAVY;put(p,P[i+1][0],P[i+1][1],spring(t-.08*i,2,8)*(1+.35*Math.exp(-Math.max(0,t-h)*7)*(on?1:0)),0,A?1-lin(t,2.92,3.08):0)});
  t1.at(110,80,eo(lin(t,.1,.55)),ei(lin(t,2.8,3)));t2.at(110,250,eo(lin(t,.3,.75)),ei(lin(t,2.83,3.03)));
  // phone, whole film until the browser owns the frame
  const go=io(lin(t,9.2,9.9));const X=t<6.7?1460:mix(1460,1590,io(lin(t,6.9,7.6)));
  show(ph.root,t<9.95);
  if(t<9.95){let turn=mix(34,62,eo(lin(t,.05,.9)));if(t>=3)turn=mix(62,122,io(lin(t,2.9,3.6)));if(t>=6.6)turn=mix(122,182,io(lin(t,6.6,7.3)));await ph.set(turn+Math.sin(t*1.3)*1.2);const v=ph.scr.style.visibility==='visible';
    show(home,v&&t<3.25);show(patrol,v&&t>=3.25&&t<6.95);show(hist,v&&t>=6.95);const sc=mix(1,.8,io(lin(t,6.9,7.6)));put(ph.root,X,mix(1650,545,eo(lin(t,.05,.7)))+(t>6.9?70*io(lin(t,6.9,7.6)):0)+go*1300,sc)}else{[home,patrol,hist].forEach(n=>show(n,false));ph.scr.style.visibility='hidden'}
  // B 3-6.6
  const B=t>=3&&t<7.2;show(night,B);if(B)night.style.clipPath=`circle(${eo(lin(t,3,3.5))*2300}px at 1460px 540px)`;
  bars.forEach((b,i)=>{const drop=3.75+(3-i)*.25,s=t<drop?1:0;const on=B&&t<5.05;const back=0;b.style.transformOrigin='50% 100%';b.style.height=`${90+i*70}px`;b.style.transform=`translate(${120+i*88}px,${930-(90+i*70)+ (1-eo(lin(t,3.2,3.6)))*400+ei(lin(t,4.85,5.05))*400}px)`;b.style.opacity=on?(t<drop?1:.22):0;b.style.visibility=on?'visible':'hidden'});
  n1.at(110,120,B?eo(lin(t,3.25,3.7)):0,ei(lin(t,4.8,5)));n2.at(110,320,B?eo(lin(t,3.75,4.15)):0,ei(lin(t,4.83,5.03)));
  k1.at(110,120,B?eo(lin(t,5,5.4)):0,ei(lin(t,6.6,6.8)));k2.at(110,320,B?eo(lin(t,5.12,5.52)):0,ei(lin(t,6.63,6.83)));
  // C 6.8-10
  const C=t>=6.8&&t<12.7;show(day,C);if(C)day.style.clipPath=`circle(${eo(lin(t,6.8,7.3))*2300}px at 1460px 540px)`;
  recs.forEach((r,i)=>{const a=5.25+i*.25,b=8+i*.25;const p=spring(t-a,1.9,8),q=io(lin(t,b,b+.5));const x=mix(mix(1460,440,eo(lin(t,a,a+.4))),430,q),y=mix(620+i*172-0,430+i*60,q);
    const st=r.querySelector('.st');st.textContent=t>b-.1?'Sending':'Saved on phone';const lift=t>=6.8?mix(0,-0,1):0;
    put(r,x,y+lift,mix(p,.35,q),0,t>=a&&t<b+.5?1-ei(lin(t,b+.3,b+.5)):0)});
  s1.at(110,60,C?eo(lin(t,7.1,7.5)):0,ei(lin(t,9.1,9.3)));s2.at(110,235,C?eo(lin(t,7.25,7.65)):0,ei(lin(t,9.12,9.32)));
  // browser in from the left, then full frame
  const W1=t>=7.7&&t<12.7;show(web,W1);[dash,pat].forEach(n=>show(n,W1));
  if(W1){const i=eo(lin(t,7.7,8.3)),f=io(lin(t,9.2,10)),e=io(lin(t,10.45,11.1));let x=mix(mix(-900,650,i),960,f),y=mix(865,555,f),s=mix(.82,1.18,f);
    s+=.05*lin(t,9.9,10.5);x=mix(x,1440,e);y=mix(y,560,e);s=mix(s,1.02,e)+.03*lin(t,11.1,12.6);let bump=0;for(let j=0;j<3;j++){const h=8.42+j*.25;if(t>=h)bump+=.025*Math.exp(-(t-h)*10)}
    web.style.transform=`translate(${x}px,${y}px) translate(-50%,-50%) perspective(2600px) rotateY(${mix(mix(14,0,f),-9,e)}deg) scale(${s+bump})`;const sw=eo(lin(t,10.5,10.9));pat.style.clipPath=`inset(0 ${(1-sw)*100}% 0 0)`}
  e1.at(80,370,W1?eo(lin(t,10.95,11.4)):0,ei(lin(t,12.3,12.5)));e2.at(80,540,W1?eo(lin(t,11.1,11.55)):0,ei(lin(t,12.32,12.52)));
  show(yel,t>=12.4);if(t>=12.4)yel.style.clipPath=`circle(${eo(lin(t,12.4,12.9))*2300}px at 1920px 1080px)`;
  end(t-12.5,220);
}};
