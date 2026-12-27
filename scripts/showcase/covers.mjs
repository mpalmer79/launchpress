// Draws the ebook covers of Nourish Kitchen from its food photos, with a font the editor already carries.
import {execFileSync} from 'node:child_process';
import {readFileSync,rmSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const at=x=>fileURLToPath(new URL(x+'.webp',import.meta.url)),photo=x=>'data:image/webp;base64,'+readFileSync(at(x)).toString('base64');
const books={
 bowls:['bowl','Everyday<br>Bowls','40 recipes','#0f7f5f','#eafff5'],planner:['lunches','Four-week<br>planner','32 pages to print','#ffb03a','#3a2500'],salads:['salad','Thirty big<br>salads','A dressing for each','#dff3c9','#1f4a1c'],
 smoothies:['smoothie','Green<br>smoothies','20 blends','#2c5c33','#f2ffe0'],soups:['soup','Sunday<br>soups','24 pots that freeze','#c43f2c','#fff1e6'],coolers:['cooler','Summer<br>coolers','15 cold drinks','#ffd3dc','#7d1734']
};
const book=k=>{const [pic,title,line,back,ink]=books[k];return '<div class=book style="background:'+back+';color:'+ink+'"><h1>'+title+'</h1><p>'+line+'</p>'+(k==='planner'?'<div class=week>'+['Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>'<i>'+x+'</i>').join('')+'</div>':'')+'<img src="'+photo(pic)+'"><small>Nourish Kitchen</small></div>'};
const scenes={bowls:['#c8ecd9'],planner:['#ffe6bd'],salads:['#bfe0b4'],smoothies:['#cfe6c3'],soups:['#f6cfc0'],coolers:['#ffe9ee'],start:['#ffd894','planner','smoothies','salads'],kitchen:['#a9dcc6','salads','soups','bowls']};
export async function drawCovers(font){
 const {chromium}=await import('playwright'),chrome=await chromium.launch(),page=await chrome.newPage({viewport:{width:640,height:640}});
 for(const [name,[ground,...set]] of Object.entries(scenes)){
 await page.setContent('<style>'+font+'*{box-sizing:border-box;margin:0}body{width:640px;height:640px;background:'+ground+';position:relative;overflow:hidden;font-family:Fredoka,sans-serif}.book{position:absolute;left:135px;top:60px;width:370px;height:520px;padding:30px 28px;border-radius:6px 14px 14px 6px;box-shadow:inset 9px 0 12px #0000002e,0 26px 40px #0000003d;overflow:hidden}h1{font-size:62px;line-height:.98;font-weight:600;letter-spacing:-.02em}p{font-size:22px;margin-top:12px}.book img{position:absolute;left:0;right:0;bottom:0;width:100%;height:270px;object-fit:cover;border-radius:50% 50% 0 0/22% 22% 0 0}small{position:absolute;left:22px;bottom:18px;font-size:17px;font-weight:600;background:#fff;color:#123;padding:6px 13px;border-radius:99px}.week{position:absolute;z-index:1;left:28px;right:28px;top:204px;display:grid;grid-template-columns:repeat(6,1fr);gap:6px}.week i{background:#fff;color:#3a2500;border-radius:7px;font:600 15px Fredoka;padding:7px 0 22px;text-align:center}.trio .book{scale:.8}.trio .book:nth-child(1){left:-6px;top:66px;rotate:-9deg}.trio .book:nth-child(2){left:276px;top:66px;rotate:9deg}.trio .book:nth-child(3){top:34px}</style><body'+(set.length?' class=trio':'')+'>'+(set.length?set:[name]).map(book).join(''));
 await page.evaluate(()=>Promise.all([document.fonts.ready,...[...document.images].map(i=>i.decode())]));
 const to=at('cover-'+name);await page.screenshot({path:to+'.png'});execFileSync('convert',[to+'.png','-quality','76',to]);rmSync(to+'.png')
 }
 await chrome.close()
}
