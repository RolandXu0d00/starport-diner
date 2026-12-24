/* All visible choices, including the alternatives to a risky fight. */
(function (root) {
  'use strict';
  const R = KitchenRules, I = icon;
  const sideName = side => side === 'left' ? '左' : '右';
  const num = n => String(n).padStart(2,'0');
  const button = (act,label,symbol,style='',disabled=false) =>
    `<button class="button ${style}" data-do="${act}" ${disabled?'disabled':''}>${symbol?I(symbol):''}${label}</button>`;
  const head = (symbol,tag,title,desc) =>
    `<div><div class="eyebrow">${I(symbol)}${tag}</div><h1>${title}</h1><p>${desc}</p></div>`;
  const note = (symbol,body,tone='') => `<div class="note ${tone}">${I(symbol)}${body}</div>`;
  const line = (symbol,body,em=false) => `<div class="route-note ${em?'em':''}">${I(symbol)}<span>${body}</span></div>`;
  const badge = (body,tone='') => `<span class="badge ${tone}">${body}</span>`;
  const tally = (name,value,bad=false) => `<div class="tally"><span>${name}</span><b class="${bad?'red':''}">${value}</b></div>`;
  const group = content => `<div class="stack">${content}</div>`;
  const card = (act,title,desc,type='',chosen=false) => `<button class="card ${type}" data-do="${act}" aria-pressed="${chosen}"><span class="row">${title}</span><span class="sub">${desc}</span></button>`;
  const label = (id, text, tone, symbol) => ({id,text,tone,symbol});
  const receipt = s => {
    const r = s.receipt;
    if (!r) return '';
    if (r.reason==='loss') return note('alert','本趟丢失 '+R.names(r.cargo),'warn');
    if (!r.cargo) return '';
    if (!Object.values(r.cargo).some(Boolean)) return line('return','空手回港，原有库存保留。');
    const stored=R.names(r.stored,'');
    const text=[stored && ((r.reason==='withdraw'?'撤退保住 ':'已入库 ')+stored),
      r.shared ? '交给船员 雾菇 ×'+r.shared : ''].filter(Boolean).join(' · ');
    return '<div class="deposit">'+line('check',text+(r.planted?' · 已种橙苗':''),true)+
      (r.staff?line('shop','代班卖出'+R.menu[r.staff.id].name+' +'+r.staff.value+' 券 · 补'+R.names(r.staff.received),true):'')+'</div>';
  };
  const tradeoffs={
    soup:['阿禾落座，立即点亮雾星','直飞潮星，用观潮图预读并连躲','雾门关闭，本局做不了笋贝双鲜'],
    crew:['阿禾等餐，雾星今晚不亮','走雾门免战采两笋，留笋合菜或换护送','晚一趟点星，拿不到观潮图']
  };
  function recipeCard(s,id,selected,readOnly=false) {
    const d=R.dishes[id], cost=R.names(d.cost);
    const alternative=tradeoffs[id];
    const gap=Object.keys(d.cost).map(key=>[key,R.shortage(s,key)]).filter(([,n])=>n>0);
    const missing=gap.length?'还差'+R.names(Object.fromEntries(gap)):'';
    const status=readOnly?'':alternative?'<i class="dot"></i>':I('pot');
    const title=status+'<b>'+d.name+'</b><span class="type">'+d.type+'</span>'+badge(cost);
    const description={
      jelly:'一只暖橙做甜点，给阿晴留第三桌。以后可以卖橙味夜宵、筹备归航宴。',
      broth:'用一份云笋招待阿禾，点亮雾星并开通潮星。另一份可合菜，也能换护送。',
      chowder:'用两份盐贝招待小满，点亮潮星，从此有盐贝送到港。',
      duet:'把捷径里的云笋配上盐贝。招待小满，点亮潮星，从此有盐贝送到港。'
    };
    const body=alternative?alternative.map((v,i)=>`<span class="trade"><b>${['今晚','下趟','代价'][i]}</b><span>${v}</span></span>`).join(''):description[id];
    if(readOnly) return `<div class="card recipe"><div class="row">${title}</div><div class="sub">${body}</div><div class="lack">${missing}</div></div>`;
    return card('choose-'+id,title,body,'recipe'+(selected===id?' chosen':''),selected===id);
  }
  function recipeBook(s) {
    const to=s.tide?'暖星':s.fog?'潮星':R.pass(s)?'雾星 · 云笋台':'雾星 · 外围';
    const hint=s.tide?'暖星果园直采，或带一棵橙苗回来。':!s.route?'雾菇可分趟带回。凑齐后才能选一道，确认前可换。':
      R.pass(s)?'云笋台一次采两份，回店做羹后还剩一份。':'外围可分趟采集，带回所缺的盐贝就能开火。';
    return '<h2 id="dialogTitle">灶台菜谱 · 只读</h2><p>'+hint+'</p>'+
      group(R.orders(s).map(id=>recipeCard(s,id,null,true)).join(''))+
      '<div class="two">'+button('cancel','返回小店','')+button('locate','定位'+to,'map','main')+'</div>';
  }
  function kitchen(s,selected) {
    const ids=R.orders(s), first=ids.length>1;
    const selectedId=first?selected:ids[0];
    const cards=ids.map(id=>recipeCard(s,id,selectedId)).join('');
    let preview='';
    if (selectedId) {
      const d=R.dishes[selectedId], cost=d.cost;
      const after=Object.entries(cost).map(([key,n])=>R.goods[key]+' '+s.pantry[key]+' → '+(s.pantry[key]-n)).join('　');
      const change=s.tide?'阿晴点亮暖星':selectedId==='crew'?'雾星未亮，船员开雾门':s.fog?'小满送 1 贝，开通贝船':'阿禾送 1 菇，夜市开张';
      preview=note('pot',after+'　'+change,'cash');
    } else preview=line('help','先点一道菜预览，确认前可以改选。');
    return {
      panel:(first?'<div class="meal-title">'+receipt(s)+'<h1>这篮雾菇给谁吃？</h1><p class="binding">两份雾菇只够做一道，确认后路线固定。</p></div>':
        head('bowl','常客订单','招待'+R.dishes[selectedId].guest,'确认做菜后，食材才会从仓库扣除。')+receipt(s))+
        group(cards)+'<div class="preview">'+preview+'</div>',
      actions:button('cook',selectedId?'确认做'+R.dishes[selectedId].name:'请先选一道菜','pot','main',!selectedId)
    };
  }
  function field(s) {
    const item=R.produce(s), food=R.goods[item];
    const crew=R.pass(s), fog=s.planet==='fog', bag=R.names(s.bag,'空手');
    const enough=crew?s.gathered:R.shortage(s,item,true)===0;
    const filled=!!Object.values(s.bag).some(Boolean);
    const leave=!filled?'空手返航':crew&&!s.gathered?'带菇回港':'返航入库';
    let main,panel,actions;
    if (s.escort && !s.outer) {
      main='outer'; panel=head('ship','船员护送','船员已经放下栈桥','先拿外围的盐贝，再去内圈。护送持续到两贝入库。')+line('check','今晚可以安全拿齐两份。',true);
      actions=button('outer','采集外围盐贝','shell','main')+button('dock',leave,'return','light');
    } else if (crew && !s.gathered) {
      main=s.crossed?'grove':'gate';
      panel=head('key','船员餐 · 雾区捷径',s.crossed?'采下两份云笋':'雾门已经打开',
        s.crossed?'这里的云笋只长在雾区。采下后返航，一份做羹，另一份可以合菜或送船员。':
          '点上方的雾门。船员带你从高处绕过守卫，直达云笋台和内圈。')+
        note('shoot','本趟目标　云笋 ×2','good')+line('return','云笋入库后才关门。另采的雾菇回港交给船员。');
      actions=button(main,s.crossed?'采集云笋 ×2':'走雾区捷径',s.crossed?'shoot':'key','main')+
        button('dock',leave,'return','light');
    } else if (enough) {
      main='dock';
      panel=head('check','可以返航','把食材带回店里',s.gathered?'两份云笋都在船舱里。回店后给阿禾做云笋羹。':
        !fog&&s.route==='crew'&&!s.escort?'一份盐贝配店里的云笋，已经够招待小满了。':
        '仓库加船舱已够做菜，直接返航即可。给客人上菜才能点星。')+
        note('ship','本趟收获　'+bag,'good')+
        (s.gathered?line('mushroom','另采的雾菇回港交给船员，不进订单仓。'):
          !s.inner?line('check',s.won?'本单已够，不必再采内圈。':'本单已够。再战没有额外食材，落败会丢本趟船货。'):'');
      actions=s.gathered?button('shuttle','搭船回港 · 直接入库','ship','main'):button('dock','返航入库','return','main');
    } else if (s.won) {
      main='inner';
      panel=head('flag','内圈已开放','再采一份'+food,'通路已经打开。点亮星球还需要回店上菜。')+
        note('check',''+(s.escort?'船员把守卫引开了。':'已反击 2 次 · 守卫退开了。')+'','good')+line(item,'内圈还有 '+food+' ×1 可采集。');
      actions=button('inner','采集内圈'+food,item,'main')+button('dock',leave,'return','light');
    } else if (!s.outer) {
      main='outer';
      const easy=!fog&&s.route==='crew';
      panel=head(item,'外围 · 安全区','采集'+food,easy?'你留了一份云笋。只要一份盐贝就能回店做笋贝双鲜。':
        R.shortage(s,item,true)===1?'店里已经有一份了。这次采完外围就可以返航。':
          '先在外围取一份。可以保货回店，也可以带着它挑战守卫。')+
        group(tally('开火还差（可分趟）',food+' ×'+R.shortage(s,item,true))+
          tally('守卫预告',fog?'只打左侧':'留意第二击'))+
        (fog?note('lock','雾区捷径关闭。回店用雾菇做船员餐，下一趟可以过雾门。'):
          easy?line('shoot','云笋已入库，外围采完即可返航。',true):note('eye','观潮图已带上 · 遭遇时可预读两击。','good'));
      actions=button('outer','采集外围'+food,item,'main')+button('dock',leave,'return','light');
    } else {
      main='guard';
      panel=head('guard','内圈入口','要带着货迎战吗？','避开危险侧，反击两次就能通过。选错一次，本趟船货全部丢失。')+
        group(tally('现在返航','保住 '+bag)+tally('击退守卫','内圈可再采 1 份')+tally('战败','本趟 0 份',true))+
        line('return','也可以分两趟只采外围，库存会保留。');
      actions=button('guard','迎战守卫','guard','main')+button('dock','保货返航','return','light');
    }
    const labels=[
      label('dock','返航',main==='dock'?'next':'','return'),
      label('outer',s.outer?'已采':crew?'菇给船员':food+' +1',s.outer?'done':main==='outer'?'next':'',s.outer?'check':item),
      label('guard',s.escort?'船员护送':s.won?'已击退':'守卫',s.won?'done':main==='guard'?'next':s.outer?'danger':'',s.won?'check':'guard'),
      label('inner',s.inner?'已采':crew?'菇给船员':enough?'已够料':'内圈 +1',
        s.inner||enough&&!crew?'done':main==='inner'?'next':s.won||s.crossed?'':'lock',
        s.inner||enough&&!crew?'check':s.won||s.crossed?item:'lock')
    ];
    if (fog) {
      labels.push(label('gate',s.crossed?'已穿过':'雾区捷径',s.crossed?'gain':crew?'next':'lock',crew?'key':'lock'));
      labels.push(label('grove',s.gathered?'已采':'云笋 ×2',s.gathered?'done':main==='grove'?'next':s.crossed?'secret':'lock',
        s.gathered?'check':s.crossed?'shoot':'lock'));
    }
    return {labels,panel,actions,pair:main!=='dock'};
  }
  function battle(s) {
    const danger=R.threat(s), lost=s.scene==='lost', side=sideName(danger);
    if (lost) {
      const keep=R.pass(s)?'雾门仍开放。':s.fog?'雾星仍亮，潮星航线保留。':'从外围重新采集即可。';
      return {labels:[],panel:head('alert','守卫遭遇 · 战败','落在了危险侧',
        '守卫攻击<b>'+side+'侧</b>，你也落在<b>'+side+'侧</b>。耐久 1 → 0。')+
        note('alert','本趟丢失　'+R.names(s.receipt.cargo),'warn')+
        group(tally('保住的库存',R.names(s.pantry,'空仓'))+tally('星标保留',R.stars(s)+' / 3'))+
        line('reset',keep+'免费重试，耐久回满。'),
        actions:button('retry','重试 · '+R.planets[s.planet],'reset','main')+button('goHome','空手回店','return','light'),pair:true};
    }
    const peek=R.tideChart(s);
    const opt=which=>button(which,'向'+sideName(which)+'躲',which==='left'?'left':'arrow','landing');
    return {
      labels:['left','right'].map(key=>label(key,sideName(key)+'侧落脚','','pin')),
      panel:head('guard','守卫遭遇 · 第 '+(s.hits+1)+' 击',side+'侧危险','躲开斜纹区。反击两次过关，踩错就丢船货。')+
        group(tally('反击进度',s.hits+' / 2')+tally('耐久','1 / 1'))+
        (peek?note('eye','观潮图 · '+(s.hits?'这是最后一击':'<b>下一击打'+sideName(R.threat(s,1))+'侧</b>。可分次点，或按顺序划过下方两键连躲。'),'cash'):
          line('guard',s.hits?'反击成功！留意这一次的危险侧。':'没有倒计时，看清楚再选。',!!s.hits)),
      actions:`<div class="two${peek&&!s.hits?' sequence':''}">${opt('left')}${opt('right')}</div>`+button('withdraw','撤退 · 保住'+R.names(s.bag),'return','light')
    };
  }
  root.DinerBase={button,sideName,recipeBook,kitchen,field,battle,head,note,line,badge,tally,group,card,label,receipt};
})(globalThis);
