// Read the current game without modifying it or its normal offline release.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const dice=path.resolve(__dirname,'..'),base=path.dirname(dice),sources={};
const read=f=>{
 const raw=fs.readFileSync(f,'utf8');
 sources[path.relative(base,f)]=crypto.createHash('sha256').update(raw).digest('hex');
 return raw.replace(/\r\n/g,'\n');
};
function once(input,token,out){
 if(input.split(token).length!==2)throw Error('Integration point changed: '+token);
 return input.replace(token,()=>out);
}
function hookBody(){
    if(FogPortal.isOpen())return;
    if(id==='fogFight'||id==='fogPractice'){
      if(world.swinging||dialog.open)return;
      const fight=id==='fogFight';
      if(fight&&!FogPortal.eligible(state))return;
      world.cancelWalk();clearGesture();toast('');
      const enter=()=>{
        world.halt=true;
        FogPortal.open(fight,result=>{
          world.halt=false;
          if(!result)return;
          commit('diceRun',result);
          toast(({win:'骰战获胜 · 两份雾菇已入库。',protected:'寄存生效 · 战败仍带回 1 份雾菇。',lost:'骰战失利 · 可以免费再次出航。',retreat:'已撤退 · 1 份雾菇入库。'})[result]);
        });
      };
      return fight?go('guard',enter):enter();
    }
}
function pack(dir){
 const input=read(path.join(dir,'index.html'));
 return input.replace(/<link rel="stylesheet" href="(.+?)">/g,(_,file)=>'<style>\n'+read(path.join(dir,file))+'\n</style>')
 .replace(/<script src="(.+?)"><\/script>/g,(_,file)=>{
  let code=read(path.join(dir,file));
  if(dir===base&&file.endsWith('/game.js')){
   code=once(code,"const saveKey='starport-night-v04'","const saveKey='starport-dice-v1'");
   const hook=String(hookBody);
   code=once(code,'function act(id) {','function act(id) {'+hook.slice(hook.indexOf('{')+1,-1));
   code=once(code,'if (dialog.open || e.altKey','if (FogPortal.isOpen() || dialog.open || e.altKey');
   code=read(path.join(dice,'bridge.js'))+'\n'+code;
  }
  return '<script>\n'+code+'\n</script>';
 });
}
const small=pack(dice);
const style='<style>#fogModal{margin:0;padding:0;border:0;border-radius:0;width:100%;height:100%;max-width:none;max-height:none;background:#0d1626;overflow:hidden}#fogModal iframe{width:100%;height:100%;display:block;border:0}#panel .diceChoice{color:#76f2d3;border:1px solid #42827f;background:#173336;font-weight:bold;min-height:44px}#panel .diceChoice:hover{background:#28484b}</style>';
const data='<textarea hidden id="fogSource">'+small.replaceAll('&','&amp;').replaceAll('<','&lt;')+'</textarea>';
const full=once(once(pack(base),'</head>',style+'</head>'),'<body>','<body>'+data).replace(/<title>.*?<\/title>/,'<title>星港食堂 · 双骰版</title>');
if(!full.includes("starport-dice-v1")||full.includes('<script src=')||small.includes('<script src='))throw Error('Unresolved game dependency');
for(const [name,raw] of [['dice.html',small],['classic.html',full]]) {
 fs.writeFileSync(path.resolve(base,"..",name),raw);console.log(name,Buffer.byteLength(raw));
}
fs.mkdirSync(path.join(dice,'试玩记录'),{recursive:true});
fs.writeFileSync(path.join(dice,'试玩记录','整合来源.json'),JSON.stringify(sources,null,2));
