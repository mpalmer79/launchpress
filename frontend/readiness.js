// How ready a shop is, worked out from what is really filled in. No screen code here: the same fields always give the same answer,
// so a later assistant can ask readiness(d) what is missing and where to go for it.
// A requirement: key, what it says, points, the field that settles it, and the rule. The points add up to 100.
const customWord=(d,key)=>{const s=categoryOf(d.sampleBusiness)?.sample;return Boolean(d[key])&&d[key]!==s?.[key]};
// A page made from a brief may be about work, where a price can wait for a conversation and nothing is shipped.
const sellsWork=d=>Boolean(briefOf(d))&&!isGoods(d,d.item),canAsk=d=>Boolean(briefOf(d))&&!['shop','visit'].includes(briefOf(d).action);
// The same item, said for work.
const workLabels={'products.product':'At least one thing you offer','products.prices':'A price, or a page that asks for a quote','products.described':'A description of everything you offer','products.photos':'A photo of you or your work','products.featured':'One thing you feature','products.own':'Your own offers instead of the samples','storefront.button':'Words on the main button','storefront.included':'What people get, or what you help with','storefront.delivery':'Where or how you work','storefront.refunds':'Your refund or cancellation policy','launch.order':'A way to reach you'};
const readinessPlan=[
 {key:'business',step:1,name:'Business information',items:[
  ['name','Your own business name',3,'brand',d=>customWord(d,'brand')],
  ['type','Kind of business',2,'bizType',d=>Boolean(d.bizType)],
  ['category','Category',2,'category',d=>Boolean(d.category)],
  ['sells','What you sell: products, files or services',2,'sells',d=>Boolean(d.sells)],
  ['audience','Who it is for',3,'who',d=>d.who.length>2],
  ['story','A few sentences in your own words',3,'about',d=>d.about.length>=20&&customWord(d,'about')]]},
 {key:'brand',step:2,name:'Brand identity',items:[
  ['style','A style and its colors',5,'style',d=>Boolean(designs[d.template]&&d.scheme)],
  ['voice','A brand personality',3,'voice',d=>Boolean(d.voice)],
  ['tagline','A tagline',5,'headline',d=>Boolean(d.headline)],
  ['hero','A main picture',7,'photos',d=>frames(d).length>0]]},
 {key:'products',step:3,name:'Product catalog',items:[
  ['product','At least one product',6,'products',(d,list)=>list.length>0],
  ['prices','A price on every product',6,'products',(d,list)=>list.length>0&&list.every(p=>goodPrice(p.price)||p.priceText||canAsk(d))],
  ['described','A description on every product',5,'products',(d,list)=>list.length>0&&list.every(p=>p.description)],
  ['photos','A photo of every product, up to eight',6,'products',(d,list)=>{const need=briefOf(d)&&!list.some(p=>p.photo)?list.filter(p=>isGoods(d,p.name)):list;return list.length>0&&(need.length?need.filter(p=>pictureOf(d,p)).length>=Math.min(need.length,shotKeys.length):frames(d).length>0)}],
  ['featured','One featured product',3,'products',(d,list)=>list.some(p=>p.featured)],
  ['own','Products of your own instead of the samples',4,'products',(d,list)=>list.length>0&&!list.some(p=>isSampleProduct(p))]]},
 {key:'storefront',step:4,name:'Storefront configuration',items:[
  ['subhead','A line under the headline',4,'subhead',d=>Boolean(d.subhead)],
  ['button','Words on the order button',3,'callout',d=>Boolean(d.callout)],
  ['included','What is included with your main product',4,'features',d=>listOf(d.features).length>0],
  ['question','One question answered',3,'question',d=>content(d).faqs.length>0],
  ['delivery','How buyers receive it',3,'delivery',d=>Boolean(d.delivery||sellsWork(d)&&d.area)],
  ['refunds','Your refund policy',3,'policy',d=>Boolean(d.policy)]]},
 {key:'launch',step:5,name:'Launch preparation',items:[
  ['order','A way to order',5,'email',d=>canOrder(d)],
  ['ownPhotos','Your own photos instead of samples',3,'photos',(d,list)=>{const all=[...frames(d),...list.map(p=>p.photo).filter(Boolean)];return all.length>0&&!all.some(sampleNameOf)}],
  ['read','You read every word on the page',3,'review',d=>d.review==='yes'],
  ['tested','You tested the downloaded page',4,'tested',d=>d.tested==='yes']]}
];
// A sample product still has the name and the words it came with. Someone may well sell a "Beginner songbook" of their own.
const sampleWords=new Map(launchCategories.flatMap(c=>c.products.map(p=>[p[0].toLowerCase(),p[6]])));
const isSampleProduct=p=>{const words=sampleWords.get(p.name.trim().toLowerCase());return Boolean(words)&&p.description===words};
const canOrder=d=>briefOf(d)&&phoneOK(d.phone)||(d.pay?Boolean(safeURL(d.pay)):Boolean(d.email)&&emailOK(d.email));
function readiness(d){
 const list=products(d),work=sellsWork(d),groups=readinessPlan.map(({key,step,name,items})=>{
 const done=[],missing=[];for(const [id,label,points,field,ok] of items)(ok(d,list)?done:missing).push({id:key+'.'+id,label:work&&workLabels[key+'.'+id]||label,points,field,step});
 const weight=items.reduce((n,i)=>n+i[2],0),earned=done.reduce((n,i)=>n+i.points,0);
 return {key,step,name,weight,earned,percent:Math.floor(100*earned/weight),done,missing}
 });
 const missing=groups.flatMap(g=>g.missing);
 // The things worth most come first. Checking the finished page only makes sense once the rest is there.
 const next=[...missing].sort((a,b)=>(a.id==='launch.read'||a.id==='launch.tested')-(b.id==='launch.read'||b.id==='launch.tested')||b.points-a.points||a.step-b.step);
 return {score:groups.reduce((n,g)=>n+g.earned,0),groups,done:groups.flatMap(g=>g.done),missing,next}
}
// What stops someone from leaving a step, as [field, message]. Everything else can wait and shows in the score.
function stepIssues(step,d){
 if(step===1)return d.brand?[]:[['brand','Give your business a name. You can change it later.']];
 if(step===3)return products(d).length?[]:[['products','Add one product first. A name is enough.']];
 if(step===4)return [...(d.email&&!emailOK(d.email)?[['email','Check the email address, such as hello@example.com.']]:[]),...(d.pay&&!safeURL(d.pay)?[['pay','The checkout link must start with https://']]:[])];
 return []
}
// The furthest step that can be opened: up to the first one that still needs something.
const furthestStep=d=>{const at=[1,2,3,4].find(s=>stepIssues(s,d).length);return at||launchSteps.length};
