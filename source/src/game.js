(function () {
  'use strict';
  const R=KitchenRules, V=DinerView, get=id=>document.getElementById(id);
  const app=get('app'), stage=get('stage'), dialog=get('dialog');
  let state=R.start(), guide='', muted=false, audio;
  const ui={tab:'route',sale:null,source:'mushroom',chosen:null};
  const saveKey='starport-night-v04', storage=()=>window.localStorage;
  let journal=[], saved=true, corrupt=false;
  // A short, versioned command history is validated by the same rules as live input.
  function restore(){
    let raw;
    try {raw=storage().getItem(saveKey);}catch{saved=false;return;}
    if(!raw)return;
    try{
      const log=JSON.parse(raw);
      if(!Array.isArray(log)) throw Error();
      let s=R.start();
      for(const entry of log){
        if(!Array.isArray(entry)||entry.length!==2||typeof entry[0]!=='string'||
          !(entry[1]===null||typeof entry[1]==='string')||entry[0]==='reset')throw Error();
        const t=R.step(s,...entry); if(t===s)throw Error();
        s=t;
      }
      state=s;journal=log;
    }catch{corrupt=true;saved=false;}
  }
  function save(){
    if(corrupt)return;
    try{storage().setItem(saveKey,JSON.stringify(journal));saved=true;}
    catch{saved=false;}
  }
  function focusTab(action){
    const s=state;
    ui.sale=ui.chosen=null;ui.source=s.source;
    ui.tab=s.ending?'market':s.scene!=='port'||R.ready(s)?'route':
      action==='sell'&&s.tide&&!s.firstShop&&s.tickets>=6?'route':
      (action==='sell'||action==='buy')&&!s.sun?'market':
      s.sun?(action==='buy'||Object.keys(R.feast).some(k=>R.canFeast(s,k))?'feast':'market'):
      s.tide&&!s.firstShop&&s.tickets<6?'market':'route';
  }
  restore(); focusTab();
  let timer=0, flashTimer=0;
  const world=new DinerWorld(get('world'),get('markers'),{interact:act,blocked,moving});
  const compact=matchMedia('(max-width:660px)');

  // The audio context is first opened on a user gesture. All sounds are optional.
  function unlockSound() {
    if (muted || !window.AudioContext) return;
    try {
      if (!audio) audio=new AudioContext();
      if (audio.state==='suspended') audio.resume().catch(()=>{});
    } catch { audio=null; }
  }
  function sound(notes,unit=.081,kind='sine') {
    if (muted || !audio || audio.state!=='running') return;
    notes.forEach((pitch,i)=>{
      const osc=audio.createOscillator(), gain=audio.createGain();
      osc.type=kind;
      const t=audio.currentTime+i*unit;
      osc.frequency.value=pitch;
      gain.gain.setValueAtTime(.0001,t);
      gain.gain.exponentialRampToValueAtTime(.049,t+.009);
      gain.gain.exponentialRampToValueAtTime(.0001,t+unit+.13);
      osc.connect(gain).connect(audio.destination);
      osc.start(t); osc.stop(t+unit+.16);
    });
  }
  function toast(text,ms=2700) {
    clearTimeout(timer);
    const el=get('toast');
    el.textContent=text;
    el.classList.toggle('show',!!text);
    if (text) timer=setTimeout(()=>el.classList.remove('show'),ms);
  }
  function pop(id,value) {
    const el=get('floatText'),[a,b]=world.anchorPoint(id);
    el.style.left=a+'px'; el.style.top=Math.max(56,b-36)+'px';
    el.textContent=value;
    el.classList.remove('pop');
    void el.offsetWidth; el.classList.add('pop');
    world.burst(id,'#afffea');
  }
  function moving(on) {
    app.classList.toggle('busy',on);
    app.classList.toggle('walking',world.walking);
    app.classList.toggle('swinging',world.swinging);
    app.setAttribute('aria-busy',String(on));
    const short=compact.matches && !state.planet && state.scene!=='complete';
    const status=world.swinging?'闪避中…':world.walking?(short?'正在前往…':'正在前往…　可改点其他目标'):
      short?'点标记互动':guide;
    get('guide').innerHTML=icon(on?'arrow':'cursor')+status;
  }
  compact.addEventListener('change',()=>moving(world.busy));
  function render() {
    const data=V.view(state,ui);
    app.dataset.page=data.page;
    guide=data.guide;
    for (const id of ['location','trip','chart','markers','panel','inventory','actions','ledger','tabs']) get(id).innerHTML=data[id];
    get('actions').classList.toggle('pair',!!data.pair);
    stage.dataset.place=state.planet||'home';
    world.setLabels(data.labels);
    moving(world.busy);
    if (!ui.chosen) get('panel').scrollTop=0;
    if(ui.sale || ui.chosen) {
      const preview=document.querySelector('.market-summary,.preview');
      if(preview)preview.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    app.dataset.save=saved?'ok':'off';
  }
  function reset() {
    state=R.start();journal=[];corrupt=false;save();focusTab();
    clearTimeout(flashTimer);
    get('floatText').classList.remove('pop');
    get('chart').classList.remove('glow');
    world.configure(state,'start');
    render(); window.scrollTo(0,0);
    toast('已从空店重新出发。',1900); sound([390,520]);
  }
  function commit(action,arg) {
    const before=state, after=R.step(before,action,arg);
    if (before===after) return;
    state=after;
    journal.push([action,arg??null]);save();
    const tab=ui.tab;
    focusTab(action);
    if(action==='buy')ui.tab=tab;
    const back=['bank','goHome','withdraw'].includes(action);
    const spawn=(action==='feast'||action==='review')?'start':back?'return':['sail','delegate','retry'].includes(action)?'start':null;
    world.configure(state,spawn); render();
    if (before.scene!==state.scene && window.scrollY>1) window.scrollTo(0,0);
    toast('');
    switch (action) {
      case 'continue':toast('夜市继续营业 · 六味收集进度见归航宴。');break;
      case 'schedule':{
        const r=state.receipt;
        world.burst('stove');
        toast('连开 '+r.count+' 晚 +'+r.value+' 券 · '+r.end+'，明细见手账。');
        break;
      }
      case 'pack': toast('夜班付了 2 券，船员会在潮星放下通道。'); break;
      case 'build': world.burst('sunSeat');toast(R.plans[arg].name+'开工！'+(state.ending?'店里两项设施都齐了。':'第三桌已摆好，去暖星接阿晴。'));break;
      case 'sell':{
        const r=state.receipt;
        world.burst('stove');
        toast(Object.keys(state.served).length===6&&Object.keys(before.served).length<6?'六味集齐 · 星灯点亮！':
          '第 '+state.nights+' 晚 +'+r.value+' 券 · 收到'+R.names(r.received));
        break;
      }
      case 'buy':toast('货已送到 · '+R.goods[arg]+' +1');break;
      case 'mirror':world.burst('mirror');break;
      case 'harvest':pop(arg,arg==='fruit'?'+3 暖橙':'+1 暖橙与橙苗');break;
      case 'outer': case 'inner': case 'grove':
        pop(action,action==='grove'?'+2 云笋':'+1 '+R.goods[R.produce(state)]);
        sound([544,815]); break;
      case 'gate':
        world.burst('gate','#a7ffed'); sound([370,554,740]);
        toast('已穿过雾门 · 无需迎战，云笋台可达。',2100); break;
      case 'sail': case 'retry':
        sound([216,324,432],.095,'triangle');
        if (action==='retry') toast('重新出航 · 耐久已恢复，本趟从外围开始。',2200);
        break;
      case 'cook':
        if (arg==='crew') {
          world.burst('stove','#b8ffde');
          sound([392,494,587]);
          toast('船员吃饱了！雾门已开放，雾星还没亮。',2800);
        } else {
          world.burst(state.sun?'sunSeat':state.tide?'tideSeat':'fogSeat','#ffcc78');
          sound(state.tide?[392,494,587,784,988]:[440,554,659,880],.127);
          toast(state.sun?'阿晴落座 · 三星已亮，筹备归航宴！':state.tide?'小满送来 1 贝 · 去夜市赚 6 券扩店。':'阿禾送来 1 菇 · 开通夜市和潮星！',2900);
          get('chart').classList.add('glow');
          clearTimeout(flashTimer);
          flashTimer=setTimeout(()=>get('chart').classList.remove('glow'),1300);
        }
        break;
      case 'challenge': sound([214,160],.095,'triangle'); break;
      case 'dodge':
        if (state.scene==='lost') sound([240,170,107],.14,'triangle');
        else if (state.won) {
          world.burst('guard');sound([330,494,660]);
          const next=R.pass(state)?(state.gathered?'带云笋回港吧。':'走雾门才能采云笋。'):
            R.canGather(state,'inner')?'可以去内圈采集了。':'食材够了，可以返航。';
          toast('两次反击成功 · '+next,2000);
        }
        else {sound([520,710]);toast('反击成功　1 / 2',1100);}
        break;
      case 'bank': case 'withdraw':
        if(state.receipt.staff)toast('常客代班 +'+state.receipt.staff.value+' 券 · 已收货，详见手账。');
        sound([523,659],.12); break;
    }
  }
  function gateHint() {
    if (state.crossed) return '已经穿过雾门。云笋台和内圈都能到达。';
    if (R.pass(state)) return '先点雾区捷径，跟船员穿过雾门。';
    if (state.route==='soup') return '本次选了家乡菜。雾区捷径只有船员餐路线能走。';
    if (state.route==='crew') return '云笋已入库，这趟雾门不再开放。';
    return '雾门锁着。带回两份雾菇做船员餐，下趟就能过。';
  }
  function blocked(reason) {
    if (reason==='gate') return toast(gateHint());
    if (reason==='guard' || reason==='wall') return toast('内圈有守卫。先采外围再迎战。'+(R.pass(state)?'也可以走雾区捷径。':''));
    if (reason==='nearby') return toast('靠近目标按 E，或直接点场景标记。');
    if (reason && world.map.points[reason]) return act(reason);
  }
  function go(id,callback) {
    const obj=world.map.points[id];
    if (!obj) return;
    toast('');
    world.go(obj.front,callback);
  }
  function switchTab(tab) {
    if(state.scene!=='port'||(!state.fog&&tab!=='route'))return;
    ui.tab=tab;ui.chosen=ui.sale=null;ui.source=state.source;toast('');render();
  }
  function choosePlanet(value) {
    if(value==='home')return showDialog('log');
    if(R.canSail(state,value)) {
      switchTab('route');
      return toast('航线已选，点出航前往'+R.planets[value]+'。');
    }
    return showDialog('guest',value);
  }
  function portAction(id){
    const s=state;
    if(id.endsWith('Seat'))return go(id,()=>showDialog('guest',id.slice(0,-4)));
    if(id.startsWith('tab-'))return switchTab(id.slice(4));
    if(id.startsWith('brief-'))return showDialog('guest',id.slice(6));
    if(id.startsWith('sale-')){
      const k=id.slice(5);
      if(!R.canSell(s,k))return toast('还差 '+R.names(R.gap(s.pantry,R.menu[k].cost))+'。'+(R.menu[k].cost.orange?'可去暖星采收。':'可以先卖单料菜，调整送货。'));
      ui.sale=k;render();return;
    }
    if(id.startsWith('source-')){ui.source=id.slice(7);render();return;}
    if(id==='schedule'&&R.schedule(s,ui.sale,ui.source))return showDialog('schedule',[ui.sale,ui.source,s.nights].join('/'));
    if(id==='sell'&&R.canSell(s,ui.sale)){
      const order=[ui.sale,ui.source,s.nights].join('/');
      return go('stove',()=>commit('sell',order));
    }
    if(['pack','supply','watch'].includes(id))return showDialog(id);
    if(id.startsWith('build-')||id.startsWith('feast-'))return showDialog(...id.split('-'));
    if(['continue','review'].includes(id))return commit(id);
    if(s.scene==='complete')return;
    if(id==='dock'||id==='sail') {
      if(id==='dock'&&s.firstShop&&!R.ready(s)&&ui.tab!=='route')return switchTab('route');
      if(!R.canSail(s,V.planet(s)))return switchTab('route');
      return go('dock',()=>commit('sail',V.planet(s)));
    }
    if(id==='stove')return go(id,()=>{
      if(R.ready(s))return switchTab('route');
      if(s.fog)return switchTab('market');
      showDialog('recipe');
    });
    if(id.startsWith('choose-')){
      const k=id.slice(7);if(R.canCook(s,k)){ui.chosen=k;render();}
    }
    if(id==='cook'){
      const keys=R.orders(s),k=keys.length===1?keys[0]:ui.chosen;
      if(R.canCook(s,k))return go('stove',()=>commit('cook',k));
    }
  }
  function fieldAction(id) {
    if (id==='dock') return go('dock',()=>commit('bank'));
    if (id==='shuttle' && state.gathered)return commit('bank');
    if(state.planet==='sun'){
      if(state.harvested)return toast('本趟已经采收。返航后可再来。');
      if(id==='mirror')return go('mirror',()=>commit('mirror',state.mirror==='fruit'&&!state.seed?'nursery':'fruit'));
      const side=id==='harvest'?state.mirror:id.replace('mirror-','');
      if(!R.canLight(state,side))return toast('店里已经种下橙树。');
      if(state.mirror!==side)return go('mirror',()=>commit('mirror',side));
      if(id.startsWith('mirror-'))return toast('日光已经对准，点果台采收。');
      return go(side,()=>commit('harvest',side));
    }
    if (R.visiting(state) && ['outer','inner','guard'].includes(id))
      return toast('阿禾已是常客。雾星只供回访，回港改去潮星吧。');
    if (id==='gate') {
      if (state.planet!=='fog') return;
      if (state.crossed) return toast(gateHint());
      if (!R.pass(state)) return go('gate',()=>toast(gateHint()));
      return go('gate',()=>{
        commit('gate');
        world.go([-5,-2]);
      });
    }
    if (id==='grove') {
      if (!state.crossed) return toast(gateHint());
      if (state.gathered) return toast('本趟已采过云笋，返航后才能入库。');
    }
    if (id==='guard') {
      if (state.won) return toast(state.escort?'船员护送，先采外围。':'守卫已退开，内圈可以通过。');
      if (!state.outer) return toast('先采外围的一份食材，再决定要不要冒险。');
      return go('guard',()=>commit('challenge'));
    }
    if (['outer','inner'].includes(id) && !R.canGather(state,id)) {
      if (state.escort&&!state.outer&&id==='inner')return toast('请先采外围的一份盐贝。');
      if (state[id]) return toast('这里已经采过了，每趟只能采一次。');
      if (!R.pass(state) && !R.shortage(state,R.produce(state),true)) return toast('本单已够料，返航入库即可。');
      return blocked('guard');
    }
    if (['outer','inner','grove'].includes(id)) go(id,()=>commit(id));
  }
  function toggleAudio() {
    muted=!muted;
    const b=document.querySelector('[data-do="sound"]');
    b.innerHTML=icon(muted?'mute':'sound');
    b.title=muted?'打开音效':'关闭音效';
    b.setAttribute('aria-label',b.title);
    if (!muted) {unlockSound();sound([440,660]);}
    toast(muted?'音效已关闭':'音效已打开',1100);
  }
  let confirmAction=null;
  function showDialog(type,arg) {
    world.halt=true;
    clearGesture();
    const s=state,{button:B,tally:T,group:G,line:L}=V;
    confirmAction=null;
    const title=t=>'<h2 id="dialogTitle">'+t+'</h2>';
    const close=B('cancel','返回','return');
    const ask=(label,cmd=type,ok=true)=>{
      if(ok)confirmAction=[cmd,arg];
      return '<div class="two">'+close+B('accept',label,'check','main',!ok)+'</div>';
    };
    let body;
    if(type==='recipe')body=V.recipeBook(s);
    if(type==='guest')body=V.guest(s,arg);
    if(type==='reset')body=title('从空店重新开始？')+'<p>本机这一份存档会被新局替换，包括进度、账本和归航夜的留影。</p>'+ask('确认重开');
    if(type==='pack')body=title('把最后一份笋送上船？')+'<p>消耗 1 笋，收到 2 券。船员护送你进潮星内圈，两贝做盐贝煲。这局会错过笋贝双鲜。</p>'+ask('送出饭包');
    if(type==='build'){
      const d=R.plans[arg],fee=R.plansCost(s);
      body=title(d.name)+'<p>'+d.desc+(s.ending?'':' 第三桌和暖星航线同时开放。通关前只能选一项。')+'</p>'+
        T('现有 '+s.tickets+' 券',s.tickets>=fee?'支出 '+fee+' 券':'还差 '+(fee-s.tickets)+' 券')+ask('确认扩店','build',R.canBuild(s,arg));
    }
    if(type==='watch'){
      const w=R.watch(s);if(!w){world.halt=false;return;}
      body=title('把钥匙交给常客？')+'<p>你去暖星时，常客替你开一晚店。带果返航才结算，空手回来不扣料，也不过夜。</p>'+
        G(T('代卖',R.menu[w.id].name+'  +'+w.value+' 券')+T('使用',R.names(R.menu[w.id].cost))+T('送来',R.names(w.received)))+
        '<p>代班结算之后，果实和苗才入库。</p>'+ask('交班出航','delegate');
    }
    if(type==='schedule'){
      const [id,src]=arg.split('/'), plan=R.schedule(s,id,src);
      const line=plan.entries.map(e=>T('第 '+e.night+' 晚 · '+e.crowd,'+'+e.value+' 券 · 送来'+R.names(e.received))).join('');
      body=title('招牌菜 · '+R.menu[id].name)+'<p>按同一道菜和同一套送货安排连续营业。最多三晚，缺料或够开宴就停。每晚照常收货，不动暖橙。</p>'+
        G(line)+G(T('余额',s.tickets+' → '+plan.next.tickets+' 券')+T('最后库存',R.names(plan.next.pantry)))+
        '<p>预计连开 '+plan.count+' 晚，'+plan.end+'。可返回改菜或只做一晚。</p>'+ask('连开 '+plan.count+' 晚');
    }
    if(type==='supply'){
      body=title('加急补货')+'<p>每次花 2 券换 1 份，马上送到，不推进夜晚。暖橙需去果园摘，或等橙树结果。</p>'+T('余额',s.tickets+' 券')+
        '<div class="two">'+['mushroom','shell'].map(k=>B('buy-'+k,R.goods[k]+' +1',k,'',!R.canBuy(s,k))).join('')+'</div>'+close;
    }
    if(type==='feast'){
      const d=R.feast[arg],lack=R.gap(s.pantry,d.cost),n=18-s.tickets;
      body=title('归航宴 · '+d.name)+'<p>'+d.motto+'</p>'+G(T('常客',R.stars(s)+' / 3')+T('餐券',s.tickets+' / 18')+T('备料',R.names(d.cost)))+
        '<p>'+(!s.sun?'先招待三位常客。':'')+(n>0?'再赚 '+n+' 券。':'')+(Object.keys(lack).length?'缺 '+R.names(lack)+'。':'')+
        (R.canFeast(s,arg)?'开宴会扣除上面的食材和 18 券，保存这次结局。之后可以回店。':'开宴前可以改选另一道。')+'</p>'+ask('开宴通关','feast',R.canFeast(s,arg));
    }
    if(type==='log'){
      const route=V.dishes(s);
      body=title('星图手账')+'<p>'+R.aim(s)+'</p>'+G(['fog','tide','sun'].map((k,i)=>T(['阿禾 · 雾星','小满 · 潮星','阿晴 · 暖星'][i],s[k]?route[i]+'  ✓':['等第一桌','等海味','扩店后用 1 橙做冻'][i])).join('')+
        T('归航宴',s.ending?R.feast[s.ending.key].name:'三人落座 · 18 券与三地食材'))+
        '<h3>店里的变化</h3><p>'+(!s.fog?'常客会留下第一份货，营业后还能继续送来。':(s.pier?'菇、贝每晚各到一份。':s.tide?'每晚一条船，可换菇或贝。':'阿禾每晚送菇。')+(s.window?'外带窗给单料菜多加 2 券。':'')+
        (s.seed?'橙树还要 '+(R.nextFruit(s)?1:2)+' 晚结果。':'')+(s.escort?'夜班船员接过了饭包。':''))+'</p>'+
        G(T('出航 / 撤退 / 战败',s.trips+' / '+s.withdrawals+' / '+s.losses)+T('总收入 − 总支出 = 余额',s.earned+' − '+s.spent+' = '+s.tickets))+
        (s.logs.length?'<h3>最近六晚</h3>'+G(s.logs.map(r=>T('第 '+r.night+' 晚　'+(r.staff?'代班 · ':r.scheduled?'连开 · ':'')+R.menu[r.id].name,'+'+r.value+' 券 · 收 '+R.names(r.received))).join('')):'')+
        '<p>'+(saved?'已自动保存在本浏览器。离开不消耗库存或时间。':'浏览器无法保存，当前进度仅保存在页面中。')+'</p>'+close;
    }
    if(type==='help')body=title('开一家深夜食堂')+
      '<p><strong>归航宴</strong>　让阿禾、小满、阿晴入座，付 18 券做一桌三地合菜。顶部手账随时查看进度。</p>'+
      '<p><strong>出航</strong>　点场景标志或操作区，自动走到目标。方向键或 WASD 行走，E 互动。途中可改点目标，Esc 停步。</p>'+
      '<p><strong>带货</strong>　外围能分趟采。遇敌就躲向斜纹的另一边，反击两次通行。观潮图能预读两击并划过两键连躲。撤退保货，打输只丢船货。</p>'+
      '<p><strong>营业</strong>　从阿禾入座开始，每晚选一道菜。先扣料卖出，再收常客送货。想换货就提前选船。只有卖夜宵才过夜，等几天也不扣钱。</p>'+
      '<p><strong>扩店</strong>　小满入座后花 6 券增设双泊位或外带窗，再去暖星。日镜可转向，采收时才确定。橙苗每两晚结果。</p>'+
      '<p><strong>连开</strong>　阿晴入座后，选饭团、贝串或烩饭，能连续卖两晚以上时可预览连开。按选好的船逐晚补货，最多三晚，凑齐宴席就停。</p>'+
      '<p><strong>继续</strong>　用同一浏览器打开同一路径的游戏自动读档。手账里能核对收支，重开需确认。</p>'+close;
    dialog.innerHTML=body;
    dialog.showModal();dialog.scrollTop=0;
  }
  dialog.addEventListener('close',()=>{world.halt=dialog.open;});
  function act(id) {
    if(dialog.open){
      if(!['accept','cancel','locate'].includes(id)&&!id.startsWith('buy-'))return;
      dialog.close();world.halt=false;
      if(id==='accept'&&confirmAction){
        const [a,k]=confirmAction;
        if(a==='reset')return reset();
        if(a==='delegate')return go('dock',()=>commit(a,k));
        if(a==='pack'||a==='feast'||a==='schedule')return go('stove',()=>commit(a,k));
        return commit(a,k);
      }
      if(id.startsWith('buy-'))return commit('buy',id.slice(4));
      if(id==='locate')switchTab('route');
      return;
    }
    if(['help','reset','log'].includes(id))return showDialog(id);
    if(id==='sound')return toggleAudio();
    if (world.swinging) return;
    world.cancelWalk();
    if (id.startsWith('chart-')||id.startsWith('select-')) return choosePlanet(id.split('-')[1]);
    if (state.scene==='port'||state.scene==='complete') return portAction(id);
    if (state.scene==='field') return fieldAction(id);
    if (state.scene==='battle') {
      if (id==='withdraw') return commit('withdraw');
      if (['left','right'].includes(id)) return world.dodge(id,()=>commit('dodge',id));
    }
    if (state.scene==='lost' && ['goHome','retry'].includes(id)) commit(id);
  }
  // The chart lets the player enter both directions in one drag. Use the
  // actual endpoints, including wrong ones. A tap is still a single dodge.
  let gesture=null, suppressClick=false, previousTap=null;
  function clearGesture() {
    gesture?.start.classList.remove('held');
    gesture=null;
  }
  // With reduced motion the next action can appear under the same finger
  // immediately. Keep consecutive dodges in the same direction valid.
  function replacedUnderFinger(e,b) {
    const prior=previousTap, x=e.clientX, y=e.clientY, t=e.timeStamp;
    if (prior && t-prior.t<240 && Math.hypot(x-prior.x,y-prior.y)<18 &&
        !prior.el.getClientRects().length && prior.el.dataset.do!==b?.dataset.do) {
      prior.t=t;
      return true;
    }
    previousTap=b && !b.disabled?{el:b,x,y,t}:null;
    return false;
  }
  document.addEventListener('pointerdown',e=>{
    if (!e.isPrimary || e.button!==0) return;
    suppressClick=false;
    clearGesture();
    const start=e.target.closest('button[data-do]');
    if (!start || start.disabled) return;
    const combo=start.matches('#actions .sequence .landing') && !world.busy && !dialog.open;
    if (!combo && e.pointerType!=='touch') return;
    gesture={start,id:e.pointerId,origin:state,combo};
    if (combo) {
      start.setPointerCapture(e.pointerId);
      start.classList.add('held');
    }
  });
  document.addEventListener('pointerup',e=>{
    if (gesture?.id!==e.pointerId) return;
    const {start,origin,combo}=gesture;
    const end=document.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-do]');
    clearGesture();
    // After a drag a mobile browser may omit the next synthetic click.
    // Resolve touch taps on release, swallowing only the compatibility click.
    suppressClick=true;
    if (!end || state!==origin || !start.isConnected || start.disabled) return;
    if (end===start) {
      if (!replacedUnderFinger(e,start)) act(start.dataset.do);
      return;
    }
    if (!combo || !end.matches('#actions .sequence .landing') || world.busy || dialog.open) return;
    const first=start.dataset.do,second=end.dataset.do;
    world.dodge(first,()=>{
      commit('dodge',first);
      if (state.scene==='battle' && state.hits===1) world.dodge(second,()=>commit('dodge',second));
    });
  });
  document.addEventListener('pointercancel',clearGesture);
  window.addEventListener('blur',clearGesture);
  document.addEventListener('visibilitychange',clearGesture);
  document.addEventListener('pointerdown',unlockSound,{passive:true});
  document.addEventListener('click',e=>{
    if (!e.detail) return;
    if (suppressClick || replacedUnderFinger(e,e.target.closest('button[data-do]'))) {
      suppressClick=false;
      e.stopPropagation();
      e.preventDefault();
    }
  },true);
  document.addEventListener('click',e=>{
    const b=e.target.closest('button[data-do]');
    if (b && !b.disabled) act(b.dataset.do);
  });
  document.addEventListener('keydown',e=>{
    if (dialog.open || e.altKey || e.ctrlKey || e.metaKey || e.isComposing) return;
    unlockSound();
    const key=e.key.toLowerCase();
    if (state.scene==='complete' || world.swinging || (world.walking && e.repeat) || state.scene==='lost') return;
    if (state.scene==='battle') {
      if (e.repeat) return;
      if (['a','arrowleft'].includes(key)) act('left');
      else if (['d','arrowright'].includes(key)) act('right');
      else return;
    } else {
      const dir={w:[0,-1],a:[-1,0],s:[0,1],d:[1,0],
        arrowup:[0,-1],arrowleft:[-1,0],arrowdown:[0,1],arrowright:[1,0]}[key];
      if (dir) world.nudge(...dir);
      else if (key==='e'&&!e.repeat) world.nearest();
      else if (key==='escape' && world.walking) world.cancelWalk();
      else return;
    }
    e.preventDefault();
  });
  world.configure(state,'start'); render();
  if(!saved)toast(corrupt?'存档损坏，旧档仍保留。确认重开后恢复保存。':'本次无法保存，请勿刷新。',6000);
  else if(journal.length)toast('已接着上次的进度 · '+(state.planet?R.planets[state.planet]:V.aim(state)),2000);
})();
