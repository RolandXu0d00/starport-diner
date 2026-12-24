/* Pure night-service rules. Economy advances only on an explicit sale. */
(function(root) {
  'use strict';
  const R = typeof module !== 'undefined' && module.exports ? require('./rules.js') : root.KitchenRules;
  const menu = {
    bun:   {name:'雾菇饭团', cost:{mushroom:1}, value:2, art:'mushroom'},
    kebab: {name:'盐贝串', cost:{shell:1}, value:2, art:'shell'},
    rice:  {name:'双港烩饭', cost:{mushroom:1,shell:1}, value:5, art:'bowl'},
    soda:  {name:'暖橙汽水', cost:{orange:1}, value:3, art:'orange'},
    pie:   {name:'蜜菇松饼', cost:{mushroom:1,orange:1}, value:6, art:'pot'},
    grill: {name:'橙香烤贝', cost:{shell:1,orange:1}, value:6, art:'tide'}
  };
  const crowds = [
    {name:'搬运班', wants:'雾菇饭团', ids:['bun'], tip:2, line:'能单手拿着吃吗？我得去接驳船了。'},
    {name:'赶潮队', wants:'盐贝串', ids:['kebab'], tip:2, line:'多烤一会儿，烤到贝壳边上微微焦。'},
    {name:'拼桌客', wants:'双港烩饭', ids:['rice'], tip:3, line:'这边能拼桌吗？锅底的饭也给我。'},
    {name:'观星团', wants:'任意橙味', ids:['soda','pie','grill'], tip:2, line:'带一口阳光去值夜，今晚要看流星呢。'}
  ];
  const plans = {
    pier:{name:'双泊位',icon:'ship',desc:'每晚收菇、贝各 1。每天都能做双港烩饭。'},
    window:{name:'外带窗',icon:'shop',desc:'单料菜每晚多收 2 券。每天选一位供货人。'}
  };
  const feast = {
    pot:{name:'三港暖锅',cost:{mushroom:2,shell:2,orange:1},motto:'先给值夜的人留一碗汤。',end:'小满把锅挪到灯下。最后一班摆渡船靠岸时，汤还滚着。'},
    cup:{name:'落日橙盏',cost:{mushroom:1,shell:1,orange:2},motto:'把暖星的太阳分给每个人。',end:'阿晴在每一只橙盏里点上灯。今晚，走得最远的船也认得回家的路。'}
  };
  const costs={first:6,extra:9,express:2,banquet:18};
  const crowd=(s,offset=0)=>crowds[(s.nights+offset)%crowds.length];
  const has=(pantry,cost)=>Object.entries(cost).every(([key,n])=>pantry[key]>=n);
  function delta(pantry,cost,sign=1) {
    const p={...pantry};
    for (const [key,n] of Object.entries(cost)) p[key]+=n*sign;
    return p;
  }
  const gap=(p,cost)=>Object.fromEntries(Object.entries(cost).map(([k,v])=>[k,Math.max(0,v-p[k])]).filter(([,n])=>n));
  const available=s=>Object.keys(menu).filter(k=>k==='bun'|| (s.tide&&!menu[k].cost.orange) || s.sun);
  const plansCost=s=>s.firstShop?costs.extra:costs.first;
  const canBuild=(s,k)=>s.scene==='port' && s.tide && Object.hasOwn(plans,k) && !s[k] &&
    (!s.firstShop || s.ending) && s.tickets>=plansCost(s);
  const nextFruit=s=>s.seed && (s.nights-s.seedAt)%2===1;
  function delivery(s,source=s.source) {
    const goods=s.pier ? {mushroom:1,shell:1} : {[source]:1};
    if (nextFruit(s)) goods.orange=1;
    return goods;
  }
  function quote(s,id,source=s.source) {
    const d=menu[id];
    const extra=s.window && Object.keys(d.cost).length===1 ? 2:0;
    const tip=crowd(s).ids.includes(id)?crowd(s).tip:0;
    const value=d.value+tip+extra;
    const received=delivery(s,source);
    const after=delta(delta(s.pantry,d.cost,-1),received);
    return {id,base:d.value,extra,tip,value,received,after};
  }
  const canSell=(s,id)=>s.scene==='port' && s.fog && available(s).includes(id) && has(s.pantry,menu[id].cost);
  const canFeast=(s,k)=>s.scene==='port' && !s.ending && s.sun && s.tickets>=costs.banquet &&
    Object.hasOwn(feast,k) && has(s.pantry,feast[k].cost);
  const canBuy=(s,k)=>s.scene==='port' && s.tide && ['shell','mushroom'].includes(k) && s.tickets>=costs.express;
  const canPack=s=>s.scene==='port' && s.route==='crew' && s.fog && !s.tide && !s.escort &&
    s.pantry.shoot>0 && s.pantry.shell===0;
  const canLight=(s,side)=>s.planet==='sun' && s.scene==='field' && !s.harvested && (side==='fruit'||side==='nursery'&&!s.seed);
  function watch(s){
    if(!R.canSail(s,'sun'))return null;
    // Regulars only know the original three dishes. At the window they
    // refill the ingredient they used, even on the last available unit.
    const id=s.pier&&canSell(s,'rice')?'rice':['bun','kebab'].filter(k=>canSell(s,k))
      .sort((a,b)=>quote(s,b).value-quote(s,a).value)[0];
    if(!id)return null;
    const source=id==='kebab'?'shell':'mushroom';
    return {...quote(s,id,source),source};
  }
  // A repeat order reuses the one-night rules for every delivery and price.
  // Never spend fruit, advance beyond a possible ending or charge for restocking.
  function schedule(s,id,source){
    if(!s.sun || !['bun','kebab','rice'].includes(id) || !['mushroom','shell'].includes(source))return null;
    const entries=[];
    let next=s;
    const ready=t=>Object.keys(feast).some(k=>canFeast(t,k));
    while(entries.length<3 && !ready(next) && canSell(next,id)){
      const sold=step(next,'sell',[id,source,next.nights].join('/'));
      const log={...sold.receipt,scheduled:true};
      entries.push(log);
      next={...sold,logs:[log,...sold.logs.slice(1)]};
    }
    if(entries.length<2)return null;
    const value=next.tickets-s.tickets, count=entries.length;
    const end=ready(next)?'已可开宴':!canSell(next,id)?'下一晚缺料':'已排满三晚';
    return {entries,value,count,end,next:{...next,receipt:{reason:'schedule',count,value,end}}};
  }
  // All invalid activity yields the input by identity, including duplicate night confirmations.
  function step(s,action,arg) {
    if(s.scene==='complete' && action==='continue') return {...s,scene:'port',receipt:null};
    if(s.scene==='port'){
      if(action==='delegate'){
        const shift=watch(s);
        if(!shift)return s;
        return {...R.step(s,'sail','sun'),shift};
      }
      if(action==='review'&&s.ending) return {...s,scene:'complete'};
      if(action==='pack' && canPack(s)) return {...s,pantry:delta(s.pantry,{shoot:1},-1),escort:true,tickets:s.tickets+2,
        earned:s.earned+2,receipt:{reason:'pack'}};
      if(action==='build' && canBuild(s,arg)) return {...s,[arg]:true,tickets:s.tickets-plansCost(s),
        spent:s.spent+plansCost(s),firstShop:s.firstShop||arg,receipt:{reason:'build',key:arg}};
      if(action==='buy' && canBuy(s,arg)) return {...s,tickets:s.tickets-costs.express,spent:s.spent+costs.express,
        pantry:delta(s.pantry,{[arg]:1}),receipt:{reason:'buy',key:arg}};
      if(action==='schedule' && typeof arg==='string'){
        const [id,source,n]=arg.split('/');
        return String(s.nights)===n ? schedule(s,id,source)?.next||s : s;
      }
      if(action==='sell' && typeof arg==='string'){
        const [id,source,n]=arg.split('/');
        if(String(s.nights)!==n || !canSell(s,id) || !(source==='mushroom'||source==='shell'&&s.tide)) return s;
        const q=quote(s,id,source),nights=s.nights+1;
        const record={reason:'sale',...q,night:nights,balance:s.tickets+q.value,crowd:crowd(s).name};
        return {...s,nights,source,pantry:q.after,tickets:record.balance,earned:s.earned+q.value,
          served:{...s.served,[id]:(s.served[id]||0)+1},logs:[record,...s.logs].slice(0,6),receipt:record};
      }
      if(action==='feast' && canFeast(s,arg)){
        const cost=costs.banquet;
        const ending={key:arg,nights:s.nights,trips:s.trips,losses:s.losses,withdrawals:s.withdrawals,
          earned:s.earned,tickets:s.tickets-cost,served:{...s.served},seed:s.seed};
        return {...s,scene:'complete',ending,tickets:ending.tickets,spent:s.spent+cost,
          pantry:delta(delta(s.pantry,feast[arg].cost,-1),{mushroom:1,shell:1}),receipt:{reason:'feast',key:arg}};
      }
    }
    if (s.scene==='field' && s.planet==='sun') {
      if(action==='mirror' && canLight(s,arg) && s.mirror!==arg) return {...s,mirror:arg};
      if(action==='harvest' && canLight(s,arg) && s.mirror===arg)
        return {...s,harvested:true,bag:delta(s.bag,{orange:arg==='fruit'?3:1})};
      if(action!=='bank') return s;
      if(s.shift&&s.harvested){
        const {id,source}=s.shift;
        const service=step({...s,scene:'port'},'sell',[id,source,s.nights].join('/'));
        const log={...service.receipt,staff:true};
        const docked=R.step({...service,logs:[log,...s.logs].slice(0,6),scene:'field'},'bank');
        return {...docked,receipt:{...docked.receipt,staff:log}};
      }
    }
    return R.step(s,action,arg);
  }
  // Reminders point at a meaningful change the player can still make.
  function aim(s) {
    if(s.ending) return Object.keys(s.served).length===6 ? '夜市六味已齐，店里挂上了星灯。' : '自由经营 · 收齐六味，挂上星灯';
    if(s.scene==='port'&&R.ready(s))return !s.route?'回灶台选第一锅，确认后才扣料。':'已够料，回常客订单做'+R.dishes[R.orders(s)[0]].name+'。';
    if(!s.fog) return !s.route?'带回 2 份雾菇，决定第一锅给谁。':'采下 2 份云笋，给阿禾煮一碗羹。';
    if(!s.tide) return s.escort?'船员护送，带回 2 份盐贝给小满。':
      s.route==='crew'?'一份笋留给小满，或送给夜班船员。':'到潮星取 2 份盐贝，招待小满。';
    if(!s.firstShop) return s.tickets<costs.first?'攒够 6 券扩店，给第三桌腾地方。':'选一项扩建，开通暖星航线。';
    if(!s.sun) return s.pantry.orange?'用 1 只暖橙做暖橙冻，招待园丁阿晴。':'到暖星分配日光，把暖橙带回来。';
    if(Object.keys(feast).some(k=>canFeast(s,k))) return '食材和餐券都齐了，可以摆归航宴！';
    if(!s.pantry.orange) return s.seed?'下次结果还有 '+(nextFruit(s)?1:2)+' 晚，也可以去暖星现摘。':'去暖星摘橙，给归航宴留一只。';
    if(s.tickets<costs.banquet) return '再赚 '+(costs.banquet-s.tickets)+' 券，给归航宴留够食材。';
    return '查看归航宴菜单，买齐或等船送来缺的食材。';
  }
  const api={...R,menu,plans,feast,costs,crowds,crowd,gap,quote,canSell,canFeast,canBuild,plansCost,canBuy,
    watch,schedule,canPack,canLight,available,delivery,nextFruit,step,aim};
  if(typeof module!=='undefined' && module.exports) module.exports=api; else root.KitchenRules=api;
})(globalThis);
