/* Additions to the isometric kit. All structures share the world camera. */
(function(root){
 const proto=root.GreyKit.prototype, PI=Math.PI;
 proto.planet=function(x,y,r,c1,c2,rings=true){
   const c=this.ctx;
   c.save();c.translate(x,y);c.rotate(-.32);
   function disc(rad,fill){c.beginPath();c.arc(0,0,rad,0,2*PI);c.fillStyle=fill;c.fill()}
   let halo=c.createRadialGradient(0,0,r*.68,0,0,2*r);
   halo.addColorStop(0,c1+'60');halo.addColorStop(1,c1+'00');disc(2*r,halo);
   const ring=(a,b)=>{c.beginPath();c.ellipse(0,0,r*1.62,r*.3,0,a,b);c.strokeStyle=c1+'97';c.lineWidth=r*.065;c.stroke();
     c.beginPath();c.ellipse(0,0,r*1.88,r*.36,0,a,b);c.strokeStyle=c1+'73';c.lineWidth=1.3;c.stroke();};
   if(rings)ring(PI,PI*2);
   let g=c.createRadialGradient(-r*.52,-r*.74,r*.03,0,0,r*1.45);
   g.addColorStop(0,c1);g.addColorStop(.72,c2);g.addColorStop(1,'#243453');
   disc(r,g);
   c.save();c.clip();
   for(let i=0;i<8;i++){
     c.fillStyle='#f3e6ec22';c.fillRect(-r+i%3*r*.32,(i*i*7%13/7-.92)*r,r*(1.38+Math.sin(i)),r*(.04+i%3*.02));
   }
   c.restore();
   if(rings)ring(0,PI);
   c.restore();
 };
 proto.arch=function(s){
   const b=(...args)=>this.box(...args),c=this.ctx;
   const walnut='#885950', shell='#ffdb9d';
   // Brass window mullions against a blue-black panorama.
   b(-3.39,-.54,0,.24,6.02,1.89,'#61748b');
   b(-3.35,-.54,1.89,.34,6.04,.13,walnut);
   b(.97,-4.34,0,6.98,.22,2,'#7f8fa1');
   b(.97,-4.34,2,7,.31,.12,walnut);
   b(.9,-4.17,.53,6.68,.13,1.38,'#203956');
   for(let i=0;i<52;i++){
     const x=-2.27+((i*17)%53)*.12;
     this.spark(x,-4.079,.65+((i*19)%31)*.038,'#bfe3ff',i%7===0?3:1.3);
   }
   for(let i=-2;i<=4;i++)b(i-.01,-4.08,.48,.092,.09,1.46,'#bb9284');
   b(.89,-4,.47,6.7,.28,.095,'#dfa578');
   b(.89,-4.08,1.91,6.68,.08,.054,shell);
   // Hanging order slips, mugs and condiments.
   for(let i=0;i<12;i++) {
     b(-3.18,1.95-i*.44,1.14+(i%2)*.09,.04,.41,.65,i%2?'#e78a68':'#f6cf9d');
     b(-3.15,1.95-i*.44,1.62+(i%2)*.09,.035,.16,.055,walnut);
   }
   b(-3.055,-1,0,.62,4.58,.75,walnut);
   b(-3.04,-1,.75,.72,4.58,.1,'#ffcf9f');
   for(let i=0;i<4;i++) {
     b(-3,-2.91+i*.32,.85,.22,.21,.36,i%2?'#c15f57':'#7ecac1');
     b(-3,-2.91+i*.32,1.21,.16,.16,.075,shell);
   }
   for(const i of [0,.34,.68])b(-3,.97-i,.85,.23,.22,.12+i*.2,'#fff2d9');
   // Warm aisle lighting.
   for(let i=0;i<=6;i++){
     b(i-1.88,-4,.61,.15,.13,.28,'#f7b56e');
     this.spark(i-1.88,-3.87,.85,'#fff7ad',4);
   }
   for(const [x,y] of [[-3.33,2.38],[-2.52,-4.2],[4.16,-4.23]]){
     b(x,y,0,.19,.19,2.05,walnut);
     b(x,y,1.73,.36,.36,.56,'#ffae64');b(x,y,2.29,.41,.41,.09,'#ac5960');
     this.spark(x+.14,y+.19,2,'#fff4b2',8);
   }
   // Permanent upgrades are visible on the floor, not just in the balance.
   if(s.tide){this.rect(-.5,2,.01,2.75,1.95,'#e0a687','#b84f4c',2)}
   if(s.window){
     for(let i=0;i<8;i++){
       b(-2.95,-2.1+i*.4,2,.91,.4,.17,i%2?'#f38061':'#ffe7b6');
       b(-2.5,-2.1+i*.4,1.81,.1,.4,.26,i%2?'#ea785f':'#ffe0a6');
     }
   }
   if(s.pier){
     for(let j=0;j<2;j++){
       const x=-2.81+j*1.03;
       b(x,4.23,-.52,1,1.12,.43,'#7996a7');
       b(x,4.23,-.09,.76,.75,.64,j?'#56b9bf':'#aa8fd7');
       b(x,4.23,.55,.79,.78,.07,shell);b(x,4.23,.62,.67,.18,.04,'#e39963');
     }
   }
   if(s.seed)this.orangeTree(3.59,-3.8,.19,0,true);
   else {
     b(3.59,-3.8,0,.64,.63,.59,'#d88d68');
     b(3.59,-3.8,.58,.46,.46,.74,'#65ad8e');
     b(3.48,-3.6,.72,.25,.32,.47,'#a3da9d');
   }
   if(Object.keys(s.served).length===6){
     this.spark(3.59,-3.6,2.2,'#ffda84',24);this.spark(3.59,-3.6,2.2,'#fff6cc',16);
   }
   if(s.ending){
     // The permanent night-shift sign.
     for(let i=0;i<12;i++)b(4.42,-3.4+i*.55,-.4,.17,.42,.17,i%3===0?'#ffb567':'#93f3d4');
   }
 };
 proto.orangeTree=function(x,y,z,t,ripe){
   this.box(x,y,z,.73,.69,.48,'#c17d61');this.box(x,y,z+.48,.82,.79,.09,'#ffcf86');
   this.box(x,y,z+.57,.24,.26,.72,'#865548');
   for(const [i,j,h,a] of [[0,0,1.33,.9],[.36,0,1.1,.65],[0,.38,1.18,.65]]){
     this.box(x+i,y+j,z+h,a,a,a*.73,i?'#80b67c':j?'#a1ca73':'#63ba91');
   }
   if(ripe)for(const [i,j,h] of [[.46,.35,1.57],[.18,.71,1.39],[.69,-.1,1.21],[-.32,.46,1.67]]){
     this.box(x+i,y+j,z+h,.22,.2,.24,'#ff9e38');
     this.spark(x+i,y+j,z+h+.23,'#fff19d',3+Math.sin(t*2));
   }
 };
 proto.orchard=function(s){
   for(const side of [-1,1]){
     const active=side===1?s.mirror==='fruit':s.mirror==='nursery';
     const col=active?'#ffe078':'#b68388';
     const guides=[[side,0,.37],[side*5,0,.37],[side*5,-4,.83]];
     for(const [a,b] of [[0,1],[1,2]])this.line(this.p(...guides[a]),this.p(...guides[b]),col,6);
     for(let i=0;i<3;i++){
       this.box(side*5+(i-1),-6,.82,.82,.68,.34,'#b97759');
       if(side===1)this.orangeTree(side*5+i-1,-6,1.13,i,active&&!s.harvested);
       else this.shoots(side*5+i-1,-6,1.2,i);
     }
     if(active&&!s.harvested){
       const c=this.ctx;c.save();c.shadowBlur=16;c.shadowColor='#ffe08b';
       this.line(this.p(0,0,1.87),this.p(side*5,-5,2.5),'#ffd882ae',6);
       this.line(this.p(0,0,1.87),this.p(side*5,-5,2.5),'#fff8cd',2);c.restore();
     }
   }
 };
 proto.mirror=function(x,y,z,t,s){
   this.box(x,y,z,.88,.88,.28,'#ce9166');
   this.box(x,y,z+.28,.31,.31,.72,'#61718f');
   const o=this.p(x,y,z+1.23);
   const c=this.ctx; c.save();c.translate(...o);c.rotate(s.mirror==='fruit'?.48:s.mirror==='nursery'?-.48:0);
   c.beginPath();c.ellipse(0,0,22,31,0,0,2*PI);c.fillStyle='#fdd994';c.fill();c.strokeStyle='#864a59';c.lineWidth=3;c.stroke();
   c.beginPath();c.ellipse(0,0,16,24,0,0,2*PI);c.fillStyle=s.mirror?'#fff4bd':'#94dae0';c.fill(); c.restore();
   this.spark(x,y,z+1.25,'#fffce4',11+Math.sin(t*3)*3);
 };
 proto.reunion=function(s,t){
   const c=this.ctx;
   this.person(.5,-1.93,.23,t,{guest:'#a68be2',ring:false});
   this.person(2.27,-1.93,.23,t,{guest:'#64c8c7',ring:false});
   this.person(-.85,-.16,.12,t,{ring:false});
   for(const x of [.05,2.4])for(const y of [-.9,.61])this.box(x,y,0,.24,.24,.63,'#825b4c');
   this.box(1.25,-.12,.62,3.55,2.36,.18,'#ffe4bc');
   this.rect(1.25,-.12,.81,3.33,2.13,'#ce655b','#ffd480',3);
   this.rect(1.25,-.12,.82,3.32,1.04,'#f9aa63');
   for(let i=0;i<5;i++){
     const [x,y]=[[.15,-.12],[.45,-.82],[2.05,-.82],[.45,.61],[2.05,.61]][i];
     this.oval(x,y,.83,.33,'#fff3dc');this.oval(x,y,.87,.24,'#f3a543');
     this.spark(x,y,.99,'#fffae6',4);
   }
   if(s.ending.key==='pot'){
     for(const [z,r,col] of [[.87,.59,'#33435c'],[1,.66,'#455471'],[1.16,.69,'#ffe3c5'],[1.2,.6,'#f58839']]) this.oval(1.25,-.12,z,r,col);
     for(let i=0;i<6;i++)this.oval(1.25+Math.sin(i)*.3,-.12+Math.cos(i)*.3,1.22,.123,i%2?'#fffdd4':'#9ed376');
   }else{
     for(let i=0;i<3;i++){
       const x=1.26+Math.sin(i*2.1)*.36,y=-.12+Math.cos(i*2.1)*.36;
       this.box(x,y,.86,.47,.47,.42,'#ffb24d');
       this.oval(x,y,1.29,.32,'#fff7a2');this.spark(x,y,1.57,'#fff2a2',10);
     }
   }
   for(let i=0;i<5;i++){const f=(t*.5+i*.25)%1;this.oval(1+Math.sin(i*5)*.32,-.13,1.43+f*1.1,.07+f*.06,'rgba(255,253,211,'+(.62-f*.55)+')',null,0,1.3)}
   this.person(3.68,-.11,.16,t,{guest:'#fa946a',ring:false,flip:true});
   this.person(.3,1.65,.13,t,{guest:'#81ceb3',ring:false,flip:true});
   this.person(2.1,1.65,.13,t,{guest:'#d487a5',ring:false,flip:true});
   c.save();c.shadowBlur=15;c.shadowColor='#ffe295';
   for(let i=0;i<13;i++)this.spark(-3.18+i*.59,-3.46,2.19+.34*Math.cos(i*1.04),i%2?'#ffef91':'#fff6cd',5+Math.cos(i*2+t));
   c.restore();
 };
 proto.constellation=function(s,t){
   const c=this.ctx, stars=[[263,138,'#d8b6ff','雾星'],[494,54,'#85e7e9','潮星'],[780,135,'#ffcc71','暖星']];
   const edge=[stars[0],[407,121],stars[1],[594,115],stars[2]];
   c.save();c.shadowBlur=10;c.shadowColor='#ffe198';
   for(let i=1;i<edge.length;i++)this.line(edge[i-1],edge[i],'#fff1c4',2.4);
   for(const [x,y] of edge){c.fillStyle='#fff9e4';c.beginPath();c.arc(x,y,4,0,PI*2);c.fill()}
   for(const [x,y,col,name] of stars){
     c.save();c.translate(x,y);const d=20+Math.sin(t*2)*2;
     this.poly([[0,-d],[4,-5],[d,0],[4,5],[0,d],[-4,5],[-d,0],[-4,-5]],col);
     c.shadowBlur=0;c.fillStyle=col;c.textAlign='center';c.font='bold 22px Microsoft YaHei';c.fillText(name,0,44);c.restore();
   }
   c.restore();
 };
})(globalThis);
