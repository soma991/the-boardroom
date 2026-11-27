/* The Boardroom — "City of Deals" (stage 1): the 3D city map, flyover intros and the mini-map.
   Built from simple shapes in code with three.js r159 (three.min.js, MIT licence), loaded on demand.
   Everything the player reads is HTML in the game's fonts; no text is drawn into the 3D scene. */
(function(){
'use strict';

/* ---------- words (all five languages) ---------- */
const CS={
en:{cMission:'Mission',cSkip:'Tap to skip',cFly:'Flyover intros',cOn:'On',cOff:'Off',cList:'Show as a list',cMap:'Show the city map',pickMap:'Or tap a building on the map. Each subject builds on the one before.',cHere:'You are here',cCity:'City map',cLoad:'Building the city…',cNext:'Next',cHint:'Drag to move around, pinch or scroll to zoom.',
 bn:{pf:'Maple Court',inv:'Meridian Tower',neg:'The van depot',hr:'Northgate Offices',ent:'The Foundry',str:'Market Street',eco:'The Central Bank',home:'Your home',top:'Meridian Tower, top floors'}},
pt:{cMission:'Missão',cSkip:'Toque para pular',cFly:'Voo de abertura',cOn:'Ligado',cOff:'Desligado',cList:'Ver em lista',cMap:'Ver o mapa da cidade',pickMap:'Ou toque em um prédio no mapa. Cada tema se apoia no anterior.',cHere:'Você está aqui',cCity:'Mapa da cidade',cLoad:'Construindo a cidade…',cNext:'Próximo',cHint:'Arraste para se mover, use pinça ou role para dar zoom.',
 bn:{pf:'Residencial Bordo',inv:'Torre Meridian',neg:'O depósito de vans',hr:'Escritórios Northgate',ent:'A Fundição',str:'Rua do Mercado',eco:'O Banco Central',home:'Sua casa',top:'Torre Meridian, andares de cima'}},
es:{cMission:'Misión',cSkip:'Toque para saltar',cFly:'Vuelo de entrada',cOn:'Activado',cOff:'Desactivado',cList:'Ver en lista',cMap:'Ver el mapa de la ciudad',pickMap:'O toque un edificio en el mapa. Cada tema se apoya en el anterior.',cHere:'Usted está aquí',cCity:'Mapa de la ciudad',cLoad:'Construyendo la ciudad…',cNext:'Siguiente',cHint:'Arrastre para moverse; pellizque o use la rueda para hacer zoom.',
 bn:{pf:'Residencial Arce',inv:'Torre Meridian',neg:'El depósito de furgonetas',hr:'Oficinas Northgate',ent:'La Fundición',str:'Calle del Mercado',eco:'El Banco Central',home:'Su casa',top:'Torre Meridian, plantas altas'}},
fr:{cMission:'Mission',cSkip:'Touchez pour passer',cFly:'Survol d’introduction',cOn:'Activé',cOff:'Désactivé',cList:'Voir en liste',cMap:'Voir le plan de la ville',pickMap:'Ou touchez un bâtiment sur le plan. Chaque thème s’appuie sur le précédent.',cHere:'Vous êtes ici',cCity:'Plan de la ville',cLoad:'Construction de la ville…',cNext:'Suivant',cHint:'Faites glisser pour vous déplacer ; pincez ou faites défiler pour zoomer.',
 bn:{pf:'Résidence des Érables',inv:'Tour Meridian',neg:'Le dépôt de fourgons',hr:'Bureaux Northgate',ent:'La Fonderie',str:'Rue du Marché',eco:'La Banque centrale',home:'Chez vous',top:'Tour Meridian, étages supérieurs'}},
de:{cMission:'Mission',cSkip:'Tippen zum Überspringen',cFly:'Anflug zu Beginn',cOn:'An',cOff:'Aus',cList:'Als Liste zeigen',cMap:'Stadtplan zeigen',pickMap:'Oder tippen Sie auf ein Gebäude im Stadtplan. Jedes Thema baut auf dem vorherigen auf.',cHere:'Sie sind hier',cCity:'Stadtplan',cLoad:'Die Stadt wird gebaut …',cNext:'Als Nächstes',cHint:'Ziehen zum Bewegen, mit zwei Fingern oder dem Mausrad zoomen.',
 bn:{pf:'Ahornhof',inv:'Meridian Tower',neg:'Das Transporterdepot',hr:'Bürohaus Northgate',ent:'Die Gießerei',str:'Marktstraße',eco:'Die Zentralbank',home:'Ihr Zuhause',top:'Meridian Tower, obere Etagen'}}};
try{for(const k in CS)if(typeof UI!=='undefined'&&UI[k])Object.assign(UI[k],CS[k])}catch(e){}

/* ---------- the city plan (shared by the 3D map and the mini-map) ---------- */
const DCOL={pf:'#d99a1e',inv:'#0f9f8f',neg:'#ef6a55',ent:'#8b5cf6',str:'#f08a24',eco:'#2f9e5b',home:'#c98b5a'};
// landmark spots: block centres on an 18-unit grid (roads run on the lines between blocks)
const LM={pf:[-36,9],inv:[0,-27],neg:[-54,-27],hr:[-18,-45],ent:[36,-27],str:[45,9],eco:[0,9],home:[-54,45]};
const PIN_H={pf:16,inv:50,neg:11,ent:17,str:13,eco:17,home:11};
const RESERVED=new Set(['-36,9','0,-27','-54,-27','-18,-45','36,-27','36,9','54,9','0,9','-54,45','0,27','18,27','54,45']);
// where each level's flyover ends: [camera position, look-at point]
// where each level's flyover ends: look-at point, direction of the camera from it (degrees, 0 = south), distance, camera height
const END={pf:[-36,7,9,35,34,18],inv:[0,20,-27,25,46,18],top:[0,38,-27,30,34,42],neg:[-54,3,-27,30,28,14],hr:[-18,11,-45,30,32,18],
 ent:[36,6,-27,-30,30,16],str:[45,5,9,0,26,10],eco:[0,7,9,0,30,14],home:[-54,3,45,40,24,10]};
const ARC={pf:30,inv:40,top:65,neg:40,hr:35,ent:30,str:8,eco:22,home:30};
const LMH={pf:19,inv:47,neg:8,hr:25,ent:17,str:12,eco:14,home:9};
function clearAt(x,z){let m=0;for(const f of FILL)if(Math.abs(f.x-x)<f.w/2+5&&Math.abs(f.z-z)<f.d/2+5)m=Math.max(m,f.h+2);for(const k in LMH){const p=LM[k];if(Math.hypot(p[0]-x,p[1]-z)<13)m=Math.max(m,LMH[k])}return m}
const spotFor=lv=>lv.id==='n2'?'hr':(lv.id==='i4'||lv.id==='i5')?'top':lv.sub;
const ROADS=[-63,-45,-27,-9,9,27,45,63];
const BLOCKS=[];for(const x of [-54,-36,-18,0,18,36,54])for(const z of [-45,-27,-9,9,27,45])BLOCKS.push([x,z]);

function rng(seed){let a=(seed>>>0)||1;return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}

/* ---------- mini-map (flat SVG, no 3D needed) ---------- */
function miniSvg(spot){const sp=spot==='top'?'inv':spot,p=LM[sp==='hr'?'hr':sp]||LM.eco,col=DCOL[sp==='hr'?'neg':sp]||'#fff';
  let s=`<svg viewBox='-66 -58 132 132' width='100%' height='100%' aria-hidden='true'><rect x='-66' y='-58' width='132' height='132' fill='#d8ccb4'/><rect x='-66' y='56' width='132' height='14' fill='#5f9cc4'/>`;
  for(const [x,z] of BLOCKS)s+=`<rect x='${x-7}' y='${z-7}' width='14' height='14' rx='1.5' fill='${RESERVED.has(x+','+z)?'#bfd49a':'#efe6d2'}'/>`;
  for(const k in LM){const [x,z]=LM[k];s+=`<rect x='${x-5}' y='${z-5}' width='10' height='10' rx='2' fill='${DCOL[k==='hr'?'neg':k]}' opacity='.9'/>`}
  return s+`<circle cx='${p[0]}' cy='${p[1]}' r='15' fill='${col}' opacity='.25'/><circle cx='${p[0]}' cy='${p[1]}' r='7' fill='#fff' stroke='${col}' stroke-width='4'/></svg>`}

/* ---------- state ---------- */
const C={ok:null,booting:false,dark:false,lang:'en',items:[],focus:null,api:null,host:null,pins:null,flying:false,waiters:[]};
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let T,renderer,scene,cam,sun,hemi,skyTex,skyCanvas,winMats=[],nightMats=[],landmarks={},cars,clouds,water,roadMat,dirty=true,raf=0;
const view={tx:0,tz:-4,r:0,tw:null,insL:0,insB:0,auto:true};let floodMats=[],fogBase=[190,480];

function boot(api){C.api=api;if(C.booting||C.ok!==null)return;C.booting=true;
  const go=()=>{try{build();C.ok=true}catch(e){console.warn('City off:',e);C.ok=false}C.booting=false;for(const f of C.waiters.splice(0))f(C.ok)};
  if(self.THREE){go();return}
  const s=document.createElement('script');s.src='three.min.js';s.onload=go;s.onerror=()=>{C.ok=false;C.booting=false;for(const f of C.waiters.splice(0))f(false)};document.head.appendChild(s)}
function ready(f){if(C.ok!==null&&!C.booting)f(C.ok);else C.waiters.push(f)}

/* ---------- building blocks ---------- */
const M={};
function mat(c,o={}){const k=c+JSON.stringify(o);return M[k]||(M[k]=new T.MeshStandardMaterial({color:c,roughness:o.r??.86,metalness:o.m??0,flatShading:true,transparent:!!o.op,opacity:o.op??1,emissive:o.e||0x000000,emissiveIntensity:o.ei??0}))}
function box(g,w,h,d,c,x,y,z,o){const m=new T.Mesh(new T.BoxGeometry(w,h,d),typeof c==='string'||typeof c==='number'?mat(c,o):c);m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function cyl(g,r,h,c,x,y,z,seg=10,o){const m=new T.Mesh(new T.CylinderGeometry(r,r,h,seg),mat(c,o));m.position.set(x,y+h/2,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function prism(g,w,h,d,c,x,y,z,rotY=0){const s=new T.Shape();s.moveTo(-w/2,0);s.lineTo(w/2,0);s.lineTo(0,h);s.lineTo(-w/2,0);
  const geo=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false});geo.translate(0,0,-d/2);const m=new T.Mesh(geo,mat(c));m.position.set(x,y,z);m.rotation.y=rotY;m.castShadow=true;m.receiveShadow=true;g.add(m);return m}
function windowTex(lit,seed){const cv=document.createElement('canvas');cv.width=cv.height=128;const x=cv.getContext('2d'),r=rng(seed);
  x.fillStyle=lit?'#000':'#fff';x.fillRect(0,0,128,128);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){const on=r()<.55;x.fillStyle=lit?(on?(r()<.7?'#ffd58a':'#ffe9c2'):'#000'):'#7d8898';x.fillRect(i*32+8,j*32+9,16,15)}
  const t=new T.CanvasTexture(cv);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=lit?T.SRGBColorSpace:T.NoColorSpace;return t}
function wallMat(c,w,h,seed=1){const t=windowTex(false,seed),e=windowTex(true,seed+5);for(const x of [t,e])x.repeat.set(Math.max(1,Math.round(w/6)),Math.max(1,Math.round(h/6)));
  const m=new T.MeshStandardMaterial({color:c,roughness:.88,flatShading:true,map:t,emissive:0xffffff,emissiveMap:e,emissiveIntensity:0});nightMats.push(m);return m}

let _lamp=null;function lampMat(){if(!_lamp){_lamp=new T.MeshStandardMaterial({color:'#fff3d0',emissive:'#ffd58a',emissiveIntensity:0,flatShading:true});nightMats.push(_lamp)}return _lamp}
/* ---------- landmarks ---------- */
const LMB={
pf(g){ // Maple Court: U-shaped apartment block with terracotta roofs, gold balconies, a bank branch on the corner
  const wm=wallMat('#f1e3c6',12,15,3);box(g,12,15,4,wm,-1,0,-4);box(g,4,15,9,wm,-5,0,1.5);box(g,4,15,9,wm,3,0,1.5);
  prism(g,4.8,3,9.6,'#c9663f',-5,15,1.5);prism(g,4.8,3,9.6,'#c9663f',3,15,1.5);prism(g,4.8,3,12.6,'#c9663f',-1,15,-4,Math.PI/2);
  for(let f=1;f<5;f++){box(g,4.6,.35,1.2,DCOL.pf,-5,f*3,6.4);box(g,4.6,.35,1.2,DCOL.pf,3,f*3,6.4)}
  box(g,5,5,5,'#e8dcc8',5.2,0,-5.5).position.x=5.5;box(g,5.4,.8,5.4,DCOL.pf,5.5,5,-5.5);box(g,2,2.6,.3,'#2d3a4a',5.5,0,-2.9);
  box(g,3,.3,3,'#8fb35a',-1,0,2);for(const a of [-5,3])box(g,1.4,2.4,.2,'#5a3a28',a,0,6.05);box(g,.8,2,.8,'#a0503a',-5,16.2,0);box(g,.8,2,.8,'#a0503a',3,16.2,3);box(g,12,.4,.6,DCOL.pf,-1,3,-1.6);
  for(const a of [4,7])cyl(g,.22,4.6,'#f6f2ea',a,0,-2.7,8);const coin=cyl(g,.9,.2,'#e0b13a',5.5,3.2,-2.85,16);coin.rotation.x=Math.PI/2;box(g,.4,.06,.05,'#8a6a1a',5.5,3.62,-2.72)},
inv(g){ // Meridian Tower: glass tower on a stone podium, gold crown that glows at night
  box(g,16,6,14,'#d9d2c3',0,0,0);box(g,6,3.6,.4,'#1f3a44',0,0,7.1);
  const gl=new T.MeshStandardMaterial({color:'#5fb8b0',roughness:.25,metalness:.35,flatShading:true,emissive:'#ffd58a',emissiveMap:windowTex(true,9),emissiveIntensity:0});gl.emissiveMap.repeat.set(2,6);nightMats.push(gl);
  box(g,10,32,10,gl,0,6,0);for(let f=0;f<8;f++)box(g,10.3,.35,10.3,'#e9f3f1',0,8+f*4,0);
  box(g,7.6,6,7.6,gl,0,38,0);const cr=box(g,8,1,8,DCOL.pf,0,44,0);cr.material=new T.MeshStandardMaterial({color:'#e0b13a',roughness:.4,metalness:.3,flatShading:true,emissive:'#ffbf40',emissiveIntensity:0});nightMats.push(cr.material);
  cyl(g,.25,6,'#e9f3f1',0,45,0,6);cyl(g,.1,4,'#cfd8d8',2.6,45,2.4,5);cyl(g,.1,3,'#cfd8d8',-2.6,45,-2.2,5);box(g,16.06,1.8,14.06,'#2d4a52',0,2,0);
  box(g,8,.4,3,'#e9f3f1',0,4,8.5);for(const a of [-3.6,3.6])box(g,.3,4,.3,'#e9f3f1',a,0,9.8);cyl(g,1.1,3.2,'#9fd3d6',0,0,7.6,12);for(const a of [-6,6]){box(g,2,.8,1.2,'#8a8a7a',a,0,9.2);const t=new T.Mesh(new T.IcosahedronGeometry(1,0),mat('#4f8a3c'));t.position.set(a,2,9.2);t.castShadow=true;g.add(t)}for(const s of [-1,1])box(g,.6,32,.6,DCOL.inv,s*5.05,6,5.05);},
neg(g){ // the van depot: glass showroom with a coral roof, workshop with a curved roof and roller doors, forecourt of vans, pylon sign, flags
  const van=(x,z,ry=0)=>{const v=new T.Group();box(v,1.8,1.8,3.6,'#f5f5f2',0,.35,0);box(v,1.82,.35,3.62,DCOL.neg,0,1,0);box(v,1.6,.75,.1,'#2d3a4a',0,1.3,1.82);for(const a of [-1,1])for(const b of [-1.1,1.1]){const w=cyl(v,.38,.3,'#1d2026',a*.92,.2,b,8);w.rotation.z=Math.PI/2}v.position.set(x,0,z);v.rotation.y=ry;g.add(v)};
  box(g,13,5.5,6,'#d3d8dd',0,0,-3.6);const roof=cyl(g,3.05,13.2,'#9aa3ac',0,0,-3.6,14);roof.rotation.z=Math.PI/2;roof.position.y=5.5;roof.scale.set(.5,1,1);
  for(let i=0;i<3;i++){box(g,3,3.8,.15,DCOL.neg,-4.2+i*4.2,0,-.5);for(let k=1;k<5;k++)box(g,3,.06,.17,'#c4513f',-4.2+i*4.2,k*.75,-.5)}
  box(g,14,.12,7.2,'#a3a9b0',0,0,3.4);for(let i=0;i<4;i++)box(g,.12,.13,3,'#ffffff',1.2+i*1.9,0,3.6);
  const glass=new T.MeshStandardMaterial({color:'#9fd3d6',roughness:.15,metalness:.2,transparent:true,opacity:.5,emissive:'#ffd58a',emissiveIntensity:0});nightMats.push(glass);
  box(g,6,3.8,4.6,glass,-3.6,0,3.4);for(const [a,b] of [[-6.5,1.2],[-.7,1.2],[-6.5,5.6],[-.7,5.6]])box(g,.25,3.8,.25,'#f4f4f2',a,0,b);box(g,7.2,.5,5.8,DCOL.neg,-3.6,3.8,3.4);
  van(-3.6,3.4,Math.PI/2);van(1.8,3.9);van(3.7,3.9);van(5.6,3.9);
  box(g,.4,7.4,.4,'#3f454c',6.4,0,6.4);box(g,2.8,2.6,.3,DCOL.neg,6.4,5.6,6.4);box(g,1.3,.75,.06,'#ffffff',6.2,6.6,6.6);box(g,.55,.5,.06,'#ffffff',6.95,6.6,6.6);for(const a of [5.9,6.8])cyl(g,.18,.06,'#ffffff',a,6.42,6.62,8).rotation.x=Math.PI/2;
  for(let i=0;i<3;i++){cyl(g,.07,5.5,'#e9e9e9',-6.5,0,-.6-i*1.6,6);box(g,1,.6,.04,i%2?'#ffffff':DCOL.neg,-6,4.8,-.6-i*1.6)}},
hr(g){ // Northgate Offices: cream office tower with coral fins
  const wm=wallMat('#efe4d0',10,22,13);box(g,10,22,10,wm,0,0,0);for(let i=0;i<5;i++)box(g,.5,22,.9,DCOL.neg,-4+i*2,0,5.1);box(g,10.4,1,10.4,'#d7c9b0',0,22,0);box(g,3,1.5,3,'#9aa3ac',2,23,-2);box(g,10.1,3,10.1,'#2d4a52',0,0,0);box(g,5,.35,2.6,DCOL.neg,0,3.2,6.2);for(const [a,b] of [[-3,2],[-2,-3]])box(g,1.5,1,1.5,'#d5d8dc',a,23,b)},
ent(g){ // The Foundry: brick warehouse with a sawtooth roof, tall chimney, violet doors and picnic tables
  const wm=wallMat('#b8644a',14,8,21);box(g,14,8,11,wm,0,0,-1);for(let i=0;i<4;i++){const p=prism(g,3.5,2.4,11.2,'#7a4436',-5.25+i*3.5,8,-1);p.scale.x=1}
  cyl(g,.9,16,'#9b5340',5.5,0,-5,8);box(g,2.6,.6,2.6,'#5d3328',5.5,16,-5).scale.set(.8,1,.8);
  for(let i=0;i<3;i++)box(g,2.2,3.4,.3,DCOL.ent,-4.4+i*4.4,0,4.6);for(let i=0;i<2;i++){box(g,2.4,.25,1.2,'#c89a62',-3+i*6,1,6.2);box(g,2.4,.15,.4,'#a47b48',-3+i*6,.5,6.9)}
  for(let i=0;i<3;i++)box(g,2.4,2.2,.15,'#2a2a30',-4.4+i*4.4,4.3,4.56);const neon=new T.MeshStandardMaterial({color:'#b79cff',emissive:'#8b5cf6',emissiveIntensity:0,flatShading:true});nightMats.push(neon);box(g,7,.5,.2,neon,0,7.2,4.6);
  for(let i=0;i<4;i++){const sp=box(g,2.6,.12,3.4,'#23395b',-4.5+i*3,9.2,-1);sp.rotation.x=-.45}for(let i=0;i<4;i++)box(g,.08,.9,1,'#555',-5.5+i*.7,0,7.6)},
str(g){ // Market Street: two rival cafés facing each other across the street, striped awnings and tables
  for(const s of [-1,1]){const c=s<0?DCOL.str:'#2b8ea0',x=s*6.2;box(g,4.6,9,12,wallMat(s<0?'#f2dfc0':'#e7d4c6',12,9,30+s),x,0,0);prism(g,5,2.4,12.4,'#c9663f',x,9,0);
   for(let k=0;k<3;k++){const a=box(g,1.6,.25,3.6,k%2?'#ffffff':c,x-s*3.1,3.2,-3.6+k*3.6);a.rotation.z=s*.35}
   for(let k=0;k<2;k++){cyl(g,.55,.9,'#ffffff',x-s*5.6,0,-2.5+k*5,8);cyl(g,.05,2,'#666',x-s*5.6,.9,-2.5+k*5,4);const u=new T.Mesh(new T.ConeGeometry(1.4,.7,8),mat(c));u.position.set(x-s*5.6,3.1,-2.5+k*5);u.castShadow=true;g.add(u)}
   box(g,.15,2.6,9,'#2a3440',x-s*2.35,.6,0);for(let k=0;k<4;k++)box(g,.5,.9,.5,'#3d4452',x-s*(5.6+(k%2?.9:-.9)),0,-2.5+Math.floor(k/2)*5);box(g,.15,1.2,1.6,c,x-s*2.6,6.5,3)}},
eco(g){ // the central bank: stone steps, columns, pediment, green flag
  box(g,16,1.2,12,'#e6dfd2',0,0,0);box(g,14,.6,11,'#ddd5c6',0,1.2,-.3);box(g,13,9,7.5,'#ece6da',0,1.8,-2);
  for(let i=0;i<6;i++)cyl(g,.55,7,'#f6f2ea',-5.5+i*2.2,1.8,3.2,10);box(g,13.2,1.1,9,'#e2dbcc',0,8.8,-.6);prism(g,13.4,2.6,9.2,'#ece6da',0,9.9,-.6);
  box(g,3,3,.3,'#4a5560',0,1.8,1.9);cyl(g,.12,7,'#cfcfcf',-6.6,12.5,-2,5);box(g,2.4,1.4,.1,DCOL.eco,-5.3,17.6,-2);for(const a of [-3.3,3.3])box(g,.9,3.2,.06,DCOL.eco,a,4.6,3.9);for(const a of [-7.4,7.4]){cyl(g,.12,3.6,'#3d4452',a,0,5.2,6);const lh=box(g,.7,.4,.7,'#ffe9b0',a,3.6,5.2);lh.material=lampMat()}},
home(g){ // your home: small house, garden, fence, tree
  box(g,7,4.5,6,wallMat('#f3e6cf',7,4.5,40),0,0,0);prism(g,7.6,3,6.6,'#b5523b',0,4.5,0,Math.PI/2).scale.set(1,1,1);box(g,1.4,2.4,.2,DCOL.home,0,0,3.05);
  box(g,1,2.5,1,'#b5523b',2.2,5,-1);box(g,12,.3,12,'#8fb35a',0,0,0).position.y=.05;for(let i=-5;i<=5;i+=1.25)box(g,.15,.9,.15,'#fff',i,0,5.8);for(const a of [-2.2,2.2])box(g,1.4,1.2,.1,'#2a3440',a,1.6,3.06);for(let i=0;i<8;i++)box(g,.35,.35,.35,['#f2b632','#ef6a55','#ffffff','#c77dff'][i%4],-4.5+i*.6,.3,4.6);box(g,.3,1,.3,'#3d4452',4.5,0,5.2)}};

/* ---------- build the whole city ---------- */
function build(){T=self.THREE;
  const cv=document.createElement('canvas');renderer=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
  renderer.setPixelRatio(Math.min(devicePixelRatio||1,innerWidth<700?1.75:2));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;cv.className='ccanvas';
  scene=new T.Scene();cam=new T.PerspectiveCamera(38,1,.5,1400);
  skyCanvas=document.createElement('canvas');skyCanvas.width=4;skyCanvas.height=256;skyTex=new T.CanvasTexture(skyCanvas);skyTex.colorSpace=T.SRGBColorSpace;scene.background=skyTex;scene.fog=new T.Fog(0xffffff,220,560);
  hemi=new T.HemisphereLight(0xbfd6ff,0xd8b48a,1);scene.add(hemi);
  sun=new T.DirectionalLight(0xffd9a8,2.4);sun.castShadow=true;const sz=innerWidth<700?1024:2048;sun.shadow.mapSize.set(sz,sz);
  Object.assign(sun.shadow.camera,{left:-95,right:95,top:95,bottom:-95,near:10,far:420});sun.shadow.bias=-.0006;sun.shadow.normalBias=.4;scene.add(sun,sun.target);
  // ground, river, far bank
  const gnd=new T.Mesh(new T.PlaneGeometry(700,700),mat('#d6cab2'));gnd.rotation.x=-Math.PI/2;gnd.receiveShadow=true;scene.add(gnd);
  const bank=new T.Mesh(new T.PlaneGeometry(700,300),mat('#9fbb6c'));bank.rotation.x=-Math.PI/2;bank.position.set(0,.02,220);bank.receiveShadow=true;scene.add(bank);
  water=new T.Mesh(new T.PlaneGeometry(700,14),new T.MeshStandardMaterial({color:'#5f9cc4',roughness:.3,metalness:.1}));water.rotation.x=-Math.PI/2;water.position.set(0,.06,63);scene.add(water);
  const g0=new T.Group();scene.add(g0);
  box(g0,6,.8,18,'#cfc6b6',9,1,63);for(const s of [-1,1])box(g0,.3,.9,18,'#efe9dd',9+s*2.9,1.8,63);
  for(let b=0;b<2;b++){const bt=new T.Group();box(bt,2.2,.9,5,'#f4f1ea',0,0,0);box(bt,1.6,.9,2,DCOL.ent,0,.9,-.6);bt.position.set(-30+b*62,.1,61+b*3);scene.add(bt)}
  // roads
  roadMat=new T.MeshStandardMaterial({color:'#7a8292',roughness:.92});
  for(const x of ROADS){const r=new T.Mesh(new T.PlaneGeometry(4,124),roadMat);r.rotation.x=-Math.PI/2;r.position.set(x,.03,0);r.receiveShadow=true;scene.add(r)}
  for(const z of [-54,-36,-18,0,18,36,54]){const r=new T.Mesh(new T.PlaneGeometry(130,4),roadMat);r.rotation.x=-Math.PI/2;r.position.set(0,.035,z);r.receiveShadow=true;scene.add(r)}
  const quay=new T.Mesh(new T.PlaneGeometry(130,3),mat('#cbbfa6'));quay.rotation.x=-Math.PI/2;quay.position.set(0,.04,57.5);scene.add(quay);
  // blocks: pavement slabs, parks, plaza
  const r=rng(2026),slab=mat('#e8dfcb'),park=mat('#93b45f');
  const treeSpots=[];
  for(const [x,z] of BLOCKS){const k=x+','+z,isPark=k==='18,27'||k==='-54,45',isPlaza=k==='0,27';
    const s=new T.Mesh(new T.BoxGeometry(14,.3,14),isPark?park:isPlaza?mat('#efe7d6'):slab);s.position.set(x,.15,z);s.receiveShadow=true;scene.add(s);
    if(isPark){for(let i=0;i<9;i++)treeSpots.push([x-5+r()*10,z-5+r()*10,.8+r()*.6])}
    if(isPlaza){cyl(g0,3,.8,'#ddd4c2',0,.3,27,16);const w=new T.Mesh(new T.CylinderGeometry(2.4,2.4,.2,16),water.material);w.position.set(0,1.05,27);scene.add(w);cyl(g0,.3,2.4,'#eee',0,.3,27,8);
      for(const [a,b] of [[-5,-5],[5,-5],[-5,5],[5,5]])treeSpots.push([a,27+b,.7])}
    if(k==='54,45'){ // construction lot with a crane: more of the city is coming
      box(g0,10,.2,10,'#c9b48a',54,.3,45);const cr=new T.Group();box(cr,.8,26,.8,'#f2b632',0,0,0);box(cr,18,.6,.6,'#f2b632',4,26,0);box(cr,2,1.5,2,'#555',-4,24.5,0);cyl(cr,.05,8,'#333',10,18,0,4);cr.position.set(52,.3,47);scene.add(cr);
      box(g0,6,6,6,'#d8d2c6',56,.3,42).material=mat('#d8d2c6',{op:.85});}
    if(!RESERVED.has(k))fill(x,z,r);
    treeSpots.push([x-7.6,z+7.6,.55],[x+7.6,z-7.6,.55]);}
  for(let i=0;i<30;i++)treeSpots.push([-66+i*4.6+r()*2,72+r()*20,.9+r()*.8]);
  for(let gx=-176;gx<=176;gx+=10)for(let gz=78;gz<=190;gz+=10){const u=r();if(u<.22)FILL.push({sub:true,x:gx+r()*3,z:gz+r()*3,w:5+r()*3,d:5+r()*3,h:3+Math.floor(r()*2)*1.5,c:['#efe2c8','#e6cfa6','#d48c66','#f2d7b5'][Math.floor(r()*4)],tank:false});else if(u<.62)for(let i=0;i<2;i++)treeSpots.push([gx-3+r()*6,gz-3+r()*6,.8+r()*.7])}
  {const hm=mat('#8fae6a');for(let i=0;i<18;i++){const a=i/18*Math.PI*2+r()*.2,R=340+r()*90,hl=new T.Mesh(new T.IcosahedronGeometry(60+r()*50,1),hm);hl.position.set(Math.sin(a)*R,-8,Math.cos(a)*R);hl.scale.y=.28+r()*.2;scene.add(hl)}}
  for(let i=0;i<26;i++)treeSpots.push([-64+i*5+r(),55.5,.55]);
  for(let gx=-176;gx<=176;gx+=11)for(let gz=-180;gz<=50;gz+=11){if(Math.abs(gx)<70&&gz>-62)continue;const u=r()*(Math.hypot(gx,gz)>130?1.25:1);
    if(u<.45)FILL.push({sub:true,x:gx+r()*3,z:gz+r()*3,w:5+r()*3,d:5+r()*3,h:3+Math.floor(r()*3)*1.5,c:['#efe2c8','#e6cfa6','#d48c66','#cfcac1','#f2d7b5'][Math.floor(r()*5)],tank:false});
    else if(u<.8)for(let i=0;i<3;i++)treeSpots.push([gx-3+r()*6,gz-3+r()*6,.7+r()*.6])}
  trees(treeSpots);
  // landmarks
  for(const k in LMB){const g=new T.Group();LMB[k](g);const [x,z]=LM[k];g.position.set(x,.3,z);g.userData.sid=k==='hr'?'neg':k;g.traverse(o=>{if(o.isMesh){o.userData.sid=g.userData.sid;const mm=o.material;if(!mm.emissiveMap&&!floodMats.includes(mm)){mm.emissive=mm.color.clone();floodMats.push(mm)}}});scene.add(g);landmarks[k]=g}
  buildFill();buildDetails();buildStreets();makeCars(r);makeClouds(r);
  window.addEventListener('resize',()=>{dirty=true;relayout()});
}
// generic buildings: instanced boxes in five height classes, each with its own window spacing
const FILL=[];
function fill(x,z,r){const near=(k,d)=>Math.hypot(LM[k][0]-x,LM[k][1]-z)<d;
  const lots=r()<.3?[[0,0,12,12]]:[[-3.2,-3.2,5.6,5.6],[3.2,-3.2,5.6,5.6],[-3.2,3.2,5.6,5.6],[3.2,3.2,5.6,5.6]];
  for(const [dx,dz,w,d] of lots){if(lots.length>1&&r()<.12)continue;let h=5+Math.floor(r()*4)*3;if(near('inv',30))h+=6+Math.floor(r()*3)*4;
    for(const k in LM)if(k!=='inv'&&near(k,28))h=Math.min(h,9);if(Math.abs(z)>=45||Math.abs(x)>=54)h=Math.min(h,11);for(const k of ['neg','str','eco','pf']){const dz=z-LM[k][1];if(Math.abs(LM[k][0]-x)<10&&dz>0&&dz<=20)h=Math.min(h,5)}
    FILL.push({bx:x,bz:z,x:x+dx,z:z+dz,w:w-.6*r(),d:d-.6*r(),h,c:['#efe2c8','#e6cfa6','#d48c66','#a9cbc4','#cfcac1','#c07457','#f2d7b5','#b9c7d8'][Math.floor(r()*8)],tank:r()<.3})}}
function buildFill(){const classes=[[0,8],[8,12],[12,17],[17,23],[23,99]],top=mat('#a69e90'),tankM=mat('#8c6a4c'),q=new T.Object3D();
  classes.forEach(([a,b],ci)=>{const list=FILL.filter(f=>f.h>=a&&f.h<b);if(!list.length)return;const hh=(a+Math.min(b,30))/2;
    const side=wallMat('#ffffff',6,hh,ci*7+1),mats=[side,side,top,top,side,side],m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),mats,list.length);
    list.forEach((f,i)=>{q.position.set(f.x,.3+f.h/2,f.z);q.scale.set(f.w,f.h,f.d);q.updateMatrix();m.setMatrixAt(i,q.matrix);m.setColorAt(i,new T.Color(f.c))});
    m.castShadow=m.receiveShadow=true;scene.add(m)});
  const tk=FILL.filter(f=>f.tank);if(tk.length){const m=new T.InstancedMesh(new T.CylinderGeometry(.9,.9,1.8,8),tankM,tk.length);
    tk.forEach((f,i)=>{q.position.set(f.x+f.w*.2,.3+f.h+1.5,f.z-f.d*.2);q.scale.set(1,1,1);q.updateMatrix();m.setMatrixAt(i,q.matrix)});m.castShadow=true;scene.add(m);
    const legs=new T.InstancedMesh(new T.ConeGeometry(.9,.8,8),tankM,tk.length);tk.forEach((f,i)=>{q.position.set(f.x+f.w*.2,.3+f.h+2.8,f.z-f.d*.2);q.updateMatrix();legs.setMatrixAt(i,q.matrix)});scene.add(legs)}}
