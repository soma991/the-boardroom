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
/* v18 "Drive there": words for the drive mode (all five languages) */
const DS={
en:{dTrip:'Getting there',dFly:'Fly in',dDrive:'Drive',dOff:'Skip',dStraight:'Straight on',dLeft:'Turn left',dRight:'Turn right',dU:'Make a U-turn',dArrive:'Park in the glowing circle',dTo:'To {p}',dHold:'Hold to go faster',dKeys:'Arrow keys or WASD to drive · Esc to skip',dSkip:'Skip',dParked:'Parked in {t}',dBest:'Best {t}',dNew:'New best time!',dCoins:'{n} coins',dIn:'Tap to go in',dInK:'Press Enter or click to go in',dL:'Left',dR:'Right',xpDrive:'Coins on the drive'},
pt:{dTrip:'Como chegar',dFly:'Voando',dDrive:'Dirigindo',dOff:'Pular',dStraight:'Siga em frente',dLeft:'Vire à esquerda',dRight:'Vire à direita',dU:'Faça o retorno',dArrive:'Estacione no círculo brilhante',dTo:'Para {p}',dHold:'Segure para acelerar',dKeys:'Setas ou WASD para dirigir · Esc para pular',dSkip:'Pular',dParked:'Estacionado em {t}',dBest:'Recorde {t}',dNew:'Novo recorde!',dCoins:'{n} moedas',dIn:'Toque para entrar',dInK:'Pressione Enter ou clique para entrar',dL:'Esquerda',dR:'Direita',xpDrive:'Moedas no caminho'},
es:{dTrip:'Cómo llegar',dFly:'Volando',dDrive:'En coche',dOff:'Directo',dStraight:'Siga recto',dLeft:'Gire a la izquierda',dRight:'Gire a la derecha',dU:'Dé la vuelta',dArrive:'Aparque en el círculo luminoso',dTo:'Hacia {p}',dHold:'Mantenga pulsado para acelerar',dKeys:'Flechas o WASD para conducir · Esc para saltar',dSkip:'Saltar',dParked:'Aparcado en {t}',dBest:'Récord {t}',dNew:'¡Nuevo récord!',dCoins:'{n} monedas',dIn:'Toque para entrar',dInK:'Pulse Intro o haga clic para entrar',dL:'Izquierda',dR:'Derecha',xpDrive:'Monedas del trayecto'},
fr:{dTrip:'Pour y aller',dFly:'En survol',dDrive:'En voiture',dOff:'Direct',dStraight:'Tout droit',dLeft:'Tournez à gauche',dRight:'Tournez à droite',dU:'Faites demi-tour',dArrive:'Garez-vous dans le cercle lumineux',dTo:'Vers {p}',dHold:'Maintenez pour accélérer',dKeys:'Flèches ou WASD pour conduire · Échap pour passer',dSkip:'Passer',dParked:'Garé en {t}',dBest:'Record {t}',dNew:'Nouveau record !',dCoins:'{n} pièces',dIn:'Touchez pour entrer',dInK:'Appuyez sur Entrée ou cliquez pour entrer',dL:'Gauche',dR:'Droite',xpDrive:'Pièces du trajet'},
de:{dTrip:'Anfahrt',dFly:'Anflug',dDrive:'Mit dem Auto',dOff:'Direkt',dStraight:'Geradeaus',dLeft:'Links abbiegen',dRight:'Rechts abbiegen',dU:'Bitte wenden',dArrive:'Im leuchtenden Kreis parken',dTo:'Ziel: {p}',dHold:'Gedrückt halten für mehr Tempo',dKeys:'Pfeiltasten oder WASD zum Fahren · Esc zum Überspringen',dSkip:'Überspringen',dParked:'Geparkt in {t}',dBest:'Bestzeit {t}',dNew:'Neue Bestzeit!',dCoins:'{n} Münzen',dIn:'Tippen zum Hineingehen',dInK:'Enter drücken oder klicken zum Hineingehen',dL:'Links',dR:'Rechts',xpDrive:'Münzen der Fahrt'}};
for(const k in DS)Object.assign(CS[k],DS[k]);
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
  if(C.flying){if(C.driving)driveStep(now,dt);else flyStep(now,dt);renderer.render(scene,cam);raf=requestAnimationFrame(frame);return}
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

