// DogScan: 12 s at 120 BPM. photo of a page -> flat scan, office files, no internet.
const INK='#121716',YEL='#ffd21f';
el('width:1920px;height:1080px;background:'+INK);
// A 0-4.3: photo on the desk, corners found, page lifts and flattens
const PW=1545,PH=2418,Q=[[.16502,.14992],[.84619,.17834],[.83067,.8039],[.07476,.77801]];
const desk=img('a/ma/paper.png',`width:${PW}px;height:${PH}px;transform-origin:0 0;`);
const shade=el('width:1920px;height:1080px;background:'+INK);
const svgBox=el('width:1920px;height:1080px;',stage,'<svg width="1920" height="1080" style="position:absolute"><polygon fill="rgba(255,210,31,.16)" stroke="#ffd21f" stroke-width="7" stroke-linejoin="round"/><g fill="#fff" stroke="#ffd21f" stroke-width="7"><circle r="17"/><circle r="17"/><circle r="17"/><circle r="17"/></g></svg>');
const poly=svgBox.querySelector('polygon'),dots=[...svgBox.querySelectorAll('circle')];
const page=el('width:1240px;height:1754px;transform-origin:0 0;overflow:hidden;box-shadow:0 40px 90px rgba(0,0,0,.5);background:#fff;');
const pNone=img('a/ma/look-none.png','width:1240px;height:1754px;',page),pClean=img('a/ma/look-clean.png','width:1240px;height:1754px;',page);
const beam=el('width:1240px;height:26px;background:#ffd21f;box-shadow:0 0 60px 22px rgba(255,210,31,.55);',page);
const a1=rise('A photo<br>of a page',200,'#fff'),a2=rise('becomes a page.',200,YEL);
// B 4.2-8: files fan
const paper=el('width:1920px;height:1080px;background:'+YEL);
const docs=[['d-proposal',500,'Word'],['d-sheet',560,'Excel'],['d-deck',740,'PowerPoint'],['d-manual',500,'PDF']].map(([n,w,label])=>({n:img(`a/art/${n}.png`,`width:${w}px;box-shadow:0 30px 60px -10px rgba(60,45,0,.5);border-radius:6px;`),l:rise(label+'.',label.length>5?235:330,INK)}));
const b2=rise('Laid out like on a PC.',190,INK);
const ph=Phone(1230);const s4=screen(ph,'a/work/dogscan-4.webp'),s1=screen(ph,'a/work/dogscan-1.webp');
// C 8-10.5 no internet
const dark=el('width:1920px;height:1080px;background:'+INK);
const c1=rise('No internet',300,'#fff'),c2=rise('permission.',300,'#fff');
const sig=el('width:560px;height:560px;',stage,'<svg viewBox="0 0 24 24" width="560" height="560" fill="none" stroke-linecap="round" stroke-width="2.1"><path stroke="#fff" d="M1.6 9.2a15 15 0 0 1 20.8 0"/><path stroke="#fff" d="M5.2 13a10 10 0 0 1 13.6 0"/><path stroke="#fff" d="M8.7 16.7a5 5 0 0 1 6.6 0"/><circle cx="12" cy="20" r="1.3" fill="#fff" stroke="none"/><path class="x" stroke="#ffd21f" stroke-width="2.6" d="M3 3l18 18" pathLength="1" stroke-dasharray="1" /></svg>');
const arcs=[...sig.querySelectorAll('path:not(.x)')],x=sig.querySelector('.x');
const yel=el('width:1920px;height:1080px;background:'+YEL);
const end=endCard('DogScan','Document viewer and scanner for Android','a/work/dogscan-logo.svg',INK);
window.film={duration:12,async seek(t){
  const A=t<4.35;[desk,shade,svgBox,page].forEach(n=>show(n,A));[pNone,pClean,beam].forEach(n=>show(n,A));
  if(A){
    const z=mix(.8,.58,io(lin(t,0,1.9))),ox=mix(1400,1440,io(lin(t,0,1.9)));
    const X=u=>ox+(u-.45)*PW*z,Y=v=>540+(v-.5)*PH*z+0;desk.style.transform=`translate(${X(0)}px,${Y(0)}px) scale(${z})`;
    shade.style.opacity=mix(0,.92,io(lin(t,2,2.6)));
    const c=Q.map(([u,v])=>[X(u),Y(v)]);const off=[[-260,-200],[260,-180],[240,220],[-240,200]];
    const on=c.map((p,i)=>{const k=spring(t-.95-i*.06,1.7,7);return[p[0]+off[i][0]*(1-k),p[1]+off[i][1]*(1-k)]});
    show(svgBox,t>.95&&t<2.1);poly.setAttribute('points',on.map(p=>p.join()).join(' '));dots.forEach((d,i)=>{d.setAttribute('cx',on[i][0]);d.setAttribute('cy',on[i][1])});
    svgBox.style.opacity=lin(t,.95,1.1)*(1-lin(t,1.95,2.1));
    show(page,t>=2);[pNone,pClean,beam].forEach(n=>show(n,t>=2));
    if(t>=2){const g=io(lin(t,2,2.75)),s=.56,fx=1130,fy=48,go=ei(lin(t,4.0,4.3));const R=[[fx,fy],[fx+1240*s,fy],[fx+1240*s,fy+1754*s],[fx,fy+1754*s]];
      const q=R.flatMap((r,i)=>[mix(c[i][0],r[0],g),mix(c[i][1],r[1],g)-go*1300]);page.style.transform=homog(q,1240,1754);
      const w=io(lin(t,2.75,3.65))*1.02;pClean.style.clipPath=`inset(0 0 ${100-w*100}% 0)`;beam.style.transform=`translateY(${w*1754-13}px)`;show(beam,w>0.001&&w<1.0)}
  }
  a1.at(110,220,eo(lin(t,.1,.6)),ei(lin(t,3.95,4.2)));a2.at(110,590,eo(lin(t,2.45,2.95)),ei(lin(t,4,4.25)));
  a1.box.style.textShadow='0 4px 40px rgba(0,0,0,.65)';
  // B
  const B=t>=4.2&&t<8.1;show(paper,B);if(B)paper.style.transform=`translateY(${(1-eo(lin(t,4.2,4.65)))*1080}px)`;
  docs.forEach((d,i)=>{const s=4.5+i*.5,on=B&&t>=s&&t<6.95;const p=spring(t-s,1.6,7);const later=clamp((t-s-.5)/.5,0,3-i);const push=eo(clamp((t-s-.5)*2.4))*(i<3?1:0);
    const go=ei(lin(t,6.6,6.92));
    put(d.n,mix(2400,1470,p)+[ -90,70,0,40][i]*push,(i===2?560:560)+go*1400,1-.05*later,[-7,5,-3,4][i]*p,on?1:0);
    d.l.at(110,390,eo(lin(t,s,s+.28)),ei(lin(t,s+.36,s+.52)))});
  const P=B&&t>=6.7;show(ph.root,P);if(P){await ph.set(mix(34,63,eo(lin(t,6.7,7.4))));const vis=ph.scr.style.visibility==='visible';show(s4,vis);show(s1,false);put(ph.root,1420,mix(1700,545,eo(lin(t,6.7,7.3))),1)}else{show(s4,false);show(s1,false);ph.scr.style.visibility='hidden'}
  b2.box.style.whiteSpace='normal';b2.box.style.width='860px';b2.at(110,340,eo(lin(t,6.85,7.3)),ei(lin(t,7.95,8.1)));
  // C
  const C=t>=8&&t<10.6;show(dark,C);show(sig,C);if(C){dark.style.clipPath=`inset(${(1-eo(lin(t,8,8.4)))*100}% 0 0 0)`;
    arcs.forEach((a,i)=>a.style.opacity=t<8.35+i*0?0:mix(1,.22,lin(t,9.0+i*.08,9.15+i*.08))*lin(t,8.35+(2-i)*.1,8.42+(2-i)*.1));
    x.style.strokeDashoffset=1-eo(lin(t,9,9.3));put(sig,1500,540,1+.05*Math.exp(-Math.max(0,t-9)*9)*(t>9?1:0))}
  c1.at(110,290,eo(lin(t,8.2,8.65)),ei(lin(t,10.35,10.55)));c2.at(110,560,eo(lin(t,8.3,8.75)),ei(lin(t,10.38,10.58)));
  show(yel,t>=10.5);if(t>=10.5)yel.style.transform=`translateY(${(1-eo(lin(t,10.5,10.95)))*1080}px)`;
  end(t-10.65,230);
}};