// rooftops, shops and awnings on the ordinary buildings
const umat=c=>new T.MeshStandardMaterial({color:c,roughness:.86,flatShading:true});
function buildDetails(){const q=new T.Object3D(),hz=(a,b)=>{const v=Math.sin(a*12.9898+b*78.233)*43758.5453;return v-Math.floor(v)},col=new T.Color();
  const par=[],pit=[],ac=[],shop=[],awn=[];
  for(const f of FILL){const u=hz(f.x,f.z),u2=hz(f.z,f.x);
    if(f.h<=9.5&&u<.5&&f.w<8&&f.d<8)pit.push(f);else{par.push(f);if(u2<.55)ac.push(f)}
    if(!f.sub&&f.h>=8&&u2>.25)shop.push(f)}
  const inst=(geo,m,list,fn)=>{if(!list.length)return;const im=new T.InstancedMesh(geo,m,list.length);list.forEach((f,i)=>{fn(f,i,im);q.updateMatrix();im.setMatrixAt(i,q.matrix)});im.castShadow=im.receiveShadow=true;scene.add(im);return im};
  inst(new T.BoxGeometry(1,1,1),umat('#ffffff'),par,(f,i,im)=>{q.rotation.set(0,0,0);q.position.set(f.x,.3+f.h+.25,f.z);q.scale.set(f.w+.35,.5,f.d+.35);im.setColorAt(i,col.set(f.c).multiplyScalar(.8))});
  const tri=new T.Shape();tri.moveTo(-.5,0);tri.lineTo(.5,0);tri.lineTo(0,1);tri.lineTo(-.5,0);const pg=new T.ExtrudeGeometry(tri,{depth:1,bevelEnabled:false});pg.translate(0,0,-.5);
  inst(pg,umat('#ffffff'),pit,(f,i,im)=>{const along=f.w>f.d,a=along?f.d:f.w,b=along?f.w:f.d;q.rotation.set(0,along?Math.PI/2:0,0);q.position.set(f.x,.3+f.h,f.z);q.scale.set(a+.5,a*.42,b+.5);im.setColorAt(i,col.set(['#c9663f','#b5523b','#6f7480','#a9573e'][Math.floor(hz(f.x+1,f.z)*4)]))});
  inst(new T.BoxGeometry(1.5,.9,1.2),umat('#d5d8dc'),ac,f=>{q.rotation.set(0,0,0);q.scale.set(1,1,1);q.position.set(f.x-f.w*.22,.3+f.h+.95,f.z+f.d*.2)});
  const sm=new T.MeshStandardMaterial({color:'#3a4150',roughness:.3,metalness:.2,emissive:'#7a5a30',emissiveIntensity:0});nightMats.push(sm);
  inst(new T.BoxGeometry(1,1,1),sm,shop,f=>{q.rotation.set(0,0,0);q.position.set(f.x,.3+1.15,f.z);q.scale.set(f.w+.08,2.3,f.d+.08)});
  inst(new T.BoxGeometry(1,1,1),umat('#ffffff'),shop,(f,i,im)=>{const sd=f.z>=f.bz?1:-1;q.rotation.set(sd*.25,0,0);q.position.set(f.x,.3+2.7,f.z+sd*(f.d/2+.6));q.scale.set(f.w*.82,.16,1.3);im.setColorAt(i,col.set(['#d99a1e','#2b8ea0','#ef6a55','#3f8f5a','#8b5cf6','#f08a24'][Math.floor(hz(f.z,f.x+3)*6)]))})}