/* ---------- v18 "Drive there": drive your car from building to building ----------
   Phones (touch): guided driving. The car follows the road; hold to go faster, swipe or tap ◀ ▶ to change lane,
   and ◀ ▶ near a junction to turn. Without a turn the car goes straight on and the route is planned again.
   Desktop: free driving with the arrow keys or WASD. No people, no crashes: bumping slows you down. */
const ZR=[-54,-36,-18,0,18,36,54],NI=ROADS.length,NJ=ZR.length,DV=[[1,0],[0,1],[-1,0],[0,-1]];
const nearV=(a,v)=>a.reduce((b,x)=>Math.abs(x-v)<Math.abs(b-v)?x:b);
function onRoad(x,z,m=1.6){return (Math.abs(x-nearV(ROADS,x))<=m&&Math.abs(z)<=61)||(Math.abs(z-nearV(ZR,z))<=m&&Math.abs(x)<=64)}
function parkAt(spot){const sp=spot==='top'?'inv':spot,E=END[spot]||END.eco,[bx,bz]=LM[sp]||LM.eco;if(ROADS.includes(bx))return {x:bx,z:bz,ax:'z'};
  const a=E[3]*Math.PI/180,s=Math.sin(a),c=Math.cos(a);return Math.abs(c)>=Math.abs(s)?{x:bx,z:bz+(c<0?-9:9),ax:'x'}:{x:bx+(s<0?-9:9),z:bz,ax:'z'}}
function edgeOf(p){if(p.ax==='x'){const j=ZR.indexOf(p.z);let i=0;while(i<NI-2&&ROADS[i+1]<=p.x)i++;return [[i,j],[i+1,j]]}const i=ROADS.indexOf(p.x);let j=0;while(j<NJ-2&&ZR[j+1]<=p.z)j++;return [[i,j],[i,j+1]]}
const nxy=n=>[ROADS[n[0]],ZR[n[1]]],nbr=(n,d)=>{const a=n[0]+DV[d][0],b=n[1]+DV[d][1];return a>=0&&a<NI&&b>=0&&b<NJ?[a,b]:null},same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
const dirTo=(a,b)=>DV.findIndex(v=>v[0]===Math.sign(b[0]-a[0])&&v[1]===Math.sign(b[1]-a[1]));
// shortest way from node n (arriving with heading h) to the parking point T; turning costs a little, a U-turn a lot
function plan(n,h,T){const E=edgeOf(T),K=(i,j,d)=>(i*NJ+j)*4+d,N=NI*NJ*4,dist=new Float64Array(N).fill(1e9),prev=new Int32Array(N).fill(-1),done=new Uint8Array(N);
  let best=1e9,bestK=-1,bestD=-1;const k0=K(n[0],n[1],h);dist[k0]=0;
  for(;;){let k=-1,m=1e9;for(let q=0;q<N;q++)if(!done[q]&&dist[q]<m){m=dist[q];k=q}if(k<0||m>=best)break;done[k]=1;
    const d0=k%4,j=Math.floor(k/4)%NJ,i=Math.floor(k/4/NJ),at=[i,j],[ax,az]=nxy(at);
    for(let d=0;d<4;d++){const b=nbr(at,d);if(!b)continue;const pen=d===d0?0:d===(d0+2)%4?40:3;
      if((same(at,E[0])&&same(b,E[1]))||(same(at,E[1])&&same(b,E[0]))){const c=m+pen+Math.abs(ax-T.x)+Math.abs(az-T.z);if(c<best){best=c;bestK=k;bestD=d}continue}
      const kk=K(b[0],b[1],d),c=m+pen+18;if(c<dist[kk]){dist[kk]=c;prev[kk]=k}}}
  if(bestK<0)return null;const path=[];let k=bestK,first=bestD;
  while(k>=0){const j=Math.floor(k/4)%NJ,i=Math.floor(k/4/NJ);path.unshift([i,j]);const p=prev[k];if(p<0)break;if(p===k0)first=k%4;k=p}
  return {d:first,cost:best,path}}

