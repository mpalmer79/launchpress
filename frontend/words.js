// The words Launchpress adds around the seller's own: headings, buttons, the order form, ads and printed pieces.
// What the seller typed is never translated. {} is filled with their words or numbers, in order.
const languages=[['en','English'],['es','Español'],['fr','Français'],['de','Deutsch'],['it','Italiano'],['pt','Português'],['nl','Nederlands']];
const phrases=`Featured|Destacados|À la une|Empfohlen|In evidenza|Destaques|Uitgelicht
Digital download|Descarga digital|Téléchargement|Digitaler Download|Download digitale|Download digital|Digitale download
Service|Servicio|Service|Dienstleistung|Servizio|Serviço|Dienst
Photos|Fotos|Photos|Fotos|Foto|Fotos|Foto’s
cropped and resized|recortadas y redimensionadas|recadrées et redimensionnées|zugeschnitten und verkleinert|ritagliate e ridimensionate|recortadas e redimensionadas|bijgesneden en verkleind
What’s included|Qué incluye|Ce qui est inclus|Das ist dabei|Cosa include|O que inclui|Wat je krijgt
Why you’ll like it|Por qué te gustará|Pourquoi vous l’aimerez|Warum es dir gefällt|Perché ti piacerà|Por que vai gostar|Waarom je dit wilt
The maker|Quién lo hace|Qui le fabrique|Wer es macht|Chi lo fa|Quem faz|De maker
Good to know|Bueno saberlo|Bon à savoir|Gut zu wissen|Buono a sapersi|Bom saber|Goed om te weten
You get|Recibes|Vous recevez|Du bekommst|Ricevi|Você recebe|Je krijgt
Why it’s good|Por qué es bueno|Pourquoi c’est bien|Darum ist es gut|Perché vale|Por que é bom|Waarom het goed is
Who’s behind it|Quién está detrás|Qui est derrière|Wer dahintersteckt|Chi c’è dietro|Quem está por trás|Wie erachter zit
Questions|Preguntas|Questions|Fragen|Domande|Perguntas|Vragen
How to order|Cómo pedir|Comment commander|So bestellst du|Come ordinare|Como encomendar|Zo bestel je
Choose what you like|Elige lo que te guste|Choisissez ce qui vous plaît|Such dir etwas aus|Scegli ciò che ti piace|Escolha o que gostar|Kies wat je mooi vindt
How to book|Cómo reservar|Comment réserver|So buchst du|Come prenotare|Como reservar|Zo boek je
Say what you need|Di qué necesitas|Dites ce qu’il vous faut|Sag, was du brauchst|Di’ di cosa hai bisogno|Diga do que precisa|Zeg wat je nodig hebt
Agree a time and payment|Acuerda la hora y el pago|Convenez de l’heure et du paiement|Termin und Zahlung absprechen|Accordati su orario e pagamento|Combine o horário e o pagamento|Spreek tijd en betaling af
Send one email|Envía un correo|Envoyez un seul e-mail|Schick eine E-Mail|Invia un’email|Envie um e-mail|Stuur één e-mail
Agree payment and delivery|Acuerda el pago y la entrega|Convenez du paiement et de la livraison|Zahlung und Lieferung absprechen|Accordati su pagamento e consegna|Combine o pagamento e a entrega|Spreek betaling en levering af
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
Sale|Oferta|Promo|Angebot|Offerta|Promoção|Actie
Until {}|Hasta el {}|Jusqu’au {}|Bis {}|Fino al {}|Até {}|Tot en met {}
Normal price:|Precio normal:|Prix normal :|Normalpreis:|Prezzo normale:|Preço normal:|Normale prijs:
{} instead of {}|{} en vez de {}|{} au lieu de {}|{} statt {}|{} invece di {}|{} em vez de {}|{} in plaats van {}
The shop|La tienda|La boutique|Der Laden|Il negozio|A loja|De winkel
Everything|Todo|Tout|Alles|Tutto|Tudo|Alles
Collections|Colecciones|Collections|Kollektionen|Collezioni|Coleções|Collecties
Look inside|Mira dentro|Un aperçu|Blick hinein|Guarda dentro|Veja por dentro|Kijk erin
Previous|Anterior|Précédent|Zurück|Precedente|Anterior|Vorige
Next|Siguiente|Suivant|Weiter|Successivo|Próximo|Volgende
Close|Cerrar|Fermer|Schließen|Chiudi|Fechar|Sluiten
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
per walk|por paseo|par promenade|pro Spaziergang|a passeggiata|por passeio|per wandeling
per wash|por lavado|par lavage|pro Wäsche|a lavaggio|por lavagem|per wasbeurt
per haircut|por corte|par coupe|pro Haarschnitt|a taglio|por corte|per knipbeurt
per ride|por trayecto|par trajet|pro Fahrt|a corsa|por viagem|per rit
per tour|por visita|par visite guidée|pro Tour|a tour|por passeio|per rondleiding
per call|por llamada|par appel|pro Anruf|a chiamata|por chamada|per gesprek
per photo|por foto|par photo|pro Foto|a foto|por foto|per foto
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
See my order|Ver mi pedido|Voir ma commande|Bestellung ansehen|Vedi il mio ordine|Ver o meu pedido|Bekijk mijn bestelling
How does it work?|¿Cómo funciona?|Comment ça se passe ?|Wie läuft es ab?|Come funziona?|Como funciona?|Hoe werkt het?
Your order|Tu pedido|Votre commande|Deine Bestellung|Il tuo ordine|O seu pedido|Je bestelling
One less: {}|Uno menos: {}|Un de moins : {}|Eins weniger: {}|Uno in meno: {}|Menos um: {}|Eén minder: {}
How many: {}|Cantidad: {}|Quantité : {}|Anzahl: {}|Quantità: {}|Quantidade: {}|Aantal: {}
One more: {}|Uno más: {}|Un de plus : {}|Eins mehr: {}|Uno in più: {}|Mais um: {}|Eén meer: {}
Choose yours|Elige el tuyo|Faites votre choix|Deine Auswahl|Scegli il tuo|Escolha o seu|Kies je eigen
Choose|Elegir|Choisir|Wählen|Scegli|Escolher|Kies
Pick an option for each one first.|Elige primero una opción para cada uno.|Choisissez d’abord une option pour chacun.|Wähle zuerst für jedes eine Option.|Scegli prima un’opzione per ciascuno.|Escolha primeiro uma opção para cada um.|Kies eerst voor elk een optie.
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
Say hello to {}.|Te presento {}.|Je vous présente {}.|Darf ich vorstellen: {}.|Ti presento {}.|Apresento {}.|Maak kennis met {}.
First up: {}.|Para empezar: {}.|Pour commencer : {}.|Den Anfang macht: {}.|Per cominciare: {}.|Para começar: {}.|Om te beginnen: {}.
Here is what you get with {}:|Esto es lo que recibes. {}:|Voici ce que vous recevez. {} :|Das bekommst du. {}:|Ecco cosa ricevi. {}:|Isto é o que recebe. {}:|Dit krijg je. {}:
A closer look at {}.|Más de cerca: {}.|De plus près : {}.|Aus der Nähe: {}.|Più da vicino: {}.|Mais de perto: {}.|Van dichtbij: {}.
Behind {}|Detrás de {}|Derrière {}|Hinter {}|Dietro {}|Por trás de {}|Achter {}
Questions? Ask me here.|¿Preguntas? Escríbeme aquí.|Des questions ? Posez-les ici.|Fragen? Stell sie mir hier.|Domande? Scrivimi qui.|Perguntas? Escreva-me aqui.|Vragen? Stel ze hier.
Ask me anything.|Pregúntame lo que quieras.|Posez-moi vos questions.|Frag mich, was du willst.|Chiedimi quello che vuoi.|Pergunte o que quiser.|Vraag me wat je wilt.
Hi, I run {}. If you have a question about {}, ask me here and I will answer.|Hola, llevo {}. Si tienes alguna pregunta sobre esto, escríbeme aquí y te respondo: {}.|Bonjour, je m’occupe de {}. Une question à ce sujet ? Posez-la ici et je vous réponds : {}.|Hallo, ich führe {}. Hast du dazu eine Frage? Stell sie hier und ich antworte dir: {}.|Ciao, gestisco {}. Se hai una domanda su questo, scrivimi qui e ti rispondo: {}.|Olá, sou responsável por {}. Se tiver alguma pergunta sobre isto, escreva aqui e eu respondo: {}.|Hallo, ik run {}. Heb je hier een vraag over? Stel hem hier en ik antwoord: {}.
Thank you for the kind words.|Gracias por tus palabras.|Merci pour ces mots gentils.|Danke für die netten Worte.|Grazie per le belle parole.|Obrigado pelas palavras gentis.|Bedankt voor de lieve woorden.
For {}.|Para {}.|Pour {}.|Für {}.|Per {}.|Para {}.|Voor {}.
Are you one of these, or do you know someone who is? {}. I made this page with you in mind.|¿Eres una de estas personas o conoces a alguien que lo sea? {}. Hice esta página pensando en ti.|Vous reconnaissez-vous, ou connaissez-vous quelqu’un ? {}. J’ai fait cette page en pensant à vous.|Gehörst du dazu, oder kennst du jemanden? {}. Diese Seite habe ich für dich gemacht.|Ti riconosci, o conosci qualcuno? {}. Ho fatto questa pagina pensando a te.|É uma destas pessoas, ou conhece alguém que seja? {}. Fiz esta página a pensar em si.|Hoor jij hierbij, of ken je iemand? {}. Ik maakte deze pagina met jou in gedachten.
Everything in the shop right now:|Todo lo que hay ahora en la tienda:|Tout ce qu’il y a en boutique en ce moment :|Alles, was es gerade im Shop gibt:|Tutto quello che c’è ora in negozio:|Tudo o que há agora na loja:|Alles wat er nu in de winkel ligt:
Who would you give this to?|¿A quién se lo regalarías?|À qui l’offririez-vous ?|Wem würdest du das schenken?|A chi lo regaleresti?|A quem ofereceria isto?|Aan wie zou jij dit geven?
Who would you give {} to? Tell me below.|¿A quién se lo regalarías? Cuéntame abajo. {}.|À qui l’offririez-vous ? Dites-le-moi en commentaire. {}.|Wem würdest du das schenken? Schreib es unten. {}.|A chi lo regaleresti? Scrivilo qui sotto. {}.|A quem ofereceria isto? Diga-me abaixo. {}.|Aan wie zou jij dit geven? Vertel het hieronder. {}.
How you get it|Cómo lo recibes|Comment vous le recevez|So bekommst du es|Come lo ricevi|Como o recebe|Hoe je het krijgt
How it works after you order:|Qué pasa después de tu pedido:|Après votre commande :|So geht es nach deiner Bestellung weiter:|Cosa succede dopo l’ordine:|O que acontece depois do pedido:|Zo gaat het na je bestelling:
Know someone who would like this?|¿Conoces a alguien a quien le gustaría?|Vous connaissez quelqu’un à qui cela plairait ?|Kennst du jemanden, dem das gefällt?|Conosci qualcuno a cui piacerebbe?|Conhece alguém que gostaria disto?|Ken je iemand die dit leuk vindt?
If you know someone who would like {}, please send this to them. It helps a small shop more than you think.|Si conoces a alguien a quien le gustaría, envíale esto: {}. A una tienda pequeña le ayuda más de lo que crees.|Si vous connaissez quelqu’un à qui cela plairait, envoyez-lui ceci : {}. Cela aide une petite boutique plus que vous ne le pensez.|Kennst du jemanden, dem das gefällt? Dann schick es weiter: {}. Einem kleinen Shop hilft das mehr, als du denkst.|Se conosci qualcuno a cui piacerebbe, mandagli questo: {}. A un piccolo negozio aiuta più di quanto pensi.|Se conhece alguém que gostaria disto, envie-lhe: {}. Ajuda uma loja pequena mais do que imagina.|Ken je iemand die dit leuk vindt? Stuur het door: {}. Het helpt een kleine winkel meer dan je denkt.
In case you missed it this week: {}, from {}.|Por si te lo perdiste esta semana: {}, de {}.|Si vous l’avez manqué cette semaine : {}, de {}.|Falls du es diese Woche verpasst hast: {}, von {}.|Se te lo sei perso questa settimana: {}, da {}.|Caso não tenha visto esta semana: {}, de {}.|Voor als je het deze week gemist hebt: {}, van {}.
my product|mi producto|mon produit|mein Produkt|il mio prodotto|o meu produto|mijn product
my shop|mi tienda|ma boutique|meinen Shop|il mio negozio|a minha loja|mijn winkel
Order here: {}|Pide aquí: {}|Commandez ici : {}|Hier bestellen: {}|Ordina qui: {}|Encomende aqui: {}|Bestel hier: {}
See it here: {}|Míralo aquí: {}|À voir ici : {}|Hier ansehen: {}|Guardalo qui: {}|Veja aqui: {}|Bekijk het hier: {}
Email {} to order.|Para pedir, escribe a {}.|Pour commander, écrivez à {}.|Zum Bestellen schreib an {}.|Per ordinare scrivi a {}.|Para encomendar, escreva para {}.|Mail {} om te bestellen.
Orders opening soon.|Pedidos muy pronto.|Commandes bientôt ouvertes.|Bald bestellbar.|Ordini presto aperti.|Encomendas em breve.|Binnenkort te bestellen.
{}, from {}.|{}, de {}.|{}, de {}.|{}, von {}.|{}, da {}.|{}, de {}.|{}, van {}.
Subject: {}|Asunto: {}|Objet : {}|Betreff: {}|Oggetto: {}|Assunto: {}|Onderwerp: {}
Hi,|Hola:|Bonjour,|Hallo,|Ciao,|Olá,|Hallo,
I have something new to share: {}.|Tengo algo nuevo que contarte: {}.|J’ai une nouveauté à partager : {}.|Es gibt etwas Neues von mir: {}.|Ho una novità da condividere: {}.|Tenho uma novidade para partilhar: {}.|Ik heb iets nieuws te delen: {}.
Here is what is included:|Esto es lo que incluye:|Voici ce qui est inclus :|Das ist dabei:|Ecco cosa include:|Isto é o que inclui:|Dit krijg je erbij:
I also sell:|También vendo:|Je vends aussi :|Außerdem verkaufe ich:|Vendo anche:|Também vendo:|Ik verkoop ook:
Thank you for reading,|Gracias por leerme,|Merci de m’avoir lu,|Danke fürs Lesen,|Grazie per aver letto,|Obrigado pela leitura,|Bedankt voor het lezen,
Hi! I just put up a page for this: {}.|¡Hola! Acabo de crear una página para esto: {}.|Bonjour ! Je viens de créer une page pour ceci : {}.|Hallo! Ich habe gerade eine Seite dafür gemacht: {}.|Ciao! Ho appena creato una pagina per questo: {}.|Olá! Acabei de criar uma página para isto: {}.|Hoi! Ik heb hier net een pagina voor gemaakt: {}.
Price: {}.|Precio: {}.|Prix : {}.|Preis: {}.|Prezzo: {}.|Preço: {}.|Prijs: {}.
Here is the link: {}|Aquí está el enlace: {}|Voici le lien : {}|Hier ist der Link: {}|Ecco il link: {}|Aqui está o link: {}|Hier is de link: {}
You can reach me at {}.|Puedes escribirme a {}.|Vous pouvez m’écrire à {}.|Du erreichst mich unter {}.|Puoi scrivermi a {}.|Pode escrever-me para {}.|Je kunt me mailen op {}.
I will send you the link when orders open.|Te enviaré el enlace cuando abra los pedidos.|Je vous enverrai le lien à l’ouverture des commandes.|Ich schicke dir den Link, sobald man bestellen kann.|Ti manderò il link quando si potrà ordinare.|Envio o link quando abrir as encomendas.|Ik stuur je de link zodra je kunt bestellen.
If you know someone who would like it, please pass it on.|Si conoces a alguien a quien le gustaría, compártelo.|Si vous connaissez quelqu’un à qui cela plairait, faites passer.|Wenn du jemanden kennst, dem das gefällt, sag es gern weiter.|Se conosci qualcuno a cui piacerebbe, passaparola.|Se conhece alguém que gostaria, partilhe.|Ken je iemand die dit leuk vindt? Stuur het gerust door.
Title: {}|Título: {}|Titre : {}|Titel: {}|Titolo: {}|Título: {}|Titel: {}
Included:|Incluye:|Inclus :|Enthalten:|Include:|Inclui:|Inbegrepen:
Price: {}|Precio: {}|Prix : {}|Preis: {}|Prezzo: {}|Preço: {}|Prijs: {}
Also available:|También disponible:|Également disponible :|Auch erhältlich:|Disponibili anche:|Também disponível:|Ook verkrijgbaar:
Delivery: {}|Entrega: {}|Livraison : {}|Lieferung: {}|Consegna: {}|Entrega: {}|Levering: {}
For the one with four legs.|Para quien tiene cuatro patas.|Pour celui qui a quatre pattes.|Für alle mit vier Pfoten.|Per chi ha quattro zampe.|Para quem tem quatro patas.|Voor wie vier poten heeft.
Light one and stay in.|Enciende una y quédate en casa.|Allumez-en une et restez chez vous.|Anzünden und daheim bleiben.|Accendine una e resta a casa.|Acenda uma e fique em casa.|Steek er een aan en blijf thuis.
A small everyday luxury.|Un pequeño lujo diario.|Un petit luxe au quotidien.|Ein kleiner Luxus für jeden Tag.|Un piccolo lusso quotidiano.|Um pequeno luxo diário.|Een kleine luxe voor elke dag.
Pass the butter.|Pásame la mantequilla.|Passez-moi le beurre.|Reich mir die Butter.|Passami il burro.|Passe a manteiga.|Geef de boter eens door.
Save the last slice.|Guarda el último trozo.|Gardez la dernière part.|Heb das letzte Stück auf.|Tieni l’ultima fetta.|Guarde a última fatia.|Bewaar het laatste stuk.
Take the long way.|Toma el camino largo.|Prenez le chemin le plus long.|Nimm den langen Weg.|Prendi la strada più lunga.|Vá pelo caminho mais longo.|Neem de lange weg.
Slow down to one cup.|Baja el ritmo, taza en mano.|Ralentissez, une tasse à la main.|Eine Tasse lang langsamer.|Rallenta, tazza in mano.|Abrande, de caneca na mão.|Even rustig, met een kop.
Come hungry.|Ven con hambre.|Venez avec la faim.|Komm hungrig.|Vieni affamato.|Venha com fome.|Kom met honger.
Let something grow.|Deja que algo crezca.|Laissez pousser.|Lass etwas wachsen.|Lascia crescere qualcosa.|Deixe algo crescer.|Laat iets groeien.
Small things, worn daily.|Pequeñas cosas de cada día.|Petites choses de tous les jours.|Kleine Dinge für jeden Tag.|Piccole cose di ogni giorno.|Pequenas coisas de todos os dias.|Kleine dingen voor elke dag.
Wear it in.|Hazlo tuyo.|Faites-le vôtre.|Trag es ein.|Fallo tuo.|Vista e faça seu.|Draag het in.
Turn it up.|Sube el volumen.|Montez le son.|Dreh auf.|Alza il volume.|Aumente o som.|Zet het harder.
Look a little longer.|Mira un poco más.|Regardez un peu plus longtemps.|Schau etwas länger hin.|Guarda un po’ più a lungo.|Olhe um pouco mais.|Kijk iets langer.
Show up. Start here.|Preséntate. Empieza aquí.|Venez. Commencez ici.|Komm vorbei. Fang hier an.|Presentati. Inizia da qui.|Apareça. Comece aqui.|Kom langs. Begin hier.
Come home to this.|Vuelve a casa a esto.|Rentrez retrouver ça.|Dafür kommt man gern heim.|Torna a casa da questo.|Volte para casa para isto.|Hier kom je voor thuis.
Open to page one.|Abre por la primera página.|Ouvrez à la première page.|Schlag die erste Seite auf.|Apri alla prima pagina.|Abra na primeira página.|Sla de eerste pagina open.
Start where you are.|Empieza donde estás.|Commencez là où vous en êtes.|Fang da an, wo du stehst.|Parti da dove sei.|Comece onde está.|Begin waar je bent.
Say it better.|Dilo mejor.|Dites-le mieux.|Sag es besser.|Dillo meglio.|Diga melhor.|Zeg het beter.
Close the books.|Cierra las cuentas.|Bouclez les comptes.|Schließ die Bücher ab.|Chiudi i conti.|Feche as contas.|Sluit de boeken.
Start with a clean page.|Empieza con una página en blanco.|Partez d’une page blanche.|Fang mit einer leeren Seite an.|Parti da una pagina bianca.|Comece com uma página em branco.|Begin met een schone pagina.
Give the wall something to say.|Dale algo que decir a la pared.|Donnez la parole au mur.|Gib der Wand etwas zu sagen.|Dai qualcosa da dire alla parete.|Dê à parede algo para dizer.|Geef de muur iets te zeggen.
Playtime starts here.|Aquí empieza el juego.|Ici, on joue.|Hier beginnt das Spielen.|Qui si comincia a giocare.|A brincadeira começa aqui.|Hier begint het spelen.
Open it up.|Ábrelo.|Ouvrez-le.|Mach es auf.|Aprilo.|Abra.|Maak het open.
{}, made for {}.|{}, para {}.|{}, pour {}.|{}, gemacht für {}.|{}, per {}.|{}, para {}.|{}, gemaakt voor {}.
Meet {}.|Conoce {}.|Découvrez {}.|Das ist {}.|Scopri {}.|Conheça {}.|Dit is {}.
{}, and more inside.|{} y más dentro.|{}, et plus encore.|{} und noch mehr.|{} e altro ancora.|{} e mais.|{}, en nog meer.
Total so far:|Total por ahora:|Total pour l’instant :|Bisherige Summe:|Totale finora:|Total até agora:|Totaal tot nu toe:
Total:|Total:|Total :|Summe:|Totale:|Total:|Totaal:
Book now|Reservar|Réserver|Jetzt buchen|Prenota ora|Reservar|Nu boeken
Book|Reservar|Réserver|Buchen|Prenota|Reservar|Boeken
Book here: {}|Reserva aquí: {}|Réservez ici : {}|Hier buchen: {}|Prenota qui: {}|Reserve aqui: {}|Boek hier: {}
Email {} to book.|Escribe a {} para reservar.|Écrivez à {} pour réserver.|Zum Buchen eine E-Mail an {}.|Scrivi a {} per prenotare.|Escreva para {} para reservar.|Mail naar {} om te boeken.
Bookings opening soon|Reservas muy pronto|Réservations bientôt ouvertes|Buchungen bald möglich|Prenotazioni presto aperte|Reservas em breve|Binnenkort te boeken
Bookings opening soon.|Reservas muy pronto.|Réservations bientôt ouvertes.|Buchungen bald möglich.|Prenotazioni presto aperte.|Reservas em breve.|Binnenkort te boeken.
Scan to book|Escanea para reservar|Scannez pour réserver|Zum Buchen scannen|Scansiona per prenotare|Digitalize para reservar|Scan om te boeken
Scan to book {}|Escanea para reservar {}|Scannez pour réserver {}|Scannen und {} buchen|Scansiona per prenotare {}|Digitalize para reservar {}|Scan om {} te boeken
Session options|Opciones de la sesión|Options de la séance|Optionen für den Termin|Opzioni della sessione|Opções da sessão|Opties voor de sessie
Who you will meet|Quién te atenderá|Qui vous accueille|Wen du triffst|Chi incontrerai|Quem vai encontrar|Wie je ontmoet
How your session works|Cómo es la sesión|Comment se passe la séance|So läuft dein Termin ab|Come si svolge la sessione|Como funciona a sessão|Zo verloopt je sessie
How it works after you book:|Qué pasa después de reservar:|Ce qui se passe après la réservation :|So geht es nach der Buchung weiter:|Cosa succede dopo la prenotazione:|O que acontece depois de reservar:|Zo gaat het na het boeken:
How it works: {}|Cómo funciona: {}|Comment ça marche : {}|So funktioniert es: {}|Come funziona: {}|Como funciona: {}|Zo werkt het: {}
Booking request: {}|Solicitud de reserva: {}|Demande de réservation : {}|Buchungsanfrage: {}|Richiesta di prenotazione: {}|Pedido de reserva: {}|Boekingsaanvraag: {}
Booking request for {}|Solicitud de reserva para {}|Demande de réservation pour {}|Buchungsanfrage für {}|Richiesta di prenotazione per {}|Pedido de reserva para {}|Boekingsaanvraag voor {}
I will send you the link when bookings open.|Te enviaré el enlace cuando se abran las reservas.|Je vous enverrai le lien à l’ouverture des réservations.|Ich schicke dir den Link, sobald man buchen kann.|Ti mando il link quando aprono le prenotazioni.|Envio-lhe o link quando abrirem as reservas.|Ik stuur je de link zodra je kunt boeken.
Who would enjoy this?|¿A quién le gustaría esto?|À qui cela plairait-il ?|Wem würde das gefallen?|A chi piacerebbe?|Quem gostaria disto?|Wie zou dit leuk vinden?
Who would enjoy {}? Tell me below.|¿A quién le gustaría {}? Cuéntamelo abajo.|À qui plairait {} ? Dites-le-moi en commentaire.|Wem würde {} gefallen? Schreib es unten.|A chi piacerebbe {}? Scrivimelo sotto.|Quem gostaria de {}? Diga-me abaixo.|Wie zou {} leuk vinden? Laat het hieronder weten.
If you know someone who would like {}, please send this to them. It helps a small business more than you think.|Si conoces a alguien a quien le gustaría, envíale esto: {}. A un negocio pequeño le ayuda más de lo que crees.|Si vous connaissez quelqu’un à qui cela plairait, envoyez-lui ceci : {}. Cela aide une petite entreprise plus que vous ne le pensez.|Kennst du jemanden, dem das gefallen würde? Schick es weiter: {}. Das hilft einem kleinen Betrieb mehr, als du denkst.|Se conosci qualcuno a cui piacerebbe, mandagli questo: {}. Aiuta una piccola attività più di quanto pensi.|Se conhece alguém que gostaria, envie-lhe isto: {}. Ajuda um pequeno negócio mais do que imagina.|Ken je iemand die dit leuk zou vinden? Stuur het door: {}. Het helpt een klein bedrijf meer dan je denkt.
A question about your booking? Write to {}.|¿Alguna pregunta sobre tu reserva? Escribe a {}.|Une question sur votre réservation ? Écrivez à {}.|Eine Frage zu deiner Buchung? Schreib an {}.|Una domanda sulla prenotazione? Scrivi a {}.|Alguma pergunta sobre a reserva? Escreva para {}.|Een vraag over je boeking? Schrijf naar {}.
A question about your booking? Tell us and we will help.|¿Alguna pregunta sobre tu reserva? Dínoslo y te ayudamos.|Une question sur votre réservation ? Dites-le-nous et nous vous aiderons.|Eine Frage zu deiner Buchung? Sag uns Bescheid, wir helfen.|Una domanda sulla prenotazione? Diccelo e ti aiutiamo.|Alguma pergunta sobre a reserva? Diga-nos e ajudamos.|Een vraag over je boeking? Laat het weten en we helpen je.
Our services|Nuestros servicios|Nos services|Unsere Leistungen|I nostri servizi|Os nossos serviços|Onze diensten
Explore our services|Descubre nuestros servicios|Découvrez nos services|Unsere Leistungen entdecken|Scopri i nostri servizi|Conheça os nossos serviços|Bekijk onze diensten
What we offer|Lo que ofrecemos|Ce que nous proposons|Was wir anbieten|Cosa offriamo|O que oferecemos|Wat we aanbieden
Everything I offer right now:|Todo lo que ofrezco ahora:|Tout ce que je propose en ce moment :|Alles, was ich gerade anbiete:|Tutto quello che offro ora:|Tudo o que ofereço agora:|Alles wat ik nu aanbied:
I also offer:|También ofrezco:|Je propose aussi :|Ich biete auch an:|Offro anche:|Também ofereço:|Ik bied ook aan:
Your booking|Tu reserva|Votre réservation|Deine Buchung|La tua prenotazione|A sua reserva|Je boeking
See my booking|Ver mi reserva|Voir ma réservation|Buchung ansehen|Vedi la prenotazione|Ver a minha reserva|Mijn boeking
I would like:|Me gustaría:|Je voudrais :|Ich möchte gern:|Vorrei:|Gostaria de:|Ik wil graag:
Email this request|Enviar esta solicitud por correo|Envoyer cette demande par e-mail|Diese Anfrage per E-Mail senden|Invia questa richiesta per e-mail|Enviar este pedido por e-mail|Deze aanvraag mailen
Copy the request|Copiar la solicitud|Copier la demande|Anfrage kopieren|Copia la richiesta|Copiar o pedido|Aanvraag kopiëren
Add {} to your booking|Añadir {} a tu reserva|Ajouter {} à votre réservation|{} zur Buchung hinzufügen|Aggiungi {} alla prenotazione|Adicionar {} à sua reserva|{} aan je boeking toevoegen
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
 text=serviceText(d,text);
 const line=dictionary.get(text)?.[languages.findIndex(l=>l[0]===languageOf(d))]||text;
 return line.split('{}').map((part,i)=>part+(i<line.split('{}').length-1?values[i]??'':'')).join('')
}
// "a, b and c" with the page's own "and". Spanish changes it before an i sound. German keeps its capitals.
function listing(d,items){
 const lang=languageOf(d);if(lang==='en')return sentence(items);
 const low=x=>inline(d,x),last=items.length>1?low(items.at(-1)):'',and={es:/^h?i(?![aeou])/i.test(last)?'e':'y',fr:'et',de:'und',it:'e',pt:'e',nl:'en'}[lang];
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
// How a product reads inside a sentence. German keeps its capitals.
const inline=(d,s)=>languageOf(d)==='de'?s:lowerFirst(s);
$('language').replaceChildren(...languages.map(([id,name])=>new Option(name,id)));
