/* waits until the page has stopped scrolling */
let lastScroll=0;addEventListener('scroll',()=>{lastScroll=performance.now()},{passive:true});
const quiet=fn=>{const w=260-(performance.now()-lastScroll);w>0?setTimeout(()=>quiet(fn),w+20):fn()};
/* ---- Drawn flowers, in the line of the step drawings. The stems bend for real: each is one curve,
   and its leaves and head ride on it. Nothing runs unless something is moving. ---- */
const rnd=s=>()=>(s=s*16807%2147483647)/2147483647;
const fan=(n,rx,ry,off,c)=>Array.from({length:n},(_,i)=>`<ellipse class="pt ${c}" data-a="${((i-(n-1)/2)*360/n).toFixed(1)}" cy="${-off}" rx="${rx}" ry="${ry}"/>`).join('');
const HEAD={
 /* five round petals, as in the drawings */
 blossom:[()=>fan(5,6.2,9.8,10.6,'card')+'<circle class="dot" r="3"/>',1],
 /* a cosmos: eight thin petals */
 cosmos:[()=>fan(9,4.1,11.4,14,'rose')+'<circle class="kraft" r="4.4"/><path d="M-1.6 -1.2h.1M1.5 -1.6h.1M0 1.4h.1"/>',1],
 daisy:[()=>fan(12,2.7,8.6,11,'card')+'<circle class="kraft" r="4"/>',1],
 tulip:[()=>'<path class="pt petal" data-a="-15" d="M0 3C-13 1 -14 -15 -10 -26C-4 -20 1 -11 0 3Z"/><path class="pt petal" data-a="15" d="M0 3C13 1 14 -15 10 -26C4 -20 -1 -11 0 3Z"/><path class="rose" d="M0 3C-9 -4 -8 -19 0 -29C8 -19 9 -4 0 3Z"/>',1],
 rose:[()=>'<g class="sq" transform="translate(0 -13)"><path class="rose" d="M-17 0C-17.7 20.1 17.7 20.1 17 0Q9.4 -10.5 0 -4Q-9.3 -10.5 -17 0Z"/><path d="M-7.5 -.3C-8.2 8.5 8.2 8.5 7.5 -1C6.5 -6.1 -2 -6.1 -1.7 -1.3C-1 2.4 3.4 2.1 3.1 -1"/><path d="M-13.6 5.1Q-8.5 14.7 -.7 14.3M13.6 5.1Q8.5 14.7 .7 14.3"/></g>',1],
 bud:[()=>'<path class="petal" d="M0 2C-9 0 -9 -11 -6 -17L-2.6 -12L0 -19L2.6 -12L6 -17C9 -11 9 0 0 2Z"/>',0],
 spike:[()=>[0,1,2,3,4,5].map(i=>`<ellipse class="${i%2?'petal':'rose'}" cx="${(i%2?1:-1)*(4.6-i*.5)}" cy="${-i*6.4}" rx="${4.1-i*.36}" ry="${5.2-i*.42}" transform="rotate(${(i%2?1:-1)*28} ${(i%2?1:-1)*(4.6-i*.5)} ${-i*6.4})"/>`).join('')+'<ellipse class="petal" cy="-40" rx="1.9" ry="3.4"/>',0],
 billy:[()=>'<circle class="kraft" cy="-8" r="8.6"/><path d="M-4 -11.6h.1M0 -13.4h.1M4 -11h.1M-5 -7h.1M-1 -9h.1M3.4 -6.6h.1M-2.4 -3.6h.1M1.6 -2.8h.1"/>',0],
 sprig:[()=>'<path class="leaf" d="M0 2C-7 -4 -6 -14 0 -20C6 -14 7 -4 0 2Z"/>',0],
 grass:[()=>'',0]};
