(()=>{
 'use strict';
 const R=FogRun, A=FogArt, $=q=>document.querySelector(q);
 const icons={
  orbit:'<ellipse rx="9" ry="9" cx="12" cy="12"/><ellipse rx="14" ry="3.5" cx="12" cy="12" transform="rotate(-27 12 12)"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2m0 3h.1"/>',
  pin:'<path d="M12 22C8 17 4 14 4 10a8 8 0 1 1 16 0c0 4-4 7-8 12Z"/><circle cx="12" cy="10" r="2.8"/>',
  reset:'<path d="M3 4v6h6M4 9a9 9 0 1 1 0 7"/>',
  food:'<path d="M4 14Q1 14 2 11C5 0 19 0 22 11Q23 14 20 14ZM9 14L7 21Q12 23 17 21L15 14M8 9l1 -1m6 2h.2"/>',
  arrow:'<path d="M3 12h17m-7-7 7 7-7 7"/>',left:'<path d="M21 12H4m7-7-7 7 7 7"/>',
  swap:'<path d="M3 8h17l-5-5M21 16H4l5 5"/>',
  bolt:'<path d="M14 2 4 14h7l-1 8 10-12h-7Z"/>',
  box:'<path d="m12 2 10 5v10l-10 5-10-5V7Zm0 20V12l10-5M2 7l10 5M7 4.5 17 10v4"/>',
  pot:'<path d="M2 12h20Q20 20 12 20T2 12M8 22h8M7 9Q9 7 7 4m5 5q2-3 0-6m5 6q2-2 0-5"/>',
  die:'<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M8 8h.2M12 12h.2M16 16h.2" stroke-width="3.5"/>',
  back:'<path d="m9 4-6 6 6 6M3 10h12a6 6 0 0 1 0 12h-3"/>',
  guard:'<path d="m12 2 9 4v5q0 7-9 11-9-4-9-11V6ZM8 12l3 3 5-6"/>',
  check:'<path d="m4 12 6 6L20 6"/>'
 };
 const icon=k=>'<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[k]+'</svg>';
 const btn=(key,text,cls='',off=false)=>`<button type="button" data-act="${key}" class="${cls}" ${off?'disabled':''}>${text}</button>`;
 const die=(n,col='')=>`<span class="cube ${col}" aria-label="${n} 点">${Array.from({length:9},(_,i)=>'<i class="'+(['','4','08','048','0268','02468','023568'][n].includes(i)?'dot':'')+'"></i>').join('')}</span>`;
 const modal=$('#modal'),art=$('#art'),panel=$('#panel');
 const embedded=parent!==window&&['fog-encounter','fog-practice'].includes(window.name);
 const official=embedded&&window.name==='fog-encounter';
 let s=official?R.step(R.start(),'random'):R.start(), locked=false, previous=0, reported=false;
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const delay=n=>new Promise(r=>setTimeout(r,motion.matches?0:n));
 const names={rush:'侧袭台',safe:'寄存站',left:'向左躲',right:'向右躲',burst:'突击破甲'};
 document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
 $('.sky').innerHTML=A.sky();
 $('#leave').hidden=!embedded||official;
 const top=(tag,title,info='')=>`<div class="heading"><div class="tag">${tag}</div><h1>${title}</h1>${info?'<p>'+info+'</p>':''}</div>`;
 const retreat=()=>btn('retreat',icon('back')+'撤退 · 保住 1 份雾菇','quiet');
 const stateName=()=>s.phase==='map'?'外围栈桥':s.phase==='duel'?'守卫遭遇':s.phase==='inner'?'内圈':'航程结算';
 function map(t){
   const label=s.seed.lesson?'首局示范 · 2 和 4':'随机双骰 · '+s.seed.pair.join(' 和 ');
   const useFood=s.shift?'已调 '+Math.abs(s.shift)+' 点':'最多挪 2 点';
   const card=(key,cost,sub,i,off=false)=>btn(key,icon(i)+'<div><b>'+names[key]+'<small>'+cost+'</small></b><span>'+sub+'</span></div><em>'+(s.path===key?'✓':'')+'</em>','path '+key+(s.path===key?' on':''),off);
   return top('<span>'+label+'</span>'+(!official?btn('random',icon('die')+'掷新骰','textBtn'):''),'分配双骰，选条路')
    +`<div class="diceRow">
       ${btn('swap',die(t.move,'sea')+'<div>移动<b>'+t.move+' 步</b></div>','dieBtn move')}
       ${btn('swap',icon('swap')+'<small>交换</small>','swap')}
       ${btn('swap',die(t.attack)+'<div>战斗<b>'+t.attack+' 点</b></div>','dieBtn power')}
     </div>
     <div class="snack">${icon('pot')}<div>香辣烤菇<small>${useFood}</small></div>
       ${btn('less','战斗 +1','adjust',R.step(s,'less')===s)}
       ${btn('more','移动 +1','adjust',R.step(s,'more')===s)}
     </div>
     <div class="routes">${card('rush','2 步',t.move<2?'步行补 1 格，无先手加成':'先手 +1 战力，战败会丢货','bolt')}
       ${card('safe','4 步',t.move>=4?'保住 1 份菇，战败也能带回':t.attack>=4?'交换双骰，战败也能保货':'移动不足，试试调点或走侧袭台','box',Math.max(t.move,t.attack)<4)}
     </div>
     <div class="summary">${icon('bolt')}<b>战力 ${t.power}</b> · ${t.canBurst?'可突击破 1 层甲':'未满 4，靠两次反击破甲'}</div>
     <div class="foot">${btn('launch','走'+names[s.path]+icon('arrow'),'main')+retreat()}</div>`;
 }
 function duel(t){
   const warning=t.danger?'右':'左';
   const can=t.canBurst;
   return top('交锋　/　'+names[s.path]+'　·　战力 '+t.power,'守卫攻击'+warning+'侧', '选另一边落脚，躲开就能反击。没有倒计时。')
    +`<div class="armor"><div>${icon('guard')}守卫护甲 <b>${s.hp} / 2</b></div><div class="bars"><i></i><i class="${s.hp===1?'spent':''}"></i></div></div>
    <div class="notice">${t.safe?icon('box')+'雾菇已寄存，战败也能带回。':icon('food')+'雾菇随身。踩中危险侧会丢失。'}</div>
    <div class="foot">
     ${btn('burst',icon('bolt')+(s.burst?'突击已用完':can?'突击 · 直接破 1 层甲':'突击需 4 战力'),'burst',!can)}
     <div class="two">${btn('left',icon('left')+'向左躲','dodge')+btn('right','向右躲'+icon('arrow'),'dodge')}</div>
     ${retreat()}
    </div>`;
 }
 function end(t){
  const win=s.result==='win',lost=s.result==='lost';
  const title=win?'两份雾菇到手！':lost?t.safe?'守卫拦路，寄存生效':'战败，船货丢失':'已安全撤退';
  const hit=s.turns.length-1;
  const info=win?(official?'回港后可以直接做第一锅菜。':'够做一锅雾菇汤或焖饭。') :lost?
    '第 '+(hit+1)+' 击踩到了'+(s.seed.hit[hit]?'右':'左')+'侧。'+(t.safe?'寄存站保住了外围那一份。':'没寄存的雾菇掉进了雾里。'):'带回外围的雾菇，下次再来。';
  const route=s.path==='safe'?'寄存站':t.bonus?'侧袭台 · 先手 +1':'步行 · 无加成';
  const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>';
  return top('本趟结算　/　'+(official?'雾星':'独立试航'),title,info)+
    '<div class="haul">'+icon('food')+'带回雾菇 <strong>× '+t.cargo+'</strong></div><div class="recap">'+
     row('原骰',s.seed.pair.join(' ＋ '))+row('分配','移动 '+t.move+' · 战斗 '+t.attack)+row('经过',s.turns.length?route:'入口')+
     row('交锋',s.turns.map(k=>names[k]).join(' → ')||'未交手')+'</div>'+
     '<div class="foot">'+(official?btn('settle',lost&&!t.safe?'空手回店 · 可再出航':'返航入库'+icon('arrow'),'main'):
     btn('random',icon('die')+'随机再掷','main')+btn('retry',icon('reset')+'同骰复盘','dodge'))+'</div>';
 }

 function render(animate=''){
   const t=R.stats(s);
   document.body.dataset.scene=s.phase;
   $('#place').textContent=stateName();
   $('#cargo').innerHTML=icon(t.safe?'box':'food')+(s.phase==='end'?'带回':t.safe?'已寄存':'雾菇')+' <b>'+t.cargo+' / 2</b>';
   art.innerHTML=A.scene(s);
   panel.innerHTML=s.phase==='map'?map(t):s.phase==='duel'?duel(t):s.phase==='end'?end(t):
     top('击退守卫　/　通路已开','去内圈采雾菇','点右上方的紫色蘑菇，或用下方按钮收下第二份食材。')+
     '<div class="haul">'+icon('food')+'已有 1 份 <strong>＋ 1</strong></div><div class="foot">'+btn('pick',icon('food')+'采下内圈雾菇','main')+retreat()+'</div>';
   $('#hint').innerHTML=icon(s.phase==='duel'?'guard':'food')+({
     map:'带回 2 份雾菇 · 击退守卫后采内圈',
     duel:(s.hp===1?'还差 1 层':'破掉 2 层甲')+' · 避开红色斜纹',
     inner:'内圈已开放 · 采下第 2 份雾菇',
     end:official?'确认后结算到食堂':'独立试航 · 不改变食堂存档'
   }[s.phase]);
   $('#live').textContent=$('h1').textContent+(s.phase==='map'?'，移动'+t.move+'，战斗'+t.attack:'');
   if(animate&&!motion.matches){
    const elems=animate==='die'?document.querySelectorAll('.cube'):[$('.heading')];
    for(const e of elems)e.animate(animate==='die'?[{transform:'translateY(-6px) rotate(-90deg)'},{transform:'rotate(0)'}]:[{opacity:.4,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:240,easing:'ease-out'});
   }
 }
 function openHelp(reset=false){
   const rule=(name,desc)=>'<p><b>'+name+'</b>　'+desc+'</p>';
   modal.innerHTML=reset?'<h2 id="popTitle">重置这次试航？</h2><p>恢复首局的 2 点和 4 点，重新在外围出发。不会改动食堂进度。</p><div class="two">'+btn('cancel','继续玩','dodge')+btn('confirm','确认重置','main')+'</div>':
    '<h2 id="popTitle">怎样带回两份雾菇？</h2>'+
    rule('分配双骰','你已经采到外围一份菇。点骰子交换移动和战斗点数。每局有一份香辣烤菇，出发前可在两骰间挪动最多 2 点，每颗保持在 1 到 6 点。可以反向调回。')+
    rule('选路线','侧袭台走 2 步，战力等于战斗骰加 1。只有 1 步时可步行补足，没有加成。寄存站走 4 步，可保住一份菇。多余步数可以不用。')+
    rule('打守卫','看红色斜纹，躲到另一边就能反击。破甲两次就能采内圈。战力达到 4 可用一次突击，直接破一层甲。没有倒计时。')+
    rule('保住货物','撤退保留一份。踩错一次战败，只保住寄存的菇。'+(official?'本场结束后确认，结果会计入这趟航行。':'同骰复盘会重现骰点和守卫顺序。练习不写入食堂存档。'))+
    rule('键盘','分配时按空格交换，1 / 2 选路，回车出发。交锋用左右键闪避，空格突击。')+
    btn('cancel','明白了','main');
   modal.showModal();
 }
 function finishHost(outcome){
   if(!embedded||reported)return;
   reported=true;
   parent.postMessage({type:'fog-dice',result:outcome,safe:R.stats(s).safe},'*');
 }
 async function act(k){
   if(locked||reported)return;
   if(modal.open){
    if(!['cancel','confirm'].includes(k))return;
    modal.close();document.activeElement?.blur();if(k==='cancel')return;
    k='reset';
   }else{
    if(k==='help'||k==='reset'&&!official)return openHelp(k==='reset');
    if(k==='leave'&&!official)return finishHost('close');
    if(k==='settle'&&official&&s.phase==='end')return finishHost(s.result);
    if(official&&['retry','random','reset'].includes(k))return;
   }
   const a=R.step(s,k);
   if(a===s){
     if(k==='safe')$('#hint').textContent='寄存需 4 步 · 可用烤菇调点';
     return;
   }
   const prev=s.phase;
   if(k==='launch'||prev==='duel'&&k!=='retreat'||k==='pick'){
     locked=true;
     document.body.classList.add('busy');
     try{
      if(k==='launch'){
       art.innerHTML=A.scene(s,true);
       const points=A.nodes[s.path],walker=$('#walker');
       for(let i=1;i<points.length;i++){
        const [x,y]=points[i], [x0,y0]=points[i-1];
        const frames=[[x0,y0],[(x+x0)/2,(y+y0)/2-15],[x,y]].map(([a,b])=>({transform:'translate('+a+'px,'+b+'px)'}));
        if(!motion.matches)await walker.animate(frames,{duration:235,easing:'ease-in-out'}).finished;
        walker.setAttribute('transform','translate('+x+' '+y+')');
        if(i===2&&s.path==='safe')$('#hint').textContent='寄存成功 · 雾菇已送回母港';
       }
       await delay(140);
      }else if(k==='pick'){
       $('#hint').textContent='雾菇 +1　·　两份已集齐';await delay(260);
      }else{
       const d=k==='burst'?[0,-196]:[k==='left'?-210:210,-90];
       $('#hint').textContent=a.result==='lost'?'踩中危险区！':(k==='burst'?'突击命中':'反击成功')+' · 护甲 −1';
       if(!motion.matches)await $('#actor').animate([{transform:'none'},{transform:'translate('+d[0]+'px,'+d[1]+'px)'},{transform:'none'}],{duration:390,easing:'ease-in-out'}).finished;
       const flash=document.createElement('div');
       flash.className='flash '+(a.result==='lost'?'fail':'');flash.textContent=a.result==='lost'?'战败':'−1';
       art.appendChild(flash);
       await delay(320);
      }
     }finally{locked=false;document.body.classList.remove('busy');}
   }
   s=a;
   render(['swap','random','reset','retry'].includes(k)?'die':prev!==s.phase?'screen':'');
 }
 document.addEventListener('click',e=>{
  const target=e.target.closest('[data-act],[data-tile]');
  if(!target||target.disabled)return;
  const k=target.dataset.act||target.dataset.tile;
  if(e.detail && previous && e.timeStamp-previous.time<230 && Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<20 && previous.k!==k)return;
  previous={time:e.timeStamp,k,x:e.clientX,y:e.clientY};
  act(k);
 });
 document.addEventListener('keydown',e=>{
  if(modal.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.target.closest('button')&&[' ','Enter'].includes(e.key))return;
  const k=({map:{' ':'swap',1:'rush',2:'safe',Enter:'launch'},duel:{ArrowLeft:'left',ArrowRight:'right',' ':'burst'},inner:{Enter:'pick'},end:{Enter:official?'settle':'retry'}}[s.phase])[e.key];
  if(k){e.preventDefault();act(k);}
 });
 if(official) $('[data-act=reset]').hidden=true;
 render('die');
})();
