// The design system: page designs, color sets, fonts and the drawn pictures used when a seller has no photos.
const fontFace=key=>{const [name,weight,style,,data]=fontFiles[key];return '@font-face{font-family:"'+name+'";font-weight:'+weight+';font-style:'+style+';font-display:swap;src:url(data:font/woff2;base64,'+data+') format("woff2")}'};
const fontCss=keys=>'/* Fonts under the SIL Open Font License 1.1, https://openfontlicense.org. '+keys.map(k=>fontFiles[k][0]+': '+fontFiles[k][3]).join('. ')+'. */'+keys.map(fontFace).join('');
// Colors per set: background, text, accent, soft panel, highlight.
const designs={
 Atelier:{note:'Calm and editorial',fonts:['serif','serifItalic','sans'],head:'Instrument Serif',body:'Instrument Sans',weight:400,sets:{Linen:['#f7f2ea','#2a2420','#8a4b2f','#eadfce','#c98f5d'],Sage:['#f1f3ec','#22302a','#3f6350','#d9e1d1','#c9a35f'],Blush:['#fbf1ee','#3a2028','#9b3f55','#f1d8d3','#dd9a7a'],Slate:['#eef1f4','#1e2833','#34536f','#d4dde6','#c98f6a']}},
 Poster:{note:'Loud and graphic',fonts:['anton','sans'],head:'Anton',body:'Instrument Sans',weight:400,caps:true,sets:{Tomato:['#f6ecd9','#1c1512','#cf321c','#f2d9a4','#f0b429'],Cobalt:['#f0efe9','#11142b','#2238e0','#cdd3ff','#ff7a3d'],Marigold:['#ffc933','#1d1607','#1d1607','#ffdd80','#e4451f'],Pine:['#eef0dc','#0f2a1f','#0f5a3c','#cfe0a8','#ff6b4a']}},
 Grid:{note:'Clean and precise',fonts:['grotesk'],head:'Space Grotesk',body:'Space Grotesk',weight:500,sets:{Signal:['#ffffff','#111111','#d92f1b','#f0f0ec','#f3b61f'],Blueprint:['#ffffff','#0b1736','#1d4ed8','#e8eefb','#ffb020'],Mono:['#f6f6f3','#141414','#141414','#e4e4de','#c6f135'],Violet:['#ffffff','#1a1030','#6b2fd6','#f1ebfb','#ff8f5a']}},
 Nocturne:{note:'Dark and glowing',fonts:['sora'],head:'Sora',body:'Sora',weight:600,sets:{Aurora:['#0b0d17','#eef0ff','#9a8cff','#171a2b','#49e0c4'],Ember:['#130d0b','#fff1e6','#ff8a4c','#241814','#ffd166'],Tide:['#07131a','#e6f7ff','#3cc8f4','#0f222d','#a5f3b1'],Orchid:['#150a16','#ffeefc','#f06bd0','#271529','#ffc36b']}},
 Market:{note:'Round and friendly',fonts:['fredoka','sans'],head:'Fredoka',body:'Instrument Sans',weight:600,sets:{Peach:['#fff5e8','#4a2313','#c9431c','#ffdcb8','#ffb52e'],Mint:['#effaf3','#153f35','#0f7d63','#c7ecd8','#ffb347'],Berry:['#fff0f4','#4d1230','#c92a63','#ffd0df','#ffb72e'],Sky:['#eef8ff','#12324d','#1f6fc4','#cbe7ff','#ffc93c']}},
 Fieldbook:{note:'Sturdy and outdoorsy',fonts:['bitter','sans'],head:'Bitter',body:'Instrument Sans',weight:700,sets:{Canyon:['#f5eddc','#2e2117','#a8461f','#e5d3b3','#2f5d50'],Forest:['#f0eee0','#1d2b20','#2f5d3a','#d5d9bd','#d98a2b'],Harbor:['#eef0ea','#17293a','#1f4e6e','#cfdbdd','#d3623a'],Dusk:['#f4ebe8','#2c1d2e','#6c3a63','#e0cbd3','#de8a4e']}}
};
const isHex=s=>/^#[0-9a-f]{6}$/i.test(s);
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// Text that sits on a color: whichever of the options reads best.
const readable=(on,...options)=>[...options,'#ffffff','#000000'].find(c=>contrast(on,c)>=4.5);
function look(d){
 const design=designs[d.template]||designs.Atelier,sets=Object.values(design.sets);
 let set=design.sets[d.scheme]||sets[0];
 if(d.scheme==='Custom'&&[d.paper,d.typeInk,d.accent].every(isHex)){
  const ink=readable(d.paper,d.typeInk);
  set=[d.paper,ink,d.accent,mix(d.paper,d.accent,.14),mix(d.accent,ink,.25)]
 }
 let [bg,ink,accent,soft,pop]=set;
 if(contrast(soft,ink)<4.5)soft=mix(bg,ink,.05);
 return {bg,ink,accent,soft,pop,onAccent:readable(accent,bg,ink),onPop:readable(pop,ink,bg),
 // The accent as small text needs contrast against the page itself.
 link:contrast(bg,accent)>=4.5&&contrast(soft,accent)>=4.5?accent:ink,design,name:d.template}
}
// What is being sold, guessed from the seller's own words. Order matters: the first match wins.
const kinds=[
 ['pet',/\b(dogs?|cats?|pets?|pupp(y|ies)|kittens?)\b/i,'For the one with four legs.','Market','Sky','Pets'],
 ['candle',/\b(candles?|incense|wax melts?|home fragrance)\b/i,'Light one and stay in.','Atelier','Linen','Candle'],
 ['bottle',/\b(soaps?|skincare|lotions?|serums?|balms?|shampoo|perfumes?|cosmetics?|makeup|essential oils?|hot sauces?|sauces?|honey|syrups?|jams?)\b/i,'A small everyday luxury.','Atelier','Blush','Bottle'],
 ['bread',/\b(bread|sourdough|loa(f|ves)|bagels?|focaccia|baguettes?)\b/i,'Pass the butter.','Market','Peach','Bread'],
 ['cake',/\b(cakes?|cookies?|bak(e|es|ed|ery|ing)|pastr(y|ies)|brownies?|cupcakes?|dessert)\b/i,'Save the last slice.','Market','Berry','Cake'],
 ['mountain',/\b(hik(e|es|ing)|trails?|travel|camping|outdoors?|mountains?|kayak\w*|fishing|summits?|surf\w*|road ?trips?|tours?)\b/i,'Take the long way.','Fieldbook','Forest','Outdoors'],
 ['cup',/\b(mugs?|ceramics?|pottery|coffee|teas?|cups?|vases?)\b/i,'Slow down to one cup.','Atelier','Sage','Cup'],
 ['food',/\b(meals?|food|cook(ing|book)?|recipes?|dinners?|lunch(es)?|cater(ing)?|chef|vegan|nutrition|snacks?)\b/i,'Come hungry.','Market','Peach','Food'],
 ['plant',/\b(plants?|garden(ing|s)?|flowers?|bouquets?|seeds?|succulents?|lawns?|landscap\w+|florist)\b/i,'Let something grow.','Market','Mint','Plants'],
 ['ring',/\b(jewel\w*|necklaces?|earrings?|rings?|bracelets?|pendants?)\b/i,'Small things, worn daily.','Atelier','Slate','Jewelry'],
 ['shirt',/\b(t-?shirts?|tees?|apparel|cloth(es|ing)|hoodies?|sweaters?|knit\w*|crochet\w*|scar(f|ves)|hats?|tote bags?|dress(es)?|sew(ing|n)|quilts?)\b/i,'Wear it in.','Poster','Cobalt','Clothing'],
 ['music',/\b(music\w*|guitars?|pianos?|sing(ing|er)?|songs?|beats?|drums?|violins?|vinyl|dj)\b/i,'Turn it up.','Poster','Tomato','Music'],
 ['camera',/\b(photo(s|graph\w*)?|portraits?|video(s|graph\w*)?|film(s|ing)?|headshots?|presets?)\b/i,'Look a little longer.','Grid','Signal','Camera'],
 ['weight',/\b(fitness|workouts?|gym|yoga|pilates|strength|personal train(er|ing)|running|marathon)\b/i,'Show up. Start here.','Poster','Pine','Fitness'],
 ['home',/\b(clean(ing|er)?|handyman|plumb\w+|paint(ing|er)s?|repairs?|house ?sitting|moving|organi[sz](ing|er)|interiors?|furniture|lamps?|rugs?|decor|shel(f|ves))\b/i,'Come home to this.','Grid','Blueprint','Home'],
 ['book',/\b(books?|e-?books?|guides?|journals?|planners?|zines?|workbooks?|notebooks?|stor(y|ies)|novels?|newsletters?|stationery)\b/i,'Open to page one.','Atelier','Sage','Book'],
 ['chat',/\b(coach(ing)?|tutor(ing|s)?|lessons?|mentor\w*|consult\w*|therap\w+|calls?|class(es)?|workshops?|teach\w*|counsel\w*)\b/i,'Start where you are.','Atelier','Slate','Conversation'],
 ['book',/\b(resumes?|cover letters?|copywriting|proofreading|editing|writing|translation)\b/i,'Say it better.','Atelier','Slate','Book'],
 ['screen',/\b(bookkeeping|accounting|tax(es)?|payroll|invoic\w+)\b/i,'Close the books.','Nocturne','Aurora','Screen'],
 ['screen',/\b(websites?|apps?|software|templates?|courses?|online|digital|spreadsheets?|marketing|designs?|logos?|notion|code|coding|social media|virtual assistant)\b/i,'Start with a clean page.','Nocturne','Aurora','Screen'],
 ['print',/\b(prints?|posters?|art|artwork|paintings?|illustrations?|stickers?|cards?|calligraphy)\b/i,'Give the wall something to say.','Poster','Marigold','Art print'],
 ['toy',/\b(toys?|kids?|bab(y|ies)|children|games?|puzzles?|plush\w*)\b/i,'Playtime starts here.','Market','Sky','Toys'],
 ['box',/\b(box(es)?|subscription|kits?|gifts?|bundles?|sets?|hampers?)\b/i,'Open it up.','Market','Peach','Gift box']
];
// The product decides, and an ebook about bread is a book. Contents only help when the product says nothing.
const kindOf=d=>kinds.find(k=>k[0]===d.artKind)||(/\b(e-?books?|workbooks?|cookbooks?|zines?|novels?)\b/i.test(d.item||'')&&kinds.find(k=>k[0]==='book'))||kinds.find(k=>k[1].test(d.item||''))||kinds.find(k=>k[1].test(d.features||''))||(d.language&&d.language!=='en'?kindAbroad(d.item||'')||kindAbroad(d.features||''):undefined);
const kindArt={
 candle:c=>'<g class="lpFlame"><path fill="'+c.pop+'" d="M0-262c44 52 52 84 52 112a52 52 0 0 1-104 0c0-34 26-54 52-112z"/><path fill="'+c.bg+'" d="M0-190c20 26 24 38 24 52a24 24 0 0 1-48 0c0-16 12-26 24-52z"/></g><path stroke="'+c.ink+'" stroke-width="7" stroke-linecap="round" d="M0-104v34"/><rect x="-128" y="-66" width="256" height="300" rx="26" fill="'+c.accent+'"/><ellipse cy="-62" rx="128" ry="26" fill="'+mix(c.accent,c.bg,.45)+'"/><rect x="-84" y="38" width="168" height="126" rx="4" fill="'+c.bg+'"/><path stroke="'+c.ink+'" stroke-width="5" d="M-52 78H52M-52 100H52M-24 124H24"/><path fill="'+c.ink+'" opacity=".12" d="M74-46q54-6 54-20v274q0 26-26 26H74z"/>',
 bottle:c=>'<rect x="-34" y="-250" width="68" height="78" rx="10" fill="'+c.ink+'"/><path fill="'+c.accent+'" d="M-40-172h80v34q66 22 66 92v244q0 36-36 36H-70q-36 0-36-36V-46q0-70 66-92z"/><rect x="-106" y="-6" width="212" height="150" fill="'+c.bg+'"/><circle cy="50" r="30" fill="'+c.pop+'"/><path stroke="'+c.ink+'" stroke-width="5" d="M-54 108H54"/><path fill="#fff" opacity=".18" d="M-84-30q0-44 30-66v320h-30z"/><g transform="translate(178 128)"><rect x="-54" y="-20" width="108" height="126" rx="14" fill="'+c.pop+'"/><rect x="-60" y="-52" width="120" height="38" rx="8" fill="'+c.ink+'"/></g>',
 cake:c=>'<ellipse cy="214" rx="250" ry="34" fill="'+c.ink+'"/><ellipse cy="202" rx="250" ry="34" fill="'+c.bg+'"/><path fill="'+c.pop+'" d="M-190-30h380v224q-190 34-380 0z"/><path fill="'+c.accent+'" d="M-190 66h380v36h-380z"/><path fill="'+c.bg+'" d="M-190-40q190-62 380 0v44q-22 60-48 6-20 88-52 4-24 44-48 0-20 74-46 0-28 52-52 0-26 82-50-2-22 48-44-4-30 46-40-10z"/><circle cy="-92" r="36" fill="'+c.accent+'"/><path stroke="'+c.ink+'" stroke-width="7" stroke-linecap="round" fill="none" d="M4-124q8-46 48-56"/>',
 bread:c=>'<path fill="'+mix(c.accent,c.ink,.12)+'" d="M-250 200V-20q-60-20-56-90 8-96 140-96H166q132 0 140 96 4 70-56 90v220q0 14-14 14h-472q-14 0-14-14z"/><path fill="'+c.pop+'" d="M-226 190V-34q-54-14-52-74 8-74 116-74H22q108 0 116 74 2 60-52 74v224z"/><path fill="'+mix(c.pop,c.bg,.5)+'" d="M-200 164V-54q-52-10-50-52 6-50 90-50H20q84 0 90 50 2 42-50 52v218z"/>'+[[-140,-70],[-40,-20],[-120,50],[10,80],[-60,120],[24,-90]].map(([x,y],i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+(12+i%3*5)+'" ry="9" fill="'+c.pop+'"/>').join('')+[166,216].map(x=>'<path stroke="'+c.pop+'" stroke-width="14" stroke-linecap="round" d="M'+x+'-150l34 70"/>').join(''),
 mountain:c=>'<clipPath id="lpHill"><circle r="272"/></clipPath><g clip-path="url(#lpHill)"><path fill="'+mix(c.bg,c.pop,.35)+'" d="M-300-300h600v600h-600z"/><circle cx="96" cy="-120" r="86" fill="'+c.pop+'"/><path fill="'+mix(c.accent,c.bg,.5)+'" d="M-330 230L-120-110 30 90 130-40 350 230z"/><path fill="'+c.bg+'" d="M-120-110l64 86-34-10-26 32-32-26-34 34z"/><path fill="'+c.accent+'" d="M-330 236Q-150 96 20 170T350 120v140h-680z"/><path fill="none" stroke="'+c.bg+'" stroke-width="12" stroke-dasharray="2 26" stroke-linecap="round" d="M-60 246q120-30 40-56t60-60"/>'+[-240,-196,214,262].map((x,i)=>'<path fill="'+c.ink+'" d="M'+x+' '+(20+i%2*46)+'l44 90h-24l34 66H'+(x-54)+'l34-66h-24z"/>').join('')+'</g>',
 cup:c=>'<path fill="none" stroke="'+c.accent+'" stroke-width="34" d="M140-24q104-14 94 72T122 142"/><path fill="'+c.accent+'" d="M-158-80h316q0 216-70 290H-88q-70-74-70-290z"/><ellipse cy="-80" rx="158" ry="36" fill="'+mix(c.accent,c.bg,.4)+'"/><ellipse cy="-74" rx="128" ry="25" fill="'+c.ink+'"/><path fill="'+c.pop+'" d="M-150 14q74 38 150 0t150 0q-6 46-14 78-68 30-136 0t-136 0q-10-34-14-78z"/><path fill="none" stroke="'+c.ink+'" stroke-width="9" stroke-linecap="round" opacity=".55" class="lpSteam" d="M-46-146q-30-34 0-66t0-62M34-146q-30-34 0-66t0-62"/><ellipse cy="222" rx="206" ry="22" fill="'+c.bg+'"/>',
 food:c=>'<path fill="'+c.accent+'" d="M-236 10h472q-14 216-190 216h-92Q-222 226-236 10z"/><path fill="'+c.pop+'" d="M-196 10q14-118 104-112Q-30-190 44-120q96-56 152 130z"/><circle cx="-92" cy="-36" r="46" fill="'+c.bg+'"/><circle cx="-92" cy="-36" r="21" fill="'+c.pop+'"/><path fill="'+mix(c.accent,c.bg,.35)+'" d="M44 6Q22-110 130-150q30 96-34 156z"/><path stroke="'+c.ink+'" stroke-width="6" fill="none" d="M66 0q12-86 56-126"/><path fill="'+c.bg+'" opacity=".9" d="M-222 66H222q-6 26-12 40H-210q-8-18-12-40z"/><path stroke="'+c.ink+'" stroke-width="15" stroke-linecap="round" d="M150-30L262-236M184-14L300-214"/>',
 plant:c=>'<g class="lpSway"><path fill="none" stroke="'+c.ink+'" stroke-width="9" d="M0 70V-200M0 0q-70-10-122-86M0-30q70-20 118-96M0 40q80 0 142-40M0 50q-90 0-146-30"/>'+[[0,-196,0],[-124,-92,-56],[120,-132,48],[150,-4,84],[-154,14,-88]].map(([x,y,r],i)=>'<path transform="translate('+x+' '+y+') rotate('+r+')" fill="'+(i%2?c.pop:c.accent)+'" d="M0 34q-76-62 0-160 76 98 0 160z"/>').join('')+'</g><path fill="'+c.ink+'" d="M-120 68h240l-34 168H-86z"/><rect x="-136" y="56" width="272" height="44" rx="8" fill="'+mix(c.ink,c.bg,.2)+'"/>',
 ring:c=>'<path fill="none" stroke="'+c.accent+'" stroke-width="8" d="M-210-250Q-190 60 0 74 190 60 210-250"/>'+[-150,-100,-52,52,100,150].map(x=>'<circle cx="'+x+'" cy="'+(66-Math.abs(x)**2/190)+'" r="13" fill="'+c.pop+'"/>').join('')+'<path fill="'+c.pop+'" d="M0 74l66 62L0 246l-66-110z"/><path fill="'+c.bg+'" opacity=".55" d="M0 74l26 62L0 246l-26-110z"/><path fill="'+c.ink+'" opacity=".18" d="M26 136h40L0 246z"/><circle cy="70" r="16" fill="'+c.accent+'"/>',
 shirt:c=>'<path fill="'+c.accent+'" d="M-86-226q86 66 172 0l152 70-52 138-70-26v280h-232v-280l-70 26-52-138z"/><path fill="none" stroke="'+c.ink+'" stroke-width="10" d="M-86-226q86 104 172 0"/><circle cy="16" r="74" fill="'+c.pop+'"/><path fill="'+c.bg+'" d="M-74 16a74 74 0 0 1 148 0z"/><path fill="'+c.ink+'" opacity=".1" d="M74-60l42 16v280H74z"/>',
 music:c=>'<g class="lpSpin"><circle r="236" fill="'+c.ink+'"/>'+[206,176,146].map(r=>'<circle r="'+r+'" fill="none" stroke="'+mix(c.ink,c.bg,.28)+'" stroke-width="3"/>').join('')+'<circle r="98" fill="'+c.accent+'"/><path fill="'+c.pop+'" d="M-98 0a98 98 0 0 1 196 0z"/><circle r="14" fill="'+c.bg+'"/></g><path fill="none" stroke="'+mix(c.accent,c.bg,.25)+'" stroke-width="16" stroke-linejoin="round" stroke-linecap="round" d="M250-214L208 60 128 122"/><circle cx="250" cy="-214" r="32" fill="'+c.ink+'"/>',
 camera:c=>'<path fill="'+c.ink+'" d="M-96-176H64l34 56H-130z"/><rect x="-242" y="-128" width="484" height="330" rx="34" fill="'+c.accent+'"/><path fill="'+c.ink+'" d="M-242-40h484v144h-484z"/><circle cy="34" r="136" fill="'+c.bg+'"/><circle cy="34" r="108" fill="'+c.ink+'"/><circle cy="34" r="66" fill="'+c.pop+'"/><circle cx="-24" cy="10" r="20" fill="'+c.bg+'"/><rect x="150" y="-100" width="62" height="34" rx="6" fill="'+c.pop+'"/>',
 weight:c=>'<g class="lpLift"><g transform="rotate(-18)"><rect x="-190" y="-16" width="380" height="32" rx="8" fill="'+c.ink+'"/>'+[-1,1].map(s=>'<g transform="scale('+s+' 1)"><rect x="96" y="-150" width="62" height="300" rx="20" fill="'+c.accent+'"/><rect x="168" y="-112" width="50" height="224" rx="18" fill="'+c.pop+'"/><rect x="228" y="-34" width="36" height="68" rx="10" fill="'+c.ink+'"/></g>').join('')+'</g></g>',
 home:c=>'<path fill="'+c.accent+'" d="M-250-20L0-230 250-20v40h-40v220h-420V20h-40z"/><path fill="'+c.bg+'" d="M-170 22L0-122 170 22v178h-340z"/><path fill="'+c.pop+'" d="M-44 200V80a44 44 0 0 1 88 0v120z"/><circle cx="22" cy="132" r="7" fill="'+c.ink+'"/>'+[-134,74].map(x=>'<rect x="'+x+'" y="50" width="60" height="64" fill="'+c.ink+'"/><path stroke="'+c.bg+'" stroke-width="6" d="M'+(x+30)+' 50v64M'+x+' 82h60"/>').join('')+'<path fill="'+c.ink+'" d="M124-206h54v120l-54-46z"/>',
 book:c=>'<g transform="rotate(-8)"><rect x="-150" y="-214" width="318" height="424" rx="12" fill="'+c.ink+'"/><rect x="-140" y="-204" width="300" height="404" fill="'+c.bg+'"/><path fill="'+c.accent+'" d="M-168-224H132q14 0 14 14v400q0 14-14 14h-300z"/><path fill="'+c.ink+'" opacity=".22" d="M-168-224h42v428h-42z"/><circle cx="8" cy="-70" r="74" fill="'+c.pop+'"/><path fill="'+c.bg+'" d="M-66-70a74 74 0 0 0 148 0z"/><path stroke="'+c.bg+'" stroke-width="9" d="M-66 62H82M-66 92H40"/><path fill="'+c.pop+'" d="M76 190h34v84l-17-20-17 20z"/></g>',
 chat:c=>'<path fill="'+c.accent+'" d="M-190-210H90q60 0 60 60V-10q0 60-60 60h-150l-90 76V50h-40q-60 0-60-60v-140q0-60 60-60z"/><path stroke="'+c.bg+'" stroke-width="14" stroke-linecap="round" d="M-180-116H76M-180-68H30"/><path fill="'+c.pop+'" d="M-20 78h206q54 0 54 54v52q0 54-54 54h-6v52l-62-52H-20q-54 0-54-54v-52q0-54 54-54z"/>'+[18,84,150].map((x,i)=>'<circle class="lpDot" style="--i:'+i+'" cx="'+x+'" cy="158" r="15" fill="'+c.ink+'"/>').join(''),
 screen:c=>'<rect x="-268" y="-190" width="536" height="352" rx="24" fill="'+c.ink+'"/><rect x="-246" y="-168" width="492" height="308" rx="8" fill="'+c.bg+'"/><path fill="'+c.accent+'" d="M-246-168h150v308h-150z"/><circle cx="-172" cy="-104" r="30" fill="'+c.pop+'"/><path stroke="'+c.bg+'" stroke-width="10" stroke-linecap="round" opacity=".8" d="M-212-40h80M-212-8h56M-212 24h70"/><path fill="'+c.soft+'" d="M-72-142h294v70H-72z"/>'+[52,96,76,138,118].map((h,i)=>'<rect class="lpBar" style="--i:'+i+'" x="'+(-66+i*60)+'" y="'+(118-h)+'" width="40" height="'+h+'" rx="5" fill="'+(i===3?c.pop:c.accent)+'"/>').join('')+'<path fill="'+mix(c.ink,c.bg,.25)+'" d="M-330 162h660l-22 40h-616z"/>',
 print:c=>'<rect x="-190" y="-240" width="380" height="480" fill="'+c.ink+'"/><rect x="-172" y="-222" width="344" height="444" fill="'+c.bg+'"/><rect x="-132" y="-182" width="264" height="364" fill="'+c.soft+'"/><circle cx="34" cy="-70" r="80" fill="'+c.pop+'"/><path fill="'+c.accent+'" d="M-132 182V20q70-90 132 0t132-40v202z"/><path fill="'+c.ink+'" d="M-132 182v-70q100-70 264 0v70z"/>',
 toy:c=>'<rect x="-206" y="34" width="196" height="196" rx="18" fill="'+c.accent+'"/><rect x="14" y="34" width="196" height="196" rx="18" fill="'+c.pop+'"/><rect x="-96" y="-172" width="196" height="196" rx="18" fill="'+c.ink+'"/><circle cx="2" cy="-74" r="56" fill="'+c.pop+'"/><path fill="'+c.bg+'" d="M-108 76l56 104h-112z"/><rect x="62" y="82" width="100" height="100" rx="50" fill="'+c.bg+'"/>',
 pet:c=>'<path fill="'+c.accent+'" d="M0-10c70 0 146 92 146 156 0 88-94 60-146 60s-146 28-146-60C-146 82-70-10 0-10z"/>'+[[-158,-46,-24],[-66,-146,-8],[66,-146,8],[158,-46,24]].map(([x,y,r],i)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="48" ry="66" fill="'+(i%3?c.accent:c.pop)+'" transform="rotate('+r+' '+x+' '+y+')"/>').join('')+'<path fill="'+c.bg+'" opacity=".9" d="M0 176q-72-46-72-84a36 36 0 0 1 72-12 36 36 0 0 1 72 12q0 38-72 84z"/>',
 box:c=>'<path fill="'+c.accent+'" d="M-196-40h392v270h-392z"/><path fill="'+mix(c.accent,c.ink,.2)+'" d="M-218-104h436v78h-436z"/><path fill="'+c.pop+'" d="M-34-104h68v334h-68z"/><path fill="none" stroke="'+c.pop+'" stroke-width="30" stroke-linejoin="round" d="M0-104q-150-10-126-86T0-104q102-162 126-86T0-104z"/>'
};
kindArt.shape=c=>'<path fill="'+c.accent+'" d="M-220 220V0a220 220 0 0 1 440 0v220z"/><path fill="'+c.pop+'" d="M-120 220V40a120 120 0 0 1 240 0v180z"/><circle cy="-150" r="58" fill="'+c.bg+'"/><path fill="'+c.ink+'" d="M-46 220V96a46 46 0 0 1 92 0v124z"/>';
// Each design stages the same object differently.
const stages={
 Atelier:c=>'<rect width="1000" height="1000" fill="'+c.soft+'"/><path fill="'+mix(c.soft,c.pop,.38)+'" d="M170 760V430a330 330 0 0 1 660 0v330z"/><path fill="'+mix(c.soft,c.ink,.12)+'" d="M0 760h1000v240H0z"/>',
 Poster:c=>'<rect width="1000" height="1000" fill="'+c.pop+'"/><g fill="'+mix(c.pop,c.bg,.45)+'">'+Array.from({length:12},(_,i)=>'<path d="M500 500L-300 410v180z" transform="rotate('+i*30+' 500 500)"/>').join('')+'</g><circle cx="500" cy="500" r="340" fill="'+c.bg+'"/>',
 Grid:c=>'<rect width="1000" height="1000" fill="'+c.soft+'"/><g stroke="'+mix(c.soft,c.ink,.16)+'" stroke-width="2">'+Array.from({length:9},(_,i)=>'<path d="M'+(i+1)*100+' 0V1000M0 '+(i+1)*100+'H1000"/>').join('')+'</g><rect x="200" y="200" width="600" height="600" fill="'+c.bg+'"/>',
 Nocturne:c=>'<defs><radialGradient id="lpGlow"><stop stop-color="'+c.accent+'" stop-opacity=".75"/><stop offset=".55" stop-color="'+c.accent+'" stop-opacity=".18"/><stop offset="1" stop-color="'+c.accent+'" stop-opacity="0"/></radialGradient></defs><rect width="1000" height="1000" fill="'+c.soft+'"/><circle cx="500" cy="480" r="620" fill="url(#lpGlow)"/>'+[250,340,430,520].map(r=>'<circle cx="500" cy="500" r="'+r+'" fill="none" stroke="'+c.ink+'" stroke-opacity=".13" stroke-width="2"/>').join(''),
 Market:c=>'<rect width="1000" height="1000" fill="'+c.soft+'"/><path fill="'+mix(c.bg,c.pop,.6)+'" d="M500 110c170-40 320 60 360 210s70 330-70 460-400 130-560 20S60 470 150 310 330 150 500 110z"/>'+[[120,150,34],[880,130,22],[110,850,24]].map(([x,y,r],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+(i%2?c.accent:c.bg)+'"/>').join(''),
 Fieldbook:c=>'<rect width="1000" height="1000" fill="'+c.soft+'"/><g fill="none" stroke="'+mix(c.soft,c.ink,.2)+'" stroke-width="3">'+Array.from({length:9},(_,i)=>'<path d="M'+(500-(130+i*62))+' 500q'+(20+i*9)+'-'+(150+i*66)+' '+(130+i*62)+'-'+(120+i*56)+'t'+(120+i*66)+' '+(100+i*60)+'-'+(110+i*60)+' '+(150+i*54)+'-'+(140+i*68)+'-'+(130+i*54)+'z"/>').join('')+'</g><circle cx="500" cy="500" r="330" fill="'+c.bg+'"/>'
};
function illustration(d,width=1000,height=1000){
 const c=look(d),kind=kindOf(d)?.[0]||'shape',dark=contrast(c.bg,'#000000')<4;
 // On dark designs the object swaps ink and paper so it stays visible.
 const o=dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:c;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 1000" width="'+width+'" height="'+height+'" preserveAspectRatio="xMidYMid slice" role="img" aria-label="'+esc(tell(d,'Illustration for {}',d.item||d.brand||'this offer'))+'">'+(stages[c.name]||stages.Atelier)(c)+'<ellipse cx="500" cy="758" rx="250" ry="20" fill="#000" opacity="'+(['Poster','Grid','Nocturne'].includes(c.name)?0:.12)+'"/><g transform="translate(500 510) scale(1.06)"><g class="lpObj">'+kindArt[kind](o)+'</g></g></svg>'
}

// The shop's logo mark: its drawing on a tile shaped like the chosen design. No fonts inside, so it works anywhere.
const markShapes={Atelier:'M10 122V64a54 54 0 0 1 108 0v58z',Poster:'M64 4a60 60 0 1 1 0 120a60 60 0 1 1 0-120z',Grid:'M8 8h112v112H8z',Nocturne:'M36 6h56a30 30 0 0 1 30 30v56a30 30 0 0 1-30 30H36A30 30 0 0 1 6 92V36A30 30 0 0 1 36 6z',Market:'M64 6c28-6 50 12 55 36s8 54-14 72-62 18-84 2S0 74 14 46 38 11 64 6z',Fieldbook:'M64 4l52 30v60l-52 30-52-30V34z'};
function markOf(d,size=512){
 const c=look(d),kind=kindOf(d)?.[0]||'shape',dark=contrast(c.bg,'#000000')<4,o=dark?{...c,ink:mix(c.accent,c.bg,.5),bg:c.ink}:c;
 const fill=c.name==='Market'?mix(c.bg,c.pop,.6):dark?mix(c.bg,c.accent,.3):c.soft;
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="'+size+'" height="'+size+'"><path fill="'+fill+'" d="'+(markShapes[c.name]||markShapes.Grid)+'"/><g transform="translate(64 '+(c.name==='Atelier'?70:64)+') scale(.158)">'+kindArt[kind](o)+'</g></svg>'
}
// The seller's own logo if there is one, else the drawn mark.
const ownLogo=d=>validPhoto(d.logoImage)?d.logoImage:'';
const logoSrc=(d,size)=>ownLogo(d)||svgUrl(markOf(d,size));
// A plate for an own logo that would be hard to see on this color, or nothing.
const logoPlate=(d,on)=>ownLogo(d)&&isHex(d.logoTone)&&contrast(d.logoTone,on)<2.2?(contrast(d.logoTone,'#ffffff')>=2.2?'#ffffff':'#17131f'):'';
const svgUrl=svg=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
// Turns the pixels of a photo into a paper, text and accent color. Pixels are red, green, blue, alpha in a row.
function colorsFrom(pixels,dark){
 const bins=Array.from({length:24},()=>[0,0,0,0]);
 for(let i=0;i<pixels.length;i+=4){
 const [r,g,b]=[pixels[i],pixels[i+1],pixels[i+2]],hi=Math.max(r,g,b),lo=Math.min(r,g,b),gap=hi-lo;if(gap<34||hi<50)continue;
 const hue=(hi===r?(g-b)/gap+6:hi===g?(b-r)/gap+2:(r-g)/gap+4)%6,bin=bins[Math.floor(hue*4)%24],w=(gap/255)**1.5;
 bin[0]+=r*w;bin[1]+=g*w;bin[2]+=b*w;bin[3]+=w
 }
 const best=bins.reduce((a,b)=>b[3]>a[3]?b:a),hex=v=>'#'+v.map(x=>Math.round(Math.min(255,Math.max(0,x))).toString(16).padStart(2,'0')).join('');
 if(best[3]<pixels.length/4*.004)return null;
 // Lift the average back to a clean, strong tone of the same hue.
 const rgb=best.slice(0,3).map(x=>x/best[3]),mid=(Math.max(...rgb)+Math.min(...rgb))/2;let accent=hex(rgb.map(x=>mid+(x-mid)*1.45));
 const paper=dark?mix('#0b0b12',accent,.1):mix('#ffffff',accent,.07);
 for(let i=0;i<14&&contrast(paper,accent)<4.6;i++)accent=mix(accent,dark?'#ffffff':'#000000',.1);
 return {paper,typeInk:dark?mix('#ffffff',accent,.08):mix('#14121a',accent,.14),accent}
}
