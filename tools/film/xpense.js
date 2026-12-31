const G='#1d5a3f',CR='#f4efe2',INK='#14201a',LIME='#bfe58a';
el(`width:1920px;height:1080px;background:${CR}`);
const chat=el(`width:1920px;height:1080px;background:${G}`),lime=el(`width:1920px;height:1080px;background:${LIME}`);
const items=[['2 Sate Ayam','84.000'],['3 Lontong','24.000'],['3 Es Teh Manis','27.000'],['Pajak 10%','13.500']];
const rc=el('width:620px;height:900px;background:#fffefa;box-shadow:0 40px 70px -20px rgba(40,45,20,.45);padding:56px 48px;font:600 33px/1.3 Sofia;color:#26302b;clip-path:polygon(0 0,100% 0,100% 98%,97% 100%,94% 98%,91% 100%,88% 98%,85% 100%,82% 98%,79% 100%,76% 98%,73% 100%,70% 98%,67% 100%,64% 98%,61% 100%,58% 98%,55% 100%,52% 98%,49% 100%,46% 98%,43% 100%,40% 98%,37% 100%,34% 98%,31% 100%,28% 98%,25% 100%,22% 98%,19% 100%,16% 98%,13% 100%,10% 98%,7% 100%,4% 98%,0 100%);',stage,
`<div style="text-align:center;font:850 58px/1 XC">Warung Sate<br>Bu Rini</div><div style="text-align:center;margin:18px 0 26px;color:#68746d;font-size:27px">09 Nov 2026, 19:39</div><div style="border-top:4px dashed #b8beb6;margin-bottom:24px"></div>`+items.map(([a,b])=>`<div style="display:flex;justify-content:space-between;margin-bottom:20px"><span>${a}</span><span>${b}</span></div>`).join('')+`<div style="border-top:4px dashed #b8beb6;margin:26px 0 24px"></div><div style="display:flex;justify-content:space-between;font:850 72px/1 XC"><span>Total</span><span>148.500</span></div><div style="text-align:center;margin-top:44px;color:#68746d;font-size:27px">Terima kasih</div>`);
const card=el('width:760px;height:760px;border-radius:34px;background:#fff;box-shadow:0 50px 90px -20px rgba(0,20,10,.6);padding:52px 54px;color:#14201a;font:600 38px/1.3 Sofia;',stage,`<div style="font-size:32px;color:#5c6b62">Warung Sate Bu Rini</div><div style="font:850 130px/1 XC;letter-spacing:-.02em;margin:10px 0 30px">Rp 148.500</div>`+items.map(([a,b])=>`<div class="ln" style="display:flex;justify-content:space-between;padding:13px 0;border-top:3px solid #e6eae4"><span>${a}</span><span>${b}</span></div>`).join('')+`<div class="ok" style="position:absolute;left:54px;right:54px;bottom:48px;height:112px;border-radius:20px;background:${G};color:#fff;display:grid;place-items:center;font:700 46px/1 Sofia">Simpan</div>`);
const lns=[...card.querySelectorAll('.ln')],ok=card.querySelector('.ok');
const cur=el('width:90px;height:90px;',stage,'<svg width="90" height="90" viewBox="0 0 24 24"><path d="M5 2.5l14.5 11-6.6.9 3.6 6.9-2.8 1.4-3.5-7L5 20z" fill="#14201a" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>');
const A1=rise('Photograph',220,INK),A2=rise('the receipt.',220,G),B1=rise('Check',220,'#fff'),B2=rise('the draft.',220,LIME),C1=rise('See the month.',200,INK);
const b=browser(1560,['a/work/xpense-dashboard.webp']);
const last=el(`width:1920px;height:1080px;background:${G}`);const end=endWord('Xpense','xpense.apps.ikanasinn.com',CR);
const fl=el('width:1920px;height:1080px;background:#fff');
window.film={duration:10,async seek(t){
  const p=spring(t-.1,1.3,6);show(rc,t<3.4);const go=io(lin(t,2.55,3.1));put(rc,mix(1430,1460,go),mix(-520,560,p),mix(1,.9,go),mix(9,4,p)-4*go,t<3.12?1:0);rc.style.transform+=` scaleX(${1-ei(lin(t,2.96,3.11))})`;
  A1.at(110,280,eo(lin(t,.15,.6)),ei(lin(t,2.5,2.7)));A2.at(110,500,eo(lin(t,.3,.75)),ei(lin(t,2.53,2.73)));
  const f=t>=1.5?.95*Math.exp(-(t-1.5)*9):0;fl.style.opacity=f;show(fl,f>.01);
  show(chat,t>=2.6&&t<6.2);chat.style.clipPath=`circle(${eo(lin(t,2.6,3.15))*2300}px at 1450px 560px)`;
  const c=eo(lin(t,2.95,3.3)),out=ei(lin(t,5.6,5.95));put(card,1440,560-out*1200,mix(.9,1,c)*(1-.03*Math.exp(-Math.abs(t-5)*14)),0,t>=3.1&&t<6?1:0);card.style.transform+=` scaleX(${eo(lin(t,3.1,3.34))})`;
  lns.forEach((l,i)=>{const q=eo(lin(t,3.2+i*.25,3.5+i*.25));l.style.opacity=q;l.style.transform=`translateX(${(1-q)*120}px)`});
  ok.style.transform=`scale(${1-.07*Math.exp(-Math.pow((t-5)*11,2))})`;ok.style.background=t>5.02?'#2f8a60':G;ok.textContent=t>5.02?'Tersimpan':'Simpan';
  const m=io(lin(t,4.25,4.95));cur.style.transform=`translate(${mix(2000,1450,m)}px,${mix(1150,850,m)-out*1200}px) scale(${1-.15*Math.exp(-Math.pow((t-5)*11,2))})`;show(cur,t>4.2&&t<6);
  B1.at(110,280,eo(lin(t,3,3.45)),ei(lin(t,5.6,5.8)));B2.at(110,500,eo(lin(t,3.12,3.57)),ei(lin(t,5.63,5.83)));
  const C=t>=5.7&&t<8.7;show(lime,C);lime.style.clipPath=`inset(${(1-eo(lin(t,5.7,6.1)))*100}% 0 0 0)`;C1.at(110,70,C?eo(lin(t,5.95,6.4)):0,ei(lin(t,8.2,8.4)));
  const e=eo(lin(t,5.9,6.7)),z=io(lin(t,6.9,8.5));tilt(b.n,mix(960,900,z),mix(1800,860,e)+z*60,mix(1,1.24,z),mix(-10,0,e),mix(18,0,e),C?1:0);
  show(last,t>=8.4);last.style.clipPath=`circle(${eo(lin(t,8.4,8.9))*2300}px at 0 1080px)`;end(t-8.55);
}};
