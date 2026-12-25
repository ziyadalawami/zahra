{
const root=document.documentElement,body=document.body,D=+root.dataset.d,LOOK=root.dataset.v||'',ar=root.lang==='ar',L=ar?1:0,$=(s,e=document)=>e.querySelector(s),$$=(s,e=document)=>[...e.querySelectorAll(s)];
const calm=matchMedia('(prefers-reduced-motion: reduce)'),wide=matchMedia('(min-width: 64rem)');
body.classList.add('d'+D);
const el=(h)=>{const t=document.createElement('template');t.innerHTML=h.trim();return t.content.firstElementChild};
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),between=(v,a,b)=>cl((v-a)/(b-a)),smooth=v=>v*v*(3-2*v),lerp=(a,b,t)=>a+(b-a)*t;
document.addEventListener('click',e=>{const a=e.target.closest('a');if(a&&!a.dataset.go)e.preventDefault()});
document.addEventListener('submit',e=>e.preventDefault());

/* What can stand on the shelf. w: width in units, dip: how much sits inside the vase, ax: where the stem is. */
$$('main img[loading=lazy]').forEach(i=>{i.loading='eager';i.decoding='sync'});
const P={
 rose:{n:['Coral Garden Rose','وردة الحديقة المرجانية'],p:9,r:383/760,h:350,dip:98,ax:.6},
 flame:{n:['Flame Tulip','توليب اللهب'],p:6,r:178/700,h:334,dip:104,ax:.4},
 ranunculus:{n:['Ranunculus Stems','سيقان الرانونكيلس'],p:7,r:432/700,h:318,dip:122,ax:.51},
 carnival:{n:['Tulip Carnival','كرنفال التوليب'],p:58,r:471/620,h:334,dip:170,ax:.49},
 sunset:{n:['Sunset Tulips','توليب الغروب'],p:52,r:483/620,h:346,dip:120,ax:.51},
 posy:{n:['Blush Rose Posy','باقة الورد الوردي الناعم'],p:64,r:465/540,h:290,dip:122,ax:.495},
 vintage:{n:['Vintage Rose Garden','حديقة الورد العتيقة'],p:89,r:628/640,h:316,dip:116,ax:.49},
 evergreen:{n:['Evergreen Desk Plant','نبتة المكتب دائمة الخضرة'],p:18,r:412/560,h:262,pot:1,ax:.52},
 haworthia:{n:['Zebra Haworthia','هاورثيا مخططة'],p:24,r:310/520,h:236,pot:1,ax:.49},
 crimson:{n:['Crimson Bloom Basket','سلة الأزهار القرمزية'],p:68,r:633/559,h:252,pot:1,ax:.51},
 harvest:{n:['Ranunculus Harvest Basket','سلة حصاد الرانونكيلس'],p:95,r:633/527,h:232,pot:1,ax:.52}};
