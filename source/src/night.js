/* Guest routes, night counter, and the homecoming table. */
(function(root){
  'use strict';
  const R=KitchenRules,I=icon,V=DinerBase;
  const {button:B,head:H,note:N,line:L,badge:badge,group:G,card:C,label:M,receipt,tally:T}=V;
  const num=n=>String(n).padStart(2,'0');
  const tags={fog:'阿禾',tide:'小满',sun:'阿晴'};
  const stars=['fog','tide','sun'];
  const dishes=s=>[s.route==='crew'?'云笋羹':'雾菇汤',s.route==='crew'&&!s.escort?'笋贝双鲜':'盐贝煲','暖橙冻'];
  const planet=s=>!s.fog?'fog':!s.tide?'tide':'sun';
  const aim=s=>s.ending?'自由营业 · 六味 '+Object.keys(s.served).length+'/6':!s.fog?'第一桌 · 雾星':
    !s.tide?'第二桌 · 潮星':!s.firstShop?'扩建 · 6 券':!s.sun?'第三桌 · 暖星':'归航宴 · 18 券';
  const progress=s=>'<div class="progress"><b>'+I('ticket')+'<span id="balance">'+s.tickets+'</span> 餐券</b><span>营业 '+s.nights+' 晚</span><button data-do="log">'+aim(s)+I('arrow')+'</button></div>';
  function chart(s){
    const star=(k,name,lit,locked)=>'<button class="star '+(lit?'on':'off')+((s.planet||'home')===k?' here':'')+'" data-do="chart-'+k+'" aria-label="'+name+(locked?'未通航':lit?'已点亮':'可到达')+'">'+I(k==='home'?'home':lit?'litstar':locked?'lock':'star')+name+'</button>';
    return star('home','母港',true,false)+stars.map((k,i)=>'<i class="track '+(s[k]?'on':'')+'"></i>'+star(k,R.planets[k],s[k],[false,!s.fog,!s.firstShop][i])).join('')+
      '<span class="counter"><b>'+R.stars(s)+'</b> / 3</span>';
  }
  function inventory(s){
    const inventory=s.planet?s.bag:s.pantry;
    const keys=['mushroom','shoot','shell','orange'].filter(k=>k!=='shoot'||!s.tide).filter(k=>k!=='orange'||s.tide);
    return '<div class="stash"><h3>'+(s.planet?'船舱':'仓库')+'</h3>'+keys.map(k=>'<span data-item="'+k+'" class="item '+k+(inventory[k]?' has':'')+'">'+I(k)+R.goods[k]+'<b>'+inventory[k]+'</b></span>').join('')+'</div>'+
      (s.planet?'<div class="pantryMini">店内　'+R.names(s.pantry,'空仓')+'</div>':'');
  }
  const tabs=(s,tab)=>s.fog&&s.scene==='port'?['route','market','feast'].map((id,i)=>
    '<button data-do="tab-'+id+'" class="'+(tab===id?'active':'')+'" aria-pressed="'+(tab===id)+'">'+I(['map','shop','bowl'][i])+['常客与航线','夜市营业','归航宴'][i]+'</button>').join(''):'';
  function guest(s,k){
    const text={
      fog:[s.route==='crew'?'这里的笋煮出来像一朵小云。':'雾天看不见家门，闻着汤味就到了。',
        '往后我给你送菇。'+(s.route==='soup'?'带上这张观潮图，两次浪头都看得清。':'还剩一份笋，你来决定给谁吃。')],
      tide:[s.route==='crew'&&!s.escort?'没想到我家的海和阿禾的山这么搭。':'你听，锅里咕嘟咕嘟的，像退潮。','我每晚都能送一份贝。等店里宽敞了，能再给阿晴留个位子吗？'],
      sun:['只有这一口，尝起来像白天。','咱们把桌子拼起来吧。最后一班船，靠岸时也该吃上热饭。']
    };
    return '<h2 id="dialogTitle">'+tags[k]+' · '+R.planets[k]+'</h2>'+(s[k]?'<p>「'+text[k].join('」</p><p>「')+'」</p>'+L('litstar','点亮这颗星的菜　'+dishes(s)[stars.indexOf(k)],true):
      '<p>'+({fog:s.route?'过雾门采笋，给阿禾做一碗羹。':'阿禾惦记着雾菇汤。先做焖饭给船员，还能找到另一种食材。',tide:!s.fog?'阿禾落座后，去潮星取盐贝。':s.route==='crew'&&!s.escort?'给小满留一份笋配一贝，或把笋送给船员换护送。':'给小满做一锅盐贝煲，需要两份贝。',sun:!s.firstShop?'小满落座后，花 6 券扩店。园丁阿晴来自暖星。':'带回一只暖橙做甜点，留给最后下班的园丁。'})[k]+'</p>')+B('cancel','回到餐厅','return','main');
  }
  const journey=s=>{
    const k=planet(s), crew=R.pass(s), need=R.shortage(s,R.produce({...s,planet:k}));
    if(!s.fog){
      const name=crew?'跟船员走雾门':s.pantry.mushroom?'还差一份雾菇':'第一锅，给谁吃？';
      return {panel:H('bowl','归航夜　/　第一桌',name,crew?'门后有两株云笋。先给阿禾做羹，另一份留着做打算。':
        '阿禾想吃家乡的汤。船员也在等一锅热饭，他们知道一条穿过雾海的路。')+
        receipt(s)+C('brief-fog',I('fog')+'<b>雾星</b>'+badge(crew?'雾门已开':'缺雾菇 ×'+need,'hot'),crew?'上方捷径直达云笋台，全程可以避战。':'外围安全采一份，分两趟拿齐也行。','chosen',true)+
        L('litstar','招待三位常客，扩建小店，攒 18 券摆归航宴。')+
        '<div class="voice"><b>'+(crew?'船员':'阿禾')+'</b>「'+(crew?'你替我们留了饭，今晚我来给你带路。':'雾这么大，船晚点了。还来得及喝碗汤吗？')+'」</div>',
        actions:B('sail','出航 · 雾星','ship','main')};
    }
    if(!s.tide){
      const easy=s.route==='crew'&&!s.escort;
      return {panel:H('tide',s.escort?'船员接单 · 已收 2 券':'阿禾落座 · 菇船开通',easy?'最后一份笋给谁？':s.escort?'有人带你进潮池':'小满在等一锅盐贝',
        easy?'留一份笋配一贝，或送夜班船员换护送和餐券。':s.escort?'船员替你开路。两贝入库前，护送始终有效。':'阿禾留下观潮图。能预读两击，也能分两趟去外围。')+
        receipt(s)+L('mushroom','阿禾捎来雾菇，随时能去夜市卖饭团。',true)+
        C('brief-tide',I('tide')+'<b>潮星</b>'+badge('缺盐贝 ×'+need,'hot'),easy?'保留云笋，只采外围一贝就能回店。':'外围和内圈各一贝。','chosen',true),
        actions:B('sail',easy?'留笋 · 去潮星':'出航 · 潮星','ship','main')+(R.canPack(s)?B('pack','送云笋饭包 · 护送与 2 券','bowl','light'):'')};
    }
    if(!s.firstShop) return building(s);
    const shift=R.watch(s);
    return {panel:H('sun',s.sun?'暖星果园 · 可以回访':'扩建完成 · '+R.plans[s.firstShop].name,
      s.sun?'果园还亮着灯':'给阿晴留一份甜',
      s.sun?(s.seed?'橙树已在母港扎根。可以回果园一次摘三只。':'想省掉往返？回来时可以带一棵苗。'):'果园的日光只够照一边。选一篮熟橙，或给店里种一棵树。')+receipt(s)+
      C('brief-sun',I('sun')+'<b>暖星</b>'+badge('已通航','hot'),s.seed?'鲜果园 · 三只暖橙':'鲜果园 · 三只橙　／　育苗台 · 一橙一苗','chosen',true)+
      L('check','雾菇、盐贝由常客送货，不必重复出航。',true)+
      (shift?N('shop','出航时可请常客代卖'+R.menu[shift.id].name+'，采收带回时结算 +'+shift.value+' 券。','cash'):''),
      actions:(shift?B('watch','请人代班出航','shop','main'):'')+B('sail',shift?'只出航':'出航 · 暖星','ship',shift?'light':'main'),pair:!!shift};
  };
  function building(s) {
    const fee=R.plansCost(s);
    return {panel:H('shop','小满落座 · 两条货船','给第三桌腾个地方','用 '+fee+' 券扩店，开通暖星。通关后可再补另一项。')+
      G(Object.entries(R.plans).map(([k,d])=>C('build-'+k,I(d.icon)+'<b>'+d.name+'</b>'+badge(fee+' 券',s.tickets>=fee?'lit':''),d.desc)).join('')),
      actions:B('tab-market',s.tickets>=fee?'先去夜市营业':'去夜市 · 还差 '+(fee-s.tickets)+' 券','shop',s.tickets>=fee?'light':'main')};
  }
  function market(s,ui) {
    const id=ui.sale,selected=R.canSell(s,id),q=selected?R.quote(s,id,ui.source):null;
    const crowd=R.crowd(s), next=R.crowd(s,1);
    const recent=s.receipt?.reason==='sale'?s.receipt:null;
    const runs=selected?R.schedule(s,id,ui.source):null;
    const batch=s.receipt?.reason==='schedule'?s.receipt:null;
    const activePlan=s.pier&&s.window?'两项齐备':s.firstShop?R.plans[s.firstShop].name:'单泊位';
    const target=s.ending?'集齐六味':R.ready(s)?'回店出餐':!s.tide?'去潮星':!s.firstShop?'扩店 6 券':!s.sun?'去暖星':'归航宴';
    const main=H('shop','第 '+(s.nights+1)+' 晚　/　'+activePlan,crowd.name+' · '+crowd.wants+' +'+crowd.tip+' 券',
      (s.tide?'明晚偏爱'+next.wants+'。任选一道开张，打烊后送货。':'小满落座前只卖饭团。想添新菜，去潮星带回盐贝。'));
    const list=R.available(s).map(k=>{
      const d=R.menu[k],v=R.quote(s,k),ok=R.canSell(s,k);
      const desc=ok?R.names(d.cost):'缺 '+R.names(R.gap(s.pantry,d.cost));
      return '<button data-do="sale-'+k+'" aria-pressed="'+(selected&&id===k)+'" class="dish '+(ok?'':'lack ')+(selected&&id===k?'picked':'')+'"><span>'+d.name+'<b>+'+v.value+'</b></span><small>'+desc+'</small></button>';
    }).join('');
    const ship=s.pier||!s.tide?L('ship','打烊送来　'+R.names(R.delivery(s)),true):
      '<div class="dispatch"><span>打烊送来</span>'+['mushroom','shell'].map(k=>'<button data-do="source-'+k+'" aria-pressed="'+(k===ui.source)+'">'+I(k)+R.goods[k]+' ×1</button>').join('')+'</div>';
    const feedback=selected?L('ticket','收入 '+q.base+(q.tip?' ＋ 偏爱 '+q.tip:'')+(q.extra?' ＋ 外带 '+q.extra:'')+'　余额 '+s.tickets+' → '+(s.tickets+q.value),true):
      batch?L('check','连开 '+batch.count+' 晚 +'+batch.value+' 券 · '+batch.end,true):
      recent?L('check','上晚 +'+recent.value+' 券 · 收到'+R.names(recent.received),true):L('cursor',s.sun?'选菇贝菜可预览连开，最多 3 晚。':'选一道菜预览。'+(s.window?'单料菜已含外带加成。':''));
    const details=selected?'打烊后　'+R.names(q.after):s.seed?(R.nextFruit(s)?'今晚橙树也会结果。':'橙树还要两晚结果。'):R.aim(s);
    const repeat=runs?'<button class="standing" data-do="schedule">'+I('shop')+'预览连开 '+runs.count+' 晚 · 共收 '+runs.value+' 券 '+I('arrow')+'</button>':'';
    return {panel:main+'<div class="dish-grid">'+list+'</div>'+ship+'<div class="market-summary">'+feedback+'<p>'+details+'</p>'+repeat+'</div>'+
      (s.tide?'<button class="subtle" data-do="supply">'+I('plus')+'加急补货 · 菇或贝 2 券一份</button>':''), 
      actions:B('sell',selected?'卖'+R.menu[id].name+' · 收 '+q.value+' 券':'请选今晚的菜','shop','main',!selected)+
        B(s.sun?'tab-feast':'tab-route',target,'arrow','light'),pair:true};
  }
  function banquet(s) {
    if(s.ending) return {panel:H('litstar','归航宴已开 · 自由营业','集齐夜市六味',R.aim(s))+
      G(Object.entries(R.menu).map(([k,d])=>T(d.name,s.served[k]?'已卖 '+s.served[k]+' 晚':'尚未上架')).join(''))+
      (s.pier&&s.window?L('check','双泊位与外带窗都已开工。',true):B(s.pier?'build-window':'build-pier','增设'+(s.pier?'外带窗':'双泊位')+' · 9 券','plus')),
      actions:B('review','回看归航夜','litstar','main')};
    const cards=Object.entries(R.feast).map(([k,d])=>{
      const gap=R.gap(s.pantry,d.cost), ok=R.canFeast(s,k);
      return C('feast-'+k,I(k==='cup'?'orange':'pot')+'<b>'+d.name+'</b>'+badge(ok?'可以开宴':'查看',''+(ok?'lit':'')),
        R.names(d.cost)+'<br>'+(Object.keys(gap).length?'还缺 '+R.names(gap):d.motto),ok?'chosen':'');
    }).join('');
    return {panel:H('bowl','夜航食堂　/　终章','把三桌拼成一桌','三位常客落座后，付 18 券摆宴。任选一道主菜，开宴就能通关。')+
      L('litstar',R.aim(s),true)+G(cards),
      actions:(!s.tide?B('tab-route','回到常客订单','map','main'):
        B('tab-market','夜市营业','shop')+B('supply','加急补货','plus')),pair:!!s.tide};
  }
  function orchard(s){
    const side=s.mirror, picked=s.harvested, nursery=side==='nursery';
    const primary=picked?'dock':side||'mirror';
    const labels=[M('dock','返航',picked?'next':'','return'),M('mirror','转镜',!side?'next':'','sun'),
      M('fruit',picked&&!nursery?'已摘':'果园 ×3',primary==='fruit'?'next':'','orange'),
      M('nursery',s.seed?'已育苗':picked&&nursery?'已取':'育苗台',s.seed?'done':nursery&&!picked?'next':'','shoot')];
    const desc=picked?(nursery?'苗随你返航，以后每营业两晚长一只橙。':'这篮子能让人尝到三份阳光。'):
      '转动中央日镜，把光送到其中一座果台。采收前可改照另一边。';
    const option=(k,title,sub)=>C('mirror-'+k,I(k==='nursery'?'shoot':'orange')+'<b>'+title+'</b>'+badge(k===side?'已照亮':'转向这里',k===side?'hot':''),sub,k===side?'chosen':'',k===side);
    return {labels,panel:H('sun','暖星 · 一束日光',picked?'带着阳光回家':side?'沿金色栈桥采收':'把日光照向哪边？',desc)+
      (picked?N('orange',R.names(s.bag)+(nursery?' ＋ 橙苗':' '),'cash'):G(option('fruit','鲜果园','立刻摘 3 只橙。用完可再来。')+(s.seed?L('shoot','店里已有一棵橙树。',true):option('nursery','育苗台','摘 1 只橙，带回每两晚结果的树。'))))+(s.shift?L('shop','常客代班 · 采收返航 +'+s.shift.value+' 券',true):''),
      actions:picked?B('dock','返航入库','return','main'):
        (side?B('harvest',nursery?'带走橙和树苗':'摘下 3 只暖橙','orange','main'):'')+B('dock','空手返航','return','light'),pair:!picked&&!!side};
  }
  function ending(s) {
    const e=s.ending, dish=R.feast[e.key], saved=dishes(s);
    return {labels:[], panel:H('litstar','主线通关　/　归航夜','最后一班船到了',dish.end+' 客人留下 1 菇、1 贝作回礼。')+
      G(stars.map((k,i)=>L('litstar',tags[k]+'　'+R.planets[k]+' · '+saved[i],true)).join(''))+
      N('bowl',dish.name+'　·　'+R.plans[s.firstShop].name+'<br>'+(e.seed?'窗边的橙树等着下次开花。':'果园的橙皮在锅边晒成了月牙。'),'cash')+
      G(T('开宴前','营业 '+e.nights+' 晚 · 出航 '+e.trips+' 趟')+T('总进账 / 宴后结余',e.earned+' / '+e.tickets+' 券')+T('撤退 / 战败',e.withdrawals+' / '+e.losses+' 次')),
      actions:B('continue','回店自由营业','shop','main')+B('reset','另开新局','reset','light'),pair:true};
  }
  function port(s,ui){
    const ready=R.ready(s),target=planet(s),marketOpen=ui.tab==='market', feastOpen=ui.tab==='feast';
    const labels=[M('dock',ready?'停泊':s.tide&&!s.firstShop?'扩店':s.firstShop?'暖星航线':'去'+R.planets[target],!ready&&!marketOpen&&!feastOpen?'next':'','ship'),
      M('stove',marketOpen?'营业中':ready?'备餐':s.fog?'夜市':'看菜谱',ready||marketOpen?'next':'','pot'),
      M('fogSeat',s.fog?'阿禾 · 送菇':'阿禾 · 等餐',s.fog?'gain':'',s.fog?'litstar':'bowl'),
      M('tideSeat',s.tide?'小满 · 送贝':'小满 · 等餐',s.tide?'gain':'',s.tide?'litstar':'bowl')];
    if(s.firstShop) labels.push(M('sunSeat',s.sun?'阿晴':'第三桌',s.sun?'gain':'',s.sun?'litstar':'bowl'));
    return {labels,...(marketOpen?market(s,ui):feastOpen?banquet(s):ready?V.kitchen(s,ui.chosen):journey(s))};
  }
  function view(s,ui) {
    const battle=['battle','lost'].includes(s.scene),end=s.scene==='complete',sun=s.planet==='sun';
    const parts=end?ending(s):battle?V.battle(s):sun?orchard(s):s.planet?V.field(s):port(s,ui);
    const page=s.scene==='port'?(ui.tab==='route'?(R.ready(s)?'kitchen':'port'):ui.tab):s.scene;
    const place=s.planet?R.planets[s.planet]:'星港食堂';
    const info=battle?'守卫遭遇':sun?'日镜果园':s.planet?'采集区':end?'归航夜':s.ending?'自由营业':s.firstShop?R.plans[s.firstShop].name:'母港';
    const markers=parts.labels.map(l=>'<div class="anchor" data-spot="'+l.id+'"><button class="mark '+l.tone+'" data-do="'+l.id+'"><span>'+I(l.symbol)+l.text+'</span></button></div>').join('');
    return {...parts,page,chart:chart(s),inventory:end?'':inventory(s),ledger:end?'':progress(s),tabs:tabs(s,ui.tab),markers,
      location:I('pin')+place+'<small>'+info+'</small>',trip:'已出航 <b>'+num(s.trips)+'</b> 趟',
      guide:page==='market'?R.crowd(s).name+'「'+R.crowd(s).line+'」':battle?(s.scene==='lost'?'选择重试或回店':'点左右落脚区，或用 ← → 键'):end?'雾星　·　潮星　·　暖星':'点地面移动　·　点标记前往互动'};
  }
  root.DinerView={...V,view,guest,planet,aim,dishes};
})(globalThis);