// street lamps (they light up at night) and zebra crossings
function buildStreets(){const q=new T.Object3D(),lamps=[],zebra=[];
  for(const [x,z] of BLOCKS){lamps.push([x-7.4,z-7.4],[x+7.4,z+7.4])}
  for(const x of ROADS.slice(1,-1))for(const zl of [-36,-18,0,18,36])for(const sd of [-1,1]){for(let k=-2;k<=2;k++)zebra.push([x+k*.75,zl+sd*3.4,0]);for(let k=-2;k<=2;k++)zebra.push([x+sd*3.4,zl+k*.75,1])}
  const pole=new T.InstancedMesh(new T.CylinderGeometry(.1,.12,4.4,6),umat('#3d4452'),lamps.length),head=new T.InstancedMesh(new T.BoxGeometry(.7,.28,.7),lampMat(),lamps.length);
  lamps.forEach(([x,z],i)=>{q.rotation.set(0,0,0);q.scale.set(1,1,1);q.position.set(x,.3+2.2,z);q.updateMatrix();pole.setMatrixAt(i,q.matrix);q.position.set(x,.3+4.5,z);q.updateMatrix();head.setMatrixAt(i,q.matrix)});
  pole.castShadow=true;scene.add(pole,head);
  const zg=new T.PlaneGeometry(.42,1.7);zg.rotateX(-Math.PI/2);const zm=new T.InstancedMesh(zg,umat('#f4f1ea'),zebra.length);
  zebra.forEach(([x,z,rot],i)=>{q.scale.set(1,1,1);q.rotation.set(0,rot?Math.PI/2:0,0);q.position.set(x,.05,z);q.updateMatrix();zm.setMatrixAt(i,q.matrix)});zm.receiveShadow=true;scene.add(zm)}