const V={bud:[119,182,7],tall:[100.5,232,8],jar:[178.5,213.5,12],wide:[199.5,206,14],kraft:[130,171,10.5]};
const flower=(id,v)=>{const f=P[id],w=f.h*f.r,b=f.pot?0:V[v][1]-V[v][2]-f.dip;return el(`<span class="fl" ${f.pot?'data-pot':''} style="--w:${w.toFixed(1)};--h:${f.h};--ax:${f.ax};--dip:${f.pot?0:f.dip};--b:${b}"><span class="sway"><img class="cast" src="img/${id}-s.webp" alt=""><img src="img/${id}.webp" alt=""></span></span>`)};
/* Growing: the stem shoots up first, then the bouquet opens out. Written as small steps so both run as one. */
const out5=t=>1-(1-t)**5,out3=t=>1-(1-t)**3;
const grow=(s=.14)=>Array.from({length:25},(_,i)=>{const t=i/24,y=out5(cl(t/.78)),x=out3(cl((t-.08)/.92));return{transform:`rotate(${((1-x)*5).toFixed(2)}deg) scale(${lerp(s,1,x).toFixed(3)},${lerp(s,1,y).toFixed(3)})`,opacity:cl(t*9)}});
const settle=Array.from({length:21},(_,i)=>{const t=out5(i/20);return{transform:`translateY(${((1-t)*-16).toFixed(1)}%) rotate(${((1-t)*-4).toFixed(2)}deg) scale(${lerp(.9,1,t).toFixed(3)})`,opacity:cl(i/6)}});
const arrive=(f,s)=>f.dataset.pot!==undefined?settle:grow(s);
let turn=1;
function spotOf(v,ids,start=0){
 const vase=V[v],s=el(`<div class="spot"><button type="button" class="pick"><span class="behind"></span><span class="foot" style="--fw:${v?vase[0]*1.2:190}"></span>${v?`<img class="vase" style="--vw:${vase[0]};--vh:${vase[1]}" src="img/v-${v}-back.webp" alt="">`:''}<span class="front"></span>${v?`<img class="vase" style="--vw:${vase[0]};--vh:${vase[1]}" src="img/v-${v}-front.webp" alt="">`:''}</button></div>`);
 const btn=$('.pick',s),front=$('.front',s),behind=$('.behind',s);let i=start,cur=flower(ids[i],v);front.append(cur);
 const tag=el(`<a class="tag" href="#"><i></i><span><b></b><small></small></span></a>`);
 const name=()=>{const f=P[ids[i]];$('b',tag).textContent=f.n[L];$('small',tag).textContent='$'+f.p+'.00';btn.setAttribute('aria-label',ar?`${f.n[1]}، بدّلها بزهرة أخرى`:`${f.n[0]}, swap it for another`)};name();
 ids.forEach((id,k)=>k!==i&&requestIdleCallback?.(()=>{new Image().src=`img/${id}.webp`}));
 const go=n=>{
  if(n===i)return;const old=cur;i=n;cur=flower(ids[i],v);turn*=-1;const d=turn;
  if(calm.matches){front.replaceChildren(cur);cur.animate([{opacity:0},{opacity:1}],160);name();return}
  const from=getComputedStyle(old).transform;old.getAnimations().forEach(a=>a.cancel());behind.append(old);front.append(cur);
  old.animate([{transform:from==='none'?'translate(0,0) rotate(0) scale(1)':from,easing:'cubic-bezier(.23,1,.32,1)'},
   {transform:`translate(${d*9}%,-25%) rotate(${d*-9}deg) scale(.84)`,offset:.36,easing:'cubic-bezier(.55,.06,.68,.19)'},
   {transform:`translate(${d*38}%,66%) rotate(${d*58}deg) scale(.46)`}],{duration:500,fill:'forwards'}).finished.then(()=>old.remove(),()=>old.remove());
  cur.animate(arrive(cur),{duration:700,delay:190,fill:'backwards'});
  tag.classList.add('is-changing');setTimeout(()=>{name();tag.classList.remove('is-changing')},150);
  tag.animate([{transform:'rotate(0)'},{transform:`rotate(${d*5}deg)`,offset:.22,easing:'cubic-bezier(.33,1,.68,1)'},{transform:'rotate(0)'}],{duration:900});
 };
 btn.addEventListener('click',()=>go((i+1)%ids.length));
 return {s,tag,go,enter:k=>cur.animate(arrive(cur,.1),{duration:950,delay:120+k*110,fill:'backwards'})};
}
function shelf(spots,tall){
 const a=spots.map(([v,ids])=>spotOf(v,ids)),w=el(`<div class="shelf" style="--tall:${tall}"><div class="stand"><div class="row"></div></div><div class="plank"></div><div class="tags row"></div></div>`);
 a.forEach(x=>{$('.stand .row',w).append(x.s);$('.tags',w).append(x.tag)});
 if(!calm.matches){const seen=new IntersectionObserver(l=>{if(l.some(e=>e.isIntersecting)){seen.disconnect();a.forEach((x,k)=>x.enter(k))}},{threshold:.35});seen.observe(w)}
 w.spots=a;return w;
}
const thing=(id,h)=>{const f=P[id],w=h*f.r;return `<span class="thing" style="--w:${w.toFixed(0)};--h:${h}"><img class="cast" src="img/${id}-s.webp" alt=""><span class="foot" style="--fw:${(w*.9).toFixed(0)}"></span><img src="img/${id}.webp" alt=""></span>`};
const pauseBtn=()=>{const b=el(`<button type="button" class="pause">${ar?'أوقف الحركة':'Pause movement'}</button>`);b.onclick=()=>{const p=body.classList.toggle('still');b.textContent=p?(ar?'شغّل الحركة':'Play movement'):(ar?'أوقف الحركة':'Pause movement')};return b};
const leaf=(css,flip)=>el(`<img class="wall-leaf" src="img/leaf-shadow.webp" alt="" style="${css}${flip?';scale:-1 1;transform-origin:0 0':''}">`);
const light=css=>el(`<img class="wall-light" src="img/window-light.webp" alt="" style="${css}">`);
const hero=$('[data-slot=home-hero]'),win=$('.home-hero-window'),gallery=$('[data-slot=home-gallery]'),door=$('.arch-door'),occ=$('[data-slot=home-occasions]'),picks=$('[data-slot=home-featured]'),steps=$('[data-slot=home-steps]'),note=$('[data-slot=home-note]');
const frames=[];

