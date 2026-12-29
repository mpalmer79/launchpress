// Makes `nearWords` in frontend/trades.js again: ordinary English words that are so close to a trade that a spelling check would
// "correct" them, such as "beard" and "board". Run it after adding trades: node scripts/near-words.mjs <folder of the npm package
// wordlist-english>. The words come from SCOWL, whose notice allows any use. Not part of the build.
import {readFileSync,writeFileSync} from 'node:fs';import {browser} from '../tests/browser.mjs';
const words=new Set([10,20,35,40,50,55].flatMap(n=>['english','american'].flatMap(k=>JSON.parse(readFileSync(`${process.argv[2]}/${k}-words-${n}.json`,'utf8')))).filter(w=>/^[a-z]{5,}$/.test(w)));
const near=JSON.parse(browser().run(`JSON.stringify(${JSON.stringify([...words])}.filter(low=>!spelled.has(low)&&!spelled.has(low+'s')&&!spelled.has(oneOf(low))&&[...spelled].some(w=>w[0]===low[0]&&Math.abs(w.length-low.length)<=(low.length>8?2:1)&&lettersApart(low,w)<=(low.length>8?2:1))))`));
const file=new URL('../frontend/trades.js',import.meta.url),text=readFileSync(file,'utf8');writeFileSync(file,text.replace(/const nearWords='[^']*'/,()=>`const nearWords='${near.join(' ')}'`));console.log(near.length+' words, '+near.join(' ').length+' characters')