let drv=null;
const fmtT=t=>{const s=t.toFixed(1),[a,b]=s.split('.'),m=Math.floor(a/60),sec=String(a%60).padStart(2,'0');return m+':'+sec+(C.lang==='en'?'.':',')+b};
const ARW={s:'M12 20V5 M6 11l6-6 6 6',l:'M18 20v-6a5 5 0 0 0-5-5H5 M10 4L5 9l5 5',r:'M6 20v-6a5 5 0 0 1 5-5h8 M14 4l5 5-5 5',u:'M8 20V9a4 4 0 0 1 8 0v4 M12 10l4 4 4-4',p:'M12 21s-6-5.6-6-10a6 6 0 0 1 12 0c0 4.4-6 10-6 10z M10 11a2 2 0 1 0 4 0a2 2 0 1 0-4 0'};
const svgA=k=>`<svg viewBox='0 0 24 24' width='30' height='30' fill='none' stroke='currentColor' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><path d='${ARW[k]}'/></svg>`;
function makeCar(col){const g=new T.Group(),nt=C.dark?{r:.45,e:col,ei:.35}:{r:.45};box(g,1.9,.75,3.8,col,0,.35,0,nt);box(g,1.6,.62,1.9,'#25324a',0,1.1,-.25,{r:.25,m:.3});box(g,1.66,.1,2.0,col,0,1.72,-.25,nt);
  for(const [x,z] of [[-.95,1.25],[.95,1.25],[-.95,-1.25],[.95,-1.25]]){const w=new T.Mesh(new T.CylinderGeometry(.42,.42,.36,10),mat('#20242c'));w.rotation.z=Math.PI/2;w.position.set(x,.42,z);g.add(w)}
  for(const x of [-.6,.6]){const l=box(g,.36,.18,.06,'#fff6d8',x,.62,1.92);l.material=new T.MeshStandardMaterial({color:'#fff6d8',emissive:'#ffe7a8',emissiveIntensity:C.dark?1.6:.4});const t=box(g,.36,.16,.06,'#ff4d4d',x,.62,-1.92);t.material=new T.MeshStandardMaterial({color:'#ff4d4d',emissive:'#ff2a2a',emissiveIntensity:.6})}
  g.traverse(o=>{if(o.isMesh)o.castShadow=true});return g}
function routeLine(pts,col){const g=new T.Group(),m=new T.MeshBasicMaterial({color:col,transparent:true,opacity:.85,depthWrite:false});
  for(let k=0;k<pts.length-1;k++){const [x1,z1]=pts[k],[x2,z2]=pts[k+1],L=Math.hypot(x2-x1,z2-z1);if(L<.2)continue;const s=new T.Mesh(new T.PlaneGeometry(.55,L+.55),m);s.rotation.x=-Math.PI/2;s.rotation.z=-Math.atan2(x2-x1,z2-z1);s.position.set((x1+x2)/2,.1,(z1+z2)/2);g.add(s)}
  return g}
function setRoute(pts){const d=drv;if(d.line){scene.remove(d.line);d.line.traverse(o=>o.geometry&&o.geometry.dispose())}d.line=routeLine(pts,d.col);scene.add(d.line)}
function navText(k){const W=CS[C.lang]||CS.en;return {s:W.dStraight,l:W.dLeft,r:W.dRight,u:W.dU,p:W.dArrive}[k]}
function rel(h,d){return d==null?'p':d===h?'s':d===(h+1)%4?'r':d===(h+3)%4?'l':'u'}
function setNav(k){const d=drv;if(d.navK===k)return;d.navK=k;d.el.querySelector('.cdar').innerHTML=svgA(k);d.el.querySelector('.cdins').textContent=navText(k);d.el.classList.toggle('turnl',k==='l');d.el.classList.toggle('turnr',k==='r')}
// guided: replan from the node ahead; update the nav arrow and the glowing line
function gReplan(){const d=drv,g=d.g,Tp=d.T,E=edgeOf(Tp);
  if((same(g.a,E[0])&&same(g.b,E[1]))||(same(g.a,E[1])&&same(g.b,E[0]))){const [ax,az]=nxy(g.a),sT=Math.abs(Tp.x-ax)+Math.abs(Tp.z-az);if(sT>=g.s-.5){g.plan=null;setNav('p');setRoute([[d.x,d.z],[Tp.x,Tp.z]]);return}}
  const p=plan(g.b,g.h,Tp);g.plan=p;if(!p){setNav('s');return}setNav(rel(g.h,p.d));setRoute([[d.x,d.z],...p.path.map(nxy),[Tp.x,Tp.z]])}