function trees(spots){const q=new T.Object3D(),crown=new T.InstancedMesh(new T.IcosahedronGeometry(1.6,0),mat('#4f8a3c'),spots.length),trunk=new T.InstancedMesh(new T.CylinderGeometry(.22,.3,1.6,5),mat('#7a5a3c'),spots.length);
  spots.forEach(([x,z,s],i)=>{q.position.set(x,.3+1.6*s+1.2*s,z);q.scale.set(s,s*1.15,s);q.updateMatrix();crown.setMatrixAt(i,q.matrix);crown.setColorAt(i,new T.Color(['#4f8a3c','#5d9a45','#3f7a3a','#6aa14c'][i%4]));
    q.position.set(x,.3+.8*s,z);q.scale.set(s,s,s);q.updateMatrix();trunk.setMatrixAt(i,q.matrix)});
  crown.castShadow=trunk.castShadow=true;scene.add(crown,trunk)}
function makeCars(r){const n=14,q=new T.Object3D();cars={m:new T.InstancedMesh(new T.BoxGeometry(1.7,1.2,3.4),mat('#ffffff',{r:.5}),n),list:[]};
  for(let i=0;i<n;i++){const alongX=r()<.5,line=alongX?[-36,-18,0,18,36][Math.floor(r()*5)]:ROADS[1+Math.floor(r()*6)],dir=r()<.5?1:-1;
    cars.list.push({alongX,line:line+dir*1,dir,p:-62+r()*124,v:(6+r()*6)*dir});cars.m.setColorAt(i,new T.Color(['#e94f4f','#f2f2ee','#3a6fd8','#f2b632','#2d3a4a','#7cc4b8'][i%6]))}
  cars.m.castShadow=true;scene.add(cars.m);moveCars(0)}
