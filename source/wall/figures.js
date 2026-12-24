(function(){
 const k=GreyKit.prototype;
 const dyes={fog:'#aa94df',sun:'#e47d58',tide:'#60bfc9',fast:'#dd9557',picture:'#90c4db',last:'#76bfa1',neighbor:'#ffb28b',crew:'#e67857',nomad:'#decf80',sail:'#f5ab71',star:'#df9bdd'};
 k.memoryWall=function(s){
   const b=(...v)=>this.box(...v);
   b(-3.1,.76,1.01,.1,3.36,.96,'#db8956');
   b(-3.01,.76,1.08,.1,3.2,.81,'#b57050');
   for(const j of [-.74,2.24])b(-2.94,j,.99,.08,.1,1,'#81463b');
   for(const j of [1,1.93])b(-2.94,.75,j,.08,3.08,.085,'#ffd296');
   const P=(y,z)=>this.p(-2.83,y,z);
   this.line(P(2.18,1.75),P(-.69,1.75),'#ffe4a4',1.5);
   for(const [i,id] of ['fog','tide','sun','picture'].entries()){
     const w=s.wall[id],y=1.81-i*.71;
     if(!w?.posted){this.spark(-2.81,y,1.73,'#ffeaa2',3.6); continue}
     b(-2.86,y,1.16,.024,.56,.61,'#fff2c9');
     b(-2.8,y,1.29,.032,.44,.4,dyes[id]);
     if(id==='fog'){
       this.line(P(y-.17,1.34),P(y+.11,1.6),'#fffeb6',3);this.spark(-2.77,y,1.49,'#fff9cb',5);
     }else if(id==='tide'){
       b(-2.76,y,1.46,.04,.38,.09,'#ffefc5');
     }else if(id==='sun'){
       this.spark(-2.76,y,1.5,'#fff6ac',9);
     }else b(-2.74,y,1.31,.033,.22,.2,'#ffdf76');
     b(-2.75,y,1.72,.055,.095,.095,'#fb6d52');
     if(w.reply)b(-2.75,y-.18,1.12,.033,.26,.2,'#fff291');
   }
 };
 const regular=k.person;
 k.person=function(x,y,z,t,opt={}){
   regular.call(this,x,y,z,t,opt);
   const role=opt.role||({'#a68be2':'fog','#64c8c7':'tide','#fa946a':'sun'})[opt.guest];
   if(!role)return;
   const drift=Math.sin(t*2.4)*.018,hand=.05*Math.sin(t*3);
   const b=(a,d,l,w,h,r,c)=>this.box(x+a,y+d,z+l+drift,w,h,r,c);
   if(role==='fog'){
     b(.26,-.16,.41,.34,.64,.55,'#9267b2');
     b(-.4,.09,.91,.09,.26,.25,'#e3a74c');b(-.46,.09,.95,.06,.18,.16,'#b8f8ff');
     b(-.31,.37,.51+hand,.42,.28,.09,'#fff5cb');b(-.31,.37,.6+hand,.08,.28,.02,'#7cacb9');
     b(.02,0,1.42,.27,.31,.12,'#f0b462');
   }
   if(role==='tide'){
     for(const d of [-1,1])b(0,d*.29,.34,.56,.17,.4,'#ff8c46');
     b(-.21,0,1.28,.76,.86,.095,'#396796');b(0,0,1.39,.59,.63,.15,'#fff7db');
     b(-.29,.4,.51+hand,.19,.13,.41,'#ffe597');b(-.32,.4,.69+hand,.24,.145,.09,'#cc6342');
   }
   if(role==='sun'){
     b(0,0,1.24,1.04,1.01,.11,'#ffc860');b(0,0,1.37,.62,.63,.21,'#ebaf5b');
     b(0,0,1.44,.65,.66,.08,'#e36248');b(.15,-.06,1.58,.29,.14,.13,'#62aa68');
     b(-.24,.44,.45,.27,.27,.47,'#7addae');this.spark(x-.24,y+.44,z+.91,'#ffe789',6+hand*24);
   }
   if(role==='picture'){b(-.38,.19,.45,.25,.46,.26,'#263651');b(-.53,.2,.49,.11,.19,.18,'#92d5df')}
 };
 k.guestTable=function(x,y,z,t,s,i){
   const home=['fog','tide','sun'][i],o=s.meal?.orders[i],role=o?.key||home;
   this.table(x,y,z,t,false,dyes[home]);
   if(!o&&(!s[home]||s.meal))return;
   this.person(x+.97,y,z+.42,t,{guest:dyes[role]||'#ffc370',role,ring:false,flip:true});
   if(!o||o.status==='served'){
     this.oval(x,y,z+.91,.46,'#61445c');this.oval(x,y,z+1,.44,'#fff3cf');this.oval(x,y,z+1.01,.34,'#ff954b');
     this.spark(x,y,z+1.28,'#ffefa3',5+Math.sin(t*3));
   }
 };
 k.takeout=function(x,y,t,o){
   this.box(x,y,0,1.14,.56,.52,'#bb6b45');this.box(x,y,.52,1.21,.61,.13,'#ffdeac');
   this.person(x+.75,y+.1,.02,t,{role:o.key,guest:dyes[o.key]||'#80a4dd',ring:false,flip:true});
   if(o.status==='served')this.box(x,y,.63,.42,.44,.3,'#ffe294');
 };
})();