const LEAF='<path class="leaf" d="M0 0Q9 -6.4 21 0Q9 6.4 0 0Z"/><path d="M0 0H16"/>',SMALL='<path class="leaf" d="M0 0Q6 -6.6 14 0Q6 6.6 0 0Z"/>';
/* o: kinds, count per 100 px, height at a place across (0 to 1), size of heads, reach of the pointer, layer class */
function garden(host,o){
 const ns='http://www.w3.org/2000/svg',svg=document.createElement('div');svg.setAttribute('aria-hidden','true');svg.className='garden '+(o.cls||'');host.append(svg);
 /* on touch screens nothing is redrawn while the page scrolls: finished clumps rise from the ground, and only a tap bends them */
 const touch=!calm.matches&&matchMedia('(hover:none)').matches;const rise=touch||(o.walk&&!calm.matches);if(rise)svg.classList.add('clumps');
 let W=0,P=[],grown=calm.matches||rise?1:0,f=0,last=0,mx=0,my=0,near=0,want=0,wind=0,t0=0;
 const draw=p=>{const g=p.g,h=p.h*(.16+.84*g),a=p.lean+p.v,tx=p.x+Math.sin(a)*h*.86,ty=p.y-Math.cos(a*.7)*h,cx=p.x+Math.sin(p.lean*.3)*h*.3,cy=p.y-h*.56;
  p.stem.setAttribute('d',`M${p.x.toFixed(1)} ${p.y}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
  const an=Math.atan2(tx-cx,cy-ty)*57.3;p.head.setAttribute('transform',`translate(${tx.toFixed(1)} ${ty.toFixed(1)}) rotate(${(an+p.tilt).toFixed(1)}) scale(${(p.s*(.3+.7*g)).toFixed(3)})`);
  p.lv.forEach(([e,t,r,s])=>{const u=1-t,x=u*u*p.x+2*u*t*cx+t*t*tx,y=u*u*p.y+2*u*t*cy+t*t*ty,q=Math.atan2(2*u*(cy-p.y)+2*t*(ty-cy),2*u*(cx-p.x)+2*t*(tx-cx))*57.3;e.setAttribute('transform',`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${(q+r).toFixed(1)}) scale(${(s*cl((g-t*.7)/.3)).toFixed(3)})`)});
  if(p.o!==p.drawn){p.drawn=p.o;const k=.1+.9*p.o;p.pt.forEach(([e,b,m])=>{e.setAttribute('transform',`rotate(${(b*k).toFixed(1)})`);if(m)e.setAttribute('opacity',cl((p.o-.12)/.3).toFixed(2))});if(p.sq)p.sq.setAttribute('transform',`translate(0 -13) scale(${(.6+.4*p.o).toFixed(3)} ${(1.1-.1*p.o).toFixed(3)})`)}
  p.el.style.opacity=cl(g*8)};
 const build=()=>{const w=o.width?o.width():host.clientWidth;if(w===W)return;W=w;const H=o.h,R=rnd(o.seed||7),N=Math.max(1,Math.round(W/(rise?128:320))),w1=W/N;svg.style.width=W+'px';svg.style.height=H+'px';svg.replaceChildren();P=[];
  const tiles=Array.from({length:N},(_,i)=>{const e=document.createElementNS(ns,'svg');e.setAttribute('viewBox',`${i*w1} 0 ${w1} ${H}`);e.setAttribute('width',w1);e.setAttribute('height',H);e.style.left=i*w1+'px';e.style.setProperty('--wait',(o.walk?i%4:Math.abs(i-(N-1)/2))*110+'ms');svg.append(e);return e});
  const n=Math.round(W/100*o.per);for(let i=0;i<n;i++){const u=(i+.5+(R()-.5)*.9)/n,x=u*W;if(o.skip?.(x,W))continue;const kind=o.kinds[Math.floor(R()*o.kinds.length)],h=o.tall(u,W)*(.72+R()*.4);if(h<26)continue;P.push({kind,x,y:H+4,h,lean:(R()-.5)*.34,v:0,to:0,tilt:(R()-.5)*22,s:o.size*(.8+R()*.42)*(kind==='grass'?0:1),o:0,oo:0,r:R(),g:grown})}
  P.sort((a,b)=>b.h-a.h);
  P.forEach(p=>{const g=document.createElementNS(ns,'g');const sprig=p.kind==='sprig',grass=p.kind==='grass',ks=grass?[]:sprig?[.3,.4,.5,.6,.7,.8,.9]:[.3+p.r*.12,.52+p.r*.1];
   g.innerHTML=`<path class="st"/>${ks.map(()=>`<g class="lf">${sprig?SMALL:LEAF}</g>`).join('')}<g class="hd">${HEAD[p.kind][0]()}</g>`;tiles[Math.min(N-1,Math.floor(p.x/w1))].append(g);p.el=g;p.stem=g.querySelector('.st');p.head=g.querySelector('.hd');p.pt=[...g.querySelectorAll('.pt')].map((e,i,l)=>[e,+e.dataset.a,l.length>3&&Math.abs(i-(l.length-1)/2)>1.2]);p.sq=g.querySelector('.sq');
   p.lv=[...g.querySelectorAll('.lf')].map((e,k)=>[e,ks[k],(k%2?1:-1)*(sprig?52:34+p.r*14),p.s*(sprig?.8:.95)*(sprig?1.15-ks[k]*.55:1)]);
   p.oo=p.o=calm.matches||!HEAD[p.kind][1]?1:o.open===undefined?1:p.r<o.open?1:.04;draw(p)})};
 const step=t=>{const dt=Math.min(40,t-last||16);last=t;let live=0;const k=1-Math.exp(-dt/230),kn=1-Math.exp(-dt/170),ko=1-Math.exp(-dt/420);near+=(want-near)*kn;wind*=Math.exp(-dt/420);
  const vb=svg.getBoundingClientRect(),vl=-vb.left-60,vr=vl+innerWidth+120;P.forEach(p=>{
   if(p.x<vl||p.x>vr)return;if(p.g<1){p.born??=t+p.wait;p.g=out3(cl((t-p.born)/1300));live=1}
   /* flowers part around the pointer: those on its left lean left, those on its right lean right */
   const d=p.x-mx,r=o.reach||150,side=Math.exp(-(d*d)/(r*r)),up=cl((my-(p.y-p.h-70))/60);p.to=near*side*up*(d<0?-1:1)*Math.min(1,Math.abs(d)/22)*(o.push||.42)+wind*(.7+p.r*.6);
   const e=p.to-p.v;p.v+=e*k;if(Math.abs(e)>.0016)live=1;
   if(HEAD[p.kind][1]){if(near>.3&&up&&Math.abs(d)<(o.bloom||84))p.oo=1;const c=p.oo-p.o;if(Math.abs(c)>.004){p.o+=c*ko;live=1}else p.o=p.oo}
   if(p.g!==p.dg||p.o!==p.drawn||Math.abs(p.v-p.dv)>.0008){p.dg=p.g;p.dv=p.v;draw(p)}});
  if(Math.abs(want-near)>.004||Math.abs(wind)>.002)live=1;if(P.every(p=>p.g===1))grown=1;f=live?requestAnimationFrame(step):0};
 const wake=()=>{if(!f){last=performance.now();f=requestAnimationFrame(step)}};
 build();addEventListener('resize',build);
 if(calm.matches)return{svg,blow(){},wake(){}};
 let there=0;const io=new IntersectionObserver(l=>{there=l.at(-1).isIntersecting;if(there&&rise&&!t0){t0=1;svg.classList.add('up');if(touch)quiet(()=>P.forEach(p=>setTimeout(()=>quiet(()=>{p.oo=1;wake()}),900+p.r*1600)))}if(there&&!grown&&!t0){t0=performance.now();P.forEach(p=>p.wait=o.walk?p.r*260:Math.abs(p.x-W/2)/W*900+p.r*320);wake()}},{threshold:o.at??.25});io.observe(svg);
 const area=o.area||host;
 const move=e=>{const r=svg.getBoundingClientRect();mx=(e.clientX-r.left);my=e.clientY-r.top;want=1;wake()},leave=()=>{want=0;wake()};
 if(touch)area.addEventListener('click',e=>{move(e);setTimeout(leave,700)});else{area.addEventListener('pointermove',move);area.addEventListener('pointerdown',move);area.addEventListener('pointerleave',leave);area.addEventListener('pointercancel',leave);}
 const blow=d=>{if(!there||rise)return;wind=Math.max(-.2,Math.min(.2,wind+d));wake()};
 if(o.breeze!==0&&!rise){let y=scrollY;addEventListener('scroll',()=>{blow((y-scrollY)*-.0009*(o.breeze||1));y=scrollY},{passive:true})}
 return{svg,blow,wake}}
