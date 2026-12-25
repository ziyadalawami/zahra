/* ---- The four step drawings, the same lines as on the site, taken apart so that each can show its step. ---- */
const iLeaf=(x,y,l,turn)=>{const m=x+l/2,t=x+l,s=l*.32;return`<g transform="rotate(${turn} ${x} ${y})"><path class="leaf" d="M${x} ${y}Q${m} ${y-s} ${t} ${y}Q${m} ${y+s} ${x} ${y}Z"/><path d="M${x} ${y}H${x+l*.8}"/></g>`};
const iBlossom=(x,y,s)=>`<g class="spin" style="transform-origin:${x}px ${y}px">${[0,72,144,216,288].map(a=>`<ellipse class="card" cx="${x}" cy="${y-s}" rx="${s*.52}" ry="${s*.92}" transform="rotate(${a} ${x} ${y})"/>`).join('')}<circle class="dot" cx="${x}" cy="${y}" r="${s*.28}"/></g>`;
const iRose=(x,y,w,c)=>`<g transform="translate(${x} ${y}) scale(${w/34})"><path class="${c}" d="M-17 0C-17.7 20.1 17.7 20.1 17 0Q9.4 -10.5 0 -4Q-9.3 -10.5 -17 0Z"/><path d="M-7.5 -.3C-8.2 8.5 8.2 8.5 7.5 -1C6.5 -6.1 -2 -6.1 -1.7 -1.3C-1 2.4 3.4 2.1 3.1 -1"/><path d="M-13.6 5.1Q-8.5 14.7 -.7 14.3M13.6 5.1Q8.5 14.7 .7 14.3"/></g>`;
const iBud=(x,y,w)=>`<path class="petal" transform="translate(${x} ${y}) scale(${w/14})" d="M-7 0C-8.1 14 8.1 14 7 0L2.8 4.6L0 -2.1L-2.8 4.6Z"/>`;
/* a part that moves: how far, how much it turns, round which point, and its place in the order */
const mv=(i,x,y,r,ox,oy,s)=>h=>`<g class="mv" style="--i:${i};--x:${x}px;--y:${y}px;--r:${r}deg;transform-origin:${ox}px ${oy}px">${h}</g>`;
const INK=[
 /* pick: the stems come up out of the crate, one taken higher than the rest */
 ()=>`<path d="M40 176H220" opacity=".5"/>
 ${mv(1,-4,-9,-7,80,160)(`<path d="M80 111Q79 138 80 164"/>${iBlossom(80,106,5.5)}`)}
 ${mv(4,4,-10,7,186,160)(`<path d="M186 113Q187 138 186 164"/>${iBlossom(186,108,5)}`)}
 ${mv(3,3,-13,5,168,160)(`<path d="M168 164V124Q171 104 168 84"/>${iLeaf(166,116,22,-25)}${iBud(168,75.1,11)}`)}
 ${mv(0,0,-30,-3,124,160)(`<path d="M124 170V124Q126 101 124 78"/>${iBud(124,65.7,14)}`)}
 ${mv(2,-3,-12,-5,100,160)(`<path d="M104 164V124Q99 112 100 100"/>${iLeaf(92,116,22,205)}${iRose(100,93.2,34,'rose')}`)}
 ${mv(1,2,-16,4,150,160)(`<path d="M150 164V124Q153 110 150 96"/>${iLeaf(136,104,18,-50)}${iRose(150,89.5,32,'petal')}`)}
 ${mv(3,0,-5,0,126,160)(iRose(126,104.1,28,'rose'))}
 <path class="kraft" d="M66 122H194V176H66Z"/><path d="M66 141H194M66 159H194"/><path d="M76 122V176M184 122V176"/>`,
 /* arrange: the stems fan open round the knot, the bow opens, the scissors close */
 ()=>`<path d="M40 176H220" opacity=".5"/>
 ${[[114,120,153,9],[124,127,153,3],[136,133,153,-3],[146,140,153,-9]].map(([x,qx,qy,r])=>mv(1,0,0,r,130,133)(`<path d="M130 132Q${qx} ${qy} ${x} 174"/>`)).join('')}
 ${mv(2,0,0,-9,130,132)(iBlossom(88,96,5)+iBud(101,61.5,10))}${mv(2,0,0,9,130,132)(iBlossom(172,96,5)+iBlossom(160,58,4.5))}
 ${mv(1,0,-5,0,130,132)(iBud(130,52.2,13)+iLeaf(128,104,16,120))}
 ${mv(0,0,0,-6,130,132)(`<path d="M130 132Q127 118 124 104"/>${iLeaf(116,108,22,200)}${iRose(112,77.5,32,'rose')}`)}${mv(0,0,0,6,130,132)(`<path d="M130 132Q134 118 138 104"/>${iLeaf(144,108,22,-20)}${iRose(149,75.5,32,'petal')}`)}
 ${iRose(130,92.1,28,'rose')}
 <g class="bow" style="transform-origin:130px 133px"><path class="card" d="M130 132C116 122 110 138 130 134C150 138 144 122 130 132Z"/></g><path d="M129 135Q124 146 118 154M131 135Q137 146 144 152"/>
 <g transform="translate(194 164) rotate(-12)"><g class="b1" style="transform-origin:17px 5.8px"><circle class="card" r="4.5"/><path d="M4 2L30 9"/></g><g class="b2" style="transform-origin:17px 5.8px"><circle class="card" cy="11" r="4.5"/><path d="M4 9L30 3"/></g></g>`,
 /* wrap: the bouquet settles down into its paper and the card swings on its string */
 ()=>`<path d="M40 176H220" opacity=".5"/>
 ${mv(0,0,-15,0,130,120)(`${mv(1,-3,0,-7,130,120)(iBlossom(95,80,5)+iRose(110,71.8,30,'rose'))}${mv(1,3,0,7,130,120)(iBlossom(166,82,5)+iRose(150,69.8,30,'petal'))}${iBud(130,52.6,12)}${iRose(130,82.4,26,'rose')}<path d="M118 100L126 140M142 100L134 140M130 100V140"/>`)}
 <path class="kraft" d="M84 88H176L130 174Z"/><path d="M102 88L130 174M158 88L136 162"/>
 <g class="swing" style="transform-origin:148px 118px"><path d="M148 118Q162 126 170 130"/><g transform="rotate(8 188 138)"><path class="card" d="M170 126H206V150H170Z"/><path d="M176 135H198M176 141H192" opacity=".6"/></g></g>`,
 /* deliver: the door opens on a warm hall and the box is there */
 ()=>`<path d="M30 176H230" opacity=".5"/><path class="paper" d="M124 176V82A38 38 0 0 1 200 82V176"/>
 <path class="hall" d="M134 176V86A28 28 0 0 1 190 86V176Z"/>
 <g class="leafdoor" style="transform-origin:134px 176px"><path class="paper" d="M134 176V86A28 28 0 0 1 190 86V176"/><path d="M134 128H190" opacity=".6"/><circle class="dot" cx="182" cy="134" r="2.2"/></g>
 <path class="kraft" d="M114 176H210V182H114Z"/>
 ${mv(1,10,0,0,82,176)(`<path class="rose" d="M60 140H104V176H60Z"/><path d="M82 140V176M60 154H104"/><g class="bow" style="transform-origin:82px 140px"><path class="card" d="M82 140C70 128 66 140 82 140C98 140 94 128 82 140Z"/></g>`)}
 <path class="kraft" d="M214 176L216 160H232L234 176Z"/>${mv(2,0,0,9,224,160)(`<path d="M224 160Q221 148 222 136"/>${iLeaf(223,150,12,-40)}${iLeaf(223,144,12,220)}${iBlossom(222,134,3.5)}`)}`];