function gInit(from){const d=drv,S0=parkAt(from),E=edgeOf(S0),opts=[[E[0],E[1]],[E[1],E[0]]].map(([a,b])=>{const h=dirTo(a,b),[ax,az]=nxy(a),s=Math.abs(S0.x-ax)+Math.abs(S0.z-az),p=plan(b,h,d.T),TE=edgeOf(d.T),onIt=(same(a,TE[0])&&same(b,TE[1]))||(same(a,TE[1])&&same(b,TE[0])),sT=Math.abs(d.T.x-ax)+Math.abs(d.T.z-az);
    return {a,b,h,s,cost:onIt&&sT>s?sT-s:(p?p.cost:1e9)+18-s,p}}).sort((x,y)=>x.cost-y.cost)[0];
  d.g={a:opts.a,b:opts.b,h:opts.h,s:opts.s,lane:1,laneV:1,q:null,v:0};const [ax,az]=nxy(opts.a);d.x=ax+DV[opts.h][0]*opts.s;d.z=az+DV[opts.h][1]*opts.s;d.yaw=Math.atan2(DV[opts.h][0],DV[opts.h][1]);return opts.p}
function placeItems(p,r){const d=drv;if(!p)return;const ns=[d.g.a,...p.path];
  for(let k=0;k<ns.length-1;k++){const h=dirTo(ns[k],ns[k+1]),[x0,z0]=nxy(ns[k]),R=DV[(h+1)%4],kind=k&&r()<.55?'cone':'coins',ln=r()<.5?1:-1,lo=k===0?d.g.s+5:3,m=(lo+15)/2;if(15-lo<5)continue;
    const at=(s,l)=>[x0+DV[h][0]*s+R[0]*l*.95,z0+DV[h][1]*s+R[1]*l*.95];
    if(kind==='cone'){d.items.push({k:'cone',p:at(m,ln)});for(const s of [m-1.6,m+1.6])d.items.push({k:'coin',p:at(s,-ln)})}else for(const s of [m-3,m,m+3])d.items.push({k:'coin',p:at(s,ln)})}
  const coin=new T.CylinderGeometry(.5,.5,.14,14),cone=new T.ConeGeometry(.5,1.2,8),cm=new T.MeshStandardMaterial({color:'#f7c33a',emissive:'#d99a1e',emissiveIntensity:.45,metalness:.3,roughness:.4}),om=mat('#ff7a1a');
  for(const it of d.items){const m=new T.Mesh(it.k==='coin'?coin:cone,it.k==='coin'?cm:om);if(it.k==='coin'){m.rotation.x=Math.PI/2;m.position.set(it.p[0],1.1,it.p[1])}else{m.position.set(it.p[0],.6,it.p[1]);m.castShadow=true;const band=new T.Mesh(new T.CylinderGeometry(.27,.36,.18,8),mat('#ffffff'));band.position.y=.05;m.add(band)}it.m=m;d.grp.add(m)}}
