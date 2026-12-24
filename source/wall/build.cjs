const fs=require('node:fs'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8').replace(/\r\n/g,'\n').trim();
const packed=read('index.html').replace(/<script src="(.*?)"><\/script>/g,(_,file)=>'<script>\n'+read(file)+'\n</script>\n')
 .replace(/<link rel="stylesheet" href="(.*?)">/g,(_,file)=>'<style>\n'+read(file)+'\n</style>');
if(/<script src|<link rel|https?:\/\//.test(packed))throw Error('Unexpected external dependency');
const file=path.resolve(__dirname,'../../index.html');
fs.writeFileSync(file,packed);
console.log(path.basename(file),Buffer.byteLength(packed));
