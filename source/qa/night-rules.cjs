const R=require('../src/service.js'),M=require('../src/terrain.js');
const A=require('node:assert/strict'),fs=require('fs'),path=require('path');
const out=path.resolve(__dirname,'../试航记录');
fs.mkdirSync(out,{recursive:true});
const results=[],cases=[];
let checks=0;
function check(s) {
  checks++;
  for(const value of [s.nights,s.tickets,s.spent,s.earned,...Object.values(s.pantry),...Object.values(s.bag)]) A(Number.isSafeInteger(value)&&value>=0);
  A.equal(s.tickets,s.earned-s.spent);
  A.equal(Object.values(s.served).reduce((a,b)=>a+b,0),s.nights);
  A(!s.tide||s.fog); A(!s.sun||s.tide&&s.firstShop);
  if(s.scene==='port' && s.fog) A(R.available(s).some(id=>R.canSell(s,id)));
  if(s.ending) A(s.sun && s.ending.nights<=s.nights);
  return s;
}
const item=(s)=>[s.pantry.mushroom,s.pantry.shoot,s.pantry.shell,s.pantry.orange];
function run(route,shop,fruit,dish) {
  let s=R.start();
  const history=[];
  function step(a,b){
    const before=JSON.stringify(s);
    const after=R.step(s,a,b);
    A.equal(JSON.stringify(s),before); A.notEqual(after,s,a+' '+b);
    s=check(after);
    history.push([a,b||'',s.trips,s.nights,s.tickets,...item(s)]);
  }
  const no=(a,b)=>A.equal(R.step(s,a,b),s);
  function sell(id,source='mushroom'){
    const arg=[id,source,s.nights].join('/');
    step('sell',arg);no('sell',arg);
  }
  function collect(k){step('sail',k);step('outer');no('outer');step('bank');}
  no('feast',dish);no('sail','sun');no('sail','tide');
  collect('fog');collect('fog');
  if(route==='soup') step('cook','soup');
  else {
    step('cook','crew');step('sail','fog');step('gate');step('grove');no('grove');step('bank');step('cook','broth');
    if(route==='escort'){step('pack');no('pack');}
  }
  if(route==='escort'){step('sail','tide');no('inner');step('outer');no('challenge');step('inner');step('bank');}
  else {collect('tide');if(route==='soup')collect('tide');}
  step('cook',route==='duet'?'duet':'chowder');
  no('sail','sun');no('pack');no('build',shop);
  sell('bun');if(s.tickets<6)sell('kebab','shell');
  step('build',shop);no('build',shop);no('build',shop==='pier'?'window':'pier');
  step('delegate');step('mirror',fruit);step('harvest',fruit);no('harvest',fruit);no('mirror',fruit==='fruit'?'nursery':'fruit');step('bank');
  step('cook','jelly');no('cook','jelly');no('feast',dish);
  for(let i=0;i<20&&!R.canFeast(s,dish);i++){
    const gap=R.gap(s.pantry,R.feast[dish].cost);
    if(s.tickets>=18&&!gap.orange) {
      if(gap.shell)step('buy','shell');
      else if(gap.mushroom)step('buy','mushroom');
    }else if(s.pier&&R.canSell(s,'rice')&&s.pantry.mushroom>=2&&s.pantry.shell>=2)sell('rice');
    else if(s.pantry.shell>s.pantry.mushroom)sell('kebab','mushroom');
    else sell('bun','shell');
  }
  step('feast',dish);no('feast',dish);
  const snapshot=JSON.stringify(s.ending);
  step('continue');no('feast',dish);
  const record={route,shop,fruit,dish,ending:s.ending,history:history.slice(0,-1)};
  for(let i=0;i<9;i++){sell(s.pantry.mushroom?'bun':'kebab');no('feast',dish)}
  step('build',shop==='pier'?'window':'pier');step('review');A.equal(snapshot,JSON.stringify(s.ending));
  A.deepEqual(R.step(s,'reset'),R.start());results.push(record);
}
for(const route of ['soup','duet','escort'])for(const shop of ['pier','window'])for(const fruit of ['fruit','nursery'])for(const dish of ['pot','cup'])run(route,shop,fruit,dish);

