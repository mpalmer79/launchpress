// Reads a first sentence typed in another language. Only the small joining words are swapped, so the English reader in
// writer.js can find the price, the name and the contents. The seller's own words go through untouched and come back as typed.
// "_" marks the edge of a word, accents included. "#" is a price that follows. Longer phrases come first.
const tongues={
 es:{cues:'vendo|vendemos|vende|hago|hacemos|ofrezco|ofrecemos|enseño|doy|tejo|coso|paseo|cuido|para|por|con|incluyen?|llamad[oa]s?|se llaman?|cada|mis|unas|unos|clases|hech[oa]s|y|las|los|al mes',and:'y',for:'para',with:'con',small:'de|del|la|las|los|el|en|con|para|y|a',rules:[
 ['paseo (?:=perros)','sell paseo de '],['la docena|por docena','per dozen'],['y (?:también )?(?:las|los|lo|la) (?:vendo|vendemos)','and sell them'],['(?:yo )?(?:doy|damos|ofrezco|ofrecemos|imparto) (?:=clases)','sell '],['(?:yo )?(?:enseño|enseñamos)(?: a tocar(?: la| el)?)?','sell clases de'],['(?:yo |nosotros )?(?:vendo|vendemos|hago|hacemos|ofrezco|ofrecemos|preparo|preparamos|tejo|coso|horneo|pinto|fabrico|fabricamos|creo|creamos)(?: (?:unas|unos|una|un|mis|mi|nuestras|nuestros|las|los))?','sell'],['venden?','sells'],
 ['(?:mi|nuestra) (?:tienda|marca|empresa) (?:se llama|es)|que se llaman?|se llaman?|llamad[oa]s?','called'],['(?:que )?(?:incluyen?|incluid[oa]s?|vienen? con|traen?)','include'],
 ['cada un[oa]|la unidad|por unidad|c/u','each'],['(?:por|la|a la) hora','per hour'],['al mes|por mes|mensuales|mensual','per month'],['al año|por año','per year'],['por persona','per person'],['por clase','per class'],['por sesión','per session'],['por noche','per night'],['al día|por día','per day'],
 ['(?:desde|a partir de) #','from '],['(?:por|a|cuestan?) #','for '],['para','for'],['con','with'],['y|e','and']]},
 pt:{cues:'vendo|vendemos|vende|faço|fazemos|ofereço|oferecemos|ensino|dou|para|por|com|inclui|incluem|chamad[oa]s?|chama|cada|minhas|meus|umas|uns|aulas|feit[oa]s|e|as|os|por mês',and:'e',for:'para',with:'com',small:'de|do|da|dos|das|a|o|as|os|com|para|e',rules:[
 ['a dúzia|por dúzia','per dozen'],['e (?:também )?(?:as |os |a |o )?(?:vendo|vendemos)(?:-[ao]s?)?','and sell them'],['(?:eu )?(?:dou|damos|ofereço|oferecemos) (?:=aulas)','sell '],['(?:eu )?(?:ensino|ensinamos)','sell aulas de'],['(?:eu |nós )?(?:vendo|vendemos|faço|fazemos|ofereço|oferecemos|preparo|preparamos|produzo|produzimos|crio|criamos)(?: (?:umas|uns|uma|um|minhas|meus|minha|meu|nossas|nossos|as|os))?','sell'],['vendem?','sells'],
 ['(?:a )?(?:minha|nossa) (?:loja|marca|empresa) (?:se chama|chama-se|é)|que se chamam?|se chamam?|chamad[oa]s?','called'],['(?:que )?(?:inclui|incluem|incluíd[oa]s?|vêm com|vem com|trazem|traz)','include'],
 ['cada um[a]?|a unidade|por unidade|cada','each'],['por hora|à hora|a hora','per hour'],['por mês|ao mês|mensais|mensal','per month'],['por ano|ao ano','per year'],['por pessoa','per person'],['por aula','per class'],['por sessão','per session'],['por noite','per night'],['por dia','per day'],
 ['(?:desde|a partir de) #','from '],['(?:por|a|custam?) #','for '],['para','for'],['com','with'],['e','and']]},
 it:{cues:'vendo|vendiamo|vende|faccio|facciamo|offro|offriamo|insegno|do|per|con|include|includono|comprende|comprendono|chiamat[aeio]|si chiama(?:no)?|ciascun[oa]|l[\'’]un[oa]|le mie|i miei|lezioni|fatt[aeio]|di|e|ed|al mese|all[\'’]ora',and:'e',for:'per',with:'con',small:'di|del|della|delle|dei|da|la|le|il|i|con|per|e|a',rules:[
 ['(?:la|a) dozzina','per dozen'],['e (?:le|li|lo|la) (?:vendo|vendiamo)','and sell them'],['(?:do|diamo|offro|offriamo) (?:=lezioni)','sell '],['(?:insegno|insegniamo)','sell lezioni di'],['(?:io |noi )?(?:vendo|vendiamo|faccio|facciamo|offro|offriamo|preparo|prepariamo|creo|creiamo|cucio|dipingo|produco|produciamo)(?: (?:le mie|i miei|le nostre|i nostri|delle|degli|dei|una|un|le|i))?','sell'],['vendono|vende','sells'],
 ['(?:il mio|il nostro|la mia|la nostra) (?:negozio|marchio|azienda|bottega) (?:si chiama|è)|che si chiama(?:no)?|si chiama(?:no)?|chiamat[aeio]','called'],['(?:che )?(?:include|includono|comprende|comprendono|contiene|contengono)','include'],
 ['l[\'’]un[oa]|ciascun[oa]|cadaun[oa]|cad\\.?|al pezzo','each'],['all[\'’]ora|l[\'’]ora','per hour'],['al mese','per month'],['all[\'’]anno','per year'],['a persona','per person'],['a lezione','per class'],['a seduta','per session'],['a notte','per night'],['al giorno','per day'],
 ['(?:a partire da|da) #','from '],['(?:a|per|costano|costa) #','for '],['per(?! (?:hour|month|year|person|class|session|night|day|dozen)(?!\\p{L}))','for'],['con','with'],['e|ed','and']]},
 fr:{cues:'je|nous|tricote|couds|vends|vendons|vend|fais|propose|proposons|offre|pour|avec|comprend|comprennent|inclut|incluent|appelée?s?|nommée?s?|chacune?|pièce|cours|faite?s?|des|et|par mois|à|une|mes|nos',and:'et',for:'pour',with:'avec',small:'de|du|des|en|la|le|les|à|au|aux|avec|pour|et|d',rules:[
 ['la douzaine','per dozen'],['et (?:je |nous )?les? (?:vends|vendons)','and sell them'],['(?:je |nous )?(?:donne|donnons|propose|proposons) des (?:=cours|leçons)','sell '],['(?:j[\'’]enseigne|nous enseignons)(?: la| le| l[\'’])?','sell cours de'],['(?:je |nous |j[\'’])(?:vends|vendons|fais|faisons|fabrique|fabriquons|propose|proposons|offre|offrons|crée|créons|tricote|couds|peins|cuisine|prépare|préparons)(?: (?:des|du|de la|une|un|mes|nos|les))?','sell'],['(?:vendent|vend)(?: des| du| de la)?','sells'],
 ['(?:ma|notre|mon) (?:boutique|marque|entreprise) (?:s[\'’]appelle|est)|qui s[\'’]appellent?|s[\'’]appellent?|appelée?s?|nommée?s?','called'],['(?:(?:elles?|ils?|qui) )?(?:comprennent|comprend|incluent|inclut|contiennent|contient|comprenant|incluant)','include'],
 ['l[\'’]unité|(?:la )?pièce|chacune?','each'],['de l[\'’]heure|l[\'’]heure|par heure','per hour'],['par mois','per month'],['par an|l[\'’]année','per year'],['par personne','per person'],['le cours|par cours','per class'],['la séance|par séance','per session'],['par nuit|la nuit','per night'],['par jour|la journée','per day'],
 ['(?:à partir de|dès) #','from '],['(?:à|pour|coûtent|coûte) #','for '],['pour','for'],['avec','with'],['et','and']]},
 de:{cues:'ich|wir|verkaufen?|mache|machen|biete|bieten|gebe|backe|nähe|für|mit|enthält|enthalten|inklusive|namens|heißen|heißt|je|pro|stück|und|meine|unsere|unterricht|handgemachte|stunde|im monat|ab|das|die|von',and:'und',for:'für',with:'mit',small:'von|vom|der|die|das|den|aus|mit|für|und|im|in|zu',rules:[
 ['(?:das|pro) dutzend','per dozen'],['und (?:ich |wir )?(?:verkaufen?|biete|bieten) (?:sie|es|ihn)','and sell them'],['(?:ich |wir )(?:unterrichten?|lehren?)','sell Unterricht:'],['(?:ich |wir )?(?:verkaufen?|mache|machen|biete|bieten|gebe|geben|backe|backen|nähe|nähen|stricke|stricken|fertige|fertigen)(?: (?:meine|unsere|einen|eine|ein))?','sell'],['verkauft','sells'],
 ['(?:mein|unser|meine|unsere) (?:laden|shop|geschäft|marke|firma) heißt|die (?:heißen|heißt)|heißen|heißt|namens|genannt|mit dem namen','called'],['(?:(?:sie|es|dazu gehören|die|das) )?(?:enthalten|enthält|inklusive|inkl\\.|beinhaltet|beinhalten)|dazu gehören','include'],
 ['pro stück|das stück|je stück|pro person und stück','each'],['pro stunde|die stunde','per hour'],['pro monat|im monat|monatlich','per month'],['pro jahr|im jahr|jährlich','per year'],['pro person','per person'],['pro kurs','per class'],['pro sitzung','per session'],['pro nacht','per night'],['pro tag|am tag','per day'],
 ['ab #','from '],['(?:für je|für|je|zu je|zu|kosten|kostet) #','for '],['für','for'],['mit','with'],['und','and']]},
 nl:{cues:'ik|wij|we|verkoop|verkopen|verkoopt|maak|maken|bied|geef|bak|brei|voor|met|bevat|bevatten|inclusief|genaamd|heten|heet|elk|stuk|per|en|mijn|onze|lessen|les|van|het|een|handgemaakte|uur|maand|vanaf',and:'en',for:'voor',with:'met',small:'van|de|het|een|met|voor|en|in|uit',rules:[
 ['per dozijn','per dozen'],['en (?:ik |wij |we )?(?:verkoop|verkopen) (?:ze|het|die)','and sell them'],['(?:ik |wij |we )?(?:verkoop|verkopen|maak|maken|bied|bieden|geef|geven|bak|bakken|brei|breien|naai|naaien)(?: (?:mijn|onze|een))?','sell'],['verkoopt','sells'],
 ['(?:mijn|onze) (?:winkel|merk|bedrijf|zaak) heet|die (?:heten|heet)|heten|heet|genaamd|met de naam','called'],['(?:(?:ze|het|die) )?(?:bevatten|bevat|inclusief|incl\\.|komen met|komt met)','include'],
 ['per stuk|elk','each'],['per uur','per hour'],['per maand','per month'],['per jaar','per year'],['per persoon','per person'],['per les','per class'],['per sessie','per session'],['per nacht','per night'],['per dag','per day'],
 ['vanaf #','from '],['(?:voor|kosten|kost|à) #','for '],['voor','for'],['met','with'],['en','and']]}
};
const englishCues='i|we|sell|sells|make|makes|offer|teach|for|with|called|named|and|the|my|our|of|include|includes|including|each|they|it|you|get|come|from';
const priceAhead='(?=(?:€|£|\\$|R\\$|CHF|EUR)\\s?\\d|\\d[\\d.,]*\\s?(?:€|£|\\$|euros?(?!\\p{L})|eur(?!\\p{L})|chf(?!\\p{L})|reais|pesos|francs|franken|dólares|dollars))';
const edges=(rule,flags)=>RegExp('(?<![\\p{L}\\d])(?:'+rule+')'+(rule.endsWith('\\s')?'':'(?![\\p{L}\\d])'),flags);
// The language of a sentence, or English when that fits as well.
function guessLanguage(text){
 const score=cues=>new Set([...text.toLowerCase().matchAll(edges(cues,'giu'))].map(m=>m[0])).size,own={es:/[ñ¿¡]/i,pt:/[ãõ]|R\$/i,de:/[ßäü]/i};
 const best=Object.keys(tongues).map(k=>[k,score(tongues[k].cues)+(own[k]?.test(text)?1:0)]).sort((a,b)=>b[1]-a[1])[0];
 return best[1]>1&&best[1]>score(englishCues)?best[0]:'en'
}
// The sentence with English joining words, for parse() only.
function bridge(raw,lang){
 // Greetings and "I am Ana and" come first and say nothing about the product.
 let text=raw.replace(/^\s*(?:hola|bonjour|salut|hallo|hoi|ciao|buongiorno|salve|olá|oi|guten tag)[\s,.!]+/iu,'').replace(/^(?:(?:yo )?soy|me llamo|somos|je suis|je m[’']appelle|ich bin|ich heiße|(?:io )?sono|mi chiamo|(?:eu )?sou|chamo-me|me chamo|ik ben|ik heet)\s[^.,!]{1,40}?(?:[.,!]\s*(?:(?:y|et|und|e|en)\s)?|\s(?:y|et|und|e|en)\s)/iu,'');
 // "24,90 $" is read with its sign in front.
 text=text.replace(/(?<![$\d.,])(\d[\d.,]*)\s?\$(?!\s?\d)/g,(_,n)=>'$'+n.replace(/,(\d{1,2})$/,'.$1'));
 if(lang==='fr')text=text.replace(/,\s+(?:des|du|de la)\s+/gi,', ');
 // "Escríbeme a", "Bestellungen an" and the like, right before an email address.
 text=text.replace(/(^|[.,;!?]\s*|\s(?:y|e|et|und|en)\s+)[^\s.,;!?@]{4,18}(?:[\s-]+[^\s.,;!?@]{1,12}){0,2}\s+(?=[a-z0-9._+-]+@)/giu,'$1email ');
 for(const [rule,english] of tongues[lang].rules){
 const priced=rule.endsWith(' #'),ahead=rule.match(/\(\?:=(.*)\)$/),body=priced?rule.slice(0,-2):ahead?rule.slice(0,ahead.index).trim():rule;
 text=text.replace(priced||ahead?RegExp('(?<![\\p{L}\\d])(?:'+body+')\\s+'+(priced?priceAhead:'(?='+ahead[1]+')'),'giu'):edges(body,'giu'),english)
 }
 // "My shop is called Kiln. I sell mugs" puts the name first. The reader expects it after the product.
 return text.replace(/^\s*called ([^.!]+)[.!]\s*(.+?)[.\s]*$/is,'$2 called $1').trim()
}
// Puts the seller's own joining words back.
const unbridge=(s,lang)=>{const t=tongues[lang];return String(s||'').replace(/\b(and|for|with)\b/gi,m=>t[m.toLowerCase()])};
// The first words of the product stand in for a missing shop name. They should not end on "de" or "von".
function plainBrand(name,lang){
 const small=RegExp('^(?:'+tongues[lang].small+')$','iu'),words=name.split(' ');while(words.length>1&&small.test(words.at(-1)))words.pop();
 return words.map((w,i)=>i&&small.test(w)?w.toLowerCase():w).join(' ')
}
// Which drawing and mood suit a product named in another language. "_" is the start of a word. German and Dutch join words.
const kindsAbroad=[
 ['pet','_perr[oa]s?|_gat[oa]s?|_mascotas?|_chiens?|_chats?|hunde?(?!ert)|katzen?|_haustier|_can[ei](?!\\p{L})|_gatt[oi]|_cão|_cães|_cachorr|honden|katten|huisdier'],
 ['candle','_velas?(?!\\p{L})|_bougies?|kerzen?|_candel[ae]|kaars'],['bottle','_jab[oó]n|_sabão|_sabonete|_savons?|seifen?|_sapon[ei]|_zeep|zepen|_miel(?!\\p{L})|_miele|_mel(?!\\p{L})|honig|honing|_mermelada|_confiture|marmelade|_marmellat|_geleia|_cremas?(?!\\p{L})|_salsas?(?!\\p{L})|_parfum|_perfum|_profum'],
 ['bread','_pan(?:es)?(?!\\p{L})|_pains?(?!\\p{L})|brot|brood|_pane(?!\\p{L})|_pão|_pães'],['cake','_tartas?|_pastel(?:es)?|_galletas?|_gâteaux?|_biscuits?|kuchen|torten?|kekse?|_tort[ae](?!\\p{L})|_dolci|_biscotti|_bolos?|_bolachas?|_doces|taarten?|koekjes'],
 ['mountain','_senderismo|_excursi|_viajes?|_randonnée|_voyages?|wander|_reisen?|_escursion|_viagg|_trilhas?|_passeios?|wandel'],['cup','_tazas?|_cerámica|_café|_té(?!\\p{L})|_tasses?|_céramique|_thé(?!\\p{L})|_tassen?|becher|keramik|_tee(?!\\p{L})|_tazz[ae]|_ceramic|_caffè|_xícaras?|_canecas?|_cerâmica|_chá|mokken?|_thee|koffie|kaffee|_vasen?|_jarron'],
 ['food','_empanad|_comidas?|_recetas?|_cocina|_repas|_cuisine|_recettes?|_essen(?!\\p{L})|rezept|_kochen|_pasti(?!\\p{L})|_cucina|_ricette|_comida|_receitas?|_marmitas?|maaltijd|recept'],['plant','_plantas?|_flores|_ramos?(?!\\p{L})|_plantes?|_fleurs?|_bouquets?|pflanz|blumen|_piant[ae]|_fior[ei]|planten|bloemen|boeket'],
 ['ring','_joyas?|_joyería|_collar(?:es)?|_pendientes|_anillos?|_pulseras?|_bijoux|_colliers?|_boucles|_bagues?|schmuck|ketten|ohrringe?|_gioiell|_collan|_orecchini|_anell[oi]|_joias?|_colar(?:es)?|_brincos?|_pulseiras?|sieraden|ketting|oorbel'],
 ['shirt','_camisetas?|_ropa|_bufandas?|_gorros?|_vêtements?|_écharpes?|_bonnets?|_t-?shirts?|kleid|_schals?|mützen?|pullover|_magliett|_vestiti|_sciarp|_roupas?|_cachecóis|_cachecol|kleding|sjaals?|mutsen|truien'],
 ['music','_guitarras?|_música|_piano|_canto(?!\\p{L})|_guitare|_musique|gitarren?|klavier|musik|_chitarra|_musica|_violão|gitaar|muziek'],['camera','_foto|_retratos?|_photo|_portraits?|_porträt|_vídeos?|_ritratti'],['weight','_yoga|_gimnasio|_entrenamiento|_entraînement|_allenament|_treinos?|fitness|training'],
 ['home','_limpieza|_muebles?|_lámparas?|_ménage|_meubles?|_lampes?|reinigung|möbel|_lampen?|_pulizi|_mobili|_lampad|_limpeza|_móveis|schoonmaak|meubel'],['book','_libros?|_guías?|_cuadernos?|_livres?|_guides?|_carnets?|buch|bücher|_libr[oi]|_quadern|_livros?|_guias?|_cadernos?|boeken?|_gids'],
 ['chat','_clases?|_cours(?!\\p{L})|_leçons?|unterricht|_kurse?|_lezion|_cors[io](?!\\p{L})|_aulas?|lessen|_cursus|coaching|nachhilfe'],['screen','_contabilidad|_comptabilité|buchhaltung|_contabilit|boekhoud|_webs?(?!\\p{L})|websites?|_páginas? web'],
 ['print','_láminas?|_cuadros?|_pósters?|_affiches?|_tableaux|_illustrations?|_poster|bilder|_stampe|_quadri|_quadros?|_ilustraç|schilderij'],['toy','_juguetes?|_jouets?|spielzeug|_giocattol|_brinquedos?|speelgoed'],['box','_cajas?|_regalos?|_coffrets?|_cadeaux?|geschenk|_regal[oi]|_cestas?|_presentes?|cadeau|pakket']];
const kindAbroad=text=>{const row=kindsAbroad.find(([,words])=>RegExp(words.replaceAll('_','(?<!\\p{L})'),'iu').test(text));return row&&kinds.find(k=>k[0]===row[0])};
// starter() calls this first. Browsers too old for these rules read the sentence as English, as before.
function readAbroad(raw){try{const lang=guessLanguage(raw);return lang==='en'?null:{lang,text:bridge(raw,lang)}}catch{return null}}
