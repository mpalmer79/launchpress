// Page wording in other languages.
import {browser} from './browser.mjs';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
const b=browser(),get=code=>JSON.parse(b.run('JSON.stringify('+code+')'));
b.el.email.validity={valid:true};
const shop={template:'Atelier',scheme:'Canyon',language:'es',brand:'Horno Lento',item:'Tazas hechas a mano',who:'amantes del café',price:'24',currency:'EUR',term:'One time',unit:'each',features:'Una taza\nUna caja\nInstrucciones',others:'Cuencos: 1200.5\nPlatos: 65 and up',email:'hola@horno.example',pay:'',basket:'On',season:'holidays',quotes:'Me encanta - Ana',delivery:'Por correo',policy:'14 días'};
const page=d=>get('page({...defaults,...'+JSON.stringify(d)+'})');
test('every phrase has all seven languages, the same blanks, and no em dash',()=>{
 const rows=get("phrases.split('\\n').map(l=>l.split('|'))");assert.ok(rows.length>140);assert.equal(new Set(rows.map(r=>r[0])).size,rows.length,'no phrase twice');
 for(const r of rows){assert.equal(r.length,7,r[0]);for(const x of r){assert.ok(x.trim(),r[0]);assert.ok(!/[\u2014<>&"]/.test(x),x);assert.equal(x.split('{}').length,r[0].split('{}').length,x)}}
 // Each phrase the code asks for is in the list, or a page would show English in the middle.
 const code=['app','design','templates','catalog','basket','ads','print','season','week','writer','sale','brief'].map(n=>readFileSync('frontend/'+n+'.js','utf8')).join('\n'),asked=[...code.matchAll(/(?:\bt\(|tell\(d,)'([^']+)'/g)].map(m=>m[1]);
 const known=new Set(rows.map(r=>r[0]));for(const x of [...asked,...get('Object.values(sectionWords).flat()'),...get('seasons.flatMap(s=>[s[3],s[4]])'),...get('photoList'),...get('Object.values(closings)'),...get('Object.values(actionSteps).flat()'),...get('Object.values(pageActions).flat()')])assert.ok(known.has(x),x)
});
test('a Spanish page is Spanish throughout, with prices written the local way',()=>{
 const html=page(shop),text=html.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').replace(/<[^>]+>/g,' ');
 assert.match(html,/<html lang=es>/);for(const x of ['Qué incluye','Tazas hechas a mano para amantes del café','Incluye una taza, una caja e instrucciones.','24\u00a0€ cada uno','1200,50\u00a0€','desde 65\u00a0€','Pide el tuyo','También disponible','Palabras amables','¿Cómo lo recibiré?','Tu pedido','Feliz Navidad de parte de Horno Lento','Ir al contenido'])assert.ok(text.includes(x),x);
 for(const x of ['What’s included','Includes','Request','Also available','Kind words','Your order','Merry','Skip to','>Order','One less','More photos',' for ',' each','and up'])assert.ok(!html.replace(/<(script|style)[\s\S]*?<\/\1>/g,'').includes(x),x)
});
test('each language opens, and its own number style is used',()=>{
 for(const [language,price] of [['fr','24\u00a0€ l’unité'],['de','24\u00a0€ pro Stück'],['it','24\u00a0€ cad.'],['pt','24\u00a0€ cada'],['nl','€\u00a024 per stuk'],['en','€24 each']]){const html=page({...shop,language});assert.ok(html.includes('lang='+language+'>'),language);assert.ok(html.includes(price),language+' '+price)}
 assert.equal(get("cost({...defaults,template:'Grid',language:'de',price:'89',currency:'EUR',term:'Monthly'})"),'89\u00a0€ / Monat');assert.equal(get("cost({...defaults,template:'Grid',language:'pt',price:'89.9',currency:'BRL',term:'One time',unit:'per widget'})"),'R$\u00a089,90 per widget');
 const m=get('adModel({...defaults,...'+JSON.stringify({...shop,language:'fr'})+'},0)');assert.deepEqual([m.cta,m.included,m.rangeTitle,m.who],['Faire une demande','Ce qui est inclus','Tout est à vendre','Pour amantes del café'])
});
test('Classic pages stay in English, and unknown languages are refused',()=>{
 const classic={...shop,template:'Classic'};assert.equal(page(classic),page({...classic,language:'en'}));
 const old=JSON.parse(readFileSync('tests/fixtures/workspace-1.7.json','utf8'));const load=language=>'parseProjects({projects:[{...'+JSON.stringify(old.workspace.projects[0])+(language?',language:'+JSON.stringify(language):'')+'}]})[0].language';
 assert.equal(get(load()),'en');assert.equal(get(load('nl')),'nl');assert.throws(()=>b.run(load('xx')))
});
test('orders written in any of the languages are read back',()=>{
 const read=t=>get('readEmail('+JSON.stringify(t)+",'hola@horno.example')");
 assert.deepEqual(read('De: Ana <ana@example.org>\n\nHola:\n\nMe gustaría pedir:\n2 x Tazas, 24\u00a0€ cada uno\n1 x Cuencos, azules, desde 1200,50\u00a0€\n\nTotal sin envío: 1.248,50\u00a0€\n\nNombre: Ana Ruiz\nNota: rojo'),{items:['2 x Tazas','1 x Cuencos, azules'],total:'1248.50',email:'ana@example.org',name:'Ana Ruiz'});
 assert.deepEqual(read('> Je voudrais commander :\n> 3 x Bol, 12 pièces, 30\u00a0€\n> Total hors livraison : 90\u00a0€\n> Nom : Léa'),{items:['3 x Bol, 12 pièces'],total:'90',email:'',name:'Léa'});
 for(const [t,n] of [['1,200.50','1200.50'],['1.200,50','1200.50'],['1 200,5','1200.5'],['€1,200','1200'],['1.200 €','1200'],['24','24'],['','']])assert.equal(get('plainTotal('+JSON.stringify(t)+')'),n,t)
});
test('a shop name between two products is not lost, and amounts in the contents keep their currency',()=>{
 const read=t=>{const d=get('starter('+JSON.stringify(t)+')');return [d.brand,d.item,d.price,d.others,d.features]};
 for(const [t,want] of [
 ['Handmade mugs for €24 each called Horno Lento, bowls for €30, a@b.example',['Horno Lento','Handmade mugs','24','Bowls: 30','']],
 ['I sell mugs for $24 called "Slow Kiln", bowls for $30 and plates for $18',['Slow Kiln','Mugs','24','Bowls: 30\nPlates: 18','']],
 ['Mugs for £24 called Slow Kiln. Include a box, free delivery over £50',['Slow Kiln','Mugs','24','','A box\nFree delivery over £50']]
 ])assert.deepEqual(read(t),want,t)
});
test('posts and captions follow the page language, in every shape they can take',()=>{
 const english=/\b(the|you|your|this|here|with|from|someone|please|would|order|thank|price|know|behind|included|shop)\b/i,bare={quotes:'',others:'',delivery:'',policy:'',features:'',season:'',brand:'Kiln'};
 // Dutch and German share a few short words with English, so those two are checked by what must be there.
 for(const language of ['es','fr','it','pt','de','nl'])for(const x of [{},bare,{...bare,who:'',email:''},{...bare,item:'',brand:''},{benefits:'Fuerte: x',quotes:'',pay:'https://p.example/x',site:'https://s.example/'}]){
 const d=JSON.stringify({...shop,language,...x}),all=[...get('weekPlan({...defaults,...'+d+'}).flatMap(p=>[p.text,p.over?.title||"",p.over?.eyebrow||""])'),...get('copy({...defaults,...'+d+'}).map(c=>c[1])')].join('\n').replace(/https?:\S+/g,'');
 assert.ok(!/\{\}|undefined/.test(all),all);if(!['de','nl'].includes(language))assert.ok(!english.test(all),language+': '+all.match(english)?.[0]+' in '+all)
 }
 const text=(language,i)=>get('weekPlan({...defaults,...'+JSON.stringify({...shop,language})+'})')[i].text;
 assert.match(text('de',6),/^Falls du es diese Woche verpasst hast: Tazas hechas a mano für amantes del café, von Horno Lento\.\n\n24\u00a0€ pro Stück\. Zum Bestellen schreib an hola@horno\.example\.$/);assert.match(text('nl',4),/^Alles wat er nu in de winkel ligt:/);
 assert.match(text('es',6),/tazas hechas a mano para amantes del café, de Horno Lento\./)
});
test('a first sentence in another language gives the same facts as in English',()=>{
 const read=t=>{const d=get('starter('+JSON.stringify(t)+')');return [d.language,d.brand,d.item,d.who,d.price,d.currency,d.unit,d.others,d.features,d.headline]};
 for(const [t,want] of [
 ['Vendo velas de soja por 24 € cada una, llamadas Casa Lumbre. Incluyen tres aromas, una caja y una tarjeta.',['es','Casa Lumbre','Velas de soja','','24','EUR','each','','Tres aromas\nUna caja\nUna tarjeta','Enciende una y quédate en casa.']],
 ['Hago tazas de cerámica y las vendo a 30 €, cuencos por 18,50 €. Escríbeme a hola@lumbre.example',['es','Tazas de Cerámica','Tazas de cerámica','','30','EUR','','Cuencos: 18.50','','Baja el ritmo, taza en mano.']],
 ['Je donne des cours de piano pour débutants à 35 € de l’heure',['fr','Cours de Piano','Cours de piano','débutants','35','EUR','per hour','','','Montez le son.']],
 ['Je vends des bougies à 24 € pièce, appelées Maison Lueur. Elles comprennent trois parfums et une boîte.',['fr','Maison Lueur','Bougies','','24','EUR','each','','Trois parfums\nUne boîte','Allumez-en une et restez chez vous.']],
 ['Ich mache Schmuck und verkaufe ihn ab 45 €. Bestellungen an hallo@schmuck.example',['de','Schmuck','Schmuck','','45','EUR','and up','','','Kleine Dinge für jeden Tag.']],
 ['Vendo candele di soia a 24 € l’una, chiamate Casa Lume. Includono tre profumi e un biglietto.',['it','Casa Lume','Candele di soia','','24','EUR','each','','Tre profumi\nUn biglietto','Accendine una e resta a casa.']],
 ['Vendo sabonetes artesanais por R$ 24,90 cada, chamados Flor de Sal. Incluem três aromas e uma caixa.',['pt','Flor de Sal','Sabonetes artesanais','','24.90','BRL','each','','Três aromas\nUma caixa','Um pequeno luxo diário.']],
 ['Ik geef pianolessen voor beginners voor € 30 per uur',['nl','Pianolessen','Pianolessen','beginners','30','EUR','per hour','','','Zet het harder.']],
 ['Hola, soy Ana y hago joyas de plata. Anillos por 35 € y collares por 60 €. Mi tienda se llama Luna Plata.',['es','Luna Plata','Joyas de plata','','35','EUR','','Collares: 60','Anillos','Pequeñas cosas de cada día.']],
 ['Bonjour, je tricote des écharpes en laine et je les vends 45 € pièce',['fr','Écharpes en Laine','Écharpes en laine','','45','EUR','each','','','Faites-le vôtre.']],
 ['Meine Marke heißt Waldlicht. Ich verkaufe Holzlampen für 89 €',['de','Waldlicht','Holzlampen','','89','EUR','','','','Das ist Waldlicht.']],
 ['Insegno yoga a principianti per 15 € a lezione',['it','Lezioni di Yoga','Lezioni di yoga a principianti','','15','EUR','per class','','','Presentati. Inizia da qui.']],
 ['Guía de senderismo para familias por 19,50 $ la docena, llamada Rutas',['es','Rutas','Guía de senderismo','familias','19.50','USD','per dozen','','','Toma el camino largo.']],
 // The seller's own "y" and "en" come back as they were typed.
 ['Ik verkoop mokken voor € 24 per stuk, genaamd Klei en Vuur',['nl','Klei en Vuur','Mokken','','24','EUR','each','','','Even rustig, met een kop.']]
 ])assert.deepEqual(read(t),want,t);
 for(const t of ['Café mugs for the office, $20','I sell pan de sal for $5','Sell La Vie en Rose prints for $30','Vegan empanadas and pan con tomate for parties, $40','Per diem bookkeeping for $89 per month'])assert.equal(read(t)[0],'en',t)
});
