// 双骰试航。随机数只在开局或按下掷骰键时产生，复盘复用同一组骰和攻击。
(function (root) {
  'use strict';
  const roll = () => 1 + Math.floor(Math.random()*6);
  const random = () => ({ pair:[roll(),roll()], hit:[roll()%2,roll()%2] });
  const lesson = () => ({pair:[2,4], hit:[0,1], lesson:true});
  function start(seed=lesson()) {
    return {seed, phase:'map', flip:0, shift:0, path:'rush', hp:2, burst:false, turns:[], result:''};
  }
  function stats(s) {
    const {pair}=s.seed;
    const move=pair[s.flip]+s.shift, attack=pair[1-s.flip]-s.shift;
    const bonus=s.path==='rush' && move>=2 ? 1 : 0;
    const power=attack+bonus;
    const safe=s.path==='safe' && s.phase!=='map';
    return {move,attack,bonus,power,safe,canBurst:power>=4&&!s.burst,
      danger:s.seed.hit[2-s.hp],cargo:s.result==='lost'?Number(safe):s.result==='win'?2:1};
  }
  const finish = (s,result) => ({...s,phase:'end',result});
  function step(s,action) {
    if (action==='reset') return start();
    if (action==='retry' && s.phase==='end') return start(s.seed);
    if (action==='random' && ['map','end'].includes(s.phase)) return start(random());
    if (s.phase==='end') return s;
    if (action==='retreat') return finish(s,'retreat');
    const t=stats(s);
    if(s.phase==='map'){
      if (action==='launch') return {...s,phase:'duel'};
      if (action==='safe') {
        // Let a tap on the long path assign the higher die if possible.
        if (t.move>=4) return {...s,path:'safe'};
        if (t.attack>=4) return {...s,flip:1-s.flip,shift:-s.shift,path:'safe'};
        return s;
      }
      if (action==='rush') return {...s,path:'rush'};
      let a;
      if(action==='swap') a={...s,flip:1-s.flip,shift:-s.shift};
      if(action==='more'||action==='less') a={...s,shift:s.shift+(action==='more'?1:-1)};
      if(action==='undo') a={...s,shift:0};
      if(!a || Math.abs(a.shift)>2) return s;
      const b=stats(a);
      if(Math.min(b.move,b.attack)<1||Math.max(b.move,b.attack)>6)return s;
      if(b.move<4) a.path='rush';
      return a;
    }
    if(s.phase==='duel'){
      if(action==='burst'&&!t.canBurst) return s;
      if(!['left','right','burst'].includes(action))return s;
      const ok=action==='burst'||(action==='left'?0:1)!==t.danger;
      const a={...s,turns:s.turns.concat(action),burst:s.burst||action==='burst'};
      if(!ok)return finish(a,'lost');
      a.hp--;
      if(!a.hp)a.phase='inner';
      return a;
    }
    if (s.phase==='inner'&&action==='pick')return finish(s,'win');
    return s;
  }
  const api={start,step,stats};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.FogRun=api;
})(globalThis);