function moveCars(dt){const q=new T.Object3D();cars.list.forEach((c,i)=>{c.p+=c.v*dt;if(c.p>64)c.p=-64;if(c.p<-64)c.p=64;
  if(c.alongX){q.position.set(c.p,.9,c.line);q.rotation.y=Math.PI/2}else{q.position.set(c.line,.9,c.p);q.rotation.y=0}q.updateMatrix();cars.m.setMatrixAt(i,q.matrix)});cars.m.instanceMatrix.needsUpdate=true}
function makeClouds(r){clouds=new T.Group();const m=new T.MeshStandardMaterial({color:'#ffffff',roughness:1,flatShading:true,transparent:true,opacity:.92});
  for(let i=0;i<10;i++){const c=new T.Group();for(let j=0;j<4;j++){const p=new T.Mesh(new T.IcosahedronGeometry(5+r()*4,0),m);p.position.set(j*6-9+r()*3,r()*3,r()*5);p.scale.y=.55;c.add(p)}
    c.position.set(-160+r()*320,70+r()*30,-150+r()*220);c.userData.v=1+r()*2;clouds.add(c)}
  scene.add(clouds);clouds.visible=false}

/* ---------- sky, light and mood ---------- */
const MOODS={ // [sky top, sky middle, horizon, sun colour, sun power, hemi sky, hemi ground, hemi power, fog near, fog far, clouds]
 clear:['#5d8fd6','#a9c6e8','#ffc08a','#ffd6a0',2.6,'#bfd6ff','#d9b58c',1.05,190,480,2],
 clouds:['#6c96d2','#b7cbe2','#f9c39a','#ffdcb0',2.1,'#c7d6ef','#d6b892',1.2,190,480,9],
 haze:['#8aa7cc','#d7c9b4','#f3c69c','#ffd2a2',1.8,'#d8d4cc','#d4b48e',1.35,130,430,3],
 rain:['#4e7fc0','#9fbfd8','#d7e6ea','#fff0d8',2.2,'#c9dcf0','#b9c2b2',1.2,190,480,6],
 night:['#080b26','#1b1850','#43307a','#8ea2ff',.45,'#3f4690','#1c1734',.6,190,480,3]};
