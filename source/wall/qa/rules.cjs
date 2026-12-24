'use strict';
const assert=require('node:assert/strict'),R=require('../rules.js');
const play=(s,cmd,v)=>{
  const n=R.step(s,cmd,v);assert.notEqual(n,s,'Unexpected refusal: '+cmd);return n;
};
const fail=(s,cmd)=>assert.equal(R.step(s,cmd),s,'Unexpected acceptance: '+cmd);
const run=(s,commands,v=[1,4,3,6,1])=>commands.trim().split(/\s+/).reduce((a,k)=>play(a,k,v),s);
const go=(cmd,v)=>run(R.fresh(),cmd,v);
const loss=go('sail:fog outer fight',[2,4,6,5,3]);
assert.deepEqual([loss.losses,loss.points,loss.bag.m],[1,0,1]);
fail(loss,'pick');
const regained=run(loss,'return open order:0:rice order:1:rice fire order:2:soup fire fire close next sail:fog outer return');
assert.deepEqual([regained.pantry.m,regained.prep,regained.retreats,regained.day],[2,1,1,2]);
fail(regained,'sail:fog');
const pause=run(regained,'open order:0:rice order:1:crew');
assert.equal(R.stock(pause).m,0);
const redo=run(pause,'cancel:1 order:1:rice order:2:quick fire order:0:stew fire');
assert.equal(redo.route,'');fail(redo,'cancel:0');fail(redo,'close');
const soup=run(redo,'fire fire read close next');
assert(soup.fog&&soup.route==='soup'&&soup.stamps===1&&soup.wall.fog);
fail(soup,'reply:fog');
const post=run(soup,'pin:fog reply:fog');
assert.equal(post.pantry.h,1);assert(post.wall.fog.posted&&post.wall.fog.reply);fail(post,'reply:fog');fail(post,'pin:fog');
const crew=run(pause,'fire order:2:quick fire fire read close next sail:fog gate grove return');
assert.deepEqual([crew.route,crew.fog,crew.pantry.c],['crew',false,2]);
const shoot=run(crew,'open order:0:rice order:1:rice fire order:2:soup fire fire order:0:bamboo order:2:rice fire fire read close next');
assert(shoot.pantry.c===1&&shoot.fog);
const deal=run(shoot,'pack sail:tide outer pick return');
assert.equal(deal.pantry.c,0);assert.equal(deal.pantry.b,2);assert.equal(deal.tickets,shoot.tickets+2);
const spare=go('sail:fog outer swap fight pick',[2,4,1,3,2]);
assert(spare.rescue);fail(spare,'return');fail(spare,'spice');
for(const [cmd,m,h] of [['save return',1,0],['cut spice return',0,1]]){
  const alt=run(spare,cmd);assert.deepEqual([alt.pantry.m,alt.pantry.wm,alt.pantry.h],[2,m,h]);
}
const photo=run(spare,'save return open order:0:rice order:1:rice order:2:soup fire fire order:1:grill');
assert.equal(R.assignable(photo,0,'stew'),null);
const keepsake=run(photo,'order:2:rice fire fire read close next pin:picture reply:picture open');
assert.equal(keepsake.prep,3);assert.equal(keepsake.pantry.wm,0);assert.equal(keepsake.pantry.m,1);
let count=0;
for(const planet of ['fog','tide']){
 const base=planet==='tide'?post:regained;
 const day=go('open close next');
 const start=planet==='tide'?base:run(day,'sail:fog return open close next');
 for(let m=1;m<=6;m++)for(let a=1;a<=6;a++)for(let d=1;d<=6;d++)for(let q=1;q<=6;q++){
  const pre=run(start,'sail:'+planet+' outer',[m,a,d,q,1]);
  for(const k of ['fight','swap fight']){
    const v=run(pre,k);
    assert.equal(v.points,R.steps(v)-2+Math.sign(R.power(v)-d));assert(v.points>=0&&v.points<=3);
    const key=R.item(v);let state=v;
    if(state.points>=2){state=play(state,'pick');if(state.rescue)state=play(state,'save')}
    else fail(state,'pick');
    state=play(state,'return');
    assert.equal(state.pantry[key]-start.pantry[key],v.points>=2?2:1);
    assert.equal(state.pantry['w'+key]-start.pantry['w'+key],+(v.points>=2&&(q>=4||q===3&&v.points>=3)));
    count++;
  }
 }
}
console.log('PASS',count,'dice outcomes; loss, return, both openings, escort, pot reservations, rescue, photo and one-time gifts.');
