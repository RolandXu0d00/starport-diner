/* The HUD has no opaque frame. Keep hit testing, pathfinding and drawing on one camera. */
(function(){
 const W=DinerWorld.prototype,K=GreyKit.prototype,PI=Math.PI;
 const originalArch=K.arch;
 const glow=(c,x,y,r,color)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color+'9c');g.addColorStop(.35,color+'47');g.addColorStop(1,color+'00');
   c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 };
 K.arch=function(s){
   originalArch.call(this,s);
   const c=this.ctx;
   c.save();
   // Small brass lanterns on the open side, clear of the walking plane.
   for(const [x,y] of [[-3.33,2.38],[-2.52,-4.2],[4.16,-4.23]]){
     glow(c,...this.p(x,y,1.97),44,'#ffa351');
     this.spark(x+.13,y+.15,2,'#fff9c4',9);
   }
   for(let i=0;i<15;i++){
     const p=t=>this.p(-2.48+t*6.67,-4.06,2.21-.48*Math.abs(Math.sin(t*Math.PI*2)));
     this.line(p(i/15),p((i+1)/15),'#442f42',2.1);
     if(i>0){const [x,y]=p(i/15);
       glow(c,x,y+4,11,'#ffbd62');
       c.fillStyle=i%3?'#fff6b0':'#ff9765';
       c.beginPath();c.arc(x,y+3,3.3,0,2*PI);c.fill();
     }
   }
   // Ceramic stripes along the kitchen sill.
   for(let i=0;i<8;i++)this.box(-3.28,2.05-i*.74,1.98,.51,.71,.12,i%2?'#fff1c9':'#e46850');
   this.memoryWall(s);
   c.restore();
 };
 W.measure=function(){
   if(!this.s)return;
   const w=this.width=this.canvas.clientWidth,h=this.height=this.canvas.clientHeight;
   if(!w||!h)return;
   const dpr=this.ratio=Math.min(2.25,devicePixelRatio||1);
   this.canvas.width=this.back.width=Math.round(w*dpr);
   this.canvas.height=this.back.height=Math.round(h*dpr);
   this.rebuild();this.paint();
 };
 const rebuild=W.rebuild;
 W.rebuild=function(){
   const w=this.width,h=this.height,home=this.map.home,end=this.s.scene==='complete';
   if(!w||!h)return;
   const narrow=w<660;
   const left=home?478:520;
   const cy=end?302:home?294:this.combat?239:289;
   const extent=home?928:this.combat?890:1040;
   const pad=narrow?10:36;
   this.zoom=Math.min((w-pad)/extent,(h-(narrow?15:6))/(end?564:home?523:this.combat?528:560));
   this.dx=w/2-(home&&!end?left:520)*this.zoom;
   this.dy=h/2-cy*this.zoom;
   rebuild.call(this);
 };
 W.sky=function(c){
   const w=this.width,h=this.height;
   let seed=11825;
   const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
   c.save();
   for(let i=0;i<Math.max(115,w*h/3200);i++){
     let x=w*rnd(),y=h*rnd(),r=rnd();
     c.fillStyle='rgba(255,245,204,'+(.28+r*.6)+')';
     if(i%22===0){
       const d=2.3+r*3.8;
       glow(c,x,y,d*3,'#ffc67d');c.fillStyle='#fff1b4';
       c.beginPath();c.moveTo(x,y-d);c.lineTo(x+1,y-1);c.lineTo(x+d*.74,y);c.lineTo(x+1,y+1);
       c.lineTo(x,y+d);c.lineTo(x-1,y+1);c.lineTo(x-d*.74,y);c.lineTo(x-1,y-1);c.fill();
     }else c.fillRect(x,y,r*1.65+.4,r*1.65+.4);
   }
   for(let i=0;i<3;i++){
     c.beginPath();c.ellipse(.51*w,.49*h,.65*w+i*25,.26*h+i*18,-.26,0,2*PI);
     c.strokeStyle=i===1?'#a4d9ff43':'#b9a3fa22';c.lineWidth=1;c.stroke();
   }
   const planet=(x,y,r,a,b,ring)=>new GreyKit(c).planet(w*x,h*y,r,a,b,ring);
   const u=Math.min(w,h*1.86);
   if(this.map.home){
      planet(.85,h>w?.164:.226,u*(h>w?.106:.062),'#ffc988','#995b91',true);
      planet(.112,.79,u*(h>w?.059:.037),'#9cf5e8','#3e7cb4',false);
   }else if(this.combat)planet(.84,.25,u*.06,'#ffc8a6','#905999',true);
   else if(this.s.planet==='sun')planet(.156,.25,u*.092,'#fff1a0','#eb7954',true);
   else if(this.s.planet==='tide')planet(.245,.22,u*.084,'#9bf7ff','#3965bc',true);
   else planet(.14,.225,u*.057,'#ffe3fa','#8a72cc',true);
   for(const [x,y,r] of [[.041,.36,1],[.79,.83,.83],[.189,.1,.68]]){
     const a=x*w,b=y*h,dx=r*u*.067;
     const gr=c.createLinearGradient(a,b,a+dx,b-dx*.46);
     gr.addColorStop(0,'#fff6bfda');gr.addColorStop(1,'#ffe9e500');
     c.strokeStyle=gr;c.lineWidth=1.6;c.beginPath();c.moveTo(a,b);c.lineTo(a+dx,b-dx*.46);c.stroke();
     glow(c,a,b,4,'#fff6da');
   }
   c.restore();
 };
})();