function driveTo(o,done){
  if(!C.ok||C.flying){done(null);return}
  const to=spotFor(o.lv),T0=parkAt(to),col=DCOL[to==='top'?'inv':to==='hr'?'neg':to]||'#fff',W=CS[C.lang]||CS.en,guided=matchMedia('(pointer: coarse)').matches||!matchMedia('(hover: hover)').matches,r=rng((o.seed|0)+77);
  let from=o.from&&LM[o.from==='top'?'inv':o.from]?o.from:'home';if((from==='top'?'inv':from)===(to==='top'?'inv':to))from=to==='home'?'eco':'home';
  const el=document.createElement('div');el.className='cfly cdrv'+(guided?' guided':'');el.style.setProperty('--pc',col);
  el.innerHTML=`<div class='cdtop'><div class='cdnav'><span class='cdar'></span><div><b class='cdins'></b><small>${W.dTo.replace('{p}',o.place)}</small></div></div><div class='cdstat'><span class='cdtime'>0:00</span><span class='cdcoin'><i></i><b>0</b></span></div><button class='cdskip' type='button' aria-label='${W.dSkip}'><svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'><path d='M5 6l8 6-8 6z M15 6v12'/></svg><span>${W.dSkip}</span></button></div>`+
   (guided?`<div class='cdpad'><button class='cdl' type='button' aria-label='${W.dL}'>${svgA('l')}</button><button class='cdgo' type='button'>${W.dHold}</button><button class='cdr' type='button' aria-label='${W.dR}'>${svgA('r')}</button></div>`:`<div class='cdkeys'>${W.dKeys}</div>`)+
   `<div class='cftitle' role='status'><span class='cfk'>${o.kicker}</span><b>${o.title}</b><span class='cfd'>${o.place}</span><span class='cdres'></span><span class='cdgoin'>${guided?W.dIn:W.dInK}</span></div>`;
  document.body.appendChild(el);el.prepend(renderer.domElement);
  const w=innerWidth,h=innerHeight;renderer.setSize(w,h,false);cam.aspect=w/h;cam.clearViewOffset();cam.fov=w<h?62:52;cam.updateProjectionMatrix();
  setMood(o.dark?'night':'clear',o.seed);clouds.visible=true;cars.m.visible=false;
  const grp=new T.Group();scene.add(grp);
  drv={el,done,col,T:T0,spot:to,guided,grp,items:[],coins:0,t:0,started:false,arrived:false,closing:false,keys:{},best:o.best||0,line:null,navK:'',x:0,z:0,yaw:0,v:0,bump:0,camInit:false};
  // target: glowing ring and a beacon
  const ring=new T.Mesh(new T.TorusGeometry(2.1,.18,8,32),new T.MeshBasicMaterial({color:col}));ring.rotation.x=Math.PI/2;ring.position.set(T0.x,.2,T0.z);grp.add(ring);
  const beam=new T.Mesh(new T.CylinderGeometry(1.6,1.6,40,16,1,true),new T.MeshBasicMaterial({color:col,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));beam.position.set(T0.x,20,T0.z);grp.add(beam);drv.ring=ring;
  const p0=gInit(from);placeItems(p0,r);if(!guided)drv.g=null;
  drv.car=makeCar(o.carCol||'#2f7d77');drv.car.scale.setScalar(.78);drv.car.position.set(drv.x,0,drv.z);drv.car.rotation.y=drv.yaw;grp.add(drv.car);
  if(guided){drv.g.dy=drv.yaw;gReplan()}else fNav(true);
  // input
  const steer=k=>{const d=drv;if(!d||d.arrived)return;if(!d.g){return}const g=d.g,toNode=18-g.s,sug=g.plan?rel(g.h,g.plan.d):'';
    if(g.plan!==null&&(toNode<11||sug===(k<0?'l':'r'))){g.q=k;d.el.classList.toggle('ql',k<0);d.el.classList.toggle('qr',k>0)}else g.lane=k<0?-1:1};
  const press=(on)=>{if(drv){drv.keys.up=on;drv.el.classList.toggle('gas',on)}};
  if(guided){const L=el.querySelector('.cdl'),R=el.querySelector('.cdr'),G=el.querySelector('.cdgo');
    L.addEventListener('pointerdown',e=>{e.stopPropagation();steer(-1)});R.addEventListener('pointerdown',e=>{e.stopPropagation();steer(1)});
    G.addEventListener('pointerdown',e=>{e.stopPropagation();G.setPointerCapture(e.pointerId);press(true)});for(const ev of ['pointerup','pointercancel'])G.addEventListener(ev,()=>press(false));
    const cv=renderer.domElement;let sx=null,sw=false;cv.addEventListener('pointerdown',drv.cvDown=e=>{if(!drv||drv.arrived)return;sx=e.clientX;sw=false;press(true)});
    cv.addEventListener('pointermove',drv.cvMove=e=>{if(sx==null||sw)return;const dx=e.clientX-sx;if(Math.abs(dx)>40){sw=true;steer(dx<0?-1:1)}});
    for(const ev of ['pointerup','pointercancel'])cv.addEventListener(ev,drv['cv'+ev]=()=>{sx=null;press(false)})}
  const KM={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right'};
  drv.kd=e=>{if(!drv)return;if(e.key==='Escape'){e.preventDefault();skipDrive();return}if(drv.arrived&&(e.key==='Enter'||e.key===' ')){e.preventDefault();endDrive();return}const k=KM[e.code]||KM[e.key];if(!k)return;e.preventDefault();
    if(drv.g){if(k==='up')press(true);else if(!e.repeat&&(k==='left'||k==='right'))steer(k==='left'?-1:1)}else drv.keys[k]=true};
  drv.ku=e=>{if(!drv)return;const k=KM[e.code]||KM[e.key];if(!k)return;if(drv.g){if(k==='up')press(false)}else drv.keys[k]=false};
  addEventListener('keydown',drv.kd);addEventListener('keyup',drv.ku);
  el.querySelector('.cdskip').addEventListener('click',e=>{e.stopPropagation();skipDrive()});
  el.addEventListener('pointerdown',e=>{if(drv&&drv.arrived&&!e.target.closest('.cdpad,.cdtop'))drv.tapIn=performance.now()},true);
  el.addEventListener('click',()=>{if(drv&&drv.arrived&&drv.tapIn>drv.titledAt+250)endDrive()});
  C.flying=true;C.driving=true;last=0;kick()}
// desktop: where am I heading, and what is the next instruction?
function fNav(force){const d=drv,Tp=d.T;if(Math.hypot(d.x-Tp.x,d.z-Tp.z)<14){setNav('p');if(force||d.fKey!=='p'){d.fKey='p';setRoute([[d.x,d.z],[Tp.x,Tp.z]])}return}
  const fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),h=DV.map((v,i)=>[v[0]*fx+v[1]*fz,i]).sort((a,b)=>b[0]-a[0])[0][1];let n;
  if(h===0||h===2){const z=nearV(ZR,d.z),j=ZR.indexOf(z);let i=h===0?ROADS.findIndex(x=>x>d.x+.5):ROADS.length-1-[...ROADS].reverse().findIndex(x=>x<d.x-.5);if(i<0||i>=NI)i=h===0?NI-1:0;n=[i,j]}
  else{const x=nearV(ROADS,d.x),i=ROADS.indexOf(x);let j=h===1?ZR.findIndex(z=>z>d.z+.5):ZR.length-1-[...ZR].reverse().findIndex(z=>z<d.z-.5);if(j<0||j>=NJ)j=h===1?NJ-1:0;n=[i,j]}
  const key=n.join(',')+':'+h;if(!force&&key===d.fKey)return;d.fKey=key;const p=plan(n,h,Tp);if(!p){setNav('s');return}setNav(rel(h,p.d));setRoute([[d.x,d.z],...p.path.map(nxy),[Tp.x,Tp.z]])}
function driveStep(now,dt){const d=drv;if(!d)return;
  if(!d.arrived){if(d.started)d.t+=dt;
    if(d.g){const g=d.g,want=d.keys.up?17:8;g.v+=(want-g.v)*Math.min(1,dt*(d.keys.up?1.6:2.2));if(d.bump>0)g.v=Math.min(g.v,4);
      if(!d.started&&(d.keys.up||g.v>.5))d.started=true;
      const turning=g.plan&&g.plan.d!==g.h&&18-g.s<6;if(turning||g.q!=null&&18-g.s<6)g.v=Math.min(g.v,10);
      let s=g.s+g.v*dt;const E=edgeOf(d.T),onT=(same(g.a,E[0])&&same(g.b,E[1]))||(same(g.a,E[1])&&same(g.b,E[0]));
      if(onT){const [ax,az]=nxy(g.a),sT=Math.abs(d.T.x-ax)+Math.abs(d.T.z-az);if(g.s<=sT+.01&&s>=sT){s=sT;g.s=s;arrive()}}
      if(!d.arrived){while(s>=18){s-=18;const b=g.b;let nd=null;
          if(g.q!=null){const t=(g.h+(g.q<0?3:1))%4;if(nbr(b,t))nd=t}
          if(nd==null&&d.miss>=2&&g.plan)nd=g.plan.d;
          if(nd==null&&nbr(b,g.h))nd=g.h;if(nd==null)nd=g.plan?g.plan.d:[1,3,0,2].find(x=>nbr(b,x));if(g.plan&&nd!==g.plan.d)d.miss=(d.miss||0)+1;
          g.a=b;g.b=nbr(b,nd);g.h=nd;g.q=null;d.el.classList.remove('ql','qr');if(nd!==g.h)g.lane=1;g.lane=1;g.s=s;gReplan()}
        g.s=s}
      g.laneV+=(g.lane-g.laneV)*Math.min(1,dt*6);const [ax,az]=nxy(g.a),R=DV[(g.h+1)%4],tx=ax+DV[g.h][0]*g.s+R[0]*g.laneV*.95,tz=az+DV[g.h][1]*g.s+R[1]*g.laneV*.95,kk=Math.min(1,dt*9);
      d.x+=(tx-d.x)*kk;d.z+=(tz-d.z)*kk;const ty=Math.atan2(DV[g.h][0],DV[g.h][1]);let dy=ty-d.yaw;dy=Math.atan2(Math.sin(dy),Math.cos(dy));d.yaw+=dy*Math.min(1,dt*7);d.v=g.v;
    }
    else{const k=d.keys;let v=d.v;const acc=k.up?15:k.down?(v>0?-24:-7):(-Math.sign(v)*6);v+=acc*dt;if(!k.up&&!k.down&&Math.abs(v)<.4)v=0;v=Math.max(-6,Math.min(20,v));if(d.bump>0)v=Math.min(v,4);
      if(!d.started&&(k.up||k.down||k.left||k.right))d.started=true;
      const st=(k.left?1:0)-(k.right?1:0);d.yaw+=st*2.1*dt*Math.min(1,Math.abs(v)/5)*(v<0?-1:1);
      const nx=d.x+Math.sin(d.yaw)*v*dt,nz=d.z+Math.cos(d.yaw)*v*dt;if(onRoad(nx,nz)){d.x=nx;d.z=nz}else if(onRoad(nx,d.z)){d.x=nx;v*=.97}else if(onRoad(d.x,nz)){d.z=nz;v*=.97}else v*=-.3;d.v=v;
      if(Math.hypot(d.x-d.T.x,d.z-d.T.z)<2.6)arrive();else{d.navT=(d.navT||0)-dt;if(d.navT<=0){d.navT=.2;fNav()}}}
    // items
    for(const it of d.items){if(it.gone)continue;if(Math.hypot(it.p[0]-d.x,it.p[1]-d.z)<1.5){it.gone=true;if(it.k==='coin'){d.coins++;it.m.visible=false;d.el.classList.remove('coin');void d.el.offsetWidth;d.el.classList.add('coin')}else{d.bump=.7;it.fly={vx:Math.sin(d.yaw)*6,vz:Math.cos(d.yaw)*6,vy:5};d.el.classList.remove('bump');void d.el.offsetWidth;d.el.classList.add('bump')}}}
    d.bump=Math.max(0,d.bump-dt)}
  for(const it of d.items){if(it.k==='coin'&&!it.gone)it.m.rotation.z+=dt*3;if(it.fly){const f=it.fly,m=it.m;m.position.x+=f.vx*dt;m.position.z+=f.vz*dt;m.position.y+=f.vy*dt;f.vy-=16*dt;m.rotation.x+=dt*6;if(m.position.y<.4){m.position.y=.4;f.vx*=.6;f.vz*=.6;f.vy=0;if(Math.abs(f.vx)<.2)it.fly=null}}}
  d.car.position.set(d.x,0,d.z);d.car.rotation.y=d.yaw;d.ring.rotation.z+=dt*.8;d.ring.scale.setScalar(1+Math.sin(now/260)*.06);
  clouds.children.forEach(c=>{c.position.x+=c.userData.v*dt*3});
  // chase camera
  const port=innerWidth<innerHeight,back=port?11.5:11,up=port?12.5:8.5,fx=Math.sin(d.yaw),fz=Math.cos(d.yaw),tgt=new T.Vector3(d.x-fx*back,up,d.z-fz*back);
  if(d.arrived&&d.endPos)tgt.copy(d.endPos);
  if(!d.camInit){cam.position.copy(tgt).add(new T.Vector3(0,26,0));d.camInit=true}cam.position.lerp(tgt,1-Math.exp(-dt*(d.arrived?1.8:4)));
  const look=d.arrived&&d.endLook?d.endLook.clone():new T.Vector3(d.x+fx*(port?6:8),0,d.z+fz*(port?6:8));d.look=d.look?d.look.lerp(look,1-Math.exp(-dt*(d.arrived?2.2:6))):look;cam.lookAt(d.look);
  // HUD
  const ts=fmtT(d.t);if(ts!==d.tsShown){d.tsShown=ts;d.el.querySelector('.cdtime').textContent=ts}if(d.coinsShown!==d.coins){d.coinsShown=d.coins;d.el.querySelector('.cdcoin b').textContent=d.coins}}
function endView(d){const spot=d.spot,E=END[spot]||END.eco,port=innerWidth<innerHeight,a=E[3]*Math.PI/180,dd=E[4]*(port?1.3:1),x=E[0]+Math.sin(a)*dd,z=E[2]+Math.cos(a)*dd;d.endLook=new T.Vector3(E[0],E[1],E[2]);d.endPos=new T.Vector3(x,Math.max(E[5]*(port?1.15:1),clearAt(x,z)+4),z)}
function arrive(){const d=drv;if(!d||d.arrived)return;d.arrived=true;endView(d);d.v=0;if(d.g)d.g.v=0;d.titledAt=performance.now();const W=CS[C.lang]||CS.en,nb=d.t>0&&(!d.best||d.t<d.best);d.newBest=nb;
  d.el.querySelector('.cdres').innerHTML=`<span>${W.dParked.replace('{t}',fmtT(d.t))}</span>`+(nb&&d.best?`<span class='cdnew'>${W.dNew}</span>`:d.best?`<span>${W.dBest.replace('{t}',fmtT(d.best))}</span>`:'')+(d.coins?`<span>${W.dCoins.replace('{n}',d.coins)}</span>`:'');
  d.el.classList.add('titled','arrived');if(d.line)d.line.visible=false;d.hold=setTimeout(endDrive,still?1500:4200)}
function skipDrive(){const d=drv;if(!d||d.closing)return;d.skipped=true;d.arrived=true;endView(d);d.titledAt=performance.now();d.el.querySelector('.cdres').innerHTML='';d.el.classList.add('titled','arrived');clearTimeout(d.hold);d.hold=setTimeout(endDrive,700)}
function endDrive(){const d=drv;if(!d||d.closing)return;d.closing=true;clearTimeout(d.hold);removeEventListener('keydown',d.kd);removeEventListener('keyup',d.ku);
  const cv=renderer.domElement;if(d.cvDown){cv.removeEventListener('pointerdown',d.cvDown);cv.removeEventListener('pointermove',d.cvMove);cv.removeEventListener('pointerup',d.cvpointerup);cv.removeEventListener('pointercancel',d.cvpointercancel)}
  const res=d.skipped?{skipped:true,coins:0}:{time:Math.round(d.t*10)/10,coins:d.coins,newBest:!!d.newBest};
  try{d.done(res)}catch(e){console.error(e)}
  d.el.classList.add('out');setTimeout(()=>{scene.remove(d.grp);d.grp.traverse(o=>{if(o.geometry)o.geometry.dispose()});if(d.line){scene.remove(d.line);d.line.traverse(o=>o.geometry&&o.geometry.dispose())}
    cars.m.visible=true;C.flying=false;C.driving=false;d.el.remove();drv=null;if(C.host){cam.fov=38;C.host.prepend(renderer.domElement);setMood(C.dark?'night':'clear',7);clouds.visible=false;relayout()}},still?10:380)}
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
  fly(o,done){if(C.ok){flyTo(o,done);return}if(C.ok===false||!C.booting){done();return}ready(ok=>ok?flyTo(o,done):done())},
  get canDrive(){return C.ok!==false&&!still},
  // drive the player's car from one building to the next; done({time,coins,newBest}|{skipped}|null)
  drive(o,done){if(still){City.fly(o,()=>done(null));return}if(C.ok){driveTo(o,done);return}if(C.ok===false||!C.booting){done(null);return}ready(ok=>ok?driveTo(o,done):done(null))}
};
})();