function setMood(name,seed){const m=MOODS[name]||MOODS.clear,x=skyCanvas.getContext('2d'),g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,m[0]);g.addColorStop(.55,m[1]);g.addColorStop(1,m[2]);x.fillStyle=g;x.fillRect(0,0,4,256);skyTex.needsUpdate=true;
  const night=name==='night',r=rng(seed||7),az=(night?.6:-.55)+(r()-.5)*.5,el=night?.75:.42+(r()-.5)*.12;
  sun.color.set(m[3]);sun.intensity=m[4];sun.position.set(Math.sin(az)*Math.cos(el)*200,Math.sin(el)*200,Math.cos(az)*Math.cos(el)*200);
  hemi.color.set(m[5]);hemi.groundColor.set(m[6]);hemi.intensity=m[7];scene.fog.color.set(m[2]);scene.fog.near=m[8];scene.fog.far=m[9];fogBase=[m[8],m[9]];
  for(const mm of nightMats)mm.emissiveIntensity=night?1:0;for(const mm of floodMats)mm.emissiveIntensity=night?.2:0;water.material.color.set(night?'#24306a':name==='rain'?'#6aa6c6':'#5f9cc4');
  roadMat.color.set(name==='rain'?'#5f6675':'#7a8292');roadMat.roughness=name==='rain'?.35:.92;renderer.toneMappingExposure=night?1.15:1;
  clouds.children.forEach((c,i)=>{c.visible=i<m[10]});renderer.shadowMap.needsUpdate=true;dirty=true}

