/* Game rules. UI actions are replayable with the original roll of each voyage. */
(function(root){
'use strict';
const labels={m:'雾菇',b:'盐贝',o:'暖橙',c:'云笋',h:'香葱'},places={fog:'雾星',tide:'潮星',sun:'暖星'};
const pantry=()=>({m:0,b:0,o:0,c:0,h:0,wm:0,wb:0});
const cargo=()=>({planet:null,bag:pantry(),outer:false,inner:false,won:false,crossed:false,gathered:false,mirror:null,harvested:false,points:0,rolled:null,swap:false,spice:false,quality:0,rescue:false});
function fresh(){
 return {scene:'port',...cargo(),pantry:pantry(),day:1,nights:0,trips:0,losses:0,retreats:0,route:'',escort:false,fog:false,tide:false,sun:false,firstShop:'',pier:false,window:false,seed:false,seedAt:0,source:'m',shift:false,
 tickets:0,total:0,used:false,prep:0,meal:null,recap:null,story:null,ending:null,wall:{},stamps:0,served:0,history:[],sales:{},gifts:0,log:'',pendingSoup:0};
}
const stars=s=>+s.fog + +s.tide + +s.sun;
const pass=s=>s.route==='crew'&&!s.fog&&!s.pantry.c;
const goal=s=>!s.fog?'fog':!s.tide?'tide':s.firstShop?'sun':null;
const item=s=>s.planet==='fog'?'m':'b';
const target=s=>s.route==='crew'&&!s.escort?1:2;
const add=(x,y)=>Object.keys(y).forEach(k=>x[k]+=y[k]);
const has=(p,c)=>Object.keys(c).every(k=>p[k]>=c[k]);
function deduct(p,c){
 for(const [k,v] of Object.entries(c)){
   if(k==='wm'||k==='wb')p[k.slice(1)]-=v;
   if(k==='m'||k==='b')p['w'+k]=Math.min(p['w'+k],p[k]-v);
   p[k]-=v;
 }
}
const steps=s=>s.rolled[+s.swap]>=(s.planet==='tide'?4:3)?4:3;
const power=s=>Math.min(6,s.rolled[s.swap?0:1]+Number(s.rolled[+s.swap]>=2));
const result=s=>Math.sign(power(s)-s.rolled[2]);
const menu={
 rice:['便携饭团',1,{}], soup:['清汤',2,{}], quick:['预备清汤',0,{}], onion:['葱香饭团',1,{h:1}],
 stew:['雾菇汤',3,{m:2},'fog'],crew:['船员焖饭',3,{m:2},'crew'],bamboo:['云笋羹',2,{c:1},'fog'],
 chowder:['盐贝煲',3,{b:2},'tide'],duet:['笋贝双鲜',2,{b:1,c:1},'tide'],jelly:['暖橙冻',2,{o:1},'sun'],
 grill:['整菇炙烤',2,{wm:1}],pearl:['整贝开壳',2,{wb:1}],bun:['雾菇饭团',1,{m:1}],skewer:['盐贝串',1,{b:1}],mix:['双港烩饭',2,{m:1,b:1}],soda:['暖橙汽水',1,{o:1}],pie:['蜜菇松饼',2,{m:1,o:1}],roast:['橙香烤贝',2,{b:1,o:1}]
};
const feasts={pot:['三港暖锅',{m:2,b:2,o:1}],cup:['落日橙盏',{m:1,b:1,o:2}]};
const list=['bun','skewer','mix','soda','pie','roast'];
const people={fog:'阿禾',crew:'夜班船员',tide:'小满',sun:'阿晴',picture:'摄影师'};
const marks={
 fog:['折叠航图','阿禾','雾里看不见码头，但我记得汤的香味。','给迷路的人画一个箭头','送信的跑腿员照着箭头找到了家，给你捎来一把香葱。','香葱 ×1'],
 tide:['末班船票','小满','这一张没打孔。留给最后跑来的人。','替晚到的客人留个座','一位值班护士赶上了船，请你收下这份盐贝。','盐贝 ×1'],
 sun:['橙皮灯','阿晴','关灯以后，窗台上还留着一小块白天。','写一张养苗小贴士','屋顶菜园的新手寄来第一颗果实。','暖橙 ×1'],
 picture:['食堂留影','摄影师','新菜刚上桌，盘里倒映着一盏船灯。','把照片背面借给旅客写信','有人在背面写下家里的汤方，替你备好下一晚的汤。','下晚预备汤 ×1']
};
function season(s){
 if(!s.fog)return s.route?'bamboo':'stew';
 if(!s.tide)return s.route==='crew'&&!s.escort?'duet':'chowder';
 if(s.firstShop&&!s.sun)return 'jelly';
 return null;
}
function entries(s,w){
 const story=season(s),day=s.day;
 const n=(index)=>list[(day+index)% (s.sun?6:s.tide?3:1)];
 const first=!s.route;
 const request=story&&(!first||!s.route)?story:null;
 const special=request&&menu[request][3];
 const orders=w===1?[
  ['搬运工','rice',1,'fast'],first?['夜班船员','crew',3,'crew']:['接驳队',n(0),3,'sail'],
  ['邻居','soup',3,'neighbor']
 ]:w===2?[
  request&&!(request==='bamboo'&&s.meal?.openedCrew)?[people[special],request,3,special]:['夜班领班',n(1),3,'cook'],
  ['摄影师',!s.pantry.wm&&s.pantry.wb?'pearl':'grill',2,'picture'],['末班船工','rice',1,'last']
 ]:[['观星团',s.sun?'soda':'mix',2,'star'],['旅人',n(2),3,'nomad']];
 return orders.map(([name,dish,limit,key],i)=>{
   const multi=s.meal?.groups||0;
   const size=1+Number(multi>0&&!menu[dish][3]&&['fast','last','neighbor','star','sail','nomad','cook'].includes(key)&&
     (multi===2 || ['fast','star'].includes(key)));
   return {name,dish,limit,key,size,status:'wait',star:(w===1&&i===2)||(w===2&&i===0)};
 });
}
function newWave(s){
 const f=s.meal;f.wave++;f.turn=1;f.pots=[null,null];f.orders=entries(s,f.wave);
}
function stock(s){
 const p={...s.pantry};
 for(const pot of s.meal.pots)if(pot&&!pot.started)deduct(p,menu[pot.food][2]);
 return p;
}
const preferred=(o,food)=>o.dish===food||food==='quick'&&o.dish==='soup'||food==='onion';
function choices(s,i){
 const f=s.meal,o=f.orders[i];if(!o||o.status!=='wait'||f.done)return [];
 const a=[o.dish,'rice'];
 if(o.key==='neighbor'||o.key==='last')a.push('quick');
 if(!menu[o.dish][3])a.push('onion');
 if(f.wave===3)a.push(...list);
 return [...new Set(a)];
}
function assignable(s,i,food){
 const f=s.meal,o=f?.orders[i];
 if(!o||!choices(s,i).includes(food))return null;
 if(food==='quick')return s.prep>=o.size?{instant:true}:null;
 const [name,len,cost,special]=menu[food];
 if(!has(stock(s),cost)||f.turn+len-1>3||f.turn+len-1>o.limit&&food!=='rice'||
  special&&s[special]||food==='crew'&&s.route||food==='stew'&&s.route)return null;
 const merge=food==='rice'?f.pots.findIndex(p=>p?.food==='rice'&&!p.started&&p.ids.length===1&&
  f.orders[p.ids[0]].size+o.size<=2):-1;
 const slot=merge>-1?merge:f.pots.indexOf(null);
 return slot===-1?null:{merge:merge>=0,slot};
}
function memento(s,k,dish){
 if(s.wall[k])return;
 s.wall[k]={date:s.day,posted:false,reply:0};
 if(s.story)s.followUp=k;else s.story=k;
 s.log=(dish?menu[dish][0]+'上桌。':'')+marks[k][1]+'留下了'+marks[k][0]+'。';
}
function serve(s,i,food){
 const f=s.meal,o=f.orders[i],role=menu[food][3];
 o.status='served';o.actual=food;f.count++;f.guests+=o.size;s.served+=o.size;
 s.sales[food]=(s.sales[food]||0)+1;
 const ok=preferred(o,food)&&f.turn<=o.limit;
 if(ok&&o.star)f.tips++;
 if(s.window&&!ok&&food==='rice')f.windowBonus=true;
 if(role==='crew'&&!s.route){s.route='crew';f.openedCrew=true;s.story='crew';s.log='船员留下雾门通行证。下次去采云笋。'}
 if(role==='fog'&&!s.fog){s.fog=true;if(!s.route)s.route='soup';s.pantry.m++;memento(s,'fog',food)}
 if(role==='tide'&&!s.tide){s.tide=true;s.pantry.b++;memento(s,'tide',food)}
 if(role==='sun'&&!s.sun){s.sun=true;memento(s,'sun',food)}
 if(['grill','pearl'].includes(food)){f.special=true;memento(s,'picture',food)}
}
function tick(s){
 const f=s.meal;
 if(!f||f.done||s.story)return false;
 if(!f.pots.some(Boolean))return false;
 let done=[];
 f.pots.forEach((pot,j)=>{
   if(!pot)return;
   if(!pot.started){deduct(s.pantry,menu[pot.food][2]);pot.started=true}
   if(--pot.left===0){
    if(pot.ids.length===2)f.special=true;
    pot.ids.forEach(i=>{serve(s,i,pot.food);done.push(f.orders[i].name)});
    f.pots[j]=null;
   }
 });
 if(!s.story)s.log=done.length?done.join('、')+'收到餐了。':'锅里正冒着热气。';
 finishBeat(s);
 return true;
}
function finishBeat(s,instant=false){
 const f=s.meal;
 if(f.turn===3&&!instant||f.orders.every(o=>o.status==='served')){
   if(f.orders.filter(o=>o.status==='served').length>=2)f.paidWaves++;
   if(f.wave===f.waves)f.done=true;
   else newWave(s);
 }else if(!instant)f.turn++;
}
function earnings(s){
 const f=s.meal;
 const extra=f.done?0:Number(f.orders.filter(o=>o.status==='served').length>=2);
 const base=Math.min(2,f.paidWaves+extra),tips=Math.min(2,f.tips+Number(!!f.windowBonus)),chef=+f.special;
 return {base,tips,chef,income:base+tips+chef};
}
function close(s){
 const f=s.meal,q=earnings(s),active=f.count>=2;
 const goods=pantry();
 if(active){
    if(s.fog){goods[s.tide?s.source:'m']=1;if(s.pier)goods.m=goods.b=1}
    s.nights++;
    if(s.seed&&(s.nights-s.seedAt)%2===0)goods.o=1;
    if(f.guests>=4)s.stamps++;
    add(s.pantry,goods);
 }
 s.tickets+=q.income;s.total+=q.income;
 s.recap={...q,goods,stamp:active&&f.guests>=4,count:f.count,guests:f.guests,day:s.day};
 s.history.unshift(s.recap);s.meal=null;s.day++;s.used=false;s.prep=0;s.log='';
}

function canFeast(s,k){
 return !!feasts[k]&&!s.ending&&s.sun&&s.scene==='port'&&!s.meal&&s.tickets>=18&&has(s.pantry,feasts[k][1]);
}
const canTravel=(s,p)=>p===goal(s)||p==='fog'&&s.fog||p==='tide'&&s.tide;
function act(s,cmd,dice){
 const [id,k,x]=cmd.split(':');
 if(s.story){
   if(id!=='read')return false;
   s.story=s.followUp||null;delete s.followUp;return true;
 }
 if(s.recap){
   if(id!=='next')return false;
   s.recap=null;return true;
 }
 if(s.scene==='complete'&&!['pin','reply'].includes(id)){
   if(id!=='continue')return false;
   s.scene='port';s.log='夜市继续营业，欢迎回来看墙。';return true;
 }
 if(s.planet){
   const a=item(s),sun=s.planet==='sun',gate=pass(s)&&s.planet==='fog';
   if(id==='return'){
     if(s.rescue)return false;
     const early=s.outer&&!s.won,seed=s.harvested&&s.mirror==='nursery';
     if(early){s.prep++;s.retreats++}
     if(seed){s.seed=true;s.seedAt=s.nights}
     if(s.shift&&s.harvested)s.prep++;
     add(s.pantry,s.bag);
     s.log=seed?'橙苗已种下，每营业两晚结果。':early?'提前回港，多备一碗清汤。':s.gathered?'云笋到港，给阿禾做羹吧。':s.shift&&s.harvested?'代班的清汤已备好。':'已回到母港，今晚可以开门。';
     Object.assign(s,cargo(),{scene:'port',shift:false});return true;
   }
   if(sun){
     if(s.harvested)return false;
     if(id==='mirror'&&(k==='fruit'||k==='nursery'&&!s.seed)&&k!==s.mirror){s.mirror=k;s.log='日镜已转动。';return true}
     if(id==='harvest'&&s.mirror){s.harvested=true;s.bag.o=s.mirror==='fruit'?3:1;return true}
     return false;
   }
   if(gate){
     if(id==='gate'&&!s.crossed){s.crossed=true;return true}
     if(id==='grove'&&s.crossed&&!s.gathered){s.gathered=true;s.bag.c=2;return true}
     return false;
   }
   if(id==='outer'&&!s.outer){
     s.outer=true;s.bag[a]++;
     if(s.escort&&!s.tide&&s.planet==='tide'){s.won=true;s.points=2}
     s.log='外围采集成功。';return true;
   }
   if(!s.outer)return false;
   if(!s.won){
     if(id==='swap'){s.swap=!s.swap;return true}
     if(id==='fight'){
       s.won=true;const r=result(s);s.points=steps(s)-2+r;
       if(r<0)s.losses++;
       s.log=['失手绕远','平手僵持','拼点获胜'][r+1]+'，用了 '+(2-r)+' 步。';return true;
     }
     return false;
   }
   if(s.rescue){
     if(!['save','cut'].includes(id))return false;
     if(id==='save'){s.points--;s.bag['w'+a]++}
     s.log=id==='save'?'稳住了，保住完整的一份！':'保留切料和最后一步。';s.rescue=false;return true;
   }
   if(id==='pick'&&s.points>=2&&!s.inner){
     s.points-=2;s.inner=true;s.bag[a]++;s.quality=s.rolled[3];
     if(s.quality>=4)s.bag['w'+a]++;
     if(s.quality===3&&s.points)s.rescue=true;
     s.log=s.quality>=4?'整份采收成功。':'切料仍可做家乡菜。';return true;
   }
   if(id==='spice'&&s.points&&!s.spice){s.spice=true;s.points--;s.bag.h++;s.log='香葱可以救一桌普通订单。';return true}
   return false;
 }
 if(id==='pin'||id==='reply'){
   const w=s.wall[k];if(!w)return false;
   if(id==='pin'&&!w.posted){
      w.posted=true;s.log=marks[k][0]+'挂上了墙。';return true;
   }
   if(id==='reply'&&w.posted&&!w.reply&&s.stamps){
     w.reply=s.day;s.stamps--;s.gifts++;
     if(k==='picture')s.pendingSoup++;else s.pantry[({fog:'h',tide:'b',sun:'o'})[k]]++;
     s.log='收到了食客带来的'+marks[k][5]+'。';return true;
   }
   return false;
 }
 if(id==='ship'&&s.tide&&!s.pier&&['m','b'].includes(k)&&k!==s.source){s.source=k;return true}
 if(s.meal){
   const f=s.meal,i=Number(k),o=f.orders[i];
   if(id==='close'&&!f.pots.some(p=>p?.started)){close(s);return true}
   if(f.done)return false;
   if(id==='delay'&&s.tide&&!f.delay&&o?.status==='wait'&&!menu[o.dish][3]&&o.limit<3){
    o.limit++;f.delay=true;s.log='小满改签了船票，多等一拍。';return true;
   }
   if(id==='cancel'&&f.pots[i]&&!f.pots[i].started){
     f.pots[i].ids.forEach(n=>f.orders[n].status='wait');f.pots[i]=null;s.log='开火前可随时重新排锅。';return true;
   }
   if(id==='order'){
    const z=assignable(s,i,x);
    if(!z)return false;
    if(z.instant){s.prep-=o.size;serve(s,i,x);s.log='预备汤直接上桌。';finishBeat(s,true);return true}
    if(z.merge)f.pots[z.slot].ids.push(i);
    else f.pots[z.slot]={food:x,left:menu[x][1],ids:[i],started:false};
    o.status='queued';s.log=z.merge?'同锅做两份，省下一口锅。':menu[x][0]+'排进了'+(z.slot?'右':'左')+'锅。';return true;
   }
   if(id==='fire')return tick(s);
   return false;
 }
 if(id==='sail'&&!s.used&&canTravel(s,k)&&['fog','tide','sun'].includes(k)&&Array.isArray(dice)&&dice.length===5&&dice.every(n=>Number.isInteger(n)&&n>0&&n<7)){
   const rolled=dice.slice();if(!s.trips){rolled[0]=2;rolled[1]=4}
   if(rolled[4]===rolled[2])rolled[4]=rolled[2]%6+1;
   Object.assign(s,cargo(),{planet:k,scene:'field',rolled,used:true,shift:k==='sun'&&x==='watch',log:''});s.trips++;return true;
 }
 if(id==='pack'&&s.fog&&s.route==='crew'&&!s.tide&&!s.escort&&s.pantry.c&&s.firstShop===''){
   s.pantry.c--;s.escort=true;s.tickets+=2;s.total+=2;s.log='船员收下饭包，给你 2 券并护送取贝。';return true;
 }
 if(id==='build'&&s.tide&&['window','pier'].includes(k)&&!s[k]&&(!s.firstShop||s.ending)){
   const fee=s.firstShop?9:6;if(s.tickets<fee)return false;
   s.firstShop||=k;s[k]=true;s.tickets-=fee;s.log='桌子摆好了，暖星通航！';return true;
 }
 if(id==='buy'&&s.tide&&s.tickets>=2&&['m','b'].includes(k)){
   s.tickets-=2;s.pantry[k]++;s.log='加急到货，'+labels[k]+' +1';return true;
 }
 if(id==='open'){
   if(!s.used)s.prep+=2;
   s.prep+=s.pendingSoup;s.pendingSoup=0;
   s.meal={wave:0,waves:s.tide?3:2,groups:s.firstShop?2:s.tide?1:0,guests:0,count:0,paidWaves:0,tips:0,special:false};
   newWave(s);s.log='先给两口锅排菜，开火才会过一拍。';return true;
 }
 if(id==='banquet'&&canFeast(s,k)){
   deduct(s.pantry,feasts[k][1]);s.tickets-=18;s.scene='complete';
   s.ending={key:k,trips:s.trips,nights:s.nights,served:s.served,total:s.total,losses:s.losses,retreats:s.retreats};s.log='';return true;
 }
 if(id==='review'&&s.ending){s.scene='complete';return true}
 return false;
}
function step(state,id,dice=null){
 const s=structuredClone(state);
 return act(s,id,dice)?s:state;
}
const api={fresh,step,labels,places,stars,pass,goal,item,target,steps,power,result,menu,feasts,list,marks,people,season,entries,stock,choices,assignable,earnings,canFeast,canTravel,
 visiting:()=>false,ready:s=>!!s.meal,shortage:()=>1,produce:item};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.KitchenRules=api;
})(globalThis);
