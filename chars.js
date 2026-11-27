/* The Boardroom — "City of Deals" stage 3: characters in the city's low-poly style.
   Same shapes, hair, outfits and colours as before, so everyone stays recognisable; only the shading changes:
   every soft 3D gradient becomes crisp two- or three-tone facets (lit side, base, shaded side), like the buildings.
   The classic look stays available in settings (Characters: City / Classic). */
(function(){
'use strict';
const CS={en:['Characters','City','Classic'],pt:['Personagens','Cidade','Clássico'],es:['Personajes','Ciudad','Clásico'],fr:['Personnages','Ville','Classique'],de:['Figuren','Stadt','Klassisch']};
try{for(const k in CS)if(typeof UI!=='undefined'&&UI[k])Object.assign(UI[k],{csLab:CS[k][0],csCity:CS[k][1],csClassic:CS[k][2]})}catch(e){}
// hard-stop gradient: bands = [[colour, from, to], ...]
const facet=(tag,id,attrs,bands)=>`<${tag} id="${id}" ${attrs}>${bands.map(([c,a,b])=>`<stop offset="${a}" stop-color="${c}"/><stop offset="${b}" stop-color="${c}"/>`).join('')}</${tag}>`;
function grads(o,id,sh,lipCol){const lip=o.lip||lipCol(o.skin),hw=o.hw||'#c0392b',eye=o.eye||'#3a2a1e',L='linearGradient';
  return facet(L,'sk-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(o.skin,6),0,.34],[o.skin,.34,.7],[sh(o.skin,-14),.7,1]])+
   facet(L,'h3-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(o.skin,9),0,.24],[o.skin,.24,.76],[sh(o.skin,-15),.76,1]])+
   facet(L,'nz-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(o.skin,8),0,.5],[sh(o.skin,-10),.5,1]])+
   facet(L,'ll-'+id,'x1="0" y1="0" x2="0" y2="1"',[[sh(lip,8),0,.5],[sh(lip,-12),.5,1]])+
   facet(L,'ir-'+id,'x1="0" y1="0" x2="0" y2="1"',[[sh(eye,20),0,.45],[eye,.45,1]])+
   facet(L,'sc-'+id,'x1="0" y1="0" x2="0" y2="1"',[['#e9e3db',0,.3],['#faf7f2',.3,1]])+
   facet(L,'hh-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(o.hc,20),0,.28],[o.hc,.28,.74],[sh(o.hc,-24),.74,1]])+
   facet(L,'hw-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(hw,16),0,.28],[hw,.28,.74],[sh(hw,-22),.74,1]])+
   facet(L,'cl-'+id,'x1="0" y1="0" x2="1" y2="0"',[[sh(o.oc,10),0,.3],[o.oc,.3,.74],[sh(o.oc,-22),.74,1]])+
   `<pattern id="st-${id}" width="9" height="9" patternUnits="userSpaceOnUse"><rect width="9" height="9" fill="${sh(o.oc,55)}"/><rect width="4" height="9" fill="${o.oc}"/></pattern>`}
const CHAIR={city:'<stop offset="0" style="stop-color:var(--chair)"/><stop offset=".58" style="stop-color:var(--chair)"/><stop offset=".58" stop-color="#2a201a"/><stop offset="1" stop-color="#2a201a"/>',
  classic:'<stop offset="0" style="stop-color:var(--chair)"/><stop offset="1" stop-color="#1e1611"/>'};
self.CharStyle={grads,apply(cs){document.documentElement.dataset.cs=cs;const c=document.getElementById('chairG');if(c)c.innerHTML=CHAIR[cs]||CHAIR.city}};
})();