/* The occasion list still changes its photo, as on the site. */
$$('[data-occasion-row]').forEach(r=>r.addEventListener('pointerenter',()=>{$$('[data-occasion-row],[data-occasion-photo]').forEach(x=>x.toggleAttribute('data-current',(x.dataset.occasionRow??x.dataset.occasionPhoto)===r.dataset.occasionRow))}));
if(!CSS.supports('animation-timeline: view()')&&!calm.matches){root.classList.add('jsgift');frames.push(()=>{const r=note.getBoundingClientRect(),h=innerHeight;note.style.setProperty('--p',cl(-r.top/(r.height-h)).toFixed(3))})}

const say2=(e,a)=>ar?a:e;
const hint=ar?'المس زهرة لتنبت مكانها زهرة أخرى.':'Tap a flower and another grows in its place.';

if(D===1){
 /* the window stays where it is, and the next wall rises in front of it with its plants */
 const walk=el('<div class="rise"></div>');hero.before(walk);walk.append(hero,gallery);
 const dim=el('<div class="dim" aria-hidden="true"></div>');hero.append(dim);
 gallery.prepend(el(`<div class="counter" aria-hidden="true"><div class="on">${wide.matches?`<span>${thing('evergreen',250)}${thing('crimson',236)}</span><span>${thing('harvest',214)}${thing('haworthia',196)}</span>`:`<span>${thing('evergreen',236)}</span><span>${thing('haworthia',172)}${thing('harvest',190)}</span>`}</div><div class="plank"></div></div>`));
 if(!calm.matches){const pic=win.firstElementChild;frames.push(()=>{const p=cl(scrollY/innerHeight);pic.style.transform=p?`translateY(${(p*-3.5).toFixed(2)}%)`:'';dim.style.opacity=(p*.5).toFixed(3)});
 hero.addEventListener('focusin',()=>{if(scrollY>60)scrollTo(0,0)})}
 const grid=$('ul',gallery);grid.classList.add('hung');
 door.prepend(leaf('inset-inline-end:0;top:40px;width:min(64vw,760px);left:100%',true),leaf('left:-3vw;top:52%;width:min(60vw,640px);opacity:.1'));
 occ.prepend(leaf('left:100%;top:34%;width:min(60vw,700px);opacity:.09',true));
 frames.push(()=>{if(!wide.matches||calm.matches)return;const r=grid.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;const c=(r.top+r.height/2-innerHeight/2)/innerHeight;$$('li',grid).forEach((li,i)=>{li.style.transform=`translateY(${(c*[0,54,26,40,68][i]).toFixed(1)}px)`})});
 occ.append(el(`<div class="edge" aria-hidden="true">${thing('haworthia',168)}${thing('harvest',206)}</div>`));
 /* the picks stand on a shelf; its plank is where the dark wall ends and the light one begins */
 const h=$('h2',picks).closest('div').parentElement;
 const room=el(`<section class="shelfroom" data-ground="dark" data-slot="home-featured"><div class="inner"><div class="page-wrap" style="position:relative;z-index:2;padding-top:${wide.matches?88:64}px"></div></div></section>`),pw=$('.page-wrap',room),inner=$('.inner',room);
 const head=el('<div class="lg:flex lg:items-end lg:justify-between lg:gap-12"></div>'),t=$('h2',picks).parentElement,all=$$('a[data-variant=outline]',picks)[0].cloneNode(true);all.className=all.className.replace('hidden','inline-flex');
 if(LOOK){$('h2',t).childNodes.forEach(n=>{if(n.nodeType===3)n.data=n.data.trim()?say2('On the ','على '):''});$('h2 em',t).textContent=say2('studio shelf','رفّ المشغل');$('p',t).textContent=say2('Bouquets, single flowers and plants from the shop.','باقات وأزهار مفردة ونباتات من المتجر.')}
 $('p',t).textContent=($('p',t).textContent+' '+hint);$('p',t).style.maxWidth='420px';const side=el('<div class="flex items-center gap-6 mt-3 lg:mt-0"></div>');side.append(pauseBtn(),all);head.append(t,side);pw.append(head);
 const A=[['bud',['rose','flame','ranunculus']],['wide',['carnival','sunset']]],B=[['',['evergreen','crimson','haworthia']],['jar',['posy','vintage']]];
 const glow=el('<div class="glow"></div>');glow.append(light('left:18%;top:-6%;width:min(110vw,860px)'));inner.prepend(glow);
 if(wide.matches){const s=shelf([A[0],A[1],B[0],B[1]],440);s.style.marginTop='8px';const tags=$('.tags',s),pl=$('.plank',s);const st=$('.stand',s);st.classList.add('page-wrap');tags.classList.add('page-wrap');inner.append(s)}
 else{const s1=shelf(A,430),s2=shelf(B,400);s1.style.marginTop='20px';s2.style.marginTop='104px';inner.append(s1,s2)}
 picks.replaceWith(room);
 /* the thread of the steps runs on, down to the envelope's string */
 const ns='http://www.w3.org/2000/svg';const svg=el(`<svg class="thread-down" aria-hidden="true"><defs><linearGradient id="tg" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0"><stop offset="0" stop-color="#A24A5B"/><stop class="cut" offset=".5" stop-color="#A24A5B"/><stop class="cut" offset=".5" stop-color="#E3B866"/><stop offset="1" stop-color="#E3B866"/></linearGradient><mask id="tm" maskUnits="userSpaceOnUse" x="-50" y="-50" width="3000" height="4000"><path class="m" fill="none" stroke="#fff" stroke-width="14"/></mask></defs><path class="t" fill="none" stroke="url(#tg)" stroke-width="2.4" stroke-linecap="round" stroke-dasharray=".1 8" mask="url(#tm)"/></svg>`);
 steps.append(svg);let len=1,y0=0,hh=0;const lay=()=>{const S=steps.getBoundingClientRect(),W=S.width,big=wide.matches,box=$('ol',steps).getBoundingClientRect();const sx=big?W:W*.5,sy=big?box.top-S.top+80:$('.fit-button',steps).getBoundingClientRect().bottom-S.top+14,by=S.height;const ey=by+(big?74:54),ex=W/2;const d=big?`M${W+30} ${sy}C${W-10} ${sy+120} ${W-30} ${by-190} ${W-250} ${by-120}S${W*.56} ${by-150} ${W/2+190} ${by-30}S${ex} ${by+20} ${ex} ${ey}`:`M${sx} ${sy}C${W*.9} ${sy+60} ${W*.12} ${by-60} ${W*.3} ${by-10}S${ex} ${by+24} ${ex} ${ey}`;svg.setAttribute('width',W);svg.setAttribute('height',ey);svg.style.cssText='left:0;top:0';$$('path',svg).forEach(p=>p.setAttribute('d',d));const g=$('linearGradient',svg);g.setAttribute('y2',ey);$$('.cut',svg).forEach(s=>s.setAttribute('offset',by/ey));const m=$('.m',svg);len=m.getTotalLength();m.style.strokeDasharray=len;y0=sy;hh=ey-sy};lay();addEventListener('resize',lay);document.fonts.ready.then(lay);
 frames.push(()=>{const t=steps.getBoundingClientRect().top+y0;$('.m',svg).style.strokeDashoffset=calm.matches?0:len*(1-between(innerHeight*.72-t,0,hh))});
}

