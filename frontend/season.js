// Seasonal dressing: a hanging garland and a short greeting. It uses the design's own colors and never touches the seller's words.
// Shapes fit a 100 by 100 box and hang from the middle of the top edge. Holes use the even-odd rule.
const starShape=(r=48,inner=.45)=>'M'+Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*inner:r;return (Math.cos(a)*q).toFixed(1)+' '+(Math.sin(a)*q).toFixed(1)}).join('L')+'z';
const ball=(x,y,r)=>'M'+(x-r)+' '+y+'a'+r+' '+r+' 0 1 0 '+r*2+' 0a'+r+' '+r+' 0 1 0 '+-r*2+' 0z';
const shapes={
 bulb:'M-11-50h22v15h-22zM0-32c26 0 36 20 28 42C22 28 10 40 0 50-10 40-22 28-28 10-36-12-26-32 0-32z',
 star:starShape(),spark:starShape(48,.28),dot:ball(0,-14,34),
 heart:'M0 46C-62 6-52-42-22-42-10-42-2-34 0-26 2-34 10-42 22-42 52-42 62 6 0 46z',
 flower:Array.from({length:5},(_,i)=>{const a=-Math.PI/2+i*Math.PI*.4,p=n=>[(Math.cos(a+n)*50).toFixed(1),(Math.sin(a+n)*50).toFixed(1)].join(' ');return 'M0 0C'+p(-.75)+' '+p(-.45)+' '+p(0)+'C'+p(.45)+' '+p(.75)+' 0 0z'}).join(''),
 egg:'M0-46c22 0 36 34 36 56a36 36 0 0 1-72 0c0-22 14-56 36-56z',
 flag:'M-42-50h84L0 46z',sun:Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,p=(r,n)=>(Math.cos(a+n)*r).toFixed(1)+' '+(Math.sin(a+n)*r).toFixed(1);return 'M'+p(30,-.24)+'L'+p(50,0)+'L'+p(30,.24)+'z'}).join('')+ball(0,0,25),
 leaf:'M0-50C44-28 42 16 3 34V50h-6V34C-42 16-44-28 0-50z',
 acorn:'M-4-50h8v12c24 2 36 14 36 26h-80c0-12 12-24 36-26zM-32-6h64c0 28-16 44-32 54C-16 38-32 22-32-6z',
 pumpkin:'M-5-50h10v16c8-4 45-6 45 36S16 44 0 40C-16 44-50 42-50 2S-13-38-5-34zM-28-10l10 16h-20zM28-10l10 16H18zM-28 16q28 12 56 0-8 18-28 18t-28-18z',
 ghost:'M-36 46V-12a36 38 0 0 1 72 0V46L22 34 11 46 0 34-11 46-22 34z'+ball(-13,-12,6)+ball(13,-12,6),
 bat:'M0-22l8-12 5 12c12-10 26-8 37 2-12 2-16 12-16 24-9-8-18-6-22 2L0 30-12 6c-4-8-13-10-22-2 0-12-4-22-16-24 11-10 25-12 37-2l5-12z'
};
// Id, name in the menu, shapes, greeting with the shop's name, greeting without one.
const seasons=[
 ['holidays','Christmas',['bulb','star'],'Merry Christmas from {}','Merry Christmas'],
 ['newyear','New Year',['spark','dot'],'Happy New Year from {}','Happy New Year'],
 ['valentine','Valentine’s Day',['heart'],'Happy Valentine’s Day from {}','Happy Valentine’s Day'],
 ['mothers','Mother’s Day',['flower','heart'],'Happy Mother’s Day from {}','Happy Mother’s Day'],
 ['spring','Spring',['flower','egg'],'Hello, spring','Hello, spring'],
 ['summer','Summer',['flag','sun'],'Hello, summer','Hello, summer'],
 ['autumn','Autumn',['leaf','acorn'],'Hello, autumn','Hello, autumn'],
 ['halloween','Halloween',['pumpkin','bat','ghost'],'Happy Halloween from {}','Happy Halloween']
];
const seasonOf=d=>seasons.find(s=>s[0]===d.season);
const greeting=d=>{const s=seasonOf(d);return s?d.brand?s[3].replace('{}',()=>d.brand):s[4]:''};
// The design's colors that stand out on a background, best known first. Text color is always one of them if too few do.
const garlandColors=(l,on)=>[...new Set([l.accent,l.pop,l.soft,l.ink])].filter(c=>contrast(c,on)>=1.7).slice(0,3);
// Holidays with one date everywhere, offered while there is still time to use them.
function comingUp(now=new Date()){
 const day=(now.getMonth()+1)*100+now.getDate();
 return day>=115&&day<=214?'valentine':day>=1001&&day<=1031?'halloween':day>=1115&&day<=1225?'holidays':day>=1226||day<=105?'newyear':''
}
// What the ads painter needs. Plain data, so exported promos can carry it.
function seasonModel(d,l){
 const s=seasonOf(d);if(!s)return {};
 return {season:{paths:s[2].map(k=>shapes[k]),photo:[l.bg,l.pop,l.accent],by:Object.fromEntries([l.bg,l.soft,l.accent,l.pop].map(on=>[on,garlandColors(l,on)]))}}
}
function seasonStrip(d,l,mark){
 const s=seasonOf(d);if(!s)return '';
 const colors=garlandColors(l,l.bg),n=30,wide=2400,swag=400,y=x=>6+26*4*(x%swag/swag)*(1-x%swag/swag);
 const line=Array.from({length:wide/swag},(_,i)=>'q'+swag/2+' 52 '+swag+' 0').join('');
 return '<div class=season'+mark('season')+'><p>'+esc(greeting(d))+'</p><svg viewBox="0 0 2400 84" preserveAspectRatio="xMidYMin slice" aria-hidden="true"><path fill="none" stroke="'+mix(l.bg,l.ink,.55)+'" stroke-width="2" d="M0 6'+line+'"/>'+Array.from({length:n},(_,i)=>{const x=(i+.5)*wide/n;return '<g transform="translate('+x+' '+y(x).toFixed(1)+') rotate('+((i*37)%7-3)*3+') scale(.46) translate(0 50)"><path class=lpHang style="--i:'+i%5+'" fill="'+colors[i%colors.length]+'" fill-rule="evenodd" d="'+shapes[s[2][i%s[2].length]]+'"/></g>'}).join('')+'</svg></div>'
}
$('season').replaceChildren(new Option('None',''),...seasons.map(s=>new Option(s[1],s[0])));
function paintSeason(d){
 const next=comingUp(),tip=$('seasonTip'),s=seasons.find(x=>x[0]===next);
 tip.hidden=!s||d.season===next;if(s){tip.dataset.season=next;$('seasonTipText').textContent='Dress it for '+s[1]}
}
$('seasonTip').onclick=()=>setField('season',$('seasonTip').dataset.season);