function test(name,body){body();cases.push(name)}
function drive(s,cmds){
 for(const text of cmds.split(' ')){const t=R.step(s,...text.split(':'));A.notEqual(t,s,text);s=check(t)}
 return s;
}
const port=drive(R.start(),'sail:fog outer challenge dodge:right dodge:right inner bank cook:soup sail:tide outer challenge dodge:right dodge:left inner bank cook:chowder');
const built=drive(port,'sell:bun/mushroom/0 sell:kebab/shell/1 build:pier');
test('空船代班不结算',()=>{
 const t=drive(built,'delegate mirror:fruit bank');A.deepEqual(t.pantry,built.pantry);A.equal(t.nights,2);A.equal(t.tickets,2);
});
test('退路保仓和原料',()=>{
 let s=drive(R.start(),'sail:fog outer challenge withdraw');A.equal(s.pantry.mushroom,1);
 s=drive(s,'sail:fog outer challenge dodge:left goHome');A.equal(s.pantry.mushroom,1);A.equal(s.losses,1);
});
test('失利后雾门继续有效',()=>{
 const t=drive(R.start(),'sail:fog outer bank sail:fog outer bank cook:crew sail:fog gate grove outer challenge dodge:left retry gate grove bank');
 A.equal(t.pantry.shoot,2);A.equal(t.pantry.mushroom,0);
});
test('暖星两台可达且护送路线不断',()=>{
 for(const s of [drive(built,'sail:sun'),{...built,scene:'field',planet:'tide',won:true,escort:true,outer:true},built]){
   const m=M.build(s);
   for(const p of Object.values(m.points))A(M.path(m,m.start,p.front));
 }
});
test('种植从入库后开始计夜且复种被拦截',()=>{
 let s=drive(built,'delegate mirror:nursery harvest:nursery bank cook:jelly');
 A.equal(s.nights,3);A.equal(s.seedAt,3);A.equal(s.tickets,10);
 s=drive(s,'sell:kebab/mushroom/3');A.equal(s.pantry.orange,0);
 s=drive(s,'sell:bun/mushroom/4');A.equal(s.pantry.orange,1);
 s=drive(s,'sail:sun');A.equal(s,R.step(s,'mirror','nursery'));
});
test('现摘卖空后能再摘',()=>{
 let s=drive(built,'sail:sun mirror:fruit harvest:fruit bank cook:jelly sell:soda/mushroom/2 sell:soda/mushroom/3');
 A.equal(s.pantry.orange,0);s=drive(s,'sail:sun mirror:fruit harvest:fruit bank');A.equal(s.pantry.orange,3);
});
test('长期单一经营和库存边界',()=>{
 let s=drive(built,'sail:sun mirror:nursery harvest:nursery bank cook:jelly');
 for(let i=0;i<150;i++)s=drive(s,'sell:rice/mushroom/'+s.nights);
 A.deepEqual(item(s),[1,0,1,75]);A.equal(s.logs.length,6);
});
test('连开等价于逐晚营业且拒绝旧单和橙味菜',()=>{
 const s=drive(built,'delegate mirror:nursery harvest:nursery bank cook:jelly');
 const p=R.schedule(s,'kebab','mushroom');
 A.equal(p.count,3); A.equal(p.value,8); A.equal(s.nights,3);
 const batch=drive(s,'schedule:kebab/mushroom/3');
 const manual=drive(s,'sell:kebab/mushroom/3 sell:kebab/mushroom/4 sell:kebab/mushroom/5');
 for(const field of ['nights','earned','spent','tickets','pantry','served','source'])A.deepEqual(batch[field],manual[field]);
 A.equal(batch.logs.filter(x=>x.scheduled).length,3);
 A.equal(R.step(batch,'schedule','kebab/mushroom/3'),batch);
 A.equal(R.step(s,'schedule','soda/mushroom/3'),s);
 A.equal(R.schedule(built,'bun','mushroom'),null);
});
test('够开宴停在第二晚，缺料提前停，不跨过宴席',()=>{
 const s=drive(built,'delegate mirror:fruit harvest:fruit bank cook:jelly');
 const ready=drive(s,'schedule:rice/mushroom/3');
 A.equal(ready.nights,5); A.equal(ready.tickets,20); A(R.canFeast(ready,'cup'));
 A.equal(R.step(ready,'schedule','rice/mushroom/5'),ready);
 const window=drive(port,'sell:bun/shell/0 sell:kebab/shell/1 build:window sail:sun mirror:fruit harvest:fruit bank cook:jelly');
 const p=R.schedule(window,'kebab','mushroom');
 A.equal(p.count,2);A.equal(p.end,'下一晚缺料');A.equal(p.next.pantry.shell,0);
 A.equal(R.schedule(p.next,'bun','shell')?.count,2);
});
fs.writeFileSync(path.join(out,'规则实测.json'),JSON.stringify({checks,cases,results},null,2));
console.log('Passed:',results.length,'no-battle endings,',cases.length,'targeted checks,',checks,'validated transitions');