if(D===2){
 $$('source',win).forEach(s=>s.srcset='img/florist-studio-phone-soft.jpg');$('img',win).src='img/florist-studio-soft.jpg';
 const names=wide.matches?[['bud',['rose','flame','ranunculus']],['wide',['carnival','sunset']],['',['evergreen','crimson','harvest']],['jar',['posy','vintage']],['tall',['ranunculus','rose','flame']]]:[['bud',['rose','flame','ranunculus']],['wide',['carnival','sunset','vintage']],['',['evergreen','haworthia','crimson']]];
 const s=shelf(names,450);s.classList.add('display');$('.stand',s).classList.add('page-wrap');$('.tags',s).classList.add('page-wrap');$('.window-sill').after(s);
 const p=$('.hero-enter p',hero);p.textContent+=' '+hint;
 const pan=win.firstElementChild;frames.push(()=>{if(calm.matches)return;const y=Math.min(scrollY,innerHeight);pan.style.transform=`translateY(${(y*.16).toFixed(1)}px)`});
 if(matchMedia('(hover:hover)').matches&&!calm.matches){let tx=0,x=0,f=0;const step=()=>{x+=(tx-x)*.08;pan.style.translate=`${(-x*12).toFixed(2)}px 0`;$('.stand .row',s).style.translate=`${(x*7).toFixed(2)}px 0`;f=Math.abs(tx-x)>.002?requestAnimationFrame(step):0};hero.addEventListener('pointermove',e=>{tx=(e.clientX/innerWidth-.5)*2;f||=requestAnimationFrame(step)});hero.addEventListener('pointerleave',()=>{tx=0;f||=requestAnimationFrame(step)})}
 occ.append(el(`<div class="ledge" aria-hidden="true"><div class="edge">${thing('evergreen',250)}${wide.matches?thing('crimson',262):''}${thing('haworthia',190)}</div><div class="plank"></div></div>`));
 picks.remove();
}

