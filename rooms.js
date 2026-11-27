/* The Boardroom — "City of Deals" stage 2: the rooms, each the inside of its building on the city map.
   Window views show the same low-poly city as the map: golden hour in light mode, night in dark mode.
   Every colour that changes with the time of day is a CSS variable, so switching mode never redraws the room.
   No words are painted into the rooms (all text stays in the interface, in the player's language). */
(function(){
'use strict';
const rng=s=>()=>(s=(s*9301+49297)%233280)/233280;

/* ---------- time of day ---------- */
const TOD={
 day:{skyA:'#5d8fd6',skyB:'#a9c6e8',skyC:'#ffc08a',sunO:'1',moonO:'0',far:'#b5c0d4',b1:'#f1e3c6',b2:'#e6cfa6',b3:'#d48c66',roof:'#c9663f',roofT:'#b9b1a2',
  glass:'#5fb8b0',win:'#8796a8',winD:'#7d8898',river:'#5f9cc4',tree:'#4f8a3c',ground:'#b7b0a2',pave:'#d6cab2',shade:'.16',
  lamp:'#fff1d6',lampGlow:'.16',warm:'rgba(255,200,140,.06)',city:'#b5c0d4',pil:'#f8f4ec',pilE:'#d8cfbe'},
 night:{skyA:'#080b26',skyB:'#1b1850',skyC:'#43307a',sunO:'0',moonO:'1',far:'#2a2752',b1:'#3d3a66',b2:'#353159',b3:'#4a3552',roof:'#3b2a48',roofT:'#2c2945',
  glass:'#1f4a5a',win:'#ffd58a',winD:'#26234a',river:'#24306a',tree:'#1d3832',ground:'#1c1a33',pave:'#2a2740',shade:'.3',
  lamp:'#ffe2b0',lampGlow:'.44',warm:'rgba(255,170,90,.10)',city:'#2a2752',pil:'#4a4f4c',pilE:'#353937'}};

/* ---------- each room's own materials: [wallA, wallB, nightWallA, nightWallB, tableA, tableB, edge, floor, nightFloor, chair, accent, dark accent] ---------- */
const MAT={
 cafe:   ['#f3e6cf','#e6d2ae','#4a3a33','#382a24','#b87a4b','#7a4a2a','#5a3520','#c9a27a','#2a1d16','#7a5236','#d99a1e','#3a2416'],
 tower:  ['#e3e6e6','#cdd3d4','#24313a','#18222a','#4a5961','#252f35','#151b1f','#9aa4a8','#0f1418','#2f3a41','#0f9f8f','#1f3a44'],
 top:    ['#efe9de','#dcd2c1','#2a2336','#1c1727','#6e4a2e','#3e2717','#2a190d','#cdbfa6','#120f18','#3a2f28','#e0b13a','#0f6f66'],
 depot:  ['#c9ced3','#adb4bc','#2e3442','#1f2430','#9aa3ac','#646c75','#3f454c','#8d939a','#15181e','#3d4452','#ef6a55','#4a525c'],
 office: ['#f1e7d4','#e0d2b8','#3a3046','#2a2234','#f2eee6','#cbc2b4','#a3998a','#bfb3a0','#17131c','#c95a48','#ef6a55','#5d6675'],
 foundry:['#b8644a','#9b5340','#4a2a2a','#361e1e','#c89a62','#8a6236','#5a3f22','#8a7a6a','#1a1414','#3d3a46','#8b5cf6','#3a2f2a'],
 street: ['#f6ead6','#e9d6b8','#45352c','#33271f','#e7d7bd','#bfa585','#7a5a3a','#d9c4a5','#21180f','#7a5236','#f08a24','#3a2416'],
 bank:   ['#ede7db','#dcd4c4','#2b3030','#1f2423','#5a3a28','#33200f','#21140a','#c9c1b2','#141615','#2f5a3f','#2f9e5b','#6d6a62']};
function vars(set,night){const m=MAT[set]||MAT.tower,t=TOD[night?'night':'day'];
  return {...t,wallA:m[night?2:0],wallB:m[night?3:1],tableA:m[4],tableB:m[5],edge:m[6],floor:m[night?8:7],chair:m[9],acc1:m[10],acc2:m[11]}}

/* ---------- window views ---------- */
let uid=0;
const V=k=>`style="fill:var(--${k})"`;
function sunMoon(x,y,w,h,hz,r){const sx=x+w*(.25+r()*.5),R=Math.max(14,h*.06),mx=x+w*(.2+r()*.6),my=y+h*.16;let st='';for(let i=0;i<14;i++)st+=`<circle cx="${(x+r()*w)|0}" cy="${(y+r()*(hz-y)*.8)|0}" r="${(1+r()*1.4).toFixed(1)}" fill="#fff" opacity="${(.4+r()*.5).toFixed(2)}"/>`;
  return `<g style="opacity:var(--sunO)"><circle cx="${sx|0}" cy="${(hz-R*.4)|0}" r="${(R*3.2)|0}" fill="#ffd08a" opacity=".35" filter="url(#soft)"/><circle cx="${sx|0}" cy="${(hz-R*.4)|0}" r="${R|0}" fill="#fff4cf"/></g>`+
   `<g style="opacity:var(--moonO)">${st}<circle cx="${mx|0}" cy="${my|0}" r="${(R*.7)|0}" fill="#f2efff"/><circle cx="${(mx+R*.3)|0}" cy="${(my-R*.15)|0}" r="${(R*.62)|0}" style="fill:var(--skyA)"/></g>`}
function wins(x,y,w,h,r,cols,rows){let s='';const cw=w/cols,rh=h/rows;for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){const lit=r()<.5;s+=`<rect x="${(x+i*cw+cw*.25).toFixed(1)}" y="${(y+j*rh+rh*.25).toFixed(1)}" width="${(cw*.5).toFixed(1)}" height="${(rh*.5).toFixed(1)}" ${V(lit?'win':'winD')}/>`}return s}
function far(x,w,hz,h,r,tower){let s='',cx=x-20;while(cx<x+w){const bw=18+r()*46,bh=h*(.03+r()*.1);s+=`<rect x="${cx|0}" y="${(hz-bh)|0}" width="${(bw+1)|0}" height="${(bh+2)|0}" ${V('far')}/>`;cx+=bw}
  if(tower){const tx=x+w*tower,th=h*.36;s+=`<rect x="${(tx-14)|0}" y="${(hz-th)|0}" width="28" height="${th|0}" ${V('glass')}/><rect x="${(tx-14)|0}" y="${(hz-th)|0}" width="9" height="${th|0}" fill="#000" style="opacity:var(--shade)"/><rect x="${(tx-12)|0}" y="${(hz-th-10)|0}" width="24" height="10" fill="#e0b13a"/><rect x="${(tx-1)|0}" y="${(hz-th-26)|0}" width="2" height="16" fill="#e9f3f1"/>`}
  return s}
// a building with a lit/shaded side, like the 3D map
function block(x,top,bw,bot,r,c,roof){const sd=bw*.22;let s=`<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${bw.toFixed(1)}" height="${(bot-top).toFixed(1)}" ${V(c)}/><path d="M${(x+bw).toFixed(1)} ${top.toFixed(1)} l${sd.toFixed(1)} ${(sd*.45).toFixed(1)} V${bot.toFixed(1)} H${(x+bw).toFixed(1)}Z" ${V(c)}/><path d="M${(x+bw).toFixed(1)} ${top.toFixed(1)} l${sd.toFixed(1)} ${(sd*.45).toFixed(1)} V${bot.toFixed(1)} H${(x+bw).toFixed(1)}Z" fill="#000" style="opacity:var(--shade)"/>`;
  const rows=Math.max(1,Math.round((bot-top)/34)),cols=Math.max(2,Math.round(bw/30));s+=wins(x+4,top+8,bw-8,(bot-top)-8,r,cols,rows);
  if(roof)s+=`<path d="M${(x-4).toFixed(1)} ${top.toFixed(1)} L${(x+bw/2).toFixed(1)} ${(top-bw*.28).toFixed(1)} L${(x+bw+4).toFixed(1)} ${top.toFixed(1)}Z" ${V('roof')}/>`;
  else s+=`<rect x="${(x-3).toFixed(1)}" y="${(top-6).toFixed(1)}" width="${(bw+6).toFixed(1)}" height="7" fill="#000" style="opacity:var(--shade)"/>`;return s}
function tree(x,y,s){return `<rect x="${(x-2*s).toFixed(1)}" y="${y.toFixed(1)}" width="${(4*s).toFixed(1)}" height="${(10*s).toFixed(1)}" fill="#6b4f36"/><path d="M${x.toFixed(1)} ${(y-26*s).toFixed(1)} l${(15*s).toFixed(1)} ${(14*s).toFixed(1)} l${(-4*s).toFixed(1)} ${(14*s).toFixed(1)} h${(-22*s).toFixed(1)} l${(-4*s).toFixed(1)} ${(-14*s).toFixed(1)}Z" ${V('tree')}/>`}
// mode: street (facades across the road), mid (rooftops from a few floors up), high (from a tower), top (from the very top)
function view(x,y,w,h,mode,seed,o={}){const id='cv'+(++uid),r=rng(seed),hz=y+h*({street:.36,mid:.56,high:.36,top:.26}[mode]),bot=y+h;
  let s=`<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}"/></clipPath><g clip-path="url(#${id})"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#sky)"/>${sunMoon(x,y,w,h,hz,r)}${far(x,w,hz,h,r,o.tower)}`;
  if(mode==='street'){const gy=y+h*.88;s+=`<rect x="${x}" y="${gy|0}" width="${w}" height="${(bot-gy+2)|0}" ${V('pave')}/>`;let cx=x-30,k=0;
    while(cx<x+w){const bw=150+r()*110,top=y+h*(.14+r()*.22),c=['b1','b2','b3'][k%3],isRival=o.rival&&cx<=x+w*(o.rivalAt||.5)&&cx+bw>=x+w*(o.rivalAt||.5);
      s+=block(cx,top,bw,gy,r,c,!isRival&&r()<.35);
      if(isRival||r()<.5){const aw=o.rival&&isRival?o.rival:['#d99a1e','#2b8ea0','#ef6a55'][k%3];const ay=gy-h*.2;s+=`<rect x="${(cx+8)|0}" y="${(ay+h*.06)|0}" width="${(bw-16)|0}" height="${(gy-ay-h*.06)|0}" fill="#2a2d3a" opacity=".55"/>`;
        for(let i=0;i<8;i++)s+=`<path d="M${(cx+4+i*(bw-8)/8).toFixed(1)} ${ay.toFixed(1)} h${((bw-8)/8).toFixed(1)} l-4 ${(h*.07).toFixed(1)} h${(-(bw-8)/8).toFixed(1)}Z" fill="${i%2?'#fff':aw}"/>`;
        if(isRival)for(let i=0;i<3;i++){const tx=cx+30+i*(bw-60)/2;s+=`<ellipse cx="${tx|0}" cy="${(gy+h*.04)|0}" rx="16" ry="5" fill="#fff"/><path d="M${(tx-26)|0} ${(gy-h*.04)|0} Q${tx|0} ${(gy-h*.11)|0} ${(tx+26)|0} ${(gy-h*.04)|0}Z" fill="${aw}"/><rect x="${(tx-1)|0}" y="${(gy-h*.05)|0}" width="2" height="${(h*.09)|0}" fill="#555"/>`}}
      cx+=bw+6;k++}
    for(let i=0;i<3;i++)s+=tree(x+w*(.15+i*.35)+r()*30,gy-4,1.4+r()*.4)}
  else if(mode==='mid'){s+=`<rect x="${x}" y="${hz|0}" width="${w}" height="${(bot-hz)|0}" ${V('ground')}/>`;let cx=x-40,k=0;
    while(cx<x+w){const bw=70+r()*90,top=hz-h*(.02+r()*.2),c=['b1','b2','b3'][k%3];s+=block(cx,top,bw,bot,r,c,r()<.45);cx+=bw+10+r()*20;k++}
    for(let i=0;i<5;i++)s+=tree(x+r()*w,bot-h*.08*r(),1.3)}
  else{const top=mode==='top',rows=top?9:7;s+=`<rect x="${x}" y="${hz|0}" width="${w}" height="${(bot-hz)|0}" ${V('ground')}/>`;
    for(let k=0;k<rows;k++){const f=(k+1)/rows,ry=hz+(bot-hz)*f*f*(top?.9:1),sc=.12+f*(top?.55:.9);
      if(k===(top?3:2)){s+=`<rect x="${x}" y="${(ry-10*sc)|0}" width="${w}" height="${(26*sc+3)|0}" ${V('river')}/>`;continue}
      let cx=x-60*sc+r()*30;while(cx<x+w){const bw=(50+r()*70)*sc,bh=(24+r()*60)*sc,dep=16*sc,c=['b1','b2','b3'][Math.floor(r()*3)];
        if(r()<.14){s+=tree(cx+bw/2,ry-4*sc,sc*1.2)+tree(cx+bw*.2,ry-2*sc,sc)}else{
        s+=`<rect x="${cx.toFixed(1)}" y="${(ry-bh-dep).toFixed(1)}" width="${bw.toFixed(1)}" height="${dep.toFixed(1)}" ${V('roofT')}/><rect x="${cx.toFixed(1)}" y="${(ry-bh).toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" ${V(c)}/>`;
        if(sc>.35)s+=wins(cx+2,ry-bh+3,bw-4,bh-5,r,Math.max(2,Math.round(bw/18)),Math.max(1,Math.round(bh/18)));
        if(r()<.2)s+=`<path d="M${cx.toFixed(1)} ${(ry-bh-dep).toFixed(1)} L${(cx+bw/2).toFixed(1)} ${(ry-bh-dep-bw*.22).toFixed(1)} L${(cx+bw).toFixed(1)} ${(ry-bh-dep).toFixed(1)}Z" ${V('roof')}/>`}
        cx+=bw+8*sc+r()*14*sc}}
    if(o.bank){const bx=x+w*o.bank,by=hz+(bot-hz)*.3;s+=`<g transform="translate(${bx|0} ${by|0}) scale(${top?.55:.8})"><rect x="-40" y="0" width="80" height="8" fill="#e6dfd2"/>${[0,1,2,3,4].map(i=>`<rect x="${-32+i*15}" y="-34" width="6" height="34" fill="#f6f2ea"/>`).join('')}<path d="M-42 -34 L0 -52 L42 -34Z" fill="#ece6da"/><rect x="-3" y="-66" width="2" height="14" fill="#ccc"/><rect x="-1" y="-66" width="12" height="7" fill="#2f9e5b"/></g>`}
    if(o.crane){const kx=x+w*o.crane,ky=hz+(bot-hz)*.18;s+=`<g transform="translate(${kx|0} ${ky|0}) scale(.6)" stroke="#f2b632" stroke-width="4" fill="none"><path d="M0 0 V-90 M-20 -86 H70 M60 -86 V-50"/></g>`}}
  return s+'</g>'}
function frame(x,y,w,h,c,t=16){return `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="none" stroke="${c}" stroke-width="${t}"/>`}
const lampBar=`<path d="M960 0 V22" stroke="#3a3f48" stroke-width="4"/><rect x="600" y="20" width="720" height="12" rx="6" fill="#f3ead8"/><rect x="600" y="30" width="720" height="5" rx="2" style="fill:var(--lamp)" filter="url(#soft2)"/>`;
const pendant=(lx,c)=>`<path d="M${lx} 0 V60" stroke="#2a1d14" stroke-width="3"/><path d="M${lx-26} 82 Q${lx} 50 ${lx+26} 82Z" fill="${c}"/><ellipse cx="${lx}" cy="86" rx="40" ry="16" style="fill:var(--lamp)" opacity=".7" filter="url(#soft2)"/>`;
const plant=(x,y,s=1,pot='#b8693e')=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M10 0 q-34 -34 -14 -84 q20 38 14 84z M14 0 q24 -52 54 -60 q-6 44 -54 60z M12 0 q-2 -50 16 -78 q10 40 -16 78z" fill="#3f8f5a"/><path d="M-12 -2 H38 L32 60 H-6Z" fill="${pot}"/><rect x="-14" y="-6" width="54" height="10" rx="3" fill="#000" opacity=".15"/></g>`;
const shelfJars=(x0,y0,cols)=>[0,1].map(r=>`<rect x="${x0}" y="${y0+r*120}" width="${cols*72+20}" height="12" style="fill:var(--acc2)"/>`+[...Array(cols)].map((_,k)=>`<g transform="translate(${x0+20+k*72} ${y0+r*120})"><rect x="0" y="-58" width="40" height="58" rx="6" fill="${['#c96f45','#e8d5b5','#6f8f6a','#d9a441','#9cb6c9'][(k+r)%5]}"/><rect x="6" y="-70" width="28" height="14" rx="4" style="fill:var(--acc2)" opacity=".75"/></g>`).join('')).join('');
const chartFrame=(x,y,w,h,line,acc)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="#f8f6f0"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="${acc}" stroke-width="6"/><g stroke="#d6d2c8" stroke-width="2">${[1,2,3].map(i=>`<path d="M${x+20} ${y+i*h/4} H${x+w-20}"/>`).join('')}</g><path d="${line}" fill="none" stroke="${acc}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- the rooms ---------- */
const ROOM={
 cafe(){ // Maple Court's corner café: big shop window onto the street, chalkboard with drawings, gold tiles
  return `<rect x="0" y="430" width="1600" height="210" style="fill:var(--wallB)"/><g stroke="#000" opacity=".07">${[...Array(40)].map((_,i)=>`<path d="M${i*40} 430 V640"/>`).join('')}<path d="M0 470 H1600 M0 510 H1600 M0 550 H1600 M0 590 H1600"/></g><rect x="0" y="424" width="1600" height="10" style="fill:var(--acc1)"/>
   ${view(900,60,640,420,'street',3,{tower:.7})}<path d="M1220 60 V480 M900 270 H1540" style="stroke:var(--acc2)" stroke-width="12"/>${frame(900,60,640,420,'var(--acc2)').replace('stroke="var(--acc2)"','style="stroke:var(--acc2)"')}
   <rect x="80" y="70" width="320" height="200" rx="8" style="fill:var(--acc2)"/><rect x="90" y="80" width="300" height="180" rx="4" fill="#2f3b35"/>
   <g fill="none" stroke="#f0ead8" stroke-width="4" stroke-linecap="round" opacity=".9"><path d="M120 120 h34 v26 q0 14 -17 14 q-17 0 -17 -14z M154 128 q12 0 12 10 q0 10 -12 10"/><path d="M120 200 q24 -26 48 0 q-10 8 -24 8 q-14 0 -24 -8z"/><path d="M200 132 h70 M200 150 h50 M200 206 h60"/></g><g fill="#f0ead8">${[132,150,206].map(y=>`<circle cx="${y===150?330:345}" cy="${y}" r="4"/><circle cx="${y===150?345:360}" cy="${y}" r="4"/>`).join('')}</g><path d="M120 236 h240" stroke="#d99a1e" stroke-width="4" stroke-dasharray="10 10"/>
   ${shelfJars(460,150,5)}${[300,700,1100,1400].map(x=>pendant(x,'#e0a95c')).join('')}${plant(520,500)}`},
 tower(){ // Meridian Tower meeting room: a glass wall high above the city
  return `${view(330,46,1240,440,'high',7,{bank:.42,crane:.86})}<path d="M640 46 V486 M950 46 V486 M1260 46 V486 M330 140 H1570" style="stroke:var(--acc2)" stroke-width="12"/><rect x="330" y="46" width="1240" height="440" fill="none" style="stroke:var(--acc2)" stroke-width="16"/>
   <rect x="330" y="480" width="1240" height="10" style="fill:var(--acc1)" opacity=".8"/><rect x="0" y="0" width="330" height="640" style="fill:var(--wallA)"/><rect x="300" y="0" width="14" height="640" style="fill:var(--acc1)"/>
   ${chartFrame(60,110,210,150,'M84 230 L126 214 L160 222 L196 176 L240 140','#0f9f8f')}${lampBar}`},
 top(){ // Meridian Tower top floor: floor-to-ceiling glass, the whole city far below, gold details
  return `${view(0,20,1600,490,'top',11,{bank:.4,crane:.82})}<g style="stroke:var(--acc1)" stroke-width="7" opacity=".9">${[0,1,2,3,4,5,6,7].map(k=>`<path d="M${k*228+4} 20 V510"/>`).join('')}</g><path d="M0 20 H1600 M0 510 H1600" style="stroke:var(--acc1)" stroke-width="10"/>
   <path d="M180 20 L520 510 M760 20 L1100 510" stroke="#fff" stroke-width="40" opacity=".05"/><rect x="0" y="0" width="1600" height="20" style="fill:var(--wallB)"/>${plant(1480,500,1,'#d9dde3')}`},
 depot(){ // the van depot sales floor: corrugated walls, coral roller door open to the yard, vans on show
  return `<g stroke="#000" opacity=".1">${[...Array(90)].map((_,i)=>`<path d="M${i*18} 0 V640"/>`).join('')}</g>
   ${view(1060,110,470,400,'street',5,{tower:.3})}<g>${[...Array(6)].map((_,i)=>`<rect x="1060" y="${70+i*10}" width="470" height="9" style="fill:var(--acc1)"/><rect x="1060" y="${78+i*10}" width="470" height="1" fill="#000" opacity=".2"/>`).join('')}</g>${frame(1060,70,470,440,'#3f454c',14)}
   <rect x="1040" y="56" width="510" height="16" fill="#3f454c"/>${[[340,'#f5f5f2'],[760,'#f5f5f2']].map(([vx,c])=>`<g transform="translate(${vx} 0)"><path d="M-150 440 V330 Q-150 300 -120 296 L40 296 Q80 298 100 340 L150 360 Q160 366 160 380 V440Z" fill="${c}"/><rect x="-150" y="392" width="310" height="14" style="fill:var(--acc1)"/><path d="M-130 312 H20 Q50 314 64 346 H-130Z" fill="#9cc7e8" opacity=".85"/><circle cx="-90" cy="444" r="26" fill="#1d2026"/><circle cx="-90" cy="444" r="11" fill="#9aa3ae"/><circle cx="100" cy="444" r="26" fill="#1d2026"/><circle cx="100" cy="444" r="11" fill="#9aa3ae"/></g>`).join('')}
   <g fill="#fff" opacity=".16">${[400,800].map(cx=>`<path d="M${cx-30} 0 L${cx+30} 0 L${cx+120} 480 L${cx-120} 480Z"/>`).join('')}</g>
   <rect x="440" y="18" width="420" height="46" rx="8" style="fill:var(--acc1)"/><g transform="translate(626 26)" fill="#fff"><path d="M0 8 h34 v22 h-34z M34 14 h12 l8 9 v7 h-20z"/><circle cx="8" cy="31" r="5" style="fill:var(--acc1)" stroke="#fff" stroke-width="3"/><circle cx="42" cy="31" r="5" style="fill:var(--acc1)" stroke="#fff" stroke-width="3"/></g>`},
 office(){ // Northgate Offices meeting room: a long window band behind coral fins
  return `${view(420,70,1080,370,'mid',9,{tower:.62})}<g style="fill:var(--acc1)">${[...Array(9)].map((_,i)=>`<rect x="${448+i*130}" y="70" width="20" height="370"/>`).join('')}</g><g fill="#000" style="opacity:var(--shade)">${[...Array(9)].map((_,i)=>`<rect x="${462+i*130}" y="70" width="6" height="370"/>`).join('')}</g>
   ${frame(420,70,1080,370,'#a3998a',14)}<rect x="410" y="436" width="1100" height="12" fill="#a3998a"/>
   <rect x="90" y="110" width="230" height="190" rx="4" fill="#f8f4ec"/><rect x="90" y="110" width="230" height="190" rx="4" fill="none" stroke="#5d6675" stroke-width="8"/><circle cx="170" cy="190" r="48" style="fill:var(--acc1)"/><rect x="200" y="150" width="90" height="110" fill="#2b8ea0" opacity=".85"/><path d="M110 280 L190 230 L300 280Z" fill="#e0b13a"/>
   ${plant(1530,500,1,'#5d6675')}${lampBar}`},
 foundry(){ // The Foundry co-working space: brick, a big arched steel window, whiteboard sketches, string lights
  const id='brk'+(++uid);
  return `<defs><pattern id="${id}" width="60" height="30" patternUnits="userSpaceOnUse"><rect width="60" height="30" style="fill:var(--wallA)"/><path d="M0 0 H60 M0 15 H60 M30 0 V15 M0 15 V30 M60 15 V30" stroke="#000" stroke-width="2" opacity=".18"/><rect x="2" y="2" width="26" height="11" fill="#fff" opacity=".04"/></pattern></defs><rect width="1600" height="640" fill="url(#${id})"/>
   <clipPath id="${id}a"><path d="M1060 520 V200 Q1060 40 1310 40 Q1560 40 1560 200 V520Z"/></clipPath><g clip-path="url(#${id}a)">${view(1060,40,500,480,'mid',13,{tower:.4})}</g>
   <g stroke="#2a2a30" stroke-width="10" fill="none"><path d="M1060 520 V200 Q1060 40 1310 40 Q1560 40 1560 200 V520Z"/><path d="M1185 60 V520 M1310 40 V520 M1435 60 V520 M1060 200 H1560 M1060 360 H1560" stroke-width="6"/></g>
   <rect x="520" y="80" width="440" height="230" rx="8" fill="#8f959c"/><rect x="530" y="90" width="420" height="210" rx="4" fill="#fbfbf8"/>
   <g fill="none" stroke="#2b4fae" stroke-width="4" stroke-linecap="round"><rect x="560" y="118" width="70" height="44" rx="6"/><rect x="680" y="118" width="70" height="44" rx="6"/><rect x="800" y="118" width="70" height="44" rx="6" stroke="#8b5cf6"/><path d="M632 140 h40 m-10 -8 l10 8 l-10 8 M752 140 h40 m-10 -8 l10 8 l-10 8"/></g>
   <path d="M570 280 L640 262 L710 268 L780 226 L850 196 L910 160" stroke="#2f8f5b" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="880" y="200" width="50" height="46" fill="#ffd966" transform="rotate(-4 905 223)"/><rect x="820" y="236" width="50" height="46" fill="#9fd8ff" transform="rotate(3 845 259)"/>
   <g transform="translate(250 190)"><circle r="70" style="fill:var(--acc1)" opacity=".35" filter="url(#soft)"/><path d="M-22 18 q-30 -30 -10 -60 q10 -14 32 -14 q22 0 32 14 q20 30 -10 60 v14 h-44z M-14 42 h28" fill="none" stroke="#c7b4ff" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></g>
   <path d="M0 30 Q400 110 800 44 T1600 34" stroke="#555" stroke-width="2.5" fill="none"/>${[...Array(18)].map((_,j)=>{const t=j/17,x=t*1600,y=t<=.5?(1-t*2)**2*30+2*(1-t*2)*(t*2)*110+(t*2)**2*44:(1-(t-.5)*2)**2*44+2*(1-(t-.5)*2)*((t-.5)*2)*(-24)+((t-.5)*2)**2*34;return `<circle cx="${x.toFixed(1)}" cy="${(y+10).toFixed(1)}" r="6" fill="#fff1c2"/><circle cx="${x.toFixed(1)}" cy="${(y+10).toFixed(1)}" r="14" fill="#ffe08a" style="opacity:var(--moonO)" opacity=".5" filter="url(#soft2)"/>`}).join('')}
   ${plant(980,500,.9,'#3a2f2a')}`},
 street(){ // Market Street: your café, looking across the street at the rival café
  return `<rect x="0" y="430" width="1600" height="210" style="fill:var(--acc2)" opacity=".9"/><rect x="0" y="424" width="1600" height="10" style="fill:var(--acc1)"/>
   ${view(760,60,800,420,'street',21,{rival:'#2b8ea0',rivalAt:.18,tower:.85})}<path d="M1160 60 V480" style="stroke:var(--acc2)" stroke-width="12"/><rect x="760" y="60" width="800" height="420" fill="none" style="stroke:var(--acc2)" stroke-width="16"/>
   <rect x="760" y="60" width="800" height="34" style="fill:var(--acc1)"/>${[...Array(10)].map((_,i)=>`<rect x="${760+i*80}" y="60" width="40" height="34" fill="#fff" opacity=".85"/>`).join('')}
   <rect x="70" y="190" width="380" height="14" style="fill:var(--acc2)"/><g transform="translate(110 96)"><rect x="0" y="0" width="150" height="94" rx="10" fill="#c9cdd2"/><rect x="0" y="0" width="150" height="20" rx="8" fill="#9aa3ac"/><rect x="24" y="40" width="22" height="30" rx="4" fill="#3a3f48"/><rect x="104" y="40" width="22" height="30" rx="4" fill="#3a3f48"/><circle cx="75" cy="52" r="14" style="fill:var(--acc1)"/></g>
   ${[300,340,380].map((x,i)=>`<rect x="${x}" y="${150+i%2*6}" width="28" height="${40-i%2*6}" rx="4" fill="#f4f4f2"/>`).join('')}
   <rect x="70" y="290" width="380" height="14" style="fill:var(--acc2)"/>${[0,1,2,3,4].map(k=>`<rect x="${92+k*72}" y="236" width="40" height="54" rx="6" fill="${['#f08a24','#e8d5b5','#6f8f6a','#d9a441','#c96f45'][k]}"/>`).join('')}
   ${[220,560].map(x=>pendant(x,'#f08a24')).join('')}`},
 bank(){ // the Central Bank, an adviser's office: marble, pilasters, a tall arched window, a rates chart
  const id='arc'+(++uid);
  return `<g stroke="#fff" stroke-width="3" opacity=".25" fill="none"><path d="M60 80 q80 60 40 160 q-30 70 50 140 M1300 40 q-60 90 20 170 q70 70 10 200 M720 520 q60 -40 140 -10"/></g><rect x="0" y="0" width="1600" height="34" style="fill:var(--wallB)"/><rect x="0" y="30" width="1600" height="8" fill="#000" opacity=".08"/>
   <clipPath id="${id}"><path d="M560 500 V170 Q560 60 780 60 Q1000 60 1000 170 V500Z"/></clipPath><g clip-path="url(#${id})">${view(560,60,440,440,'mid',17,{tower:.7})}</g>
   <g stroke="#3d4a3f" fill="none"><path d="M560 500 V170 Q560 60 780 60 Q1000 60 1000 170 V500Z" stroke-width="14"/><path d="M780 60 V500 M560 260 H1000" stroke-width="7"/></g>
   ${[450,1070].map(x=>`<rect x="${x}" y="38" width="64" height="600" style="fill:var(--pil);stroke:var(--pilE)" stroke-width="4"/><g stroke="#000" opacity=".08" stroke-width="3">${[14,28,42,56].map(d=>`<path d="M${x+d-3} 60 V620"/>`).join('')}</g><rect x="${x-8}" y="38" width="80" height="26" style="fill:var(--pilE)"/>`).join('')}
   ${chartFrame(90,110,280,190,'M114 270 L160 270 L160 240 L210 240 L210 210 L270 210 L270 170 L340 170','#2f9e5b')}
   <g transform="translate(1400 140)"><circle r="56" fill="#f8f6f0" stroke="#3d4a3f" stroke-width="8"/><path d="M0 0 V-36 M0 0 L26 14" stroke="#3d4a3f" stroke-width="6" stroke-linecap="round"/><circle r="5" fill="#2f9e5b"/></g>${lampBar}`}};

self.Rooms={
  sets:Object.keys(ROOM),
  bg(set){uid=0;return (ROOM[set]||ROOM.tower)()},
  vars,
  props(set,m,hand){if(set!=='cafe'&&set!=='street')return '';const x=(m&&m.x||640)+50;return `<g transform="translate(${x} -22)"><rect x="0" y="540" width="34" height="38" rx="6" fill="#f4f4f2"/><rect x="0" y="552" width="34" height="6" fill="${set==='street'?'#f08a24':'#c96f45'}" opacity=".8"/><path d="M34 548 q14 0 14 12 q0 12 -14 12" stroke="#f4f4f2" stroke-width="6" fill="none"/><g fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"><path class="steam" d="M10 532 q-6 -10 0 -20 q6 -10 0 -20"/><path class="steam" style="animation-delay:1.4s" d="M24 532 q-6 -10 0 -20 q6 -10 0 -20"/></g></g>${m?hand(m.id,x+4,540,1):''}`}
};
})();
