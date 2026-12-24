// Original vector pieces. Coordinates use the landing point as the origin.
window.FogArt=(()=>{
const rim='#122037',mint='#67f9db',gold='#ffc45a',red='#ff7968';
const defs=`<defs>
 <radialGradient id="halo"><stop stop-color="#c69dfb" stop-opacity=".58"/><stop offset="1" stop-color="#b18cfb" stop-opacity="0"/></radialGradient>
 <linearGradient id="glass" x2="0.4" y2="1"><stop stop-color="#3d7789"/><stop offset=".45" stop-color="#1b3a55"/><stop offset="1" stop-color="#101b38"/></linearGradient>
 <linearGradient id="steel" x2="0.35" y2="1"><stop stop-color="#9db9d0"/><stop offset=".55" stop-color="#557391"/><stop offset="1" stop-color="#2e3654"/></linearGradient>
 <linearGradient id="white" x2="0.7" y2="1"><stop stop-color="#fffde2"/><stop offset=".6" stop-color="#e4e6db"/><stop offset="1" stop-color="#97b4c0"/></linearGradient>
 <linearGradient id="orchid" x2="0.3" y2="1"><stop stop-color="#fcd3ff"/><stop offset=".52" stop-color="#c181fe"/><stop offset="1" stop-color="#7244b2"/></linearGradient>
 <linearGradient id="planet" x2=".4" y2="1"><stop stop-color="#547597"/><stop offset=".12" stop-color="#354766"/><stop offset=".87" stop-color="#1b2740"/></linearGradient>
 <linearGradient id="gold" x2=".25" y2="1"><stop stop-color="#ffed92"/><stop offset="1" stop-color="#ed8c29"/></linearGradient>
 <g id="mush">
 <circle cy="-30" r="68" fill="url(#halo)"/>
 <path d="M-6 -23Q-7 -7 -12 -5 Q-9 5 11 -1 L8 -23" fill="url(#white)" stroke="#654e91" stroke-width="2"/>
 <path d="M-30 -26C-14 -13 16 -11 30 -26Q2 -50 -30 -26" fill="#ffe9e9"/>
 <path d="M-31 -25 C-28 -61 19 -72 31 -27 Q29 -20 18 -23 Q5 -27 -12 -22 Q-27 -20 -31 -25" fill="url(#orchid)" stroke="#f8d6ff" stroke-width="2"/>
 <ellipse cx="-9" cy="-45" rx="8" ry="4" fill="#fff3fb" transform="rotate(-19 -9 -45)"/><circle cx="11" cy="-34" r="3" fill="#ffe3ff"/>
 </g>
 <g id="chef" stroke="#172035" stroke-width="3" stroke-linejoin="round">
 <path d="M-22 -41l-32 6 16 4-6 10 29-10" fill="#ef6140"/>
 <path d="M-24 -28l4 19 15 -1 2 -20M2 -26l5 18 14 1 -4 -22" fill="#839dad"/>
 <path d="M-21 -11q18 -5 18 6v4h-21zM5 -12q19 -5 22 6v4H5z" fill="url(#white)"/>
 <rect x="-30" y="-47" width="16" height="27" rx="5" fill="url(#gold)"/>
 <path d="M-16 -49L14 -50 23 -19Q5 -13 -18 -18Z" fill="url(#white)"/>
 <path d="M-17 -40q-11 1 -11 17l12 2 4-13M17 -40l15 11 -6 10 -9-6" fill="url(#white)"/>
 <path d="M-17 -51Q-3 -42 20 -48L16 -36Q-4 -32 -20 -41Z" fill="#ff7942"/>
 <circle cx="5" cy="-25" r="4" fill="#f9af48"/>
 <path d="M-25 -75Q-25 -98 5 -95Q37 -94 32 -63Q31 -44 1 -44Q-32 -45 -25 -75Z" fill="url(#gold)"/>
 <rect x="-31" y="-73" width="12" height="18" rx="4" fill="#e5b065"/>
 <path d="M-15 -72Q1 -83 27 -76Q37 -70 29 -57Q25 -50 5 -50Q-19 -50 -15 -72" fill="url(#glass)"/>
 <path d="M-10 -67l12 -6M-8 -63l8 -4" stroke="#7db4ca" stroke-linecap="round"/>
 <path d="M5 -65v5M21 -66v5" stroke="#8affed" stroke-width="4" stroke-linecap="round"/>
 <path d="M-14 -82l-4 -9Q-31 -99 -20 -108Q-14 -113 -9 -110Q-3 -124 10 -113Q24 -117 25 -104Q26 -99 18 -96L17 -85Z" fill="url(#white)"/>
 <path d="M-7 -90l-3 -8M6 -92v-8" stroke="#b7c7c3"/>
 </g>
 <g id="warden" stroke="#181c37" stroke-width="3.2" stroke-linejoin="round">
 <path d="M-34 -34l-2 16 -17 7 2 10H-9l-2 -31M10 -34L8 -1h45v-12l-18 -8v-17" fill="url(#steel)"/>
 <path d="M-41 -69l82 -2 -1 39 -37 16 -42 -12Z" fill="#323957"/>
 <path d="M-35 -60L3 -45 35 -61 21 -32 0 -24 -21 -29Z" fill="url(#steel)"/>
 <path d="M0 -45l10 7 -10 9 -10 -9Z" fill="#ffbc68"/>
 <g id="arm"><path d="M32 -60L52 -77 70 -57 65 -24 44 -14 28 -23Z" fill="url(#steel)"/>
 <path d="M48 -66L65 -98 68 -57 54 -44Z" fill="#dd6552"/><path d="M41 -31l24 -12" stroke="#ffb67e" stroke-width="4"/></g>
 <use href="#arm" transform="scale(-1 1)"/>
 <path d="M-46 -91L-25 -109 18 -110 44 -96 45 -68 4 -49 -43 -65Z" fill="url(#steel)"/>
 <path d="M-45 -86L1 -75 44 -90 41 -71 2 -57 -40 -70Z" fill="#181930"/>
 <path d="M-30 -78L-8 -72 -5 -64 -26 -69ZM32 -80L9 -73 6 -65 27 -70Z" stroke="none" fill="#ff7968"/>
 <path d="M-45 -92L-23 -111 17 -112 44 -96 2 -82Z" fill="#91abc2"/>
 <path d="M-6 -95L4 -109 17 -98 4 -89Z" fill="#fb8469"/>
 <path d="M-43 -81L-61 -102 -58 -122 -38 -96ZM42 -81L62 -104 57 -126 37 -96Z" fill="url(#gold)"/>
 </g>
 <g id="box" stroke="#11283b" stroke-width="3" stroke-linejoin="round">
 <path d="M-37 -13V-52L4 -69 38 -53V-16L-2 0Z" fill="#378c90"/>
 <path d="M-37 -52L4 -69 38 -53 -2 -35Z" fill="#bbfff0"/>
 <path d="M-2 -35V0L38 -16V-53Z" fill="#226578"/>
 <path d="M-36 -32L-3 -18 37 -35M-17 -59L16 -43V-9M-20 -8V-41L19 -60" fill="none" stroke="#65edce" stroke-width="5"/>
 <rect x="-11" y="-34" width="18" height="17" rx="3" fill="#d1ffdf"/>
 <path d="M-2 -31v10" stroke="#186979" stroke-width="4"/>
 </g>
 <g id="flag" stroke="#402e34" stroke-width="3"><path d="M-20 0V-80" stroke="#ffe7a8" stroke-width="5"/><circle cx="-20" cy="-79" r="5" fill="#fff2ae"/>
 <path d="M-18 -73Q-1 -83 26 -69L13 -57 29 -39Q0 -51 -18 -40Z" fill="url(#gold)"/>
 <path d="M3 -69L-11 -53H0L-5 -45 12 -60H1Z" stroke="none" fill="#703d29"/></g>
 </defs>`;
const at=(x,y,body,k=1,id='')=>`<g transform="translate(${x} ${y}) scale(${k})" ${id}>${body}</g>`;
const use=(id,x=0,y=0,k=1)=>at(x,y,`<use href="#${id}"/>`,k);
const shadow=(w=39)=>`<ellipse rx="${w}" ry="${w*.32}" fill="#101526" opacity=".64"/>`;
const crop=shadow(48)+use('mush',-20,-8,1.15)+use('mush',17,3,.83)+use('mush',-10,9,.45);
function stone(a,b,d,c,shade){
 return `<path d="M-${a} 0v${d}l${a} ${b} ${a} -${b}V0Z" fill="${shade}"/>
 <path d="M-${a} 0L0 ${b}v${d}l-${a} -${b}Z" fill="#ffffff18"/>
 <path d="M-${a} 0L0 -${b} ${a} 0 0 ${b}Z" stroke="#cadffc44" stroke-width="1.5" fill="${c}"/>`;
}
function island(x,y,w,tint,body,active=false){
 const h=w*.51;
 return at(x,y,at(0,26,stone(.84*w,.84*h,18,'#293450','#192644'))+
 at(0,12,stone(.96*w,.96*h,14,'#3a4763','#202942'))+
 at(0,6,stone(w,h,8,tint,tint))+
 stone(w,h,8,'#526281','#34405c')+
 `<path d="M-${w-7} 0L0 -${h-4} ${w-7} 0 0 ${h-4}Z" stroke="${tint}" stroke-width="${active?4:1.5}" fill="${tint}" fill-opacity="${active?.26:.09}"/>
 <path d="M-${w*.52} ${h*.26+19}l15 8m${w*.96-15} -8l-15 8" stroke="${tint}" stroke-width="4"/>`+body);
}
function label(x,y,txt,c,active=false){
 let n=Array.from(txt).reduce((z,g)=>z+(g.charCodeAt(0)>127?20:11),0)+34;
 return at(x,y,`<rect x="-${n/2}" y="-21" width="${n}" height="42" rx="14" stroke="${c}" stroke-width="1.6" fill="${active?c:'#121e34'}"/>
 <text text-anchor="middle" y="7" font-size="20" font-weight="bold" fill="${active?rim:c}">${txt}</text>`);
}
function path(nodes,c,active){
 const d=nodes.map(p=>p.join(',')).join(' ');
 return `<g opacity="${active?1:.74}"><polyline points="${d}" fill="none" stroke="#12192e" stroke-width="30"/><polyline points="${d}" fill="none" stroke="#344361" stroke-width="22"/>
 <polyline points="${d}" fill="none" stroke="${c}" stroke-width="${active?5:3}" stroke-dasharray="10 10" class="${active?'flow':''}"/></g>`;
}

const nodes={safe:[[102,279],[225,212],[350,145],[475,212],[600,279]],rush:[[102,279],[350,413],[600,279]]};
function board(s,walking=false){
 const t=FogRun.stats(s), rush=s.path==='rush', home=s.phase==='map'&&!walking;
 const inner=s.phase==='inner'||s.result==='win';
 const retreat=s.result==='retreat', lost=s.result==='lost';
 const boxed=t.safe, gone=inner||(!s.hp&&retreat);
 const colors=gone?mint:red;
 const point=home||retreat?[102,279]:inner?[600,279]:[513,312];
 const person=shadow(34)+use('chef',0,0,.84);
 const bayColor=t.move>=4||t.attack>=4?mint:'#9bb7cb';
 const ship=island(102,279,93,'#a3c3ee',home||retreat?person:'');
 const piece=walking?at(102,279,person,1,'id="walker"'):!home&&!retreat&&!lost?at(...point,person):'';
 const waypoint=`<path d="M-17 0L0 -9 17 0 0 9Z" fill="${bayColor}"/>`;
 return path(nodes.safe,bayColor,!rush)+path(nodes.rush,gold,rush)+path([[600,279],[752,197]],gone?mint:'#9caecc',gone)+
 ship+label(98,372,home?'入口 · 你':retreat?'已撤退':'入口','#bfdaf8')+
 at(0,0,island(225,212,42,bayColor,waypoint)+island(475,212,42,bayColor,waypoint)+
 island(350,145,91,bayColor,shadow()+use('box'),!rush)+
 label(350,36,boxed?'已保货':home?'寄存站 · 4 步':'寄存站',bayColor,!rush),1,'data-tile="safe"')+
 at(0,0,island(350,413,96,gold,shadow(32)+use('flag'),rush)+
 label(350,512,home?'侧袭台 · 2 步':'侧袭台',gold,rush),1,'data-tile="rush"')+
 island(600,279,105,colors,gone?'':shadow(61)+'<g class="float">'+use('warden',0,0,1.03)+'</g>')+
 label(600,391,gone?'已击退':lost?'战败':'雾甲守卫',colors)+
 at(0,0,island(752,197,86,gone?mint:'#bb94ff',s.result==='win'?'':crop,inner)+label(750,79,s.result==='win'?'已采集':'内圈 · 雾菇',gone?mint:'#e3ccff',inner),1,'data-tile="pick"')+piece;
}
function duel(s){
 const {danger}=FogRun.stats(s);
 const lane=(x,i)=>{
   const hot=danger===i,c=hot?red:mint;
   const stripes=Array.from({length:6},(_,j)=>`<path d="M${-79+j*28} -7l17 14" stroke="${c}" stroke-width="9" opacity=".8"/>`).join('');
   return at(0,0,path([[430,160],[x,339]],c,hot)+
     island(x,339,156,c,hot?stripes:`<path d="M-35 1l25 13 46 -26" fill="none" stroke="${mint}" stroke-width="11"/>`,hot)+
     label(x,475,(i?'右':'左')+(hot?'侧 · 危险':'侧 · 反击'),c,hot),1,'data-tile="'+(i?'right':'left')+'"');
 };
 const mask=danger?'516 236 693 325 599 378 465 272':'344 236 167 325 261 378 395 272';
 return lane(211,0)+lane(649,1)+
  island(430,160,142,red,shadow(76)+'<g class="float">'+use('warden',0,-2,1.18)+'</g>',true)+
  `<polygon class="threat" points="${mask}" fill="#ff6552" opacity=".38"/>`+
  label(160,92,'雾甲守卫 · '+s.hp+' 层',red)+
  island(430,427,115,'#b6cdee',`<g id="actor">${shadow()+use('chef',0,0,1.1)}</g>`);
}
function scene(s,walking){
 return `<svg viewBox="0 0 860 546" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">${defs}${s.phase==='duel'?duel(s):board(s,walking)}</svg>`;
}
function sky(){
 let n=66;
 function rand(){n=n*16807%2147483647;return n/2147483647;}
 let a='';
 for(let i=0;i<214;i++){
  const x=rand()*1000, y=rand()*850, r=rand()**3*2+.25;
  a+=`<circle cx="${x|0}" cy="${y|0}" r="${r.toFixed(1)}" fill="${i%9?'#c3e9ff':'#ffe998'}" opacity="${(.2+rand()*.73).toFixed(1)}"/>`;
 }
 for (const [x,y,w] of [[42,527,25],[10,202,12],[913,590,27],[834,669,8],[881,518,10],[165,754,23],[207,743,9],[350,25,29],[304,60,11]])a+=at(x,y,stone(w,w*.5,w,'#384765','#202a45'));
 return `<svg viewBox="0 0 1000 850" preserveAspectRatio="xMidYMid slice">
 <defs><linearGradient id="moon" x2=".35" y2=".88"><stop stop-color="#758eca"/><stop offset=".14" stop-color="#495a8c"/><stop offset=".95" stop-color="#1d2945"/></linearGradient></defs>
 ${a}
 <g transform="translate(103 129) rotate(-28)" opacity=".78"><ellipse rx="176" ry="34" stroke="#ccbff8" stroke-width="5" fill="none" opacity=".25"/><circle r="98" fill="url(#moon)"/><path d="M-169 0 A169 32 0 0 0 169 0" stroke="#a8a3d9" stroke-width="10" fill="none" opacity=".4"/></g>
 <g transform="translate(537 491) rotate(-19)" stroke="#879ad7" stroke-width="1.3" fill="none" opacity=".16"><ellipse rx="590" ry="269"/><ellipse rx="620" ry="282"/></g>
 </svg>`;
}
return {scene,sky,nodes};
})();