if(D===3){
 const layer=el('<div class="rose-layer" aria-hidden="true"><div class="rose"><img class="cast" src="img/rose-s.webp" alt=""><img src="img/rose.webp" alt=""></div></div>'),rose=$('.rose',layer),cast=$('.cast',layer);$('main').append(layer);
 const mir=ar?-1:1;let stops=[];
 const at=(e,f=.5)=>{const r=e.getBoundingClientRect();return r.top+scrollY+r.height*f};
 const lay=()=>{const H=innerHeight,big=wide.matches;const h2=s=>$('h2',s);
  /* scroll position, x and y on screen, turn, size, height above the page */
  const S=(y,x,sy,rot,sc,lift)=>({at:Math.max(0,y),x,y:sy,rot,sc,lift});
  const top=note.getBoundingClientRect().top+scrollY,end=note.getBoundingClientRect().bottom+scrollY-H,row=k=>at($$('[data-occasion-row]')[k]);
  stops=big?[S(0,.905,.42,7,.9,.3),S(at(h2(gallery))-H*.4,.85,.34,-38,.8,1),S(at($('ul',gallery),.4)-H*.5,.5,.6,-70,.6,.4),S(at($('ul',gallery),.9)-H*.5,.5,.5,-76,.6,.4),S(at(h2(occ))-H*.36,.6,.35,-80,.62,1),S(row(1)-H*.55,.19,.52,-30,.6,.4),S(row(3)-H*.5,.19,.5,-12,.6,.4),S(at(picks,.12)-H*.4,.155,.78,-8,.82,.5),S(at(picks,.75)-H*.5,.165,.78,5,.82,.5),S(at(h2(steps))-H*.36,.665,.31,66,.54,1),S(at($('ol',steps),1)-H*.6,.955,.86,24,.6,.6),S(top,.78,.52,-22,.8,.8),S(end,.63,.55,17,.84,.25)]
  :[S(0,.88,.3,8,.62,.3),S(at(h2(gallery))-H*.4,.93,.3,-24,.5,1),S(at($('ul',gallery),.5)-H*.5,.5,.6,-80,.5,.4),S(at(h2(occ))-H*.4,.9,.36,-40,.46,1),S(at(occ,.55)-H*.5,.4,.5,-14,.5,.7),S(at(picks,.02)-H*.4,.86,.3,-62,.5,.5),S(at(picks,.5)-H*.5,.5,.55,10,.5,.5),S(at(h2(steps))-H*.42,.84,.2,52,.46,1),S(at(h2(steps))-H*.12,1.16,.3,30,.42,1),S(at($('ol',steps),.9)-H*.5,1.16,.5,12,.42,.6),S(top,.98,.43,-20,.46,.8),S(end,.86,.5,16,.5,.25)];
  stops.sort((a,b)=>a.at-b.at)};lay();addEventListener('resize',lay);document.fonts.ready.then(lay);addEventListener('load',lay);
 let now=null,f=0;const goal=()=>{const y=scrollY;let i=0;while(i<stops.length-2&&y>stops[i+1].at)i++;const a=stops[i],b=stops[i+1],t=smooth(between(y,a.at,b.at));const v={};for(const k of ['x','y','rot','sc','lift'])v[k]=lerp(a[k],b[k],t);return v};
 const put=()=>{const g=goal();now??=g;let far=0;for(const k in g){const d=g[k]-now[k];now[k]+=calm.matches?d:d*.14;far=Math.max(far,Math.abs(d)*(k==='rot'?.02:1))}
  const X=(mir<0?1-now.x:now.x)*innerWidth-rose.offsetWidth/2,Y=now.y*innerHeight-rose.offsetHeight/2+30;rose.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) rotate(${(now.rot*mir).toFixed(2)}deg) scale(${now.sc.toFixed(3)})`;const a=now.rot*mir*Math.PI/180,o=14+now.lift*46;cast.style.transform=`translate(${(o*Math.cos(a)+o*.7*Math.sin(a)).toFixed(1)}px,${(-o*Math.sin(a)+o*.7*Math.cos(a)).toFixed(1)}px)`;cast.style.opacity=(.42-now.lift*.16).toFixed(2);f=far>.0008?requestAnimationFrame(put):0};
 frames.push(()=>{f||=requestAnimationFrame(put)});
}

/*@@MORE@@*/

/* one scroll follower for everything; it only follows normal scrolling and plays backwards on the way up */
let w=0;const run=()=>{w=0;frames.forEach(f=>f())};addEventListener('scroll',()=>{w||=requestAnimationFrame(run)},{passive:true});addEventListener('resize',run);run();document.fonts.ready.then(run);addEventListener('load',run);
const away=new IntersectionObserver(l=>l.forEach(e=>e.target.classList.toggle('away',!e.isIntersecting)));$$('main section').forEach(s=>away.observe(s));
}