/* ---------- camera ---------- */
const POLAR=.96,AZ=.32;
function baseR(){const w=C.host?C.host.clientWidth:innerWidth,h=C.host?C.host.clientHeight:innerHeight,Hv=h+view.insB,vw=Math.max(160,w-view.insL),vh=Math.max(160,h-view.insB),
  t=Math.tan(T.MathUtils.degToRad(cam.fov/2)),fit=Math.atan(t*Math.min(vw,vh)/Hv);return T.MathUtils.clamp((vw<vh*1.2?40:68)/Math.sin(fit),110,700)}
function place(tx,tz,r,pol=POLAR,az=AZ){scene.fog.near=Math.max(fogBase[0],r*.95);scene.fog.far=Math.max(fogBase[1],r*2.1);cam.position.set(tx+r*Math.sin(pol)*Math.sin(az),r*Math.cos(pol),tz+r*Math.sin(pol)*Math.cos(az));cam.lookAt(tx,0,tz)}
function relayout(){if(!renderer||!C.host||C.flying)return;const w=C.host.clientWidth,h=C.host.clientHeight;if(!w||!h)return;
  const ins=C.api&&C.api.insets?C.api.insets():{left:0,bottom:0};view.insL=ins.left;view.insB=ins.bottom;view.insT=ins.top||0;
  renderer.setSize(w,h,false);cam.aspect=(w+view.insL)/(h+view.insB);cam.setViewOffset(w+view.insL,h+view.insB,0,view.insB,w,h);cam.updateProjectionMatrix();
  if(view.auto&&!view.tw){view.tx=0;view.tz=-4;view.r=baseR()}else if(!view.r)view.r=baseR();view.r=Math.min(view.r,baseR()*1.25);dirty=true;kick()}
function tweenTo(tx,tz,r){view.tw={a:{tx:view.tx,tz:view.tz,r:view.r},b:{tx,tz,r},t0:performance.now(),d:still?1:650};kick()}

const shown=()=>!!(C.host&&C.host.isConnected&&C.host.getClientRects().length);
/* ---------- frame loop (only runs while something changes) ---------- */
function kick(){if(!raf)raf=requestAnimationFrame(frame)}
let last=0;
function frame(now){raf=0;if(!renderer)return;const dt=Math.min(.05,(now-(last||now))/1000);last=now;
  if(C.flying){flyStep(now,dt);renderer.render(scene,cam);raf=requestAnimationFrame(frame);return}
  if(!shown()){last=0;return}
  if(view.tw){const {a,b,t0,d}=view.tw,k=Math.min(1,(now-t0)/d),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;view.tx=a.tx+(b.tx-a.tx)*e;view.tz=a.tz+(b.tz-a.tz)*e;view.r=a.r+(b.r-a.r)*e;if(k>=1)view.tw=null;dirty=true}
  if(dirty){place(view.tx,view.tz,view.r);renderer.render(scene,cam);placePins();dirty=false}
  if(view.tw){raf=requestAnimationFrame(frame)}else last=0}

/* ---------- HTML pins over the landmarks ---------- */
const vtmp=()=>new T.Vector3();
function drawPins(){if(!C.pins)return;C.pins.innerHTML=C.items.map(it=>`<button class='cpin${it.next?' next':''}${C.focus===it.sid?' on':''}' data-sid='${it.sid}' style='--pc:${DCOL[it.sid]}' aria-label='${it.aria}'><span class='cpi'>${it.icon}</span><span class='cpl'><b>${it.name}</b>${it.meta?`<small>${it.meta}</small>`:''}</span>${it.next?`<span class='cpn'>${it.nextTx}</span>`:''}</button>`).join('');dirty=true;kick()}
function placePins(){if(!C.pins||!C.host)return;const w=C.host.clientWidth,h=C.host.clientHeight,v=vtmp();
  for(const el of C.pins.children){const k=el.dataset.sid,p=LM[k];if(!p)continue;v.set(p[0],PIN_H[k]||14,p[1]).project(cam);
    const hw=el.offsetWidth/2+6,top=(view.insT||0)+52,x0=(v.x+1)/2*w,x=Math.min(Math.max(x0,view.insL+hw),w-hw),y=Math.min(Math.max((1-v.y)/2*h,top),h-view.insB-8);
    el.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;el.classList.toggle('off',v.z>1||(view.insL>0&&x0<view.insL+20))}}

/* ---------- input: drag to pan, pinch / wheel to zoom, tap a building ---------- */
function wire(host){const pts=new Map();let moved=0,pinch0=0,r0=0;
  const pan=(dx,dy)=>{const k=view.r*.0016;view.tx=T.MathUtils.clamp(view.tx-(dx*Math.cos(AZ)+dy*Math.sin(AZ))*k,-62,62);view.tz=T.MathUtils.clamp(view.tz-(-dx*Math.sin(AZ)+dy*Math.cos(AZ))*k,-58,58);view.tw=null;view.auto=false;dirty=true;kick()};
  const zoom=f=>{view.auto=false;view.r=T.MathUtils.clamp(view.r*f,45,baseR()*1.25);view.tw=null;dirty=true;kick()};
  host.addEventListener('pointerdown',e=>{if(e.target.closest('.cpin'))return;host.setPointerCapture(e.pointerId);pts.set(e.pointerId,{x:e.clientX,y:e.clientY});moved=0;if(pts.size===2){const [a,b]=[...pts.values()];pinch0=Math.hypot(a.x-b.x,a.y-b.y);r0=view.r}});
  host.addEventListener('pointermove',e=>{const p=pts.get(e.pointerId);if(!p)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);
    if(pts.size===1)pan(dx,dy);else if(pts.size===2&&pinch0){const [a,b]=[...pts.values()],d=Math.hypot(a.x-b.x,a.y-b.y);view.auto=false;view.r=T.MathUtils.clamp(r0*pinch0/Math.max(20,d),45,baseR()*1.25);dirty=true;kick()}});
  const up=e=>{const had=pts.delete(e.pointerId);if(pts.size<2)pinch0=0;if(had&&moved<8&&pts.size===0)tap(e)};
  host.addEventListener('pointerup',up);host.addEventListener('pointercancel',e=>{pts.delete(e.pointerId);pinch0=0});
  host.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.0012))},{passive:false});
  C.pins.addEventListener('click',e=>{const b=e.target.closest('.cpin');if(b&&C.api)C.api.onPick(b.dataset.sid)});
  document.addEventListener('keydown',e=>{if(!shown()||C.flying||e.target.matches('input,select,textarea'))return;
    const d={ArrowLeft:[40,0],ArrowRight:[-40,0],ArrowUp:[0,40],ArrowDown:[0,-40]}[e.key];if(d&&!document.querySelector('.overlay:not(#home):not([hidden])')){e.preventDefault();pan(d[0],d[1])}if(e.key==='+'||e.key==='=')zoom(.85);if(e.key==='-')zoom(1.18)})}
function tap(e){const rc=new T.Raycaster(),b=C.host.getBoundingClientRect(),v=new T.Vector2((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);rc.setFromCamera(v,cam);
  const hit=rc.intersectObjects(Object.values(landmarks),true)[0];if(hit&&hit.object.userData.sid&&C.api)C.api.onPick(hit.object.userData.sid)}

/* ---------- flyover ---------- */
let fly=null;
function flyStep(now,dt){const f=fly,k=Math.max(0,Math.min(1,(now-f.t0)/f.d)),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;
  f.curve.getPoint(e,cam.position);const ah=f.curve.getPoint(Math.min(1,e+.1)),sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t),w=e>=.999?1:sm((e-.18)/.62);ah.y=Math.max(0,ah.y-18);cam.lookAt(ah.lerp(f.look1,w));
  moveCars(dt);clouds.children.forEach(c=>{c.position.x+=c.userData.v*dt*3});
  if(k>=.72&&!f.titled)showTitle();if(k>=1&&!f.ending){f.ending=true;f.hold=setTimeout(endFly,still?1100:1000)}}
