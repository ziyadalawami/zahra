if(LOOK){
 const big=wide.matches,mir=ar?-1:1,hands=matchMedia('(hover:hover)').matches;
 const valley=(a,b)=>u=>b+(a-b)*Math.pow(Math.abs(u-.5)*2,2.1);
 const MO=[['window-seat',say('The windowsill','حافة النافذة'),'50% 55%'],['garden-bench',say('The garden bench','مقعد الحديقة'),'50% 60%'],['3ivuanet-rl3d',say('The picnic','النزهة'),'50% 60%'],['bicycle',say('The ride home','طريق العودة إلى البيت'),'70% 62%'],['2exafe-yy4m_j',say('The kitchen counter','طاولة المطبخ'),'45% 45%']];
 const wrap=$('.page-wrap',door);$('ul',wrap).remove();door.classList.add('moments','m-'+LOOK);

 /* A. The photos stand in a drawn garden. It passes sideways as you scroll; on a phone you swipe it. */
 if(LOOK==='a'){
  const Z=big?cl((innerHeight-76)/950,.76,1):.62,plan=big?[[60,600,390,84],[735,330,460,66],[1135,350,340,96],[1555,330,430,72],[1955,430,370,88]]:[[42,470,390,84],[582,330,460,66],[982,350,340,96],[1402,330,430,72],[1802,470,370,88]],order=[0,3,1,4,2];
  const TW=big?Math.max(2450*Z,innerWidth*1.4):plan.at(-1)[0]*Z+512*Z,k0=big?TW/(2450*Z):1;
  const at=plan.map(([x,w,h,b])=>[x*Z*k0,w*Z,h*Z,b*Z]);
  const walk=el(`<div class="walk"><div class="track" style="width:${TW}px;--wz:${Z}"><div class="lay far"></div><ul>${at.map(([x,w,h,b],i)=>{const[n,t,o]=MO[order[i]];return`<li style="inset-inline-start:${x}px;width:${w}px;height:${h}px;bottom:${b}px"><img src="img/${n}.jpg" alt="" style="object-position:${o}"></li>`}).join('')}</ul><div class="lay near"></div><div class="stakes">${at.map(([x,w],i)=>`<span class="stake" style="inset-inline-start:${x+w*(i%2?.62:.12)}px">${MO[order[i]][1]}</span>`).join('')}</div></div></div>`);
  wrap.after(walk);const track=$('.track',walk);
  const logical=x=>ar?TW-x:x,behind=x=>at.some(([a,w])=>logical(x)>a+14&&logical(x)<a+w-14);
  const far=garden($('.far',track),{seed:23,cls:'g-back',h:480*Z,width:()=>TW,per:big?1.5:2.6,kinds:['cosmos','spike','daisy','sprig','grass','tulip'],size:big?1.3:.95,tall:(u,W)=>(behind(u*W)?300:430)*Z,open:.8,push:.2,reach:230,walk:1,at:.1,area:walk});
  const nearG=garden($('.near',track),{seed:61,cls:'g-front',h:480*Z,width:()=>TW,per:big?2.6:4,kinds:['blossom','tulip','rose','cosmos','spike','daisy','billy','grass','bud'],size:big?1.3:.9,tall:(u,W)=>(behind(u*W)?(big?92:84):(big?270:215))*Z,open:.45,push:.46,reach:160,walk:1,at:.1,area:walk});
  if(big&&!calm.matches){
   /* the photos flow past with the page, which never stops: they set off once the first is well in view, and arrive before the last one leaves */
   const go=TW-innerWidth;track.style.willChange='transform';
   frames.push(()=>{const r=walk.getBoundingClientRect(),H=innerHeight;if(r.top>H||r.bottom<0)return;const x=go*smooth(between(-r.top,-(H-r.height*.72),0))*-mir;track.style.transform=`translateX(${x.toFixed(1)}px)`;$('.far',track).style.transform=`translateX(${(x*-.14).toFixed(1)}px)`;$('.near',track).style.transform=$('.stakes',track).style.transform=`translateX(${(x*.07).toFixed(1)}px)`});
  }
  else{walk.classList.add('swipe');walk.tabIndex=0;walk.setAttribute('role','group');walk.setAttribute('aria-label',say('Moments, swipe sideways','لحظات، اسحب جانبًا'));let l=walk.scrollLeft;walk.addEventListener('scroll',()=>{const d=walk.scrollLeft-l;l=walk.scrollLeft;$('.far',track).style.transform=`translateX(${(l*.12).toFixed(1)}px)`;},{passive:true})}
 }

 /* B. One wide window with five panes. The open one shows its moment. */
 if(LOOK==='b'){
  const w=el(`<div class="page-wrap"><div class="window5"><div class="glass">${MO.map(([n,t,o],i)=>`<button type="button" class="pane" aria-pressed="${!i}"><img src="img/${n}.jpg" alt="" style="object-position:${o}"><span class="slim">${t}</span><span class="wideword">${t}</span></button>`).join('')}</div></div><div class="sill5"></div></div>`);
  wrap.after(w);const glass=$('.glass',w),pn=$$('.pane',glass);let k=-1,W=0,H=0;
  const G=big?10:7,shut=big?104:62;
  const set=(n,now)=>{if(n===k&&!now)return;k=n;glass.classList.toggle('now',!!now);const len=big?W:H,open=len-4*(shut+G);let at=0;const seq=ar&&big?[4,3,2,1,0]:[0,1,2,3,4];seq.forEach((i,z)=>{const e=pn[i],s=i===k?open:shut,cut=open-s;e.style.zIndex=z;e.style[big?'width':'height']=open+'px';e.style.transform=big?`translateX(${at}px)`:`translateY(${at}px)`;$('img',e).style.transform=i===k?'none':big?`translateX(${-cut*.5}px)`:`translateY(${-cut*.5}px)`;$('.slim',e).style[big?'width':'height']=shut+'px';e.setAttribute('aria-pressed',i===k);at+=s+G})};
  const lay=()=>{W=glass.clientWidth;H=glass.clientHeight;set(Math.max(k,0),1);requestAnimationFrame(()=>glass.classList.remove('now'))};lay();addEventListener('resize',lay);
  let t=0;pn.forEach((e,i)=>{e.addEventListener('click',()=>{set(i)});e.addEventListener('focus',()=>{if(e.matches(':focus-visible'))set(i)});if(hands&&big){e.addEventListener('pointerenter',()=>{clearTimeout(t);t=setTimeout(()=>set(i),70)});e.addEventListener('pointerleave',()=>clearTimeout(t))}});
  /* on a phone the panes open one after another as they pass */
  if(!big&&!calm.matches){let was=0;frames.push(()=>{const r=glass.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const n=Math.floor(cl(between(-r.top,-innerHeight*.5,-innerHeight*.5+r.height*.86),0,.999)*5);if(n!==was){was=n;set(n)}})}
 }

 /* C. Five prints in one pile that opens like a hand of cards. */
 if(LOOK==='c'){
  const f=el(`<div class="fan"><ul>${MO.map(([n,t,o],i)=>`<li><button type="button" class="card5" aria-pressed="${!i}"><img src="img/${n}.jpg" alt="" style="object-position:${o}"><span>${t}</span></button></li>`).join('')}</ul></div>`);
  wrap.after(f);const li=$$('li',f);let cur=0,open=calm.matches?1:0,timer=0;
  const X=big?[0,262,452]:[0,104,164],Y=big?[0,22,74]:[0,16,46],R=[0,7,13.5],Q=[1,.9,.8],pile=[-2,5,-6,3,-4];
  const put=()=>li.forEach((e,i)=>{let o=(i-cur+7)%5-2,a=Math.abs(o),s=Math.sign(o)*mir;e.style.zIndex=9-a;e.style.transform=`translate(${(s*X[a]*open).toFixed(1)}px,${(Y[a]*open).toFixed(1)}px) rotate(${(lerp(a?pile[i]:0,s*R[a],open)).toFixed(2)}deg) scale(${lerp(1-a*.012,Q[a],open).toFixed(3)})`;e.firstChild.setAttribute('aria-pressed',!o)});
  const go=n=>{cur=(n+5)%5;f.classList.add('turning');put();clearTimeout(timer);timer=setTimeout(()=>f.classList.remove('turning'),900)};
  let x0=null,moved=0;li.forEach((e,i)=>e.firstChild.addEventListener('click',()=>{if(moved){moved=0;return}go(i===cur?cur+1:i)}));
  f.addEventListener('pointerdown',e=>{x0=e.clientX;moved=0});f.addEventListener('pointerup',e=>{if(x0===null)return;const d=(e.clientX-x0)*mir;x0=null;if(Math.abs(d)>34){moved=1;setTimeout(()=>moved=0,60);go(cur+(d<0?1:-1))}});
  put();if(!calm.matches)frames.push(()=>{const r=f.getBoundingClientRect(),H=innerHeight;if(r.top>H*1.2||r.bottom<-100)return;const v=smooth(between(-r.top,-H*.86,-H*.34));if(v!==open){open=v;put()}});
  garden(door,{cls:'g-back',seed:31,h:big?470:250,per:big?1.7:3,kinds:['cosmos','spike','daisy','sprig','grass','tulip'],size:big?1.25:.9,tall:big?valley(460,210):valley(240,110),open:.6,push:.3,reach:200,at:.15});
  /* the occasions as one large photo with the names beside it, on the dark wall of the shelf below */
  const s3=sec('s-stage',`<div class="cols"><div class="txt">${words(T.occ,T.occp)}<div class="here"></div><p class="now" aria-live="polite">${T.notes[0]}</p>${L4.shop.replace(/>[^<>]*\S[^<>]*</,m=>`>${say('Shop these flowers','تسوّق هذه الأزهار')}<`)}</div><div class="photo">${[1,2,3,4].map(k=>`<img src="img/o${k}.jpg" alt="">`).join('')}</div></div>`,1);
  s3.dataset.slot='home-occasions-new';const show=stack($('.photo',s3),['inset(100% 0 0 0)','inset(0 0 0 0)'],1000);
  $('.here',s3).replaceWith(choose('names tall',k=>{show(k);const p=$('.now',s3);p.textContent=T.notes[k];p.animate([{opacity:0},{opacity:1}],320)}));
  gallery.append($('.edge',occ));gallery.classList.add('has-edge');occ.replaceWith(s3);
 }

 /* the drawn flowers grow along the edge under the steps, and at the foot of the page */
 garden(steps,{cls:'g-wall',seed:11,h:big?260:170,per:big?1.9:3.2,kinds:['cosmos','spike','daisy','sprig','grass','tulip','blossom'],size:big?1.15:.85,tall:big?valley(128,40):valley(96,30),open:.5,push:.36,reach:170,at:.15});
 inkSteps();
 const foot=$('footer');foot.classList.add('meadow');
 garden(foot,{cls:'g-back',seed:19,h:big?300:190,per:big?1.9:3.2,kinds:['spike','cosmos','grass','sprig','grass','daisy'],size:big?1.05:.8,tall:big?valley(300,130):valley(170,92),open:.7,push:.22,reach:210,at:.2});
 garden(foot,{cls:'g-front',seed:43,h:big?300:190,per:big?2.7:5,kinds:['blossom','tulip','rose','cosmos','spike','bud','daisy','billy','sprig','grass','blossom'],size:big?1.3:.95,tall:big?valley(238,92):valley(132,64),open:.42,push:.5,reach:150,at:.2});

 /* B also has the flowers seen from above, coming back round the card as it opens */
 if(LOOK==='b'){
  const ring=el('<div class="round6" aria-hidden="true"></div>');$('.gift-stage',note).prepend(ring);
  const disc=(id,x,y,s,r)=>el(`<span class="disc" style="left:${x}%;top:${y}%;--d:${s}"><span class="g"><img class="ds" src="img/${id}-s.webp" alt=""><img class="di" src="img/${id}.webp" alt="" style="rotate:${r}deg"></span></span>`);
  const back=(big?[['t-carnival',4,18,330],['t-rose',19,84,210],['t-harvest',3,72,290],['t-evergreen',21,14,150],['t-vintage',97,20,320],['t-crimson',96,76,320],['t-flame',81,12,160],['t-ranunculus',80,90,200]]:[['t-carnival',0,95,190],['t-rose',34,101,120],['t-harvest',98,96,180],['t-flame',66,99,96],['t-ranunculus',2,4,110],['t-posy',100,3,140]]).map(([id,x,y,s],k)=>{const e=disc(id,x,y,s,k*40);ring.append(e);return[e,x,y]});
  const part=(e,x,y,p,spin)=>{const a=Math.atan2(y-50,x-50),R=Math.max(innerWidth,innerHeight)*.42*p;e.style.transform=`translate(-50%,-50%) translate(${(Math.cos(a)*R).toFixed(1)}px,${(Math.sin(a)*R).toFixed(1)}px) rotate(${(spin*p).toFixed(1)}deg)`};
  if(calm.matches)back.forEach(([e,x,y])=>part(e,x,y,0,0));else frames.push(()=>{const r=note.getBoundingClientRect();if(r.top>innerHeight||r.bottom<0)return;const p=cl(-r.top/(r.height-innerHeight));back.forEach(([e,x,y],k)=>part(e,x,y,1-smooth(between(p,.1,.8)),k%2?120:-120))});
 }
 /* the comparison page can send every version to the same place */
 addEventListener('message',e=>{const go={top:hero,moments:$('h2',door),occasions:$('#home-occasions-title')||$('.s-stage'),shelf:$('.shelfroom'),steps:$('#home-steps-title'),card:note,foot}[e.data?.go];if(!go)return;const y=go.getBoundingClientRect().top+scrollY;scrollTo({top:e.data.go==='top'?0:e.data.go==='card'?y+innerHeight*.9:e.data.go==='foot'?1e6:y-120,behavior:'instant'})});
}
