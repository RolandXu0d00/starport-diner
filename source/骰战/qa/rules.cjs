const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const R=require('../logic.js');
const summary={seeds:0,assignments:0,duels:0,wins:0,protected:0,lost:0,withdrawn:0};
const stats=R.stats, step=R.step;
function check(s){
 const {power,safe,cargo,danger}=stats(s);
 if(s.phase==='end'){
  assert.equal(cargo,{win:2,retreat:1,lost:+safe}[s.result]);
  const field=s.result==='win'?'wins':s.result==='retreat'?'withdrawn':safe?'protected':'lost';
  summary[field]++;
  assert.deepEqual(step(s,'retry'),R.start(s.seed));
  assert.deepEqual(step(s,'reset'),R.start());
  assert.equal(step(s,'pick'),s);
  return;
 }
 check(step(s,'retreat'));
 if(s.phase==='inner'){check(step(s,'pick'));return;}
 assert.equal(s.phase,'duel');
 const dodge=step(s,danger?'left':'right');
 assert.equal(dodge.hp,s.hp-1);
 check(dodge);
 const loss=step(s,danger?'right':'left');
 assert.equal(loss.result,'lost');
 check(loss);
 const hit=step(s,'burst');
 if(power>=4&&!s.burst){assert.notEqual(hit,s);check(hit);}
 else assert.equal(hit,s);
}
for(let a=1;a<=6;a++)for(let b=1;b<=6;b++)for(let i=0;i<4;i++){
 summary.seeds++;
 const first=R.start({pair:[a,b],hit:[i%2,i>>1]});
 const stack=[first],seen=new Set();
 while(stack.length){
  const s=stack.pop(),id=[s.flip,s.shift,s.path].join('/');
  if(seen.has(id))continue;seen.add(id);summary.assignments++;
  const t=stats(s);
  assert.equal(t.move+t.attack,a+b);assert(Math.abs(s.shift)<=2);
  assert([t.move,t.attack].every(d=>d>=1&&d<=6));
  if(s.path==='safe')assert(t.move>=4);
  const fight=step(s,'launch');
  assert.equal(stats(fight).safe,s.path==='safe');
  check(fight);summary.duels++;
  assert.equal(stats(step(s,'retreat')).cargo,1);
  for(const k of ['swap','more','less','rush','safe'])stack.push(step(s,k));
 }
}
console.log(summary);
fs.mkdirSync(path.join(__dirname,'../试玩记录'),{recursive:true});
fs.writeFileSync(path.join(__dirname,'../试玩记录/骰点规则.json'),JSON.stringify(summary,null,2));