function showTitle(){if(!fly||fly.titled)return;fly.titled=true;fly.el.classList.add('titled')}
function endFly(){if(!fly||fly.closing)return;const f=fly;f.closing=true;clearTimeout(f.hold);try{f.done()}catch(e){console.error(e)}
  f.el.classList.add('out');setTimeout(()=>{C.flying=false;f.el.remove();fly=null;if(C.host){cam.fov=38;C.host.prepend(renderer.domElement);setMood(C.dark?'night':'clear',7);clouds.visible=false;relayout()}},still?10:380)}
function flyTo(o,done){ // o: {lv, seed, title, kicker, dark}
  if(!C.ok||C.flying){done();return}
  const spot=spotFor(o.lv),E=END[spot]||END.eco,portrait=innerWidth<innerHeight,r=rng((o.seed|0)+31),ad=(E[3]+(r()*2-1)*(ARC[spot]||25))*Math.PI/180,dd=E[4]*(portrait?1.3:1)*(.92+r()*.22),end=[[E[0]+Math.sin(ad)*dd,E[5]*(portrait?1.15:1)*(.9+r()*.3),E[2]+Math.cos(ad)*dd],[E[0],E[1],E[2]]],moods=['clear','clouds','haze','rain'],mood=o.dark?'night':moods[Math.floor(r()*4)];
  const el=document.createElement('div');el.className='cfly';el.style.setProperty('--pc',DCOL[spot==='top'?'inv':spot==='hr'?'neg':spot]);
  el.innerHTML=`<div class='cftitle' role='status'><span class='cfk'>${o.kicker}</span><b>${o.title}</b><span class='cfd'>${o.place}</span></div><span class='cfskip'>${o.skip}</span>`;
  document.body.appendChild(el);el.prepend(renderer.domElement);
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();cam.fov=w<h?52:40;cam.updateProjectionMatrix();
  setMood(mood,o.seed);clouds.visible=true;
  const P=(x,y,z)=>new T.Vector3(x,y,z),l1=P(E[0],E[1],E[2]),safe=v=>{v.y=Math.max(v.y,clearAt(v.x,v.z)+8);return v},around=(a,rad,y)=>safe(P(l1.x+Math.sin(a)*rad,y,l1.z+Math.cos(a)*rad));
  const e1=P(end[0][0],0,end[0][2]);e1.y=Math.max(end[0][1],clearAt(e1.x,e1.z)+4);const dir=e1.clone().sub(l1).setY(0).normalize(),pre=safe(l1.clone().add(dir.clone().multiplyScalar(dd+28)).setY(Math.max(40,e1.y+22)));
  const side=r()<.5?-1:1,style=Math.floor(r()*5);let pts;
  if(style===0)pts=[safe(l1.clone().add(dir.clone().multiplyScalar(dd+110)).setY(185)),safe(l1.clone().add(dir.clone().multiplyScalar(dd+70)).setY(110))];                  // steep dive from behind the camera
  else if(style===1){const a0=ad+side*Math.PI*(.75+r()*.4);pts=[around(a0,135,120),around(a0+(ad-a0)*.4,95,85),around(a0+(ad-a0)*.75,70,58)]}                                       // orbit around the building
  else if(style===2){const sx=side*125;pts=[P(sx,13,64),P(sx*.45,15,63),safe(P((sx*.15+l1.x)/2,34,(63+l1.z)/2+10))]}                                                             // low over the river, then up and in
  else if(style===3){pts=[around(ad+side*1.9,230,125),around(ad+side*1.1,150,90)]}                                                                                                   // wide side sweep
  else pts=[safe(P(l1.x+side*20,215,l1.z+30)),around(ad+side*.9,80,120)];                                                                                                          // spiral down from overhead
  const curve=new T.CatmullRomCurve3([...pts,pre,e1],false,'centripetal');
  C.flying=true;fly={el,curve,look1:l1,t0:performance.now(),d:still?1:4100+Math.floor(r()*800),done,titled:false};
  if(still){fly.t0-=5000}
  el.addEventListener('click',()=>{if(!fly)return;if(!fly.titled||performance.now()-fly.t0<fly.d){fly.t0=performance.now()-fly.d;showTitle();clearTimeout(fly.hold);fly.ending=true;fly.hold=setTimeout(endFly,850)}else endFly()});
  last=0;kick()}

/* ---------- public ---------- */
self.City={
  get ok(){return C.ok},get flying(){return C.flying},
  spotFor,miniSvg,name:(k,lang)=>((CS[lang]||CS.en).bn[k])||k,
  mount(host,api){C.api=api;if(C.host===host)return;C.host=host;host.innerHTML=`<div class='cload'>${(CS[C.lang]||CS.en).cLoad}</div><div class='cpins'></div>`;C.pins=host.querySelector('.cpins');
    boot(api);ready(ok=>{if(!ok){api.onFail&&api.onFail();return}host.querySelector('.cload').remove();host.prepend(renderer.domElement);wire(host);setMood(C.dark?'night':'clear',7);
      new ResizeObserver(()=>{dirty=true;relayout()}).observe(host);drawPins();relayout();if(C.focus)City.focus(C.focus,true)})},
  set(o){if('lang' in o)C.lang=o.lang;if('items' in o){C.items=o.items;drawPins()}if('dark' in o&&o.dark!==C.dark){C.dark=o.dark;if(C.ok&&!C.flying)setMood(C.dark?'night':'clear',7)}},
  focus(sid,now){C.focus=sid||null;if(C.pins)for(const el of C.pins.children)el.classList.toggle('on',el.dataset.sid===C.focus);if(!C.ok)return;const b=baseR();
    view.auto=!sid;const zf=view.insL>0?.72:.6;if(sid&&LM[sid]){const [x,z]=LM[sid];if(now){view.tx=x;view.tz=z;view.r=b*zf;dirty=true;kick()}else tweenTo(x,z,b*zf)}else{if(now){view.tx=0;view.tz=-4;view.r=b;dirty=true;kick()}else tweenTo(0,-4,b)}},
  refresh(){dirty=true;relayout()},
  // render one still from a chosen camera (used to make the app icon and cover images); returns a PNG data URL
  shot(o){if(!C.ok||C.flying)return null;const pr=renderer.getPixelRatio();renderer.setPixelRatio(1);renderer.setSize(o.w,o.h,false);cam.clearViewOffset();cam.aspect=o.w/o.h;cam.fov=o.fov||38;cam.updateProjectionMatrix();
    setMood(o.mood||'clear',o.seed||7);clouds.visible=!!o.clouds;moveCars(0);cam.position.set(...o.pos);cam.lookAt(...o.look);if(o.fogFar){scene.fog.near=o.fogFar*.45;scene.fog.far=o.fogFar}renderer.render(scene,cam);const url=renderer.domElement.toDataURL('image/png');
    renderer.setPixelRatio(pr);cam.fov=38;setMood(C.dark?'night':'clear',7);clouds.visible=false;relayout();return url},
  fly(o,done){if(C.ok){flyTo(o,done);return}if(C.ok===false||!C.booting){done();return}ready(ok=>ok?flyTo(o,done):done())}
};
})();
