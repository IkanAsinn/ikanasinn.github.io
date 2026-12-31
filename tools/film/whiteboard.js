const PAPER='#fbfaf6',INK='#1b1f24',RED='#e2342d',BL='#1f6feb';
const pap=el(`width:1920px;height:1080px;background:radial-gradient(#c9ccd2 3px,transparent 3.5px) 0 0/60px 60px,${PAPER}`);
const N=160,TAU=Math.PI*2;const wob=(a,s)=>1+.055*Math.sin(a*2+s)+.035*Math.sin(a*3+s*2.1)+.02*Math.sin(a*5+s);
function poly(pts){const L=[];let tot=0;const seg=pts.map((p,i)=>{const q=pts[(i+1)%pts.length],d=Math.hypot(q[0]-p[0],q[1]-p[1]);tot+=d;return d});for(let i=0;i<N;i++){let s=i/N*tot,k=0;while(s>seg[k]){s-=seg[k];k++}const p=pts[k],q=pts[(k+1)%pts.length],f=s/seg[k];L.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f])}return L}
const circ=[...Array(N)].map((_,i)=>[1180+190*Math.cos(i/N*TAU-1.4),300+190*Math.sin(i/N*TAU-1.4)]);
const shapes=[[circ,RED,.35,1],[poly([[1450,520],[1800,520],[1800,800],[1450,800]]),BL,1.35,2],[poly([[1180,590],[1370,930],[990,930]]),'#1f9d63',2.1,3]];
const svg=el('width:1920px;height:1080px;',stage,'<svg width="1920" height="1080" fill="none" stroke-width="17" stroke-linecap="round" stroke-linejoin="round">'+shapes.map(s=>`<path stroke="${s[1]}"/>`).join('')+'</svg>');const pa=[...svg.querySelectorAll('path')];
const pen=el('width:150px;height:150px;',stage,'<svg width="150" height="150" viewBox="0 0 24 24"><path d="M2 22l1.4-5.6L16.8 3a2.2 2.2 0 013.1 0l1.1 1.1a2.2 2.2 0 010 3.1L7.6 20.6z" fill="#1b1f24"/><path d="M2 22l1.4-5.6 4.2 4.2z" fill="#f1c27a"/></svg>');
const a1=rise('Draw it',240,INK),a2=rise('badly.',240,INK),a3=rise('It tidies up.',240,RED);
const boardBox=el('width:1920px;height:1080px;overflow:hidden;background:#f4f4f2;');const bd=img('a/work/whiteboard-board.webp','width:1920px;height:1200px;transform-origin:0 0;',boardBox),ic=img('a/work/whiteboard-icons.webp','width:1920px;height:1200px;transform-origin:0 0;',boardBox);
const laser=el('width:1920px;height:1080px;',stage,`<svg width="1920" height="1080" fill="none" stroke-linecap="round"></svg>`),ls=laser.firstChild;
const b1=el(`background:${INK};border-radius:22px;padding:8px 44px 26px;`);const b1t=word('Nearly 3,000 icons',170,'#fff',b1,'position:static;line-height:1.05;');
const c1=el(`background:${RED};border-radius:22px;padding:8px 44px 26px;`);word('And a laser pointer',170,'#fff',c1,'position:static;line-height:1.05;');
const last=el(`width:1920px;height:1080px;background:${RED}`);const end=endWord('Whiteboard','whiteboard.apps.ikanasinn.com','#fff');
window.film={duration:10.5,async seek(t){
  const A=t<4.6;show(pap,A);show(svg,A);let px=0,py=0,pv=false;const slide=ei(lin(t,4.2,4.55));
  shapes.forEach(([pts,c,s,seed],i)=>{const dur=i?.55:.75,d=lin(t,s,s+dur),snap=spring(t-s-dur-.12,1.9,8);const cx=pts.reduce((a,p)=>a+p[0],0)/N,cy=pts.reduce((a,p)=>a+p[1],0)/N;const n=Math.floor(d*(N+3));if(!n||!A){pa[i].setAttribute('d','');return}
    const P=[];for(let j=0;j<=n;j++){const q=pts[j%N],a=j/N*TAU,w=mix(wob(a,seed)+(j>N-4?.03:0),1,snap);P.push([(cx+(q[0]-cx)*w).toFixed(1),(cy+(q[1]-cy)*w).toFixed(1)])}pa[i].setAttribute('d','M'+P.map(p=>p.join()).join('L')+(snap>.5?'Z':''));if(d>0&&d<1){px=+P[P.length-1][0];py=+P[P.length-1][1];pv=true}});
  svg.style.transform=`translateY(${-slide*1100}px)`;show(pen,pv);pen.style.transform=`translate(${px-10}px,${py-140}px)`;
  a1.at(110,230,eo(lin(t,.1,.5)),ei(lin(t,2.6,2.75)));a2.at(110,460,eo(lin(t,.25,.65)),ei(lin(t,2.63,2.78)));a3.box.style.whiteSpace='normal';a3.box.style.width='760px';a3.at(110,250,eo(lin(t,2.8,3.2)),ei(lin(t,4.2,4.4)));
  const B=t>=4.2&&t<9;show(boardBox,B);show(bd,B);show(ic,B&&t>=6.1);boardBox.style.transform=`translateY(${(1-eo(lin(t,4.2,4.75)))*1080}px)`;
  const z=io(lin(t,4.6,6.0)),q=io(lin(t,6.1,6.9)),y=io(lin(t,7.2,7.9));let s=mix(mix(2.3,1.02,z),1.75,q);let ox=mix(mix(-1750,-20,z),-1440,q),oy=mix(mix(-640,-60,z),-90,q);s=mix(s,1.5,y);ox=mix(ox,-720,y);oy=mix(oy,-230,y);
  [bd,ic].forEach(n=>n.style.transform=`translate(${ox}px,${oy}px) scale(${s})`);ic.style.opacity=lin(t,6.1,6.35)*(1-lin(t,7.2,7.5));
  put(b1,560,930,spring(t-5.9,1.7,8),-2,B&&t>5.9&&t<7.35?1-ei(lin(t,7.15,7.35)):0);put(c1,560,930,spring(t-7.7,1.7,8),-2,B&&t>7.7?1-ei(lin(t,8.6,8.8)):0);
  const L=t>=7.75&&t<8.95;show(laser,L);if(L){let h='';const at=u=>{const a=u*7.2;return[1080*1.5-720+215*Math.cos(a)*1.02,545*1.5-230-30+170*Math.sin(a)-0]};for(let j=0;j<46;j++){const u0=t-7.75-j*.012,u1=u0-.012;if(u1<0)break;const p=at(u0),r=at(u1),f=1-j/46;h+=`<path d="M${p}L${r}" stroke="rgba(255,40,30,${f*.9})" stroke-width="${26*f}"/>`}const p=at(t-7.75);h+=`<circle cx="${p[0]}" cy="${p[1]}" r="22" fill="#ff2a1e"/><circle cx="${p[0]}" cy="${p[1]}" r="9" fill="#fff"/>`;ls.innerHTML=h}
  show(last,t>=8.8);last.style.clipPath=`circle(${eo(lin(t,8.8,9.3))*2300}px at 1920px 1080px)`;end(t-8.95);
}};
