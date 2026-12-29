import test from 'node:test';
import assert from 'node:assert/strict';
import {browser} from './browser.mjs';
import * as sets from './assistant-questions.mjs';

// The Launch Assistant judged by what it answers. The questions and what each answer has to hold are in assistant-questions.mjs.
const b=browser();
b.run(`globalThis.projectOf=t=>t?needsAsking(t)?briefProject(t,needsAsking(t)):{...defaults,...starter(t)}:null;
globalThis.show=a=>a.blocks.map(b=>b.t==='p'?b.text:b.t==='h'?'## '+b.text:b.t==='note'?'('+b.text+')':b.t==='list'?(b.title?b.title+': ':'')+b.items.map(i=>'\\n - '+i).join(''):b.options||b.t==='copy'?'['+b.t+(b.apply?' to '+(b.apply.field||b.apply.product):'')+'] '+(b.label||b.title||'')+(b.options||[b.text]).map((o,i)=>'\\n '+(i+1)+') '+o).join(''):b.t==='acts'?'<'+b.items.map(i=>i.label).join('> <')+'>':b.t==='goods'?b.items.map(i=>i.name+(i.text?': '+i.text:'')).join('; '):'{'+b.t+'}').join('\\n')`);
const open=p=>{b.run('globalThis.P=projectOf('+JSON.stringify(p||'')+');globalThis.was=JSON.stringify(P);globalThis.M=undefined;globalThis.L=null;0')};
const say=t=>JSON.parse(b.run('(()=>{const a=talk('+JSON.stringify(t)+',P,{place:"web",last:L},M);M=a.memo;L=a.key?a:null;return JSON.stringify({text:show(a),chips:a.chips,put:a.blocks.find(b=>b.t==="draft")?.apply,frame:M.frame,same:JSON.stringify(P)===was,sure:a.sure})})()'));
const wrong=q=>{
 open(q.p);let r;for(const t of q.say){r=say(t);if(!r.same)return 'changed the project'}
 if(/undefined|NaN|\[object/.test(r.text))return 'a hole in the answer: '+r.text;
 for(const w of q.want||[])if(!w.test(r.text+JSON.stringify(r.chips)))return 'lacks '+w+': '+r.text;
 for(const w of q.not||[])if(w.test(r.text))return 'should not hold '+w+': '+r.text;
 if(q.sum&&!r.text.split('How I got')[0].includes(q.sum))return 'not '+q.sum+': '+r.text;
 if(q.put!==undefined&&(r.put?.field||null)!==q.put)return 'offers '+JSON.stringify(r.put)+' for the project, not '+q.put
};
for(const [name,set] of Object.entries(sets))test('assistant questions, '+name+': every answer is about the question, and none changes the project',()=>{
 const bad=set.map(q=>[q.say.join(' > '),wrong(q)]).filter(x=>x[1]);assert.deepEqual(bad.map(x=>x.join('\n  ')),[])
});
test('there are well over a hundred questions, many of them with several turns',()=>{const all=Object.values(sets).flat();assert.ok(all.length>300);assert.ok(all.filter(q=>q.say.length>1).length>30)});

const sums=[["If I charge $40 for a 30-minute lesson, how much would a four-lesson package cost with a 10% discount?",144],
 ["How much would ten appointments bring in at $85 each?",850],
 ["What if I increase the price of $40 by 15%?",46],
 ["How much would I earn before expenses with five customers per week at $40?",200],
 ["My candle costs $6 to make and I sell it for $24. What is my margin?",75],
 ["What is my markup if it costs me $8 and I charge $20?",150],
 ["I pay $900 rent a month, charge $60 per session and each session costs me $10. How many sessions to break even?",18],
 ["Materials cost $120 for 40 candles. What is the cost per candle?",3],
 ["What should I charge for a 60% margin if it costs me $8?",20],
 ["Cost is $12 and I want a 50% markup. What price?",18],
 ["what is 15% of $240",36],
 ["How many lessons do I need to make $2000 a month at $40?",50],
 ["If a jacket is $80 after 20% off, what was the original price?",100],
 ["How much is 45 minutes if I charge $60 an hour?",45],
 ["I charge $40 per half hour. What is that per hour?",80],
 ["three 45-minute sessions at $60 an hour",135],
 ["A mug at $24 and a bowl at $20 together with 15% off",37.4],
 ["2 candles at $24 and 3 soaps at $8, total?",72],
 ["20 candles a week at $24 with materials at $7 each. What is my profit?",340],
 ["$150 photo session with a 30% deposit",45],
 ["$500 split between 4 people",125],
 ["A 3% card fee on $200, what do I keep?",194],
 ["I want to raise my rate from $50 to $60. How much of an increase is that?",20],
 ["how many ounces in 2 pounds",null],
 ["convert 350 f to c",null],
 ["how much would a twelve session package be at $55 with a 15 percent discount",561],
 ["six classes for $18 each",108],
 ["If I sell 10, 20 or 30 candles at $24, what does that bring in?",240],
 ["Ten lessons at $35 with 120% off",null],
 ["What do I make a month if 3 clients pay me $400 a month?",1200],
 ["$25 plus 8% sales tax",27],
 ["I charge $75 an hour and work 20 hours a week. What do I make?",1500],
 ["price a package of 5 hours at 45 dollars an hour less ten percent",202.5],
 ["8 students, 2 lessons each a week at $30. Revenue?",480],
 ["How much do I make after $50 in materials if I charge $300 for a job?",250],
 ["if my price is $0 and cost $5 what is the margin",null],
 ["If I sell 12 loaves a day at £4 and each costs £1.50, what profit do I make a week?",null],
 ["My package is $300 for 6 sessions. how much is each one?",50],
 ["Is $15 profitable if materials are $9?",6],
 ["I sold 14 mugs at $22 and 3 bowls at $30, total?",398],
 ["what is $80 minus 25%",60],
 ["if I raise prices 10% from $50 what is the new price",55],
 ["I make bracelets for $4 and want to double my money, what is the markup at $8",100],
 ["how long is 90 minutes in hours",null],
 ["I want to earn $500 a week and charge $25 a session. How many sessions?",20],
 ["What would I earn from 25 orders at $18.50?",462.5]];
test('sums come out right to the cent',()=>{
 b.run("globalThis.count=(t,was)=>{const n=readSum(t),s=was?mergeSum(was,n,t):n;return {s,r:workSum(s,v=>'$'+(Number.isInteger(v)?v:v.toFixed(2)))}}");
 for(const [t,v] of sums)if(v!==null)assert.equal(b.run('count('+JSON.stringify(t)+').r.value'),v,t)
});
test('sums that cannot be done are refused with a reason',()=>{
 for(const [t,why] of [['Ten lessons at $35 with 120% off',/more than 100%/],['What price gives me a 100% margin if it costs $5?',/below 100%/],['What is my markup if it costs $0 and I charge $10?',/no markup/],['At $5 with a cost of $6 each and $100 rent, when do I break even?',/nothing left/],['What is 10% off -$40?',/negative/]]){open('');assert.match(say(t).text,why,t)}
});
test('a sum shows its steps, and never calls revenue profit',()=>{
 open('');const r=say('How much would ten appointments bring in at $85 each?').text;assert.match(r,/10 appointments × \$85 = \$850/);assert.match(r,/revenue/i);assert.match(r,/not profit/)
});
test('a missing price is asked for once, then used',()=>{
 open('');assert.match(say('How much would ten appointments bring in?').text,/What do you charge/);assert.match(say('$90').text,/\$900/);assert.match(say('What if I increase the price by 15%?').text,/\$1,035/);assert.match(say('Now apply a 10% discount').text,/\$931\.50/)
});
test('another business stays out of the open project, and the talk finds its way back',()=>{
 open('Electrician in Tampa');let r=say('Write a headline for my doula service');assert.equal(r.put,undefined);assert.equal(r.frame,'idea');assert.match(r.text,/not about your open project/);
 r=say('make it shorter');assert.doesNotMatch(r.text,/\[draft to/);
 r=say('what should i do next');assert.match(r.text,/points/);
 r=say('Write a headline for my project');assert.equal(r.put?.field,'headline')
});
test('a new start forgets the draft, the sum and the subject',()=>{
 open('');say('Write a headline for my bakery');say('I charge $40 per lesson. How much would ten lessons bring in?');say('new conversation');
 assert.equal(b.run('JSON.stringify([M.draft,M.sum,M.subject,M.frame])'),'[null,null,null,""]');assert.doesNotMatch(say('make it shorter').text,/baker/i)
});
test('drafts hold no number and no claim that nobody gave',()=>{
 for(const p of ['I am a personal trainer','Family law attorney in Boise','We clean houses','I make wedding cakes','Massage therapist','I teach piano to kids for $35 a lesson'])for(const kind of ['headline','introduction','about text','bio','tagline','service description','FAQ','instagram post','announcement','email','promotion'])for(const how of ['','professional ','persuasive ']){
 open(p);const r=say('Write a '+how+kind).text.replace(/\[[^\]]*\]/g,'');assert.doesNotMatch(r,/\b(?:certified|licensed|insured|award|guaranteed|years of experience|trusted by|best in|#1|five star)\b/i,p+' '+kind);
 for(const n of (r.split('[draft').slice(1).join('')+r.split('[copy').slice(1).join('')).match(/\$\d+/g)||[])assert.equal(n,'$35',p+' '+kind)}
});
test('odd input gets a calm answer',()=>{
 for(const t of ['','   ','?','!!!','<script>alert(1)</script>','a'.repeat(1500),'$','%','100%','\u202e\u0000','💡','how much','0 lessons at $0','WRITE','why','9'.repeat(40)+' lessons at $5']){open('');const r=say(t);assert.ok(r.text.length>5,t);assert.doesNotMatch(r.text,/undefined|NaN|Infinity/,t)}
});
test('the handbook is complete: every topic has points, a known area, and next questions that exist',()=>{
 const bad=JSON.parse(b.run("JSON.stringify(handbook.filter(t=>!t.ask||!t.lines.some(l=>l.startsWith('- '))||!t.next.length||t.next.some(k=>!handbookAt(k))||t.like.length<3||!t.lines[0]||t.lines[0].startsWith('- ')).map(t=>t.key))"));assert.deepEqual(bad,[]);
 const keys=JSON.parse(b.run('JSON.stringify(handbook.map(t=>t.key))'));assert.equal(new Set(keys).size,keys.length);
 const starts=JSON.parse(b.run('JSON.stringify(talkStarts)'));assert.equal(starts.length,8);for(const [area,asks] of starts)for(const t of asks){open('I teach guitar for $40 per half hour');assert.ok(say(t).sure>0,area+': '+t)}
});
test('every topic is found by its own question',()=>{
 const asks=JSON.parse(b.run('JSON.stringify(handbook.map(t=>[t.key,t.ask]))')),lost=[];for(const [key,ask] of asks){const got=b.run('findTopics('+JSON.stringify(ask)+')[0]?.key');if(got!==key)lost.push(key+' > '+got)}assert.deepEqual(lost,[])
});
test('facts about this site follow its settings',()=>{
 const lines=(own,files)=>{const c=browser('',{});c.run("document.querySelector=s=>({content:s.includes('signin')?"+JSON.stringify(own?'passkey':'')+":s.includes('files')?"+JSON.stringify(files?'on':'off')+":''})");return c.run("JSON.stringify(talk('What does the private cloud do?',null,{place:'web'}).blocks)")};
 assert.notEqual(lines(true,false),lines(true,true))
});
const talkThrough=(project,turns)=>{open(project);for(const [t,want,not] of turns){const r=say(t);assert.match(r.text,want,t+' > '+r.text);if(not)assert.doesNotMatch(r.text,not,t);assert.ok(r.same,t)}};
test('whole conversations stay on track: sums, a message, a second business, publishing',()=>{
 talkThrough('I teach guitar, half-hour lessons for $40, called Riverside Guitar',[['I charge $40 for a 30-minute lesson. What should a package of four lessons cost with a 10% discount?',/\$144/],['And how much is that per lesson?',/^That is \$36/]]);
 talkThrough('I make soy candles for $24',[['It costs me $6 to make a candle and I sell it for $24. Is that a good margin?',/75%/],['What if I sell 30 at a market with a $75 table?',/\$465/],['How many do I need to sell to pay for the table?',/5 sales/]]);
 talkThrough('I teach guitar',[['My sister has two unrelated businesses: she is a doula and she sells kitchenware as a consultant. Should she have one website or two?',/doula support and kitchenware/i,/guitar/i]]);
 talkThrough('I repair vintage typewriters in Boise and sell refurbished ones',[['write a headline for writers',/typewriter.*writers/i],['I charge $85 for a tune-up. What would 6 a month bring in?',/\$510/],['and rent is $200 a month',/\$310/],['What should I say to somebody who thinks that is too much?',/compare/],['write that as a message',/price covers/]]);
 talkThrough('',[['I want to open a small wedding cake business from my kitchen',/^Got it: wedding cakes/],['ingredients cost me $45 per cake and I need 6 hours. I want $25 an hour',/\$195/],['write an instagram post',/Wedding cakes/],['for brides in Omaha',/brides in Omaha/],['now an email',/Subject:/]]);
 talkThrough('Doula, hypnobirthing classes and handmade baby blankets',[['Is that too many things for one website?',/one website/i],['Which one should come first?',/want more of/],['will this delete my photos',/Everything stays/],['Did saving it put it on the internet?',/^No/],['Can you deploy it for me?',/^No/],['make it live',/^No/]])
});
test('a price is worked out from materials and time, and a room is a cost of the whole event',()=>{
 for(const [t,want] of [['Materials are $12, it takes 90 minutes and I want $40 an hour. What should I charge?',/\$72/],['If a workshop holds 10 people at $55 each and the room is $120, what is left?',/\$430/],['I bought 50 blank shirts for $300 and sell them at $20 each. How much profit if I sell all of them?',/\$700/],['I sell a $75 table. How much for 3?',/\$225/],['3 sessions for $150, what is one session?',/\$50/]]){open('');assert.match(say(t).text,want,t)}
});
test('no question is mistaken for a follow-up of the sum, the draft or the topic before it',()=>{
 const first=['I charge $40 for a 30-minute lesson. What should four lessons cost with a 10% discount?','Write a headline for my page','How do I get my first customers?'],fits=(q,r)=>!(q.want||[]).some(w=>!w.test(r.text+JSON.stringify(r.chips)))&&(!q.sum||r.text.split('How I got')[0].includes(q.sum)),lost=[];
 for(const [i,q] of Object.values(sets).flat().entries()){if(q.say.length>1)continue;const home=q.p||'I teach guitar for $40 per half hour';open(home);if(!fits(q,say(q.say[0])))continue;const t=first[i%3];open(home);say(t);const r=say(q.say[0]);if(!fits(q,r))lost.push(t.slice(0,20)+' > '+q.say[0]+' > '+r.text.slice(0,80))}
 assert.deepEqual(lost,[])
});
