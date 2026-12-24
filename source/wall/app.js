(()=>{
'use strict';
const R=KitchenRules,$=id=>document.getElementById(id),{portrait,chart}=CafeArt,I=icon;
const app=$('app'),dialog=$('dialog'),storeKey='starport-wall-night-v1';
const foodIcon={m:'mushroom',b:'shell',o:'orange',c:'shoot',h:'shoot',wm:'mushroom',wb:'shell'};
const btn=(k,text,kind='',disabled=false)=>'<button data-k="'+k+'" class="'+kind+'" '+(disabled?'disabled':'')+'>'+text+'</button>';
const main=(k,t,i='',off=false)=>btn(k,(i?I(i):'')+t,'button main',off);
const soft=(k,t,i='',off=false)=>btn(k,(i?I(i):'')+t,'button light',off);
const mini=(k,t,off=false)=>btn(k,t,'mini',off);
const head=(title,note='')=>'<div class="headline"><h1>'+title+'</h1><p>'+note+'</p></div>';
const note=(k,title,body,action='book')=>btn(action,portrait(k)+'<span><strong>'+title+'</strong><small>'+body+'</small></span>'+I('arrow'),'order');
const row=(a,b)=>'<div class="tally"><span>'+a+'</span><b>'+b+'</b></div>';
const chip=(name,icon)=>I(icon)+name;
const fmt=(p,fallback='空')=>Object.keys(R.labels).filter(k=>p[k]).map(k=>R.labels[k]+' ×'+p[k]+(p['w'+k]?'（整 '+p['w'+k]+'）':'')).join('　')||fallback;
const cost=c=>Object.entries(c).map(([k,n])=>({wm:'整菇',wb:'整贝'}[k]||R.labels[k])+' ×'+n).join('　')||'基础食材';
const wallCount=()=>Object.values(s.wall).filter(w=>w.posted).length;
let s=R.fresh(),journal=[],blockedSave=false,popup='',chosen=-1,timer,busy=false;
try{
 const restore=JSON.parse(localStorage.getItem(storeKey)||'[]');
 let temp=R.fresh();
 if(!Array.isArray(restore))throw Error();
 for(const [cmd,r] of restore){
   if(typeof cmd!=='string'||!/^[A-Za-z0-9:]+$/.test(cmd))throw Error();
   const n=R.step(temp,cmd,r);if(n===temp)throw Error();temp=n;
 }
 s=temp;journal=restore;
}catch{blockedSave=true}
function save(){
 if(blockedSave)return;
 try{localStorage.setItem(storeKey,JSON.stringify(journal))}catch{blockedSave=true;toast('浏览器不允许保存，当前页面仍可玩。')}
}
function toast(t,ms=2000){
 clearTimeout(timer);$('toast').textContent=t;
 $('toast').classList.toggle('show',!!t);if(t)timer=setTimeout(()=>$('toast').classList.remove('show'),ms);
}
function moving(on){app.setAttribute('aria-busy',String(on||busy))}
const world=new DinerWorld($('world'),$('markers'),{moving,interact:sceneTap,blocked:id=>sceneTap(id)});
const roll=()=>Math.floor(Math.random()*6)+1;
function dice(){
 const v=Array.from({length:5},roll);
 while(v[4]===v[2])v[4]=roll();
 return v;
}
function commit(cmd){
 const d=cmd.startsWith('sail:')?dice():null;
 const n=R.step(s,cmd,d);if(n===s){toast('当前条件还不够，先看看手账。');return}
 const old=s;s=n;journal.push([cmd,d]);save();
 chosen=-1;
 const event=cmd.split(':')[0];
 const spawn=old.scene!==s.scene?(event==='return'?'return':'start'):null;
 const changes=old.log!==s.log;
 hide();world.configure(s,spawn);render();
 if(s.story)show('story');
 else if(s.recap)show('summary');
 else if(event==='pin'||event==='reply')show('wall');
 else if(event==='buy'||event==='ship'&&!s.meal)show('supply');
 else if(event==='return')toast(s.log);
 else if(event==='fire'||event==='quick'||event==='inner'||event==='outer'||event==='spice'||event==='pick'||event==='banquet'){
   world.burst(({pick:'inner',outer:'outer',spice:'guard'})[event]||'stove','#ffd672');
   if(event==='fire'&&changes&&!s.meal.done)toast(s.log,1250);
 }else if(changes&&s.log&&['build','pack','delay','save','cut','mirror','order'].includes(event))toast(s.log,1400);
}
function aim(){
 if(s.ending)return ['自由营业','收集夜市六味，或看看纪念墙。','sun'];
 if(!s.fog){
  if(!s.route)return [s.pantry.m>=2?'第一锅，给谁吃？':'阿禾想喝雾菇汤',s.pantry.m>=2?'焖饭开雾门，家乡汤点亮雾星':'雾菇 '+s.pantry.m+' / 2　可分趟带回','fog'];
  return [s.pantry.c?'给阿禾煮云笋羹':'船员在雾门等你',s.pantry.c?'第二拨留一口锅给她':'免战走捷径，采两份云笋','crew'];
 }
 if(!s.tide)return ['小满的'+R.menu[R.season(s)][0],'盐贝 '+s.pantry.b+' / '+R.target(s)+'　'+(s.route==='soup'?'观潮图可预读':s.escort?'已请船员护送':'留笋或换护送'),'tide'];
 if(!s.firstShop)return ['添一桌给阿晴','扩店需要 6 券，暖星随后通航','sun'];
 if(!s.sun)return ['阿晴想吃暖橙冻',s.pantry.o?'第二拨用一只橙招待她':'去暖星选果篮或橙苗','sun'];
 return ['三桌拼成一桌','归航宴　'+s.tickets+' / 18 券　点开看食材','sun'];
}
const enough=()=>R.season(s)&&Object.keys(R.menu[R.season(s)][2]).every(k=>s.pantry[k]>=R.menu[R.season(s)][2][k]);
const sceneNames=['fogSeat','tideSeat','sunSeat'];
function port(mark){
 const [a,b,k]=aim(),dest=R.goal(s),ok=!s.used&&dest&&(!enough()||s.sun),grow=s.tide&&!s.firstShop&&s.tickets>=6;
 const feast=R.canFeast(s,'pot')||R.canFeast(s,'cup');
 mark('wall',wallCount()?'纪念墙 '+wallCount():'纪念墙','picture',Object.values(s.wall).some(w=>!w.posted)?'next':'');
 mark('dock',s.used?'已归港':dest?'去'+R.places[dest]:'扩建','ship',ok&&!feast?'next':'');
 mark('stove','开晚市','pot',!ok&&!grow&&!feast?'next':'');
 ['fog','tide','sun'].forEach((role,i)=>{if(i<2||s.firstShop)mark(sceneNames[i],R.people[role],s[role]?'litstar':['mushroom','shell','orange'][i],s[role]?'gain':'')});
 let tools=mini('forecast','看预订')+(s.tide?mini('supply','补货'):'')+(s.route==='crew'&&s.fog&&!s.tide&&!s.escort&&s.pantry.c?mini('packAsk','换护送'):'');
 const primary=feast?main('feast','开归航宴','bowl'):grow?main('build','扩店','shop'):ok?main('travel','出航 · '+R.places[dest],'ship'):main('opening','开晚市','shop');
 const second=ok||grow||feast?soft('opening','开晚市'):s.sun?soft('feast','归航宴'):!s.used&&dest?soft('travel','出航'):s.tide&&!s.firstShop?soft('build','扩店'):'';
 return [note(k,a,b,s.sun?'feast':'forecast')+'<div class="quicklinks">'+tools+'</div>',second+primary];
}
function field(mark){
 const p=s.planet,a=R.item(s),food=R.labels[a],r=R.pass(s)&&p==='fog',home=soft('return',s.outer&&!s.won?'早返备汤':'返航','return',s.rescue);
 mark('dock','返航','return');
 if(p==='sun'){
   const u=s.mirror==='nursery',done=s.harvested;
   mark('mirror','日镜','sun',!s.mirror?'next':'');
   mark('fruit','摘三橙','orange',s.mirror&&!u&&!done?'next':'');
   mark('nursery',s.seed?'已育苗':'橙与苗','shoot',u&&!done?'next':'');
   return [note('sun',done?'带着阳光回店':s.mirror?'采收前还可以转镜':'把日光照向哪边？',done?fmt(s.bag)+(u?' ＋ 橙苗':''):s.seed?'橙树每两晚结果':'果园三只橙，育苗一橙一苗'),
   done?main('return','返航入库','return'):home+(s.mirror?main('harvest',u?'采橙取苗':'采三只橙','orange'):soft('mirror:fruit','果园')+(!s.seed?main('mirror:nursery','育苗台') :''))];
 }
 if(p==='fog'){
   mark('gate',s.crossed?'已穿过':'雾门',r?'key':'lock',r&&!s.crossed?'next':r?'gain':'lock');
   mark('grove',s.gathered?'已采':'云笋 ×2',r?'shoot':'lock',s.crossed&&!s.gathered?'next':'');
 }
 if(r)return [note('crew',s.gathered?'云笋到手':s.crossed?'栈桥尽头有两株笋':'跟着船员走','一份做羹，另一份可留给小满'),home+(!s.crossed?main('gate','穿过雾门','key'):!s.gathered?main('grove','采两份笋','shoot'):'')];
 mark('outer',s.outer?'已采':food+' +1',s.outer?'check':foodIcon[a],!s.outer?'next':'done');
 mark('guard',s.won&&s.points&&!s.spice?'采香葱':s.won?'已通过':'守卫',s.won?'check':'guard',s.outer&&!s.won?'next':'');
 mark('inner',s.inner?'已采':'内圈 2 步',s.won?foodIcon[a]:'lock',s.won&&!s.inner&&s.points>=2?'next':'');
 if(!s.outer)return [note(p,'外围采'+food,s.escort&&p==='tide'&&!s.tide?'船员护送，不必拼点':'拿一份早返，或拼点去内圈'),home+main('outer','采'+food,foodIcon[a])];
 const q=s.quality,rolled=s.rolled,move=rolled[+s.swap],atk=rolled[s.swap?0:1],h=R.steps(s),str=R.power(s);
 const chart=s.route==='soup'&&p==='tide';
 const l='<div class="steps">'+[1,2,3,4].map(n=>'<i class="'+(n<=(s.won?s.points:h)?'lit':'')+'"></i>').join('')+'<b>'+(s.won?s.points:h)+' 步</b></div>';
 if(!s.won){
  const prev=['胜','平','负'].map((a,i)=>'<span>'+a+'　'+(h-i-1)+' 步</span>').join('');
  return [head('分骰过栈桥',p==='fog'?'移动满 3 得 4 步，满 2 战力 +1（最高 6）。':'移动满 4 得 4 步，满 2 战力 +1（最高 6）。')+
    '<div class="duo">'+btn('swap',die(move,'teal')+'<small>移动 '+move+'</small>','die')+btn('swap',I('arrow')+'交换','flip')+btn('swap',die(atk,'gold')+'<small>战斗 '+atk+'</small>','die')+'</div>'+
    l+row('战力 '+str+(str>atk?'　先手 +1':''),chart?'观潮图　'+[rolled[2],rolled[4]].sort().join(' 或 '):'守卫　1～6')+
    '<div class="odds">'+prev+'</div><p>内圈要 2 步，香葱要 1 步。早返保一份，另备清汤。</p>',home+main('fight','和守卫拼点','guard')];
 }
 const opposed=s.escort&&p==='tide'&&!s.tide;
 const result=opposed?head('船员放下栈桥','本趟免战直达内圈。'):head(['拼点失手','平手','拼点胜利'][R.result(s)+1],'战力 '+str+'　对手 '+rolled[2]+'　消耗 '+(2-R.result(s))+' 步');
 const diceBar=opposed?'':'<div class="versus">'+die(str,'teal')+'<b>对</b>'+die(rolled[2],'red')+'</div>';
 const whole=s.bag['w'+a];
 return [(q?head(whole?'保住整份'+food:s.rescue?'差一点就能保住':'切料也能做菜','完整检定　4 点及以上')+'<div class="versus">'+die(q,'gold')+'<b>'+(s.rescue?'花 1 步补救？':whole?'可接整料订单':'可做家乡菜')+'</b></div>':result+diceBar)+l+
   row('船舱',fmt(s.bag))+
   (s.rescue?'<p>补救可接摄影师的单。保留步数可换香葱。</p>':
    (!s.inner?'<p>'+(s.points>=2?'进内圈再拿一份。完整度差 1 点时，可花一步补救。':'没赶到内圈。外围这份可以回店，明天再出发。')+'</p>':'')+
    (s.points>0&&!s.spice?btn('spice',I('shoot')+'采香葱　1 步，能换餐','extra'):'')+
    (!s.points?'<p>步数用完，可免费返航。</p>':'')),
   s.rescue?soft('cut','留步取切料')+main('save','保住整份'):s.points>=2&&!s.inner?home+main('pick','采集 · 2 步',foodIcon[a]):main('return','返航入库','return')];
}


function shift(mark){
 const f=s.meal;
 if(f.done)return [head('客人都走了','今晚招待了 '+f.guests+' 人。')+row('预计进账',R.earnings(s).income+' 券')+row('打烊送货',delivery()),main('close','打烊结算','ticket')];
 const orders=f.orders.map((o,i)=>{
    const isWait=o.status==='wait',label=menuName(o.dish),ready=R.assignable(s,i,o.dish);
    const sym=o.status==='served'?'check':o.status==='queued'?'pot':'bowl';
    mark(i===2&&!s.firstShop?'counter':sceneNames[i],o.name,sym,isWait?'':o.status==='served'?'gain':'next');
    const eta=o.limit-f.turn+1;
    const action=isWait?(ready?'可排锅':eta<=0?'可打包':'看替代'):o.status==='queued'?'已排锅':'已送达';
    const simple=o.key==='neighbor'&&R.assignable(s,i,'quick')?'quick':o.key==='neighbor'&&ready?'soup':'rice';
    const fast=isWait&&!R.menu[o.dish][3]&&R.assignable(s,i,simple);
    const shortcut=fast?btn('order:'+i+':'+simple,simple==='soup'?'煮清汤':simple==='quick'?'上备汤':fast.merge?'合饭团':'做饭团','direct'):'';
    return '<div class="seat">'+btn('select:'+i,portrait(o.key)+'<span><b>'+(o.star?'★ ':'')+o.name+(o.size>1?' ×'+o.size:'')+'</b><small>'+(o.actual?menuName(o.actual):label)+(isWait&&eta>0?' · 余 '+eta+' 拍':'')+'</small></span>'+(fast?'':'<em>'+action+'</em>'),'guest '+o.status,!isWait)+shortcut+'</div>';
 }).join('');
 const pots=f.pots.map((pot,j)=>btn('cancel:'+j,'<span class="lid">'+I('pot')+'</span><span><b>'+(pot?menuName(pot.food)+(pot.ids.length===2?' ×2':''):(j?'右锅':'左锅'))+'</b><small>'+(pot?(pot.started?'还需 '+pot.left+' 拍':pot.left+' 拍 · 撤下'):'空闲')+'</small></span>','pot '+(pot?'lit':''),!pot||pot.started)).join('');
 return ['<div class="strip"><h1>第 '+f.wave+' / '+f.waves+' 拨</h1><b>第 '+f.turn+' 拍 / 3</b></div>'+
  '<div class="guests">'+orders+'</div><div class="pots">'+pots+'</div>'+
  '<div class="serviceBar">'+mini('kitchenHelp','排菜说明')+'<span>'+(s.prep?'预备汤 '+s.prep+'　':'')+f.guests+' 位已用餐</span>'+mini('supply','到货')+'</div>',
  soft('closeAsk','收摊','',f.pots.some(p=>p?.started))+main('fire',f.pots.some(Boolean)?'开火一拍':'请点客人排菜','pot',!f.pots.some(Boolean))];
}
function menuName(k){return R.menu[k][0]}
function delivery(){return !s.fog?'阿禾落座后开通':s.pier?'菇与贝各 1 份':s.tide&&s.source==='b'?'盐贝 1 份':'雾菇 1 份'}
function render(){
 const isSheet=!!(s.meal||s.outer||s.ending&&s.scene==='complete');
 app.dataset.sheet=isSheet?'yes':'no';
 app.dataset.page=s.meal?'market':s.scene;app.dataset.busy=String(busy);
 $('stage').dataset.place=s.planet||'home';
 $('chart').innerHTML=chart(s);
 $('ledger').innerHTML=btn('book',I('ticket')+'<b>'+s.tickets+'</b><span>餐券</span>');
 const bag=s.planet?s.bag:s.pantry;
 $('inventory').innerHTML='<div class="bag"><b>第 '+s.day+' 天</b>'+Object.keys(R.labels).filter(k=>bag[k]).map(k=>'<span data-item="'+k+'">'+I(foodIcon[k])+R.labels[k]+' '+bag[k]+(bag['w'+k]?' · 整'+bag['w'+k]:'')+'</span>').join('')+'</div>';
 const labels=[],mark=(id,text,symbol,tone='')=>labels.push({id,text,symbol,tone});
 const e=s.ending;
 const [panel,actions]=s.scene==='complete'?[head('最后一班船到了','灯还亮着，锅里的汤正好。')+
 '<div class="feastGuests">'+['fog','tide','sun'].map(portrait).join('')+'</div><h2>'+R.feasts[e.key][0]+'</h2>'+row('营业 '+e.nights+' 晚','招待 '+e.served+' 人')+row('出航 '+e.trips+' 趟','累计 '+e.total+' 券')+row('纪念物 '+wallCount()+' 件','回信 '+s.gifts+' 封')+mini('wall','看纪念墙'),soft('reset','重开')+main('continue','回店营业')]:
 s.meal?shift(mark):s.planet?field(mark):port(mark);
 $('panel').innerHTML=panel;$('actions').innerHTML=actions;$('panel').scrollTop=0;
 $('markers').innerHTML=labels.map(l=>'<div class="anchor" data-spot="'+l.id+'">'+btn('spot:'+l.id,'<span>'+I(l.symbol)+l.text+'</span>','mark '+l.tone)+'</div>').join('');
 world.setLabels(labels);moving(world.busy);
 const fresh=Object.values(s.wall).some(w=>!w.posted||!w.reply&&s.stamps);
 document.querySelector('header [data-k=wall]').classList.toggle('notice',fresh);
}
function hide(){
 popup='';if(dialog.open)dialog.close();
 world.halt=false;
}
function modal(title,html,style='',close=true){
 dialog.className=style;
 dialog.innerHTML='<div class="title"><h2 id="title">'+title+'</h2>'+(close?btn('exit','×','x'):'')+'</div>'+html;
 if(!dialog.open)dialog.showModal();
 world.halt=true;dialog.scrollTop=0;
}
const confirm=(cmd,t,off=false)=>'<div class="two">'+soft('exit','再想想')+main(cmd,t,'',off)+'</div>';
const quotes={
 fog:s=>'「闻到汤味，就知道还有一班船没走。」'+(s.route==='soup'?'阿禾摊开航图。下回到潮星，能提前看见两个候选点数。':'笋还剩一份，可以配一贝合菜，或送船员换护送。'),
 crew:()=> '「焖饭还热着！下回跟我们的船过雾门。」下一趟去雾星免战采两份云笋。阿禾还在等你。',
 tide:()=> '「岸上还有一个人，我能替他改签吗？」每晚一次，请小满让一个普通客人多等一拍。扩店后可以去暖星。',
 sun:()=> '「勺子里还藏着白天。」三颗星都亮了，备齐食材与 18 券就能摆归航宴。',
 picture:()=> '「看，灯就倒映在整份菜上！」摄影师把刚拍好的小照留给了小店。'
};
function wall(){
 const active=Object.keys(s.wall);
 const pieces=Object.keys(R.marks).map(k=>{
    const [title,who,desc,prompt,response,reward]=R.marks[k],w=s.wall[k];
    if(!w)return '<section class="emptyPin"><i>+</i><b>'+who+'</b><small>'+(k==='picture'?'做一次整料料理':'首次招待后留念')+'</small></section>';
    return '<section class="letter '+k+(w.posted?' posted':'')+'"><i class="pin"></i>'+souvenir(k)+'<b>'+title+'</b><span>'+who+' · 第 '+w.date+' 天</span><p>'+desc+'</p>'+
      (s.planet&&!w.reply?'<div class="answer">回港后可以挂上纪念物、交换留言。</div>':!w.posted?main('pin:'+k,'挂上墙','picture'):w.reply?'<div class="answer">第 '+w.reply+' 天回信<br>'+response+'</div>':
       btn('reply:'+k,prompt+'<small>用 1 印章换'+reward+'</small>','exchange',s.stamps<1))+'</section>';
 }).join('');
 modal('星港纪念墙','<div class="mint"><span>每晚招待满 4 人得 1 枚印章。给食客留言，收一份回礼。</span><b>'+s.stamps+' 印章</b></div><div class="cork">'+pieces+'</div><p class="wallfoot">'+
 (active.length?'挂上 '+wallCount()+' 件　·　收到 '+s.gifts+' 封回信　·　原件会一直留在店里。':'翻开第一张点菜单，看看谁愿意在这儿留下故事。')+'</p>','board');
}
function person(i){
 const f=s.meal,o=f.orders[i];if(!o||o.status!=='wait')return;
 const left=f.turn,preview=R.stock(s);
 const choices=R.choices(s,i).map(k=>{
    const [food,n,c,role]=R.menu[k],ok=R.assignable(s,i,k);
    const spare=['m','b'].find(id=>c[id]&&preview[id]-preview['w'+id]<c[id]);
    const missing=Object.keys(c).find(v=>c[v]>preview[v]);
    let msg=ok?ok.instant?'立即上桌':ok.merge?'合锅':'排入'+(ok.slot?'右':'左')+'锅':
      k==='quick'?'预备汤不足':missing?'缺'+cost({[missing]:c[missing]-preview[missing]}):f.turn+n-1>o.limit?'来不及':'锅已满';
    return btn('order:'+i+':'+k,'<span><b>'+food+(k===o.dish?'　★':'')+'</b><small>'+cost(c)+(n?' · '+n+' 拍':'')+(spare&&ok?' · 会切整料':'')+'</small></span><em>'+msg+'</em>','choice '+(k===o.dish?'first':''),!ok);
 }).join('');
 const late=s.tide&&!f.delay&&o.limit<3&&!R.menu[o.dish][3]?mini('delay:'+i,'请小满改签 · 多等 1 拍'):'';
 const line=o.dish==='stew'?'开火锁定家乡菜，雾星点亮，获得观潮图。':o.dish==='crew'?'焖饭会用去两份菇，开雾门。想留给阿禾就选饭团。':o.key==='picture'?'整份料理会留下一张照片，点饭团可换餐。':o.key==='neighbor'?'带个保温壶，替我盛一份热汤吧。':o.key==='fast'?'我马上上船，得带着走。':o.key==='last'?'船还在等我，热的就好。':'给我留份'+menuName(o.dish)+'吧。';
 modal(o.name+' · '+o.size+' 人','<div class="dialogGuest">'+portrait(o.key)+'<p>'+line+'</p></div><div class="strip"><b>当前第 '+left+' 拍</b><span>最迟第 '+o.limit+' 拍</span></div>'+choices+late,'diner');
}


function show(type){
 world.cancelWalk();toast('');popup=type;
 const [id,k]=type.split(':'),[a,b]=aim();
 if(id==='select')return person(+k);
 if(id==='wall')return wall();
 if(id==='story'){
   const key=s.story;
   return modal((key==='crew'?'夜班船员':R.people[key])+' · '+(key==='crew'?'雾门通行证':R.marks[key][0]),'<div class="storyPic">'+portrait(key)+(key==='crew'?I('key'):souvenir(key))+'</div><p>'+quotes[key](s)+'</p>'+main('read',key==='crew'?'收下通行证':'收好纪念物','check'),'story',false);
 }
 if(id==='summary'){
   const q=s.recap;
   return modal('第 '+q.day+' 晚　收摊',row('招待 '+q.guests+' 人',q.count+' 张订单')+row('开席 +'+q.base+'　偏好 +'+q.tips+'　合锅或整料 +'+q.chef,'+'+q.income+' 券')+row('到货',fmt(q.goods,'无'))+row('食客印章',q.stamp?'+1 枚':'未满 4 人')+
    (Object.values(s.wall).some(v=>!v.posted)?'<p>新纪念物可以挂上墙了。</p>':'')+
    '<p>明日　'+a+'。</p>'+main('next','迎接明天','sun'),'summary',false);
 }
 if(id==='reset')return modal('从空店重新开始？','<p>将清空纪念墙版的存档、印章和星图。旧版试玩进度独立保留。</p>'+confirm('restart','确认重置'));
 if(id==='travel'){
   const p=R.goal(s);
   return modal('选一条航线','<p>每天一趟。留店不开船，营业前能多备两碗汤。</p>'+['fog','tide','sun'].filter(z=>R.canTravel(s,z)).map(z=>btn('sail:'+z,I(z)+'<span><b>'+R.places[z]+(z===p?'　·　当前目标':'')+'</b><small>'+
    (z==='sun'?'三橙或一橙一苗':z==='fog'?R.pass(s)?'免战拿两份笋':'雾菇 · 移动 3 走近路':s.escort&&!s.tide?'船员护送':'盐贝 · 移动 4 走近路')+'</small></span>'+I('arrow'),'choice '+(z===p?'first':''))).join('')+
     (s.firstShop?soft('sail:sun:watch','托常客代班去暖星 · 带果返航多一碗汤'):'')+(s.route==='crew'&&s.fog&&!s.tide&&!s.escort&&s.pantry.c?soft('packAsk','留笋配贝，或换护送'):''));
 }
 if(id==='forecast'||id==='opening'){
   const one=R.entries(s,1),two=R.entries(s,2),t=R.season(s);
   const prep=(s.used?s.prep:2)+s.pendingSoup;
   return modal('今晚的预订',row('第一拨 · '+one[1].name,menuName(one[1].dish))+row('第二拨 · '+two[0].name,menuName(two[0].dish))+
   '<p>'+(!s.route?'两份菇只够一锅。选焖饭就开雾门，给船员上饭团就能留菇给阿禾。':t?'常客约定需要 '+cost(R.menu[t][2])+'。食材不够可上饭团改约。':'有完整食材时，试着接摄影师的单。')+'</p>'+
   row('店里',fmt(s.pantry))+row('现在开店',prep+' 碗预备汤')+
   (s.used?'':'<p>开门后今天不能再出航。</p>')+
   '<div class="two">'+(!s.used&&R.goal(s)?soft('travel','先出航'):soft('exit','返回'))+main('open','开始营业','shop')+'</div>');
 }
 if(id==='closeAsk')return modal('提前收摊？','<p>未完成的预订可再约。至少完成两单才送货、推进果树生长。已上桌的菜照常结算。</p>'+confirm('close','结束今晚'));
 if(id==='packAsk')return modal('送出最后一份云笋？','<p>船员支付 2 券，护送你拿两贝。留着可用一笋一贝做笋贝双鲜。</p>'+confirm('pack','托船员护送'));
 if(id==='build')return modal('扩店，摆好第三桌','<p>需 6 券。首次扩店开通暖星，通关后可用 9 券添置另一项。</p>'+
   ['pier','window'].filter(k=>!s[k]).map(k=>btn('build:'+k,'<span><b>'+(k==='pier'?'双泊位':'外带窗')+'</b><small>'+(k==='pier'?'每晚送来一份菇、一份贝':'普通替代饭团可补一项偏好奖励')+'</small></span>'+I('arrow'),'choice',s.tickets<(s.firstShop?9:6))).join(''));
 if(id==='supply')return modal('港口到货',row('今晚',delivery())+'<p>至少完成两张订单。'+(s.pier?'双泊位可同时收两船。':'小满落座后可以选择下一船。')+(s.seed?'橙树还要 '+(2-(s.nights-s.seedAt)%2)+' 晚结果。':'')+'</p>'+
   (s.tide&&!s.pier?'<div class="two">'+['m','b'].map(k=>soft('ship:'+k,R.labels[k],foodIcon[k],s.source===k)).join('')+'</div>':'')+
   (s.tide&&!s.meal?'<p>急用时每份 2 券，现买现到。</p><div class="two">'+['m','b'].map(k=>soft('buy:'+k,'买'+R.labels[k],foodIcon[k],s.tickets<2)).join('')+'</div>':'')+row('仓库',fmt(s.pantry))+main('exit','知道了'));
 if(id==='feast')return modal('归航宴 · 18 券',row('已到店',fmt(s.pantry))+row('余额',s.tickets+' 券')+
   (s.ending?main('review','重看归航宴'):Object.entries(R.feasts).map(([k,[name,c]])=>btn('feastAsk:'+k,'<span><b>'+name+'</b><small>'+cost(c)+'</small></span><em>'+(R.canFeast(s,k)?'可开宴':'未齐')+'</em>','choice',!R.canFeast(s,k))).join(''))+soft('supply','查看补货'));
 if(id==='feastAsk')return modal('摆上'+R.feasts[k][0]+'？','<p>使用 18 券和'+cost(R.feasts[k][1])+'。宴后可继续营业。</p>'+confirm('banquet:'+k,'请三位入席'));
 if(id==='book')return modal('星图手账',head(a,b)+row('雾星 · 阿禾',s.fog?(s.route==='soup'?'雾菇汤 · 观潮图':'云笋羹'):'等一碗家乡汤')+row('潮星 · 小满',s.tide?'已落座 · 可改签':'等一份海味')+row('暖星 · 阿晴',s.sun?'已落座':'等一只暖橙')+row('出航 '+s.trips+'　失手 '+s.losses,'早返 '+s.retreats)+row('招待 '+s.served+' 人','累计 '+s.total+' 券')+row('仓库',fmt(s.pantry))+
   row('夜市六味',R.list.filter(k=>s.sales[k]).length+' / 6')+
   '<p>'+R.list.map(k=>(s.sales[k]?'✓ ':'')+menuName(k)).join('　')+'</p>'+
   (s.history.length?row('上晚 '+s.history[0].guests+' 位客人','+'+s.history[0].income+' 券'):'')+
   (!s.meal&&!s.planet&&s.scene==='port'?'<div class="two">'+(!s.used?mini('travel','选航线'):'')+(s.firstShop&&s.ending&&!(s.pier&&s.window)?mini('build','再扩店'):'')+(s.sun?mini('feast','归航宴'):'')+mini('wall','纪念墙')+'</div>':'')+
   '<small>'+(blockedSave?'无法保存新进度，重置后可重试。':'已在本浏览器自动保存。')+'</small>');
 if(id==='person'){
   const w=R.marks[k];
   return modal(w[1]+'的约定','<div class="dialogGuest">'+portrait(k)+'<p>'+w[2]+'</p></div><p>'+(s[k]?quotes[k](s):({fog:'两份雾菇煮汤，或跟船员去采笋做羹。',tide:'给我一锅盐贝煲，留了一份笋也能做笋贝双鲜。',sun:'日镜只有一束光。记得给我留一只暖橙。'})[k])+'</p>'+(s[k]?main('wall','看纪念物'):main('exit','记下了')));
 }
 return modal('怎么开这家店','<p><b>出航</b>　一天一趟。投两骰，点交换分配移动和战斗。首次出航固定 2 和 4。拼点胜平负耗 1、2、3 步，移动达到本星门槛有 4 步，否则 3 步。失手不丢外围食材。</p><p><b>完整度</b>　内圈另掷一骰。4 起保完整，3 可花一步补救。切料仍能做汤。选早返得一碗汤，整天留店得两碗。</p><p><b>双灶</b>　点餐桌或客人排菜，开火前可撤。每拨三拍，两锅一起做。两份单人饭团可合锅。客人超时仍可送饭团，主线菜下晚能再约。</p><p><b>收摊</b>　每拨送达两桌 +1 券，最多 2 券。星标偏好各 +1，合锅或整料再 +1，每晚上限 5 券。招待满 4 人拿印章，到墙上换回礼。</p><p><b>归航宴</b>　阿禾、小满落座后用 6 券扩店。暖星带橙给阿晴，再备 18 券和三地食材摆宴。WASD 移动，E 互动。</p>'+main('exit','回到食堂'));
}


function sceneTap(id){
 if(dialog.open||busy)return;
 if(id==='wall')return show('wall');
 if(s.scene==='complete')return;
 if(!s.planet){
   const i=id==='counter'?2:sceneNames.indexOf(id);
   if(s.meal){
     if(i>=0&&s.meal.orders[i]?.status==='wait')return show('select:'+i);
     return toast('点等餐的客人排菜，再按开火。');
   }
   if(i>=0)return show('person:'+['fog','tide','sun'][i]);
   if(id==='dock')return s.used?toast('今天已出过航。'):show(R.goal(s)?'travel':'build');
   if(id==='stove')return show('opening');
   return;
 }
 if(s.rescue)return toast('先选保住整份，或留步取切料。');
 if(id==='dock')return action('return');
 if(s.planet==='sun'){
   if(s.harvested)return toast('已采收，可以返航。');
   if(id==='mirror')return action('mirror:'+(s.mirror==='fruit'&&!s.seed?'nursery':'fruit'));
   if(['fruit','nursery'].includes(id))return action(s.mirror===id?'harvest':'mirror:'+id);
 }
 if(R.pass(s)&&s.planet==='fog'){
   if(id==='gate'&&!s.crossed)return action('gate');
   if(id==='grove'&&s.crossed&&!s.gathered)return action('grove');
   return toast('跟船员穿雾门，到云笋台采集。');
 }
 if(['gate','grove'].includes(id))return toast('第一锅给船员做焖饭后才能走雾门。');
 if(id==='outer'&&!s.outer)return action('outer');
 if(!s.outer)return toast('先采外围的一份。');
 if(id==='guard'&&!s.won)return action('fight');
 if(!s.won)return toast('先分好骰子，拼点过守卫。');
 if(id==='guard'&&!s.spice&&s.points>0)return action('spice');
 if(id==='inner'&&!s.inner&&s.points>=2)return action('pick');
 toast('查看剩余步数，返航免费。');
}
function action(cmd){
 if(busy)return;
 const [id,k]=cmd.split(':');
 if(id==='spot')return sceneTap(k);
 if(id==='build'&&!k)return show('build');
 if(id==='exit'){if(!s.story&&!s.recap)hide();return}
 if(id==='restart'){
  hide();s=R.fresh();journal=[];blockedSave=false;save();world.configure(s,'start');render();toast('空店重新开张。');return;
 }
 if(!['read','next','sail','return','mirror','harvest','gate','grove','outer','fight','swap','pick','cut','save','spice','open','order','delay','cancel','fire','close','buy','ship','pin','reply','build','banquet','review','continue','pack'].includes(id))return show(cmd);
 hide();toast('');world.cancelWalk();
 const point=({sail:'dock',return:'dock',outer:'outer',gate:'gate',grove:'grove',fight:'guard',pick:'inner',spice:'guard',mirror:'mirror',harvest:s.mirror,open:'stove',banquet:'stove'})[id];
 const go=()=>{
   if(['fight','pick','outer'].includes(id)&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
     busy=true;moving(true);app.classList.add('rolling');
     const el=document.createElement('div');el.id='roll';
     el.innerHTML=die(1,'gold');$('stage').appendChild(el);
     let count=0;
     const iv=setInterval(()=>{
        count++;el.innerHTML=die(count===9?(id==='fight'?s.rolled[2]:id==='pick'?s.rolled[3]:s.rolled[0]):count%6+1,id==='fight'?'red':'gold');
        if(count===9){clearInterval(iv);setTimeout(()=>{el.remove();app.classList.remove('rolling');busy=false;commit(cmd)},350)}
     },65);return;
   }
   commit(cmd);
 };
 if(point&&world.map.points[point])return world.go(world.map.points[point].front,go);
 go();
}
let prev=null;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||busy)return;
 if(e.detail&&prev&&e.timeStamp-prev.t<215&&Math.hypot(e.clientX-prev.x,e.clientY-prev.y)<16&&prev.b!==b&&!prev.b.isConnected)return;
 prev={x:e.clientX,y:e.clientY,t:e.timeStamp,b};
 if(b.dataset.do)return show('book');
 if(b.dataset.k)action(b.dataset.k);
});
dialog.addEventListener('cancel',e=>{e.preventDefault();action('exit')});
document.addEventListener('keydown',e=>{
 if(dialog.open||busy||e.ctrlKey||e.metaKey||e.altKey||s.scene==='complete')return;
 const key=e.key.toLowerCase(),d=({a:[-1,0],d:[1,0],w:[0,-1],s:[0,1],arrowleft:[-1,0],arrowright:[1,0],arrowup:[0,-1],arrowdown:[0,1]})[key];
 if(d&&!e.repeat){e.preventDefault();world.nudge(...d)}
 else if(key==='e')world.nearest();else if(key==='escape')world.cancelWalk();
});
world.configure(s,'start');render();
if(s.story)show('story');else if(s.recap)show('summary');
else if(blockedSave)toast('本机旧记录不可读或保存受限。重置可重试。',5000);
})();