const inkSteps=()=>{const li=$$('ol>li',steps).slice(0,4);li.forEach((l,k)=>{const s=$('svg[viewBox="34 40 206 146"]',l);s.classList.add('ink','fresh');s.innerHTML=INK[k]();l.classList.add('step');$$('path,ellipse,circle',s).forEach((e,i)=>{e.setAttribute('pathLength',1);e.style.setProperty('--n',Math.min(i*24,820)+'ms')})});
 if(calm.matches){li.forEach(l=>$('.ink',l).classList.remove('fresh'));return}
 /* first the pen draws it, once; then it answers the pointer, or on a phone the middle of the screen */
 seen(li,l=>{const s=$('.ink',l),w=wide.matches?li.indexOf(l)*220:0;setTimeout(()=>{s.classList.add('drawing');setTimeout(()=>{s.classList.remove('fresh','drawing');l.classList.add('ready')},2100)},w)},{threshold:.35});
 if(matchMedia('(hover:hover)').matches)li.forEach(l=>{l.addEventListener('pointerenter',()=>l.classList.add('on'));l.addEventListener('pointerleave',()=>l.classList.remove('on'))});
 else{const io=new IntersectionObserver(x=>x.forEach(e=>e.target.classList.toggle('on',e.isIntersecting)),{rootMargin:'-38% 0px -46% 0px'});li.forEach(l=>io.observe(l))}};
