// The words Launchpress adds around the seller's own: headings, buttons, the order form, ads and printed pieces.
// What the seller typed is never translated. {} is filled with their words or numbers, in order.
const languages=[['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['it','Italiano'],['pt','Português'],['nl','Nederlands']];
const phrases=`What’s included|Qué incluye|Ce qui est inclus|Das ist dabei|Cosa include|O que inclui|Wat je krijgt
Why you’ll like it|Por qué te gustará|Pourquoi vous l’aimerez|Warum es dir gefällt|Perché ti piacerà|Por que vai gostar|Waarom je dit wilt
The maker|Quién lo hace|Qui le fabrique|Wer es macht|Chi lo fa|Quem faz|De maker
Good to know|Bueno saberlo|Bon à savoir|Gut zu wissen|Buono a sapersi|Bom saber|Goed om te weten
You get|Recibes|Vous recevez|Du bekommst|Ricevi|Você recebe|Je krijgt
Why it’s good|Por qué es bueno|Pourquoi c’est bien|Darum ist es gut|Perché vale|Por que é bom|Waarom het goed is
Who’s behind it|Quién está detrás|Qui est derrière|Wer dahintersteckt|Chi c’è dietro|Quem está por trás|Wie erachter zit
Questions|Preguntas|Questions|Fragen|Domande|Perguntas|Vragen
Included|Incluido|Inclus|Enthalten|Incluso|Incluído|Inbegrepen
Reasons|Razones|Raisons|Gründe|Motivi|Motivos|Redenen
About|Sobre nosotros|À propos|Über uns|Chi siamo|Sobre nós|Over ons
Details|Detalles|Détails|Details|Dettagli|Detalhes|Details
Everything inside|Todo lo que incluye|Tout le contenu|Alles, was drin ist|Tutto il contenuto|Tudo o que inclui|Alles wat erin zit
Worth knowing|Vale la pena saberlo|À savoir|Wissenswert|Da sapere|Vale a pena saber|Handig om te weten
Meet the maker|Conoce a quien lo hace|Qui est derrière|Wer dahintersteckt|Chi c’è dietro|Conheça quem faz|Maak kennis
Questions, answered|Preguntas y respuestas|Questions et réponses|Fragen und Antworten|Domande e risposte|Perguntas e respostas|Vragen en antwoorden
What’s in it|Qué lleva|Ce qu’il y a dedans|Was drin ist|Cosa c’è dentro|O que tem|Wat erin zit
The good bits|Lo mejor|Les bons côtés|Das Schöne daran|Il bello|O melhor|Het leuke eraan
Hello from us|Un saludo|Bonjour de notre part|Hallo von uns|Un saluto da noi|Olá da nossa parte|Hallo van ons
Handy to know|Útil saberlo|Bon à savoir|Gut zu wissen|Utile a sapersi|Útil saber|Handig om te weten
Packed inside|En el equipaje|Dans le sac|Im Gepäck|Nello zaino|Na bagagem|In de rugzak
Why bring it|Por qué llevarlo|Pourquoi l’emporter|Darum gehört es mit|Perché portarlo|Por que levar|Waarom je het meeneemt
Your guide|Quién te guía|Votre guide|Wer dich begleitet|Chi ti guida|Quem guia você|Je gids
Before you go|Antes de salir|Avant de partir|Bevor es losgeht|Prima di partire|Antes de ir|Voor je gaat
Your brand|Tu marca|Votre marque|Deine Marke|Il tuo marchio|A sua marca|Jouw merk
Your shop|Tu tienda|Votre boutique|Dein Shop|Il tuo negozio|A sua loja|Jouw winkel
Your offer|Tu oferta|Votre offre|Dein Angebot|La tua offerta|A sua oferta|Jouw aanbod
{} for {}|{} para {}|{} pour {}|{} für {}|{} per {}|{} para {}|{} voor {}
For {}|Para {}|Pour {}|Für {}|Per {}|Para {}|Voor {}
Includes {}.|Incluye {}.|Comprend {}.|Enthält {}.|Include {}.|Inclui {}.|Inclusief {}.
Includes {} and more.|Incluye {} y más.|Comprend {} et plus encore.|Enthält {} und mehr.|Include {} e altro.|Inclui {} e mais.|Inclusief {} en meer.
Made for {}.|Hecho para {}.|Fait pour {}.|Gemacht für {}.|Fatto per {}.|Feito para {}.|Gemaakt voor {}.
Orders opening soon|Pedidos muy pronto|Commandes bientôt ouvertes|Bald bestellbar|Ordini presto aperti|Encomendas em breve|Binnenkort te bestellen
Order now|Pedir ahora|Commander|Jetzt bestellen|Ordina ora|Encomendar|Nu bestellen
Request yours|Pide el tuyo|Faire une demande|Jetzt anfragen|Richiedilo|Fazer pedido|Vraag aan
Ready when you are.|Cuando quieras.|Quand vous voulez.|Bereit, wenn du es bist.|Quando vuoi.|Quando quiser.|Klaar als jij het bent.
Also available|También disponible|Également disponible|Auch erhältlich|Disponibili anche|Também disponível|Ook verkrijgbaar
Kind words|Palabras amables|Mots gentils|Nette Worte|Parole gentili|Palavras gentis|Lieve woorden
Order|Pedir|Commander|Bestellen|Ordina|Encomendar|Bestel
Ask|Preguntar|Demander|Anfragen|Chiedi|Perguntar|Vraag
Order {}|Pedir: {}|Commander : {}|Bestellen: {}|Ordina: {}|Encomendar: {}|Bestel: {}
Ask about {}|Preguntar por: {}|Demander : {}|Anfragen: {}|Chiedi di: {}|Perguntar sobre: {}|Vraag naar: {}
More photos|Más fotos|Plus de photos|Weitere Fotos|Altre foto|Mais fotos|Meer foto’s
{}, photo {}|{}, foto {}|{}, photo {}|{}, Foto {}|{}, foto {}|{}, foto {}|{}, foto {}
Illustration for {}|Ilustración: {}|Illustration : {}|Illustration: {}|Illustrazione: {}|Ilustração: {}|Illustratie: {}
Product|Producto|Produit|Produkt|Prodotto|Produto|Product
How will I receive it?|¿Cómo lo recibiré?|Comment vais-je le recevoir ?|Wie bekomme ich es?|Come lo riceverò?|Como vou receber?|Hoe ontvang ik het?
What is the refund policy?|¿Cuál es la política de reembolso?|Quelles sont les conditions de remboursement ?|Wie läuft eine Erstattung?|Qual è la politica di rimborso?|Qual é a política de reembolso?|Wat is het terugbetalingsbeleid?
Skip to content|Ir al contenido|Aller au contenu|Zum Inhalt|Vai al contenuto|Ir para o conteúdo|Naar de inhoud
Page sections|Secciones de la página|Sections de la page|Seitenabschnitte|Sezioni della pagina|Secções da página|Onderdelen van de pagina
Order inquiry: {}|Consulta de pedido: {}|Demande de commande : {}|Bestellanfrage: {}|Richiesta d’ordine: {}|Pedido de informação: {}|Bestelvraag: {}
Price on request|Precio a consultar|Prix sur demande|Preis auf Anfrage|Prezzo su richiesta|Preço sob consulta|Prijs op aanvraag
Ask for a price|Consultar precio|Prix sur demande|Preis auf Anfrage|Prezzo su richiesta|Preço sob consulta|Prijs op aanvraag
{} / month|{} / mes|{} / mois|{} / Monat|{} / mese|{} / mês|{} / maand
{} / year|{} / año|{} / an|{} / Jahr|{} / anno|{} / ano|{} / jaar
{} and up|desde {}|à partir de {}|ab {}|da {}|a partir de {}|vanaf {}
each|cada uno|l’unité|pro Stück|cad.|cada|per stuk
per hour|por hora|par heure|pro Stunde|all’ora|por hora|per uur
per day|por día|par jour|pro Tag|al giorno|por dia|per dag
per night|por noche|par nuit|pro Nacht|a notte|por noite|per nacht
per week|por semana|par semaine|pro Woche|a settimana|por semana|per week
per person|por persona|par personne|pro Person|a persona|por pessoa|per persoon
per session|por sesión|par séance|pro Sitzung|a seduta|por sessão|per sessie
per class|por clase|par cours|pro Kurs|a lezione|por aula|per les
per lesson|por clase|par leçon|pro Stunde Unterricht|a lezione|por aula|per les
per dozen|por docena|la douzaine|pro Dutzend|a dozzina|por dúzia|per dozijn
per pair|por par|la paire|pro Paar|al paio|por par|per paar
per piece|por pieza|la pièce|pro Stück|al pezzo|por peça|per stuk
per box|por caja|la boîte|pro Schachtel|a scatola|por caixa|per doos
per bag|por bolsa|le sachet|pro Beutel|a sacchetto|por saco|per zak
per jar|por tarro|le pot|pro Glas|a barattolo|por frasco|per pot
per bottle|por botella|la bouteille|pro Flasche|a bottiglia|por garrafa|per fles
per set|por juego|le lot|pro Set|a set|por conjunto|per set
per loaf|por pan|le pain|pro Laib|a pagnotta|por pão|per brood
per bunch|por ramo|le bouquet|pro Bund|a mazzo|por ramo|per bos
per slice|por porción|la part|pro Stück|a fetta|por fatia|per punt
per portion|por ración|la portion|pro Portion|a porzione|por porção|per portie
per kg|por kilo|le kilo|pro Kilo|al chilo|por quilo|per kilo
Your order|Tu pedido|Votre commande|Deine Bestellung|Il tuo ordine|O seu pedido|Je bestelling
One less: {}|Uno menos: {}|Un de moins : {}|Eins weniger: {}|Uno in meno: {}|Menos um: {}|Eén minder: {}
How many: {}|Cantidad: {}|Quantité : {}|Anzahl: {}|Quantità: {}|Quantidade: {}|Aantal: {}
One more: {}|Uno más: {}|Un de plus : {}|Eins mehr: {}|Uno in più: {}|Mais um: {}|Eén meer: {}
Choose what you would like.|Elige lo que quieras.|Choisissez ce qui vous plaît.|Wähle aus, was du möchtest.|Scegli quello che desideri.|Escolha o que deseja.|Kies wat je wilt.
Your name|Tu nombre|Votre nom|Dein Name|Il tuo nome|O seu nome|Je naam
Anything we should know?|¿Algo que debamos saber?|Quelque chose à préciser ?|Müssen wir noch etwas wissen?|Qualcosa che dobbiamo sapere?|Algo que devamos saber?|Moeten we nog iets weten?
Email this order|Enviar pedido por correo|Envoyer par e-mail|Bestellung per E-Mail senden|Invia l’ordine via email|Enviar pedido por e-mail|Mail deze bestelling
Copy the order|Copiar el pedido|Copier la commande|Bestellung kopieren|Copia l’ordine|Copiar o pedido|Kopieer de bestelling
Copied|Copiado|Copié|Kopiert|Copiato|Copiado|Gekopieerd
Could not copy|No se pudo copiar|Copie impossible|Kopieren ging nicht|Copia non riuscita|Não foi possível copiar|Kopiëren lukte niet
This opens an email to {}. You pay nothing yet.|Se abre un correo para {}. Todavía no pagas nada.|Un e-mail pour {} va s’ouvrir. Vous ne payez rien pour l’instant.|Das öffnet eine E-Mail an {}. Du zahlst noch nichts.|Si apre un’email per {}. Per ora non paghi nulla.|Abre um e-mail para {}. Ainda não paga nada.|Dit opent een e-mail aan {}. Je betaalt nog niets.
Total before delivery:|Total sin envío:|Total hors livraison :|Summe ohne Versand:|Totale senza consegna:|Total sem entrega:|Totaal zonder bezorging:
We will confirm the total by email.|Confirmaremos el total por correo.|Nous confirmerons le total par e-mail.|Wir bestätigen die Summe per E-Mail.|Confermeremo il totale via email.|Confirmaremos o total por e-mail.|We bevestigen het totaal per e-mail.
Hello,|Hola:|Bonjour,|Hallo,|Buongiorno,|Olá,|Hallo,
I would like to order:|Me gustaría pedir:|Je voudrais commander :|Ich möchte bestellen:|Vorrei ordinare:|Gostaria de encomendar:|Ik wil graag bestellen:
Name:|Nombre:|Nom :|Name:|Nome:|Nome:|Naam:
Note:|Nota:|Remarque :|Hinweis:|Nota:|Nota:|Opmerking:
Order for {}|Pedido para {}|Commande pour {}|Bestellung bei {}|Ordine per {}|Pedido para {}|Bestelling voor {}
Add|Añadir|Ajouter|Hinzufügen|Aggiungi|Adicionar|Voeg toe
Add {} to your order|Añadir a tu pedido: {}|Ajouter à votre commande : {}|Zur Bestellung hinzufügen: {}|Aggiungi al tuo ordine: {}|Adicionar ao seu pedido: {}|Voeg toe aan je bestelling: {}
your shop|tu tienda|votre boutique|deinen Shop|il tuo negozio|a sua loja|je winkel
Merry Christmas from {}|Feliz Navidad de parte de {}|Joyeux Noël de la part de {}|Frohe Weihnachten von {}|Buon Natale da {}|Feliz Natal da parte de {}|Fijne kerst van {}
Merry Christmas|Feliz Navidad|Joyeux Noël|Frohe Weihnachten|Buon Natale|Feliz Natal|Fijne kerst
Happy New Year from {}|Feliz Año Nuevo de parte de {}|Bonne année de la part de {}|Frohes neues Jahr von {}|Buon anno da {}|Feliz Ano Novo da parte de {}|Gelukkig nieuwjaar van {}
Happy New Year|Feliz Año Nuevo|Bonne année|Frohes neues Jahr|Buon anno|Feliz Ano Novo|Gelukkig nieuwjaar
Happy Valentine’s Day from {}|Feliz San Valentín de parte de {}|Bonne Saint-Valentin de la part de {}|Alles Liebe zum Valentinstag von {}|Buon San Valentino da {}|Feliz São Valentim da parte de {}|Fijne Valentijnsdag van {}
Happy Valentine’s Day|Feliz San Valentín|Bonne Saint-Valentin|Alles Liebe zum Valentinstag|Buon San Valentino|Feliz São Valentim|Fijne Valentijnsdag
Happy Mother’s Day from {}|Feliz Día de la Madre de parte de {}|Bonne fête des Mères de la part de {}|Alles Gute zum Muttertag von {}|Buona festa della mamma da {}|Feliz Dia das Mães da parte de {}|Fijne Moederdag van {}
Happy Mother’s Day|Feliz Día de la Madre|Bonne fête des Mères|Alles Gute zum Muttertag|Buona festa della mamma|Feliz Dia das Mães|Fijne Moederdag
Hello, spring|Hola, primavera|Bonjour le printemps|Hallo, Frühling|Ciao, primavera|Olá, primavera|Hallo, lente
Hello, summer|Hola, verano|Bonjour l’été|Hallo, Sommer|Ciao, estate|Olá, verão|Hallo, zomer
Hello, autumn|Hola, otoño|Bonjour l’automne|Hallo, Herbst|Ciao, autunno|Olá, outono|Hallo, herfst
Happy Halloween from {}|Feliz Halloween de parte de {}|Joyeux Halloween de la part de {}|Happy Halloween von {}|Buon Halloween da {}|Feliz Halloween da parte de {}|Fijne Halloween van {}
Happy Halloween|Feliz Halloween|Joyeux Halloween|Happy Halloween|Buon Halloween|Feliz Halloween|Fijne Halloween
All for sale|Todo a la venta|Tout est à vendre|Alles zu kaufen|Tutto in vendita|Tudo à venda|Alles te koop
For sale|A la venta|À vendre|Zu kaufen|In vendita|À venda|Te koop
And more|Y más|Et plus encore|Und mehr|E altro|E mais|En meer
Play|Reproducir|Lire|Abspielen|Riproduci|Reproduzir|Afspelen
Pause|Pausa|Pause|Pause|Pausa|Pausar|Pauze
Scan to shop|Escanea para comprar|Scannez pour acheter|Scannen und einkaufen|Scansiona per acquistare|Aponte a câmara para comprar|Scan om te kopen
Scan to see more|Escanea para ver más|Scannez pour en voir plus|Scannen und mehr sehen|Scansiona per vedere di più|Aponte a câmara para ver mais|Scan om meer te zien
Scan to order|Escanea para pedir|Scannez pour commander|Scannen und bestellen|Scansiona per ordinare|Aponte a câmara para encomendar|Scan om te bestellen
Scan to email us|Escanea para escribirnos|Scannez pour nous écrire|Scannen und schreiben|Scansiona per scriverci|Aponte a câmara para nos escrever|Scan om ons te mailen
Scan to order {}|Escanea para pedir: {}|Scannez pour commander : {}|Scannen und bestellen: {}|Scansiona per ordinare: {}|Aponte a câmara para encomendar: {}|Scan om te bestellen: {}
Thank you|Gracias|Merci|Danke|Grazie|Muito obrigado|Bedankt
Thank you, {}|Gracias, {}|Merci, {}|Danke, {}|Grazie, {}|Muito obrigado, {}|Bedankt, {}
for choosing {}.|por elegir {}.|d’avoir choisi {}.|dass du {} gewählt hast.|per aver scelto {}.|por escolher {}.|dat je voor {} koos.
Thank you from {}|Gracias de parte de {}|Merci de la part de {}|Danke von {}|Grazie da {}|Muito obrigado da parte de {}|Bedankt van {}
Receipt|Recibo|Reçu|Beleg|Ricevuta|Recibo|Bon
Packing slip|Nota de entrega|Bon de livraison|Lieferschein|Documento di consegna|Guia de remessa|Pakbon
Order no.|Pedido|Commande|Bestellung|Ordine|Pedido|Bestelling
Date|Fecha|Date|Datum|Data|Data|Datum
For|Para|Pour|Für|Per|Para|Voor
Email|Correo|E-mail|E-Mail|Email|E-mail|E-mail
Total paid|Total pagado|Total payé|Bezahlt|Totale pagato|Total pago|Totaal betaald
Refunds: {}|Reembolsos: {}|Remboursements : {}|Erstattung: {}|Rimborsi: {}|Reembolsos: {}|Terugbetaling: {}
Something missing or damaged? Write to {} and say your order number.|¿Falta algo o llegó dañado? Escribe a {} e indica tu número de pedido.|Il manque quelque chose ou un article est abîmé ? Écrivez à {} avec votre numéro de commande.|Fehlt etwas oder ist etwas beschädigt? Schreib an {} und nenne deine Bestellnummer.|Manca qualcosa o è arrivato danneggiato? Scrivi a {} e indica il numero d’ordine.|Falta algo ou chegou danificado? Escreva para {} e indique o número do pedido.|Ontbreekt er iets of is er iets kapot? Mail naar {} en noem je bestelnummer.
Something missing or damaged? Tell us your order number and we will help.|¿Falta algo o llegó dañado? Dinos tu número de pedido y te ayudaremos.|Il manque quelque chose ou un article est abîmé ? Donnez-nous votre numéro de commande et nous vous aiderons.|Fehlt etwas oder ist etwas beschädigt? Nenne uns deine Bestellnummer, dann helfen wir dir.|Manca qualcosa o è arrivato danneggiato? Dicci il numero d’ordine e ti aiuteremo.|Falta algo ou chegou danificado? Diga-nos o número do pedido e nós ajudamos.|Ontbreekt er iets of is er iets kapot? Geef je bestelnummer door, dan helpen we je.
Price list|Lista de precios|Tarifs|Preisliste|Listino prezzi|Lista de preços|Prijslijst
Sunrise hike|Caminata al amanecer|Randonnée au lever du soleil|Wanderung bei Sonnenaufgang|Escursione all’alba|Caminhada ao nascer do sol|Wandeling bij zonsopgang
Studio desk|Escritorio de estudio|Bureau d’atelier|Schreibtisch im Studio|Scrivania in studio|Mesa de estúdio|Bureau in de studio
Meal prep|Preparación de comidas|Préparation de repas|Vorbereitete Mahlzeiten|Preparazione dei pasti|Preparação de refeições|Maaltijden voorbereiden
Forest footbridge|Puente en el bosque|Passerelle en forêt|Steg im Wald|Ponticello nel bosco|Ponte na floresta|Bruggetje in het bos
Financial review|Revisión de cuentas|Examen des comptes|Durchsicht der Finanzen|Revisione dei conti|Revisão de contas|Financieel overzicht
Fresh ingredients|Ingredientes frescos|Ingrédients frais|Frische Zutaten|Ingredienti freschi|Ingredientes frescos|Verse ingrediënten
Trail map|Mapa de senderos|Carte des sentiers|Wanderkarte|Mappa dei sentieri|Mapa de trilhos|Wandelkaart
Notebook and coffee|Cuaderno y café|Carnet et café|Notizbuch und Kaffee|Quaderno e caffè|Caderno e café|Notitieboek en koffie
Packed lunches|Almuerzos para llevar|Déjeuners à emporter|Lunchpakete|Pranzi al sacco|Almoços embalados|Lunchpakketten`;
const dictionary=new Map(phrases.split('\n').map(line=>{const row=line.split('|');return [row[0],row]}));
// Classic pages stay as they were in 1.7, in English.
const languageOf=d=>designs[d.template]&&languages.some(l=>l[0]===d.language)?d.language:'en';
// A phrase in the page's language, with the blanks filled. Anything not in the list comes back as it was.
function tell(d,text,...values){
 const line=dictionary.get(text)?.[languages.findIndex(l=>l[0]===languageOf(d))]||text;
 return line.split('{}').map((part,i)=>part+(i<line.split('{}').length-1?values[i]??'':'')).join('')
}
// "a, b and c" with the page's own "and". Spanish changes it before an i sound. German keeps its capitals.
function listing(d,items){
 const lang=languageOf(d);if(lang==='en')return sentence(items);
 const low=lang==='de'?x=>x:lowerFirst,last=items.length>1?low(items.at(-1)):'',and={es:/^h?i(?![aeou])/i.test(last)?'e':'y',fr:'et',de:'und',it:'e',pt:'e',nl:'en'}[lang];
 return items.length<2?items.map(low).join(''):items.slice(0,-1).map(low).join(', ')+' '+and+' '+last
}
// How numbers and dates are written: "24 €" in German, "$24.00" for Mexico.
function localeOf(d){
 const lang=languageOf(d),there={'es-MXN':'es-MX','es-USD':'es-US','pt-BRL':'pt-BR','fr-CAD':'fr-CA','fr-CHF':'fr-CH','de-CHF':'de-CH','it-CHF':'it-CH','en-':'en-US'};
 return lang==='en'?'en-US':there[lang+'-'+d.currency]||{es:'es-ES',fr:'fr-FR',de:'de-DE',it:'it-IT',pt:'pt-PT',nl:'nl-NL'}[lang]
}
// A price in the page's language. The space stays with its number, so "24 €" is never split over two lines.
function priceText(d,v,code=d.currency){
 if(languageOf(d)==='en'||!Number.isFinite(+v))return amountText(v,code);
 return Number(v).toLocaleString(localeOf(d),{style:'currency',currency:isCurrency(code)?code:'USD',...(Number.isInteger(+v)?{minimumFractionDigits:0}:{})}).replace(/\u202f/g,'\u00a0')
}
// "each", "per hour and up". Units the list does not know stay as the seller wrote them.
function perUnit(d,price,unit){
 const u=String(unit||'').trim(),from=/(?:^|\s)and up$/i.test(u),each=u.replace(/(?:^|\s)and up$/i,'').trim(),known=each.toLowerCase().replace(/^an? /,'per ').replace(/^apiece$/,'each').replace(/^per kilo$/,'per kg').replace(/^per hr$/,'per hour');
 if(languageOf(d)==='en')return price+(u?' '+u:'');
 const full=price+(each?' '+(dictionary.has(known)?tell(d,known):each):'');return from?tell(d,'{} and up',full):full
}
$('language').replaceChildren(...languages.map(([id,name])=>new Option(name,id)));
