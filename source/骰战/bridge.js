// Only used by the separate full-game build. The parent owns the pantry and save.
(function(root) {
  'use strict';
  const base = root.KitchenRules;
  const eligible = s=>s.scene==='field' && s.planet==='fog' && !s.route && !s.fog &&
    s.outer && !s.won && !s.inner && s.bag.mushroom===1 && base.shortage(s,'mushroom',true)>0;
  function step(s,cmd,result){
    if(cmd!=='diceRun')return base.step(s,cmd,result);
    if(!eligible(s))return s;
    if(result==='win'){
      const full=base.step({...s,won:true},'inner');
      return base.step(full,'bank');
    }
    if(result==='retreat')return base.step(base.step(s,'challenge'),'withdraw');
    if(result==='protected')return base.step({...s,losses:s.losses+1},'bank');
    if(result==='lost'){
      const receipt={reason:'loss',cargo:s.bag,planet:s.planet};
      return base.step({...s,scene:'lost',receipt,bag:base.start().bag,losses:s.losses+1},'goHome');
    }
    return s;
  }
  root.KitchenRules={...base,step};
  const baseView=root.DinerView;
  root.DinerView={...baseView,view(s,ui){
    const v=baseView.view(s,ui);
    if(eligible(s)){
      v.panel=baseView.button('fogFight','双骰迎战 · 赢了带两菇回店','guard','diceChoice')+v.panel;
    }else if(s.scene==='port'&&v.page==='port'&&!s.fog&&!s.route){
      v.panel=baseView.button('fogPractice','双骰练习 · 不消耗店内食材','map','diceChoice')+v.panel;
    }
    return v;
  }};
  const dialog=document.createElement('dialog');
  dialog.id='fogModal';
  dialog.setAttribute('aria-label','双骰试航');
  document.body.appendChild(dialog);
  let frame,active;
  function open(isFight,done){
    if(dialog.open)return;
    active={isFight,done};
    frame=document.createElement('iframe');
    frame.name=isFight?'fog-encounter':'fog-practice';
    frame.title=isFight?'双骰迎战':'双骰练习';
    frame.srcdoc=document.getElementById('fogSource').textContent;
    dialog.replaceChildren(frame);
    dialog.showModal();
    frame.focus();
  }
  function close(outcome){
    const {done}=active;
    active=null;frame=null;
    dialog.close();dialog.replaceChildren();
    done(outcome);
  }
  root.FogPortal={open,eligible,isOpen:()=>dialog.open};
  dialog.addEventListener('cancel',e=>{
    e.preventDefault();
    if(active&&!active.isFight)close('');
  });
  root.addEventListener('message',e=>{
    if(!active||e.source!==frame.contentWindow||e.data?.type!=='fog-dice')return;
    const {result,safe}=e.data;
    if(!active.isFight){if(result==='close')close('');return;}
    if(['win','retreat','lost'].includes(result))close(result==='lost'&&safe?'protected':result);
  });
})(window);
