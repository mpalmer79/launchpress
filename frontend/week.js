// The launch week: seven days of posts, each with a picture and words made only from what the seller typed.
const firstLine=(s,most=90)=>{s=String(s||'').trim().split(/(?<=[.!?])\s|\n/)[0];return s.length>most?s.slice(0,most).replace(/\s+\S*$/,'')+'…':s};
// Days after a sale has ended use the normal price, in the words and in the picture.
function weekPlan(d){
 const posts=weekPosts(d);if(!onSale(d)||!d.saleEnds)return posts;
 const after=weekPosts(noSale(d));return weekDates(d).map((day,i)=>isoDay(day)>d.saleEnds?{...after[i],full:true}:posts[i])
}
function weekPosts(d){
 const items=listOf(d.features),more=offers(d),act=orderLine(d),reasons=pairs(d.benefits),said=kindWords(d)[0],faq=[[d.question,d.answer],[d.questionB,d.answerB],[d.questionC,d.answerC]].find(([q,a])=>q&&a);
 const t=(...x)=>tell(d,...x),item=d.item||t('my product'),low=inline(d,item),whole=d.who?t('{} for {}',low,d.who):low,saved=briefOf(d),plain=saved&&!d.brand,shop=d.brand||t('my shop'),priced=hasPrice(d)?priceLine(d)+'. ':'',join=(...x)=>x.filter(Boolean).join('\n\n'),hook=d.headline&&d.headline!==d.item?d.headline:'';
 // The same picture never comes twice in a row, and a day without its facts gets a plainer post, never an invented one.
 return [
 {name:'Say hello',scene:'split',text:join(plain&&hook.toLowerCase().startsWith(low.toLowerCase())?'':hook,plain?t('Hello. This is what I do: {}.',listLine(offerNames(d))):t('Say hello to {}.',shop)+' '+(d.item===d.brand||!d.item?'':t('First up: {}.',whole)),priced+act)},
 items.length?{name:'Show what they get',scene:'list',text:join(t('Here is what you get with {}:',languageOf(d)==='en'?low:item),items.map(x=>'• '+x).join('\n'),priced+act)}:{name:'Show it up close',scene:'photo',text:join(t('A closer look at {}.',low),d.subhead,priced+act)},
 d.about?{name:'Introduce yourself',scene:'headline',over:{title:firstLine(d.about),eyebrow:d.aboutName||(plain?item:t('Behind {}',shop))},text:join(d.about,d.aboutName,t('Questions? Ask me here.'))}:{name:'Introduce yourself',scene:'headline',over:{title:t('Ask me anything.'),eyebrow:plain?item:t('Behind {}',shop)},text:join(plain?t('Do you have a question about {}? Ask me here and I will answer.',low):t('Hi, I run {}. If you have a question about {}, ask me here and I will answer.',shop,low))},
 said?{name:'Share a kind word',scene:'quote',text:join('“'+said.says+'”'+(said.who?'\n'+said.who:''),t('Thank you for the kind words.'),priced+act)}:reasons.length?{name:'Give a reason',scene:'photo',over:{title:reasons[0][0],eyebrow:item},text:join(reasons[0][0]+(reasons[0][1]?'. '+reasons[0][1]:''),priced+act)}:{name:d.who?'Speak to the right people':'Show the picture',scene:'photo',over:d.who?{title:t('For {}.',d.who),eyebrow:item}:{},text:join(d.who?t('Are you one of these, or do you know someone who is? {}. I made this page with you in mind.',capital(d.who)):hook||capital(low)+'.',priced+act)},
 more.length?{name:'Show everything',scene:'range',text:join(t('Everything in the shop right now:'),'• '+item+(hasPrice(d)?', '+cost(d):'')+'\n'+more.map(o=>'• '+o.name+(o.price&&', '+o.price)).join('\n'),act)}:faq?{name:'Answer a question',scene:'headline',over:{title:faq[0],eyebrow:t('Good to know')},text:join(faq[0],faq[1],act)}:{name:'Start a chat',scene:'headline',over:{title:t('Who would you give this to?'),eyebrow:item},text:join(t('Who would you give {} to? Tell me below.',languageOf(d)==='en'?low:item),act)},
 d.delivery?{name:isService(d)?'Explain how it works':'Explain how it arrives',scene:'split',over:{title:firstLine(d.delivery),eyebrow:t('How you get it')},text:join(t('How it works after you order:'),d.delivery,d.policy&&t('Refunds: {}',d.policy),act)}:{name:'Ask for a share',scene:'split',over:{title:t('Know someone who would like this?'),eyebrow:item},text:join(t('If you know someone who would like {}, please send this to them. It helps a small shop more than you think.',low),act)},
 {name:'Remind them',scene:'headline',text:join(plain?t('In case you missed it this week: {}.',whole):t('In case you missed it this week: {}, from {}.',whole,shop),priced+act)}
 ]
}
const isDay=s=>/^\d{4}-\d{2}-\d{2}$/.test(s)&&!Number.isNaN(Date.parse(s+'T12:00:00Z'));
const isoDay=t=>t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');
// The next Monday, unless the seller picked a day.
function weekDates(d,now=new Date()){
 const [y,m,n]=isDay(d.week)?d.week.split('-').map(Number):[now.getFullYear(),now.getMonth()+1,now.getDate()+((8-now.getDay())%7||7)];
 return Array.from({length:7},(_,i)=>new Date(y,m-1,n+i))
}
const postedDays=d=>new Set(String(d.posted||'').split(',').filter(x=>/^[1-7]$/.test(x)));
// A calendar file with a reminder at nine each morning, in whatever time zone the calendar uses.
function weekCalendar(d,dates=weekDates(d),now=new Date()){
 const safe=s=>s.replace(/\\/g,'\\\\').replace(/([;,])/g,'\\$1').replace(/\r?\n/g,'\\n'),bytes=s=>new TextEncoder().encode(s).length;
 const fold=s=>{const out=[''];for(const ch of s){if(bytes(out.at(-1)+ch)>73)out.push(' ');out[out.length-1]+=ch}return out.join('\r\n')};
 const stamp=now.toISOString().replace(/[-:]|\.\d+/g,''),id=slug(d.brand||'shop');
 return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Launchpress//Launch week//EN',...weekPlan(d).flatMap((p,i)=>{const day=isoDay(dates[i]).replaceAll('-','');return ['BEGIN:VEVENT','UID:'+id+'-'+day+'-'+(i+1)+'@launchpress','DTSTAMP:'+stamp,'DTSTART:'+day+'T090000','DTEND:'+day+'T091500','SUMMARY:'+safe('Post: '+p.name+(d.brand?', '+d.brand:'')),'DESCRIPTION:'+safe(p.text),'BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+safe('Post: '+p.name),'TRIGGER:PT0M','END:VALARM','END:VEVENT']}),'END:VCALENDAR'].map(fold).join('\r\n')+'\r\n'
}
const weekModel=(d,p,size)=>({...adModel(p.full?noSale(d):d,size),...p.over});
const canShare=()=>{try{return Boolean(navigator.canShare?.({files:[new File([''],'a.png',{type:'image/png'})]}))}catch{return false}};
let weekKey='';
function paintWeek(d){
 if(tab!=='plan'||!studio(d))return;
 const plan=weekPlan(d),dates=weekDates(d),done=postedDays(d),share=canShare(),films=canFilm();
 $('weekNote').textContent=done.size===7?'All seven are posted. Well done.':done.size?done.size+' of 7 posted.':'One post a day, with a picture and words from your own page. Change anything before you post.';
 paint($('weekDays'),plan.map((p,i)=>'<figure class="day'+(done.has(String(i+1))?' ok':'')+'"><canvas data-day='+i+' width=1080 height=1080 role=img aria-label="Picture for day '+(i+1)+'"></canvas><button type=button class=playDay data-key=v'+i+' data-playday='+i+' aria-label="Play day '+(i+1)+' as a video"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg></button><figcaption><small>Day '+(i+1)+', '+esc(dates[i].toLocaleDateString(undefined,{weekday:'long',month:'short',day:'numeric'}))+'</small><h3>'+p.name+'</h3><p class=post>'+esc(p.text)+'</p><div class=dayTools><button type=button data-key=c'+i+' data-copyday='+i+'>Copy words</button><button type=button data-key=s'+i+' data-saveday='+i+'>'+(share?'Share':'Save picture')+'</button>'+(films?'<button type=button data-key=f'+i+' data-filmday='+i+'>Save video</button>':'')+'</div><label class=shop><input type=checkbox data-key=p'+i+' data-posted='+(i+1)+(done.has(String(i+1))?' checked':'')+'>Posted</label></figcaption></figure>').join(''));
 const models=plan.map(p=>weekModel(d,p,0)),key=JSON.stringify([models,plan.map(p=>p.scene)]),canvases=[...$('weekDays').querySelectorAll('canvas')];
 if(key===weekKey&&canvases.every(c=>c.drawn===key))return;
 weekKey=key;readyModel(models[0]).then(images=>{if(weekKey===key)for(const c of canvases){drawStudio(c,models[c.dataset.day],images,plan[c.dataset.day].scene);c.drawn=key}}).catch(()=>{$('status').textContent='A photo could not be drawn. Choose another main photo.'})
}
async function dayPicture(d,p,size){
 const m=weekModel(d,p,size),c=document.createElement('canvas');c.width=m.w;c.height=m.h;drawStudio(c,m,await readyModel(m),p.scene);return png(c)
}
// Phones can hand the picture and words straight to another app.
async function shareFile(blob,name,text){
 const file=new File([blob],name,{type:'image/png'});
 try{await navigator.share({files:[file],...(text?{text}:{})})}catch(e){if(e.name!=='AbortError')download(name,blob,'image/png')}
}
$('weekDays').addEventListener('click',async e=>{
 const b=e.target.closest('[data-copyday],[data-saveday]');if(!b)return;const d=fields(),i=Number(b.dataset.copyday??b.dataset.saveday),p=weekPlan(d)[i];
 if('copyday' in b.dataset){
 try{await navigator.clipboard.writeText(p.text);b.textContent='Copied'}catch{getSelection().selectAllChildren(b.closest('figcaption').querySelector('.post'));b.textContent='Selected'}
 return setTimeout(()=>{b.textContent='Copy words'},2000)
 }
 b.disabled=true;
 try{const blob=await dayPicture(d,p,0),name='day-'+(i+1)+'-'+slug(p.name)+'.png';if(canShare())await shareFile(blob,name,p.text);else download(name,blob,'image/png')}
 catch{$('status').textContent='That could not be made. Try again, or choose another photo.'}finally{b.disabled=false}
});
$('weekDays').addEventListener('change',e=>{
 const n=e.target.dataset.posted;if(!n)return;const done=postedDays(fields());e.target.checked?done.add(n):done.delete(n);setField('posted',[...done].sort().join())
});
$('weekCalendar').onclick=()=>{const d=fields();download(slug(d.brand)+'-launch-week.ics',weekCalendar(d),'text/calendar');$('status').textContent='Open the file to add seven reminders to your calendar.'};
$('weekSave').onclick=async()=>{
 const d=fields(),plan=weekPlan(d),b=$('weekSave');b.disabled=true;
 try{
 const files=[];
 for(const [i,p] of plan.entries()){
 $('status').textContent='Drawing day '+(i+1)+' of 7…';const at='day-'+(i+1)+'-'+slug(p.name)+'/';
 for(const [size,name] of [[0,'post.png'],[2,'story.png']])files.push([at+name,new Uint8Array(await (await dayPicture(d,p,size)).arrayBuffer())]);
 files.push([at+'words.txt',p.text])
 }
 if(creditsFor(d).length)files.push(['photo-credits.txt',creditsText(d)]);
 files.push(['reminders.ics',weekCalendar(d)]);download(slug(d.brand)+'-launch-week.zip',zip(files),'application/zip');$('status').textContent='Your week is in your downloads: a post, a story and words for each day.'
 }catch{$('status').textContent='The week could not be made. Save the pictures one at a time.'}finally{b.disabled=false}
};
