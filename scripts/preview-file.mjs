// Packs the whole app into one HTML file that opens from disk, for looking at it without a server.
// Work saves in that browser only. Cloud copies and private product files need the real server.
import {mkdirSync,readFileSync,writeFileSync} from 'node:fs';
import {dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
const read=name=>readFileSync(new URL('../frontend/'+name,import.meta.url),'utf8');
// Without the examples it still runs. scripts/showcase.mjs uses that to draw them.
export function previewFile(examples=true){
 // A closing tag inside a script's own text would end the script early.
 const script=name=>'<script>'+((name==='media.js'?read('photos.js')+'\n':'')+read(name)).replace(/<\/script/gi,'<\\/script').replaceAll('<!--','<\\!--')+'\n</script>';
 const later=read('index.html').match(/ data-helper="([^"]+)"/),html=read('index.html').replace(later[0],'').replace('<script src="assistant.js"></script>',()=>'<script src="assistant.js"></script>'+later[1].split(' ').map(n=>'<script src="'+n+'"></script>').join('')).replace('<link rel="stylesheet" href="sales.css">',()=>'<style>'+read('sales.css')+'</style>').replace(/<script src="([\w-]+\.js)"><\/script>/g,(_,name)=>script(name)).replace(/"(showcase|launch)\/([\w-]+\.(webp|html|json))"/g,(all,folder,name,kind)=>!examples?all:'"data:'+({webp:'image/webp',json:'application/json'}[kind]||'text/html')+';base64,'+readFileSync(new URL('../public/'+folder+'/'+name,import.meta.url)).toString('base64')+'"');
 if(/<script src=|<link rel="stylesheet"/.test(html.replace(/<script>[\s\S]*?<\/script>/g,'')))throw Error('A script or style was not packed.');
 return html
}
if(process.argv[1]===fileURLToPath(import.meta.url)){
 const out=process.argv[2]||'dist/preview/launchpress-preview.html';mkdirSync(dirname(out),{recursive:true});writeFileSync(out,previewFile());console.log('Open this file in a browser: '+out)
}
