'use strict';
const D = window.DATEN, $ = s => document.querySelector(s);
// Niederlaendisch: Texte ohne eigene Uebersetzung (Bewertungen, Reisen, Galerie) fallen auf Englisch zurueck
const nlFb = o => { if (!o || typeof o !== 'object') return; if (!Array.isArray(o) && o.en !== undefined && o.nl === undefined && (typeof o.en === 'string' || Array.isArray(o.en))) o.nl = o.en; for (const k in o) nlFb(o[k]); };
if (window.NL_TEXTE) for (const [pfad, w] of Object.entries(window.NL_TEXTE)) { let n = D; const t = pfad.split('.'); for (const s of t) n = n && n[s]; if (n && typeof n === 'object') n.nl = w; }
nlFb(D);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const laden = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const merken = (k, v) => localStorage.setItem(k, JSON.stringify(v));
let lang = (['de', 'fr', 'en', 'nl'].includes(new URLSearchParams(location.search).get('lang')) ? new URLSearchParams(location.search).get('lang') : laden('bv-lang', (() => {
  // Noch keine eigene Wahl: Sprache nach Land raten (Zeitzone des Geraets), sonst nach Browsersprache
  try {
    const z = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (z === 'Europe/Amsterdam') return 'nl';
    if (z === 'Europe/Luxembourg') return 'fr';
    if (z === 'Europe/Berlin' || z === 'Europe/Busingen') return 'de';
    const b = (navigator.language || '').slice(0, 2).toLowerCase();
    if (['de', 'fr', 'en', 'nl'].includes(b)) return b;
    if (b === 'lb') return 'fr';
  } catch {}
  return 'de';
})()));
let filter = { q: '', kind: '', country: '', min: 0, sort: 'neu' };
let liste = laden('bv-liste', {});
let daumen = laden('bv-daumen', {});
let gesehen = laden('bv-gesehen', []);
let standort = null;
let wahl = { kind: 'restaurant', country: '', min: 8 };

const T = {
  de: { wofeld:'Ort oder Restaurant eingeben', suchen:'Suchen', kat100:'Ohne Stern: Abendmenü ab 100 €', kat50:'Ohne Stern: Abendmenü 40–99 €', vonab:'ab ', ungefaehr:'Kartenpunkt nur ungefähr (Ortsmitte)', laden_alle:'Alle Restaurants dieses Ortes laden', laedt:'Wird geladen …', geladen:'weitere Restaurants geladen', ladefehler:'Laden nicht möglich. Bitte später noch einmal.', uneingeordnet:'Noch nicht eingeordnet (Küche und Preis unbekannt)', ortshinweis:'Ort ins Suchfeld schreiben oder Karte verschieben, dann laden. Die Anfrage geht an OpenStreetMap.', pmelden:'Menüpreis melden', pfrage:'Was kostete das Menü pro Person, ohne Wein? (Euro)', pdanke:'Danke! Der Preis erscheint, sobald der Club ihn geprüft hat.', pfehler:'Das hat nicht geklappt. Bitte später noch einmal.', gast_q:'Gäste, vom Club geprüft', schaetz:'Geschätzt: Menü wahrscheinlich ab 100 € (Michelin-Stern, nicht geprüft)', gesamt:'Insgesamt, die nächsten zuerst', getestetKurz:'Von uns getestet', aus:'aus', wenige:'noch wenige Stimmen', gaeste:'Gäste', gast:'Gast', keineGaeste:'noch keine Gästebewertung', preisUnbekannt:'Preis beim Restaurant erfragen', anonym:'Deine Stimme wird anonym mitgezählt.', nurUnsere:'Von bonsvivants.lu getestet', daumenregel:'Der Daumen passt zur Note: ab 7 👍, unter 5 👎, dazwischen keiner.', besucherT:'Besucher', stimme:'Bewertung', stimmen:'Bewertungen', keineStimme:'Besucher: noch keine Bewertung (0)', umkreis:'Im Umkreis von 40 km', nurPreise:'Preiskategorien enthalten bekannte und geschätzte Preise.', alleZeigen:'Alle Restaurants zeigen', mehr:'Mehr anzeigen', ueber100:'Menü ab 100 €', schaetz50:'Geschätzt: gehobenes Menü, etwa 50 bis 99 € (nicht geprüft)', bis99:'Menü 50 bis 99 €', bis50:'Menü 30 bis 50 €', auf:'Geöffnet', zu:'Geschlossen', schliesst:'schließt um', oeffnet:'öffnet um', zeitUnbekannt:'Öffnungszeiten unbekannt', fehlt:'Dein Restaurant fehlt?', gmaps:'Mehr in Google Maps suchen', melden:'Restaurant melden', art_menu:'Menü ohne Wein', art_gericht:'Gericht', art_haupt:'À la carte, Hauptgerichte', art_person:'Pro Person ungefähr', pquelle:'Preisquelle', pgewaehr:'Preise ohne Gewähr.', home:'Start', eigene:'Eure eigene Note', zeichen:'Von bonsvivants.lu getestet', nicht:'Nicht von uns geprüft', frage:'Was suchst du?', michelin:'Restaurants mit Michelin-Stern', fine:'Fine Dining weltweit', getestet:'Von uns getestet', ab100:'Menü ab 100 €', p50:'Menü 50 bis 99 €', p29:'Menü 29 bis 49 €', ohne:'ohne Weinbegleitung', allesE:'Unsere Tests, Hotels, Kultur', keinPreis:'Für diese Preisstufe sind noch keine Preise eingetragen.', anrufen:'Anrufen', res:'Reservieren', liste:'Liste', mapT:'Karte', stadtwahl:'Stadt wählen', fdsuche:'Name oder Ort suchen', quelle:'Daten: © OpenStreetMap-Mitwirkende (ODbL) und Wikidata (CC0). Angaben ohne Gewähr, die Liste ist nicht vollständig.', mitte:'Entfernungen: geschätzte Strecke mit dem Auto ab der Kartenmitte bzw. dem gewählten Ort.', stern:'Michelin-Stern laut OpenStreetMap', nah:'In meiner Nähe', wohin:'Wo essen wir heute Abend?', reisen:'Reisen', neubadge:'Neu', orten:'Meinen Standort verwenden', oder:'Oder von einer Stadt aus', privat:'Dein Standort bleibt auf diesem Gerät.', fehler:'Standort nicht verfügbar. Wähle eine Stadt.', luft:'Luftlinie', was:'Was?', wo:'Wo?', wie:'Wie gut?', zeig:'Vorschlag zeigen', anders:'Anderer Vorschlag', route:'Route', routeAll:'Ganze Route öffnen', tag:'Tag', stadtT:'Die Stadt', kulturT:'Kultur', hotelT:'Das Hotel', restoT:'Das Restaurant', urteilT:'Das Urteil', progT:'Unsere Reiseempfehlung', tippT:'Unser Tipp', hoch:'Gefällt mir', runter:'Nicht so', start:'Entdecken', karte:'Karte', merk:'Merkliste', vor:'Vorschlagen', suche:'Name oder Stadt suchen', alle:'Alle', restaurant:'Restaurants', hotel:'Hotels', experience:'Kultur & Events', laender:'Alle Länder', ab:'Jede Note', abx:'Note ab ', neu:'Reihenfolge wie auf der Webseite', best:'Beste Note zuerst', az:'A bis Z', nichts:'Nichts gefunden.', will:'Da will ich hin', war:'Da war ich', route:'Route', web:'Webseite', menu:'Speisekarte', teilen:'Teilen', kopiert:'Link kopiert', aspekte:['Küche','Service','Wein','Ambiente & Raum','Emotionale Wirkung'], bewerten:'Auch dort gewesen? Eure Bewertung', name:'Vorname', mail:'E-Mail (wird nicht veröffentlicht)', note:'Eure Note', wann:'Wann wart ihr dort?', text:'Eure Erfahrung', ok:'Ich war dort und bin einverstanden, dass Vorname, Note und Text nach Prüfung veröffentlicht werden können.', senden:'Senden', test:'Vorschau: Es wurde nichts gesendet. Später geht die Bewertung zuerst an den Club zur Prüfung.', tipp:'Welchen Ort sollen wir testen?', ort:'Name des Ortes', stadt:'Stadt', warum:'Warum?', waehlen:'Wählen', leer:'Noch leer. Tippt bei einem Ort auf „Da will ich hin“ oder „Da war ich“.', tippland:'Tippt ein dunkles Land an.', zurueck:'Zurück', siegel:'Siegel von bonsvivants.lu' },
  fr: { wofeld:'Lieu ou restaurant', suchen:'Chercher', kat100:'Sans étoile : menu du soir dès 100 €', kat50:'Sans étoile : menu du soir 40–99 €', vonab:'dès ', ungefaehr:'Position approximative (centre de la localité)', laden_alle:'Charger tous les restaurants de ce lieu', laedt:'Chargement …', geladen:'restaurants supplémentaires chargés', ladefehler:'Chargement impossible. Réessayez plus tard.', uneingeordnet:'Pas encore classé (cuisine et prix inconnus)', ortshinweis:'Saisissez un lieu ou déplacez la carte, puis chargez. La demande est envoyée à OpenStreetMap.', pmelden:'Signaler le prix du menu', pfrage:'Prix du menu par personne, sans les vins ? (euros)', pdanke:'Merci ! Le prix apparaîtra après vérification par le club.', pfehler:'Envoi impossible. Réessayez plus tard.', gast_q:'visiteurs, vérifié par le club', schaetz:'Estimation : menu probablement dès 100 € (étoile Michelin, non vérifié)', gesamt:'Au total, les plus proches d’abord', getestetKurz:'Testés par nous', aus:'sur', wenige:'encore peu d’avis', gaeste:'hôtes', gast:'hôte', keineGaeste:'pas encore d’avis', preisUnbekannt:'Prix à demander au restaurant', anonym:'Votre vote est compté anonymement.', nurUnsere:'Testés par bonsvivants.lu', daumenregel:'Le pouce suit la note : dès 7 👍, sous 5 👎, entre les deux aucun.', besucherT:'Visiteurs', stimme:'avis', stimmen:'avis', keineStimme:'Visiteurs : pas encore d’avis (0)', umkreis:'Dans un rayon de 40 km', nurPreise:'Les catégories mêlent prix connus et estimations.', alleZeigen:'Voir tous les restaurants', mehr:'Voir plus', ueber100:'Menu dès 100 €', schaetz50:'Estimation : menu gastronomique, environ 50 à 99 € (non vérifié)', bis99:'Menu de 50 à 99 €', bis50:'Menu de 30 à 50 €', auf:'Ouvert', zu:'Fermé', schliesst:'ferme à', oeffnet:'ouvre à', zeitUnbekannt:'Horaires inconnus', fehlt:'Il manque votre restaurant ?', gmaps:'Chercher sur Google Maps', melden:'Signaler un restaurant', art_menu:'Menu sans vins', art_gericht:'Plat', art_haupt:'À la carte, plats', art_person:'Environ par personne', pquelle:'Source du prix', pgewaehr:'Prix indicatifs.', home:'Accueil', eigene:'Votre propre note', zeichen:'Testé par bonsvivants.lu', nicht:'Non vérifié par nous', frage:'Que cherchez-vous ?', michelin:'Restaurants étoilés Michelin', fine:'Gastronomie dans le monde', getestet:'Testés par nous', ab100:'Menu dès 100 €', p50:'Menu de 50 à 99 €', p29:'Menu de 29 à 49 €', ohne:'sans accord vins', allesE:'Nos tests, hôtels, culture', keinPreis:'Aucun prix encore saisi pour cette catégorie.', anrufen:'Appeler', res:'Réserver', liste:'Liste', mapT:'Carte', stadtwahl:'Choisir une ville', fdsuche:'Chercher un nom ou un lieu', quelle:'Données : © les contributeurs d’OpenStreetMap (ODbL) et Wikidata (CC0). Sans garantie, liste non exhaustive.', mitte:'Distances : trajet estimé en voiture depuis le centre de la carte ou le lieu choisi.', stern:'Étoile Michelin selon OpenStreetMap', nah:'Près de moi', wohin:'Où manger ce soir ?', reisen:'Voyages', neubadge:'Nouveau', orten:'Utiliser ma position', oder:'Ou à partir d’une ville', privat:'Votre position reste sur cet appareil.', fehler:'Position indisponible. Choisissez une ville.', luft:'à vol d’oiseau', was:'Quoi ?', wo:'Où ?', wie:'Quel niveau ?', zeig:'Proposer', anders:'Autre proposition', routeAll:'Ouvrir tout l’itinéraire', tag:'Jour', stadtT:'La Ville', kulturT:'Culture', hotelT:'L’Hôtel', restoT:'Le Restaurant', urteilT:'Le Verdict', progT:'Notre itinéraire conseillé', tippT:'Notre conseil', hoch:'J’aime', runter:'Pas trop', start:'Découvrir', karte:'Carte', merk:'Ma liste', vor:'Proposer', suche:'Chercher un nom ou une ville', alle:'Tout', restaurant:'Restaurants', hotel:'Hôtels', experience:'Culture', laender:'Tous les pays', ab:'Toutes les notes', abx:'Note dès ', neu:'Ordre du site', best:'Meilleures notes', az:'A à Z', nichts:'Aucun résultat.', will:'J’aimerais y aller', war:'J’y suis allé', route:'Itinéraire', web:'Site web', menu:'Carte du restaurant', teilen:'Partager', kopiert:'Lien copié', aspekte:['Cuisine','Service','Vins','Cadre & ambiance','Émotion'], bewerten:'Vous y êtes allé ? Votre avis', name:'Prénom', mail:'E-mail (non publié)', note:'Votre note', wann:'Quand y étiez-vous ?', text:'Votre expérience', ok:'J’ai visité ce lieu et j’accepte que prénom, note et texte soient publiés après vérification.', senden:'Envoyer', test:'Aperçu : rien n’a été envoyé. Plus tard, l’avis sera d’abord vérifié par le club.', tipp:'Quelle adresse devons-nous tester ?', ort:'Nom du lieu', stadt:'Ville', warum:'Pourquoi ?', waehlen:'Choisir', leer:'Encore vide.', tippland:'Touchez un pays foncé.', zurueck:'Retour', siegel:'Sceau de bonsvivants.lu' },
  en: { wofeld:'Place or restaurant', suchen:'Search', kat100:'No star: dinner menu from 100 €', kat50:'No star: dinner menu 40–99 €', vonab:'from ', ungefaehr:'Map point approximate (town centre)', laden_alle:'Load all restaurants of this place', laedt:'Loading …', geladen:'more restaurants loaded', ladefehler:'Loading failed. Please try again later.', uneingeordnet:'Not classified yet (cuisine and price unknown)', ortshinweis:'Type a place or move the map, then load. The request goes to OpenStreetMap.', pmelden:'Report the menu price', pfrage:'Menu price per person, without wine? (euros)', pdanke:'Thank you! The price appears once the club has checked it.', pfehler:'That did not work. Please try again later.', gast_q:'guests, checked by the club', schaetz:'Estimate: menu probably from €100 (Michelin star, not checked)', gesamt:'In total, nearest first', getestetKurz:'Tested by us', aus:'from', wenige:'only a few votes so far', gaeste:'guests', gast:'guest', keineGaeste:'no guest ratings yet', preisUnbekannt:'Ask the restaurant for prices', anonym:'Your vote is counted anonymously.', nurUnsere:'Tested by bonsvivants.lu', daumenregel:'The thumb follows the score: 7 and up 👍, below 5 👎, in between none.', besucherT:'Visitors', stimme:'rating', stimmen:'ratings', keineStimme:'Visitors: no ratings yet (0)', umkreis:'Within 40 km', nurPreise:'Price categories include known and estimated prices.', alleZeigen:'Show all restaurants', mehr:'Show more', ueber100:'Menu from €100', schaetz50:'Estimate: gourmet menu, about €50 to €99 (not checked)', bis99:'Menu €50 to €99', bis50:'Menu €30 to €50', auf:'Open', zu:'Closed', schliesst:'closes at', oeffnet:'opens at', zeitUnbekannt:'Opening hours unknown', fehlt:'Is your restaurant missing?', gmaps:'Search on Google Maps', melden:'Report a restaurant', art_menu:'Set menu without wine', art_gericht:'Dish', art_haupt:'À la carte, mains', art_person:'About per person', pquelle:'Price source', pgewaehr:'Prices without guarantee.', home:'Home', eigene:'Your own score', zeichen:'Tested by bonsvivants.lu', nicht:'Not checked by us', frage:'What are you looking for?', michelin:'Michelin-starred restaurants', fine:'Fine dining worldwide', getestet:'Tested by us', ab100:'Menu from €100', p50:'Menu €50 to €99', p29:'Menu €29 to €49', ohne:'without wine pairing', allesE:'Our tests, hotels, culture', keinPreis:'No prices entered for this level yet.', anrufen:'Call', res:'Book', liste:'List', mapT:'Map', stadtwahl:'Choose a city', fdsuche:'Search name or place', quelle:'Data: © OpenStreetMap contributors (ODbL) and Wikidata (CC0). No guarantee, the list is not complete.', mitte:'Distances: estimated driving distance from the map centre or the chosen place.', stern:'Michelin star according to OpenStreetMap', nah:'Near me', wohin:'Where for dinner tonight?', reisen:'Journeys', neubadge:'New', orten:'Use my location', oder:'Or start from a city', privat:'Your location stays on this device.', fehler:'Location unavailable. Pick a city.', luft:'as the crow flies', was:'What?', wo:'Where?', wie:'How good?', zeig:'Show a suggestion', anders:'Another one', routeAll:'Open the whole route', tag:'Day', stadtT:'The City', kulturT:'Culture', hotelT:'The Hotel', restoT:'The Restaurant', urteilT:'The Verdict', progT:'Our recommended itinerary', tippT:'Our tip', hoch:'Like', runter:'Not for me', start:'Discover', karte:'Map', merk:'My list', vor:'Suggest', suche:'Search name or city', alle:'All', restaurant:'Restaurants', hotel:'Hotels', experience:'Culture', laender:'All countries', ab:'Any score', abx:'Score from ', neu:'Website order', best:'Highest score', az:'A to Z', nichts:'Nothing found.', will:'Want to go', war:'Been there', route:'Directions', web:'Website', menu:'Menu', teilen:'Share', kopiert:'Link copied', aspekte:['Cuisine','Service','Wine','Ambience & space','Emotional resonance'], bewerten:'Been there? Your rating', name:'First name', mail:'Email (not published)', note:'Your score', wann:'When did you visit?', text:'Your experience', ok:'I visited this place and agree that first name, score and text may be published after review.', senden:'Send', test:'Preview: nothing was sent. Later the rating goes to the club for review first.', tipp:'Which place should we test?', ort:'Name of the place', stadt:'City', warum:'Why?', waehlen:'Choose', leer:'Still empty.', tippland:'Tap a dark country.', zurueck:'Back', siegel:'bonsvivants.lu seal' }, nl: { wofeld:'Plaats of restaurant', suchen:'Zoeken', kat100:'Geen ster: dinermenu vanaf 100 €', kat50:'Geen ster: dinermenu 40–99 €', vonab:'vanaf ', ungefaehr:'Kaartpunt bij benadering (centrum)', laden_alle:'Alle restaurants van deze plaats laden', laedt:'Laden …', geladen:'extra restaurants geladen', ladefehler:'Laden mislukt. Probeer het later opnieuw.', uneingeordnet:'Nog niet ingedeeld (keuken en prijs onbekend)', ortshinweis:'Typ een plaats of verschuif de kaart en laad dan. De aanvraag gaat naar OpenStreetMap.', pmelden:'Menuprijs doorgeven', pfrage:'Menuprijs per persoon, zonder wijn? (euro)', pdanke:'Bedankt! De prijs verschijnt zodra de club hem heeft gecontroleerd.', pfehler:'Dat is niet gelukt. Probeer het later opnieuw.', gast_q:'gasten, gecontroleerd door de club', schaetz:'Schatting: menu waarschijnlijk vanaf €100 (Michelin-ster, niet gecontroleerd)', gesamt:'In totaal, dichtstbijzijnde eerst', getestetKurz:'Door ons getest', aus:'van', wenige:'nog maar weinig stemmen', gaeste:'gasten', gast:'gast', keineGaeste:'nog geen gastbeoordelingen', preisUnbekannt:'Vraag het restaurant naar de prijzen', anonym:'Je stem wordt anoniem geteld.', nurUnsere:'Getest door bonsvivants.lu', daumenregel:'De duim volgt de score: vanaf 7 👍, onder 5 👎, daartussen geen.', besucherT:'Bezoekers', stimme:'beoordeling', stimmen:'beoordelingen', keineStimme:'Bezoekers: nog geen beoordelingen (0)', umkreis:'Binnen 40 km', nurPreise:'Prijscategorieën omvatten bekende en geschatte prijzen.', alleZeigen:'Alle restaurants tonen', mehr:'Meer tonen', ueber100:'Menu vanaf €100', schaetz50:'Schatting: gastronomisch menu, ongeveer €50 tot €99 (niet gecontroleerd)', bis99:'Menu €50 tot €99', bis50:'Menu €30 tot €50', auf:'Open', zu:'Gesloten', schliesst:'sluit om', oeffnet:'opent om', zeitUnbekannt:'Openingstijden onbekend', fehlt:'Ontbreekt jouw restaurant?', gmaps:'Zoeken op Google Maps', melden:'Een restaurant doorgeven', art_menu:'Menu zonder wijn', art_gericht:'Gerecht', art_haupt:'À la carte, hoofdgerechten', art_person:'Ongeveer per persoon', pquelle:'Prijsbron', pgewaehr:'Prijzen zonder garantie.', home:'Start', eigene:'Jouw eigen score', zeichen:'Getest door bonsvivants.lu', nicht:'Niet door ons gecontroleerd', frage:'Wat zoek je?', michelin:'Restaurants met Michelin-ster', fine:'Fine dining wereldwijd', getestet:'Door ons getest', ab100:'Menu vanaf €100', p50:'Menu €50 tot €99', p29:'Menu €29 tot €49', ohne:'zonder wijnarrangement', allesE:'Onze tests, hotels, cultuur', keinPreis:'Nog geen prijzen ingevoerd voor dit niveau.', anrufen:'Bellen', res:'Reserveren', liste:'Lijst', mapT:'Kaart', stadtwahl:'Kies een stad', fdsuche:'Zoek naam of plaats', quelle:'Gegevens: © OpenStreetMap-bijdragers (ODbL) en Wikidata (CC0). Zonder garantie, de lijst is niet volledig.', mitte:'Afstanden: geschatte rijafstand vanaf het kaartmidden of de gekozen plaats.', stern:'Michelin-ster volgens OpenStreetMap', nah:'In mijn buurt', wohin:'Waar eten we vanavond?', reisen:'Reizen', neubadge:'Nieuw', orten:'Mijn locatie gebruiken', oder:'Of begin bij een stad', privat:'Je locatie blijft op dit apparaat.', fehler:'Locatie niet beschikbaar. Kies een stad.', luft:'hemelsbreed', was:'Wat?', wo:'Waar?', wie:'Hoe goed?', zeig:'Een suggestie tonen', anders:'Nog een', routeAll:'De hele route openen', tag:'Dag', stadtT:'De stad', kulturT:'Cultuur', hotelT:'Het hotel', restoT:'Het restaurant', urteilT:'Het oordeel', progT:'Onze aanbevolen route', tippT:'Onze tip', hoch:'Leuk', runter:'Niets voor mij', start:'Ontdekken', karte:'Kaart', merk:'Mijn lijst', vor:'Voorstellen', suche:'Zoek naam of stad', alle:'Alle', restaurant:'Restaurants', hotel:'Hotels', experience:'Cultuur', laender:'Alle landen', ab:'Elke score', abx:'Score vanaf ', neu:'Volgorde van de website', best:'Hoogste score', az:'A tot Z', nichts:'Niets gevonden.', will:'Wil ik heen', war:'Geweest', route:'Route', web:'Website', menu:'Menu', teilen:'Delen', kopiert:'Link gekopieerd', aspekte:['Keuken','Service','Wijn','Sfeer & ruimte','Emotionele impact'], bewerten:'Geweest? Jouw beoordeling', name:'Voornaam', mail:'E-mail (niet gepubliceerd)', note:'Jouw score', wann:'Wanneer was je er?', text:'Jouw ervaring', ok:'Ik heb deze plek bezocht en ga ermee akkoord dat voornaam, score en tekst na controle worden gepubliceerd.', senden:'Versturen', test:'Voorbeeld: er is niets verzonden. Later gaat de beoordeling eerst ter controle naar de club.', tipp:'Welke plek moeten we testen?', ort:'Naam van de plek', stadt:'Stad', warum:'Waarom?', waehlen:'Kiezen', leer:'Nog leeg.', tippland:'Tik op een donker land.', zurueck:'Terug', siegel:'bonsvivants.lu-keurmerk' }
};
const LAND = { LU:{de:'Luxemburg',fr:'Luxembourg',en:'Luxembourg', nl: 'Luxemburg'}, FR:{de:'Frankreich',fr:'France',en:'France', nl: 'Frankrijk'}, BE:{de:'Belgien',fr:'Belgique',en:'Belgium', nl: 'België'}, NL:{de:'Niederlande',fr:'Pays-Bas',en:'Netherlands', nl: 'Nederland'}, IT:{de:'Italien',fr:'Italie',en:'Italy', nl: 'Italië'}, DE:{de:'Deutschland',fr:'Allemagne',en:'Germany', nl: 'Duitsland'}, GR:{de:'Griechenland',fr:'Grèce',en:'Greece', nl: 'Griekenland'} };
const FR_ORT = { Ghent:'Gand', Venice:'Venise', Thessaloniki:'Thessalonique', Rome:'Rome', 'Private tour with Carine':'Visite privée avec Carine' };
const t = () => T[lang];
const ORT_ZUSATZ = { Antwerp: ['Antwerpen', 'Anvers'], Brussels: ['Brüssel', 'Bruxelles'], Gent: ['Gent', 'Gand'], Ixelles: ['Ixelles', 'Ixelles'], Cologne: ['Köln', 'Cologne'] };
const ort = s => ORT_ZUSATZ[s] ? (lang === 'de' ? ORT_ZUSATZ[s][0] : lang === 'fr' ? ORT_ZUSATZ[s][1] : s) : lang === 'de' ? (D.orte[s] || s) : lang === 'fr' ? (FR_ORT[s] || s) : s;
const zahl = n => lang === 'de' || lang === 'nl' ? String(n).replace('.', ',') : String(n);

const kachel = r => `<a class="karte" href="#ort/${r.id}"><img src="img/${r.img}" alt="" loading="lazy"><div><h3>${esc(ort(r.name))}${r.neu && !gesehen.includes(r.id) ? ` <em class="neu">${t().neubadge}</em>` : ''}</h3><div class="leise">${esc(ort(r.city))}, ${esc(LAND[r.country][lang])}</div>${r.score == null ? '' : `<div class="note">${zahl(r.score)} / 10</div>`}${r.score == null ? '' : glas(r.id)}${preisText(r)}${marke(r)}${daumen[r.id] ? ` <span>${daumen[r.id] === 'hoch' ? '👍' : '👎'}</span>` : ''}</div></a>`;

function treffer() {
  const q = filter.q.toLowerCase();
  let l = D.items.filter(r => (!filter.kind || r.kind === filter.kind) && (!filter.country || r.country === filter.country)
    && (!filter.min || (r.score != null && r.score >= filter.min)) && (!q || `${r.name} ${r.city} ${ort(r.city)}`.toLowerCase().includes(q)));
  if (filter.sort === 'best') l = [...l].sort((a, b) => (b.score ?? -1) - (a.score ?? -1));
  if (filter.sort === 'az') l = [...l].sort((a, b) => a.name.localeCompare(b.name));
  return l;
}
const zeigeTreffer = () => { const l = treffer(); $('#treffer').innerHTML = l.length ? l.map(r => kachel(r) + kontakt(r)).join('') : `<p>${t().nichts}</p>`; };
const option = (v, s, jetzt) => `<option value="${v}"${String(v) === String(jetzt) ? ' selected' : ''}>${esc(s)}</option>`;

const ERLEBT = { de: 'Von uns erlebt', fr: 'V\u00e9cu par nous', en: 'Experienced by us', nl: 'Door ons ervaren' };
function start() {
  const x = t(), arten = ['restaurant', 'hotel', 'experience'];
  if (!arten.includes(filter.kind)) filter.kind = 'restaurant';
  filter.min = 0; filter.sort = 'neu';
  const da = D.items.filter(r => r.kind === filter.kind);
  const laender = Object.keys(LAND).map(c => [c, da.filter(r => r.country === c).length]).filter(l => l[1]);
  if (!laender.some(l => l[0] === filter.country)) filter.country = '';
  $('#seite').innerHTML = `<div class="chips">${arten.map(k => `<button class="chip${filter.kind === k ? ' an' : ''}" data-kind="${k}">${x[k]}</button>`).join('')}</div>
  <select id="country">${option('', `${x.laender} (${da.length})`, filter.country)}${laender.map(([c, n]) => option(c, `${LAND[c][lang]} (${n})`, filter.country)).join('')}</select>
  <input id="q" type="search" placeholder="${x.suche}" value="${esc(filter.q)}">
  <div id="treffer"></div>`;
  $('#q').oninput = e => { filter.q = e.target.value; zeigeTreffer(); };
  $('#country').onchange = e => { filter.country = e.target.value; zeigeTreffer(); };
  document.querySelectorAll('[data-kind]').forEach(b => b.onclick = () => { filter.kind = b.dataset.kind; zeige(); });
  zeigeTreffer();
}

function formular(felder) {
  return `<form>${felder}<button class="knopf voll" style="margin-top:12px">${t().senden}</button></form>`;
}
const feld = (label, art = 'text') => `<label>${label}${art === 'area' ? '<textarea rows="4" required maxlength="1500"></textarea>' : `<input type="${art}" required>`}</label>`;
function testSenden() {
  document.querySelectorAll('form:not(.kform)').forEach(f => f.onsubmit = e => { e.preventDefault(); f.innerHTML = `<div class="hinweis">${t().test}</div>`; });
}

function detail(id) {
  const r = D.items.find(i => i.id === id), x = t();
  if (!r) return start();
  const stand = liste[id] || '';
  if (!gesehen.includes(id)) { gesehen.push(id); merken('bv-gesehen', gesehen); }
  const route = r.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent((r.kind === 'experience' ? '' : r.name + ', ') + r.address)}` : '';
  const aussen = (url, s) => url ? `<a class="knopf" href="${esc(url)}" target="_blank" rel="noopener">${s}</a>` : '';
  $('#seite').innerHTML = `<a class="knopf" href="#" id="zurueckSeite">← ${x.zurueck}</a>
  <h1>${esc(ort(r.name))}</h1><div class="leise">${esc(ort(r.city))}, ${LAND[r.country][lang]}</div>
  <img class="foto" src="img/${r.img}" alt="">
  ${r.score == null ? '' : `<div class="leise">bonsvivants.lu</div><h2 class="note">${zahl(r.score)} / 10</h2>${r.score == null ? '' : glas(r.id)}`}${marke(r)}
  ${r.score == null ? '' : `<div class="reihe daumen">${[['hoch', '👍'], ['runter', '👎']].map(([w, z]) => `<button class="knopf${daumen[id] === w ? ' voll' : ''}" data-daumen="${w}" aria-label="${x[w]}" aria-pressed="${daumen[id] === w}">${z} ${x[w]}</button>`).join('')}</div>`}
  ${r.kind === 'restaurant' ? regler(id) : ''}
  ${r.score == null ? '' : '<p class="leise" id="daumenregel"></p>'}
  <div class="reihe">${['will', 'war'].map(s => `<button class="knopf${stand === s ? ' voll' : ''}" data-stand="${s}">${x[s]}</button>`).join('')}</div>
  ${kontakt(r)}
  <div class="reihe">${kontakt(r) ? '' : aussen(route, x.route)}${aussen(r.web, x.web)}${aussen(r.menu, x.menu)}<button class="knopf" id="teilen">${x.teilen}</button></div>
  ${r.preis ? `${preisText(r)}<div class="leise">${t().pquelle}: ${esc(r.preis.quelle)} (12/2026). ${t().pgewaehr}</div>` : ''}
  <p><b>${esc(r.short[lang])}</b></p>
  ${r.aspects ? r.aspects.map((n, i) => `<div class="aspekt"><span>${x.aspekte[i]}</span><b>${zahl(n)}</b></div>`).join('') : ''}
  ${r.text[lang].map(p => p.startsWith('## ') ? `<h3>${esc(p.slice(3))}</h3>` : `<p>${esc(p)}</p>`).join('')}
  ${r.gallery.map(g => `<figure><img class="foto" src="img/${g.img}" alt="" loading="lazy"><figcaption class="leise">${esc(g[lang])}</figcaption></figure>`).join('')}
  ${r.score == null ? '' : `<div class="box"><h3>${x.bewerten}</h3>${formular(feld(x.name) + feld(x.mail, 'email') + feld(x.wann) + feld(x.text, 'area') + `<label class="haken"><input type="checkbox" required><span>${x.ok}</span></label>`)}</div>`}`;
  $('#zurueckSeite').onclick = e => { e.preventDefault(); history.length > 1 ? history.back() : location.hash = ''; };
  document.querySelectorAll('[data-stand]').forEach(b => b.onclick = () => {
    if (liste[id] === b.dataset.stand) delete liste[id]; else liste[id] = b.dataset.stand;
    merken('bv-liste', liste);
    document.querySelectorAll('[data-stand]').forEach(k => k.classList.toggle('voll', liste[id] === k.dataset.stand));
  });
  document.querySelectorAll('[data-daumen]').forEach(b => b.onclick = () => {
    if (eigene[id] != null) return;
    daumenSetzen(id, daumen[id] === b.dataset.daumen ? null : b.dataset.daumen);
    daumenZeigen(id);
    stimmeSenden(id);
  });
  if (eigene[id] != null) daumenSetzen(id, passend(eigene[id]));
  daumenZeigen(id);
  $('#teilen').onclick = async () => {
    const url = `https://bonsvivants.lu/${lang}/${r.id}.html`;
    try { if (navigator.share) await navigator.share({ title: r.name, url }); else { await navigator.clipboard.writeText(url); $('#teilen').textContent = x.kopiert; } } catch {}
  };
  testSenden();
  reglerAn();
}

function merkliste() {
  const x = t();
  const teil = s => { const l = D.items.filter(r => liste[r.id] === s); return l.length ? `<h2>${x[s]}</h2>${l.map(kachel).join('')}` : ''; };
  $('#seite').innerHTML = teil('will') + teil('war') || `<p>${x.leer}</p>`;
  const alle = D.items.filter(r => liste[r.id] === 'will' || liste[r.id] === 'war');
  if (alle.length) {
    const kopf = { de: 'Meine Liste', fr: 'Ma liste', en: 'My list', nl: 'Mijn lijst' }[lang];
    const text = () => kopf + ' \u00b7 bonsvivants.lu\n\n' + ['will', 'war'].map(k => { const l = alle.filter(r => liste[r.id] === k); return l.length ? x[k] + ':\n' + l.map(r => '- ' + r.name + (r.city ? ', ' + ort(r.city) : '')).join('\n') : ''; }).filter(Boolean).join('\n\n') + '\n\nhttps://app.bonsvivants.lu';
    const knopf = document.createElement('button'); knopf.type = 'button'; knopf.className = 'knopf voll'; knopf.textContent = '\u2197 ' + x.teilen + ' \u00b7 ' + kopf;
    knopf.onclick = async () => { try { if (navigator.share) await navigator.share({ title: kopf, text: text() }); else { await navigator.clipboard.writeText(text()); knopf.textContent = x.kopiert; } } catch {} };
    $('#seite').appendChild(knopf);
  }
}
// Teilen-Knopf auf den Karten der Liste
document.addEventListener('click', async e => {
  const b = e.target.closest && e.target.closest('[data-teile]'); if (!b) return;
  const x = t(), titel = b.dataset.teile, url = b.dataset.teileurl;
  try { if (navigator.share) await navigator.share({ title: titel, text: titel, url }); else { await navigator.clipboard.writeText(titel + ' ' + url); b.textContent = x.kopiert; } } catch {}
});

// Nachrichten gehen ueber das E-Mail-Programm des Besuchers; die App speichert nichts
const CLUBMAIL = 'info@bonsvivants.lu';
const MAILTEXT = {
  de: { frage: 'Eine Frage oder eine Anregung?', schreibt: 'Schreibt uns, wir freuen uns.', knopf: 'Nachricht an bonsvivants.lu', haus: 'Ein Restaurant vorschlagen', hinweis: 'Dein E-Mail-Programm öffnet sich. Die Nachricht ist erst verschickt, wenn du dort auf Senden tippst.', klappt: 'Öffnet sich nichts? Schreib an', betreff: 'App: Frage oder Anregung', vorschlag: 'App: Restaurant-Vorschlag' },
  fr: { frage: 'Une question ou une suggestion ?', schreibt: 'Écrivez-nous, avec plaisir.', knopf: 'Message  bonsvivants.lu', haus: 'Proposer un restaurant', hinweis: 'Votre messagerie s’ouvre. Le message n’est envoyé que lorsque vous l’y envoyez.', klappt: 'Rien ne s’ouvre ? Écrivez à', betreff: 'Appli : question ou suggestion', vorschlag: 'Appli : proposition de restaurant' },
  en: { frage: 'A question or a suggestion?', schreibt: 'Write to us, we are happy to hear from you.', knopf: 'Message bonsvivants.lu', haus: 'Suggest a restaurant', hinweis: 'Your email app opens. The message is only sent once you send it there.', klappt: 'Nothing opens? Write to', betreff: 'App: question or suggestion', vorschlag: 'App: restaurant suggestion' }, nl: { frage: 'Een vraag of een suggestie?', schreibt: 'Schrijf ons, we horen graag van je.', knopf: 'Bericht aan bonsvivants.lu', haus: 'Een restaurant voorstellen', hinweis: 'Je e-mailapp wordt geopend. Het bericht wordt pas verzonden als je het daar verstuurt.', klappt: 'Opent er niets? Schrijf naar', betreff: 'App: vraag of suggestie', vorschlag: 'App: restaurantsuggestie' }
};
const mailHinweis = () => `<p class="leise">${MAILTEXT[lang].hinweis}<br>${MAILTEXT[lang].klappt} ${CLUBMAIL}</p>`;
function mailSenden(f) {
  f.insertAdjacentHTML('beforeend', mailHinweis());
  f.onsubmit = e => {
    e.preventDefault();
    const zeilen = [...f.querySelectorAll('label')].map(l => [l.firstChild.textContent.trim(), l.querySelector('input,textarea').value.trim()]).filter(z => z[1]).map(z => `${z[0]}: ${z[1]}`);
    location.href = `mailto:${CLUBMAIL}?subject=${encodeURIComponent(MAILTEXT[lang].vorschlag)}&body=${encodeURIComponent(zeilen.join('\n'))}`;
  };
}
function vorschlag() {
  const x = t(), m = MAILTEXT[lang];
  $('#seite').innerHTML = `<h2>${x.tipp}</h2><div class="box"><h3>${m.frage}</h3><p>${m.schreibt}</p><div class="reihe"><a class="knopf voll" href="mailto:${CLUBMAIL}?subject=${encodeURIComponent(m.betreff)}">✉ ${m.knopf}</a></div>${mailHinweis()}</div>
  <h3>${m.haus}</h3>${formular(feld(x.ort) + feld(x.stadt) + feld(x.warum, 'area') + feld(x.name))}`;
  mailSenden($('#seite form'));
}

// Strecke mit dem Auto: Luftlinie mal 1,3 (Umwege der Strassen), solange keine echte Routenberechnung verwendet wird
const autoKm = luft => luft * 1.3;
function entfernung(a, b) {
  const g = Math.PI / 180, h = Math.sin((b[0] - a[0]) * g / 2) ** 2 + Math.cos(a[0] * g) * Math.cos(b[0] * g) * Math.sin((b[1] - a[1]) * g / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}
const reiseName = j => j.id === 'reise-gent' ? (lang === 'de' || lang === 'nl' ? 'Gent' : lang === 'fr' ? 'Gand' : 'Ghent') : lang === 'fr' && j.name === 'Rome' ? 'Rome' : ort(j.name);
// Kontakt der Haeuser auf den Reiseseiten (von den eigenen Webseiten der Haeuser)
const KONTAKT = {
  'de-goedheyd': ['+31302468472', '+31 30 246 84 72', 'info@degoedheyd.nl'],
  'silk-road': ['+31307859706', '+31 30 785 97 06', 'Utrecht@silkroad.nl'],
  'court-hotel': ['+31302330033', '+31 30 233 00 33', 'Welcome@Courthotel.nl'],
  'pipero': ['+390668139022', '+39 06 6813 9022', 'info@piperoroma.it'],
  'da-pancrazio': ['+39066861246', '+39 06 686 1246', 'ristorantepancrazio@gmail.com'],
  'hotel-ponte-sisto': ['+39066863100', '+39 06 686 3100', 'info@hotelpontesisto.it'],
  'aux-armes-de-colmar': ['+33389414623', '+33 3 89 41 46 23', ''],
  'allegro-moderato': ['+3292332332', '+32 9 233 23 32', 'info@allegromoderato.be'],
  'nh-collection-ghent': ['+3292333331', '+32 9 233 33 31', 'nhcollectiongent@nh-hotels.com'],
  'le-violon-dingres': ['+33388313950', '+33 3 88 31 39 50', 'rviolondingres@gmail.com'],
  'hotel-gutenberg': ['+33388321715', '+33 3 88 32 17 15', 'info@hotel-gutenberg.com'],
  'hotel-maison-turenne': ['+33389215858', '+33 3 89 21 58 58', 'infos@maisonturenne.com'],
  'al-grill': ['+390418228534', '+39 041 822 8534', ''],
  'schloss-niederweis': ['+4965689696450', '+49 6568 9696 450', 'kontakt@schloss-niederweis.de'],
  'tante-anna': ['+49211131163', '+49 211 13 11 63', ''],
  'derriere': ['+33387662363', '+33 3 87 66 23 63', 'infos@restaurant-derriere.com'],
  'le-vfour': ['+33383324948', '+33 3 83 32 49 48', ''],
  'loupino': ['+302310535707', '+30 2310 535707', ''],
  'la-baita': ['+32467016202', '+32 467 01 62 02', 'info@ristorantelabaita.be'],
  'anatura': ['+35220600107', '+352 206 001 07', 'reception@anatura.lu'],
  'la-cambrousse': ['+33382897670', '+33 3 82 89 76 70', ''],
  'pier75': ['+3522060116921', '+352 20 60 11 69 21', 'hello@pier75.lu'],
  'aal-veinen': ['+352834368', '+352 83 43 68', 'aalveinen@beimhunn.lu']
};
const MAILWORT = { de: 'E-Mail', fr: 'E-mail', en: 'Email', nl: 'E-mail' };
const kontakt = r => {
  const k = KONTAKT[r.id], x = t();
  if (r.kind === 'experience' || (!k && !r.address)) return '';
  const route = r.address ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((r.kind === 'experience' ? '' : r.name + ', ') + r.address) : '';
  return `<div class="box kontakt">${r.address ? `<div>📍 ${esc(r.address)}</div>` : ''}${k ? `<div class="leise">${esc(k[1])}${k[2] ? ' · ' + esc(k[2]) : ''}</div>` : ''}<div class="reihe">${k ? `<a class="knopf voll" href="tel:${k[0]}">📞 ${x.anrufen}</a>` : ''}${k && k[2] ? `<a class="knopf" href="mailto:${esc(k[2])}">✉ ${MAILWORT[lang]}</a>` : ''}${route ? `<a class="knopf" href="${esc(route)}" target="_blank" rel="noopener">${x.route}</a>` : ''}</div></div>`;
};
function reisen(id) {
  const x = t(), j = D.reisen.find(r => r.id === id);
  if (!j) {
    $('#seite').innerHTML = `<h2>${x.reisen}</h2>` + D.reisen.map(r => `<a class="karte" href="#reisen/${r.id}"><img src="img/${r.img}" alt=""><div><h3>${esc(reiseName(r))}</h3><div class="leise">${esc(r.datum[lang])}</div></div></a>`).join('');
    return;
  }
  const finde = ids => ids.map(i => D.items.find(r => r.id === i)).filter(Boolean);
  const absatz = l => l.map(p => `<p>${esc(p)}</p>`).join('');
  const stationen = finde([...j.hotel, ...j.culture, ...j.restaurant]).filter(r => r.address).map(r => (r.kind === 'experience' ? '' : r.name + ', ') + r.address);
  const route = stationen.length > 1 ? 'https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=' + encodeURIComponent(stationen[0]) + '&destination=' + encodeURIComponent(stationen.at(-1)) + (stationen.length > 2 ? '&waypoints=' + encodeURIComponent(stationen.slice(1, -1).join('|')) : '') : '';
  $('#seite').innerHTML = `<a class="knopf" href="#reisen">← ${x.zurueck}</a><h1>${esc(reiseName(j))}</h1><div class="leise">${esc(j.datum[lang])}</div>
  <img class="foto" src="img/${j.img}" alt="">
  ${route ? `<p><a class="knopf voll" href="${esc(route)}" target="_blank" rel="noopener">${x.routeAll}</a></p>` : ''}
  <h2>01 ${x.stadtT}</h2>${absatz(j.stadt[lang])}
  <h2>02 ${x.kulturT}</h2>${finde(j.culture).map(kachel).join('')}
  <h2>03 ${x.hotelT}</h2><div class="box"><h3>${x.tippT}</h3><ul>${j.tipp[lang].map(p => `<li>${esc(p)}</li>`).join('')}</ul></div>${finde(j.hotel).map(r => kachel(r) + kontakt(r)).join('')}
  <h2>04 ${x.restoT}</h2>${finde(j.restaurant).map(r => kachel(r) + kontakt(r)).join('')}
  <h2>${x.progT}</h2>${j.programm[lang].map(p => `<details class="box"><summary>${esc(p.titel)}</summary>${p.tage.map((tg, i) => `<h3>${x.tag} ${i + 1}</h3><ul>${tg.split('|').map(z => `<li>${esc(z)}</li>`).join('')}</ul>`).join('')}</details>`).join('')}
  <h2>05 ${x.urteilT}</h2>${absatz(j.urteil[lang])}`;
}

let eigene = laden('bv-noten', {});
if (laden('bv-noten5', false)) { for (const k in eigene) eigene[k] = Math.min(10, eigene[k] * 2); merken('bv-noten', eigene); localStorage.removeItem('bv-noten5'); }
let fdMitte = null, fdZoom = 11, fdAnsicht = 'liste', fdSuche = '', ortName = '';
try { const o = JSON.parse(sessionStorage.getItem('bv-ort') || 'null'); if (o && Array.isArray(o.p) && o.p.length === 2 && o.p[0] >= 48.50 && o.p[0] <= 53.70 && o.p[1] >= 2.40 && o.p[1] <= 10.00) { fdMitte = o.p; ortName = o.name || ''; fdZoom = 12; } } catch {}
const euro = n => Number.isInteger(n) ? n : zahl(n.toFixed(2));
// Gaestewertung: gemeinsamer Zaehler plus vom Club freigegebene Berichte
const ZAEHLER = 'https://bonsvivants-zaehler.shiny-glade-3094.workers.dev';
let stand = {};
const schluessel = o => o.test ? o.test.id : `${o.n}@${o.p}`;
function glas(key) {
  const x = t(), z = stand[key] || {}, b = D.items.find(r => r.id === key)?.besucher;
  const n = (z.anzahl || 0) + (b?.anzahl || 0);
  const schnitt = n ? ((z.schnitt || 0) * (z.anzahl || 0) + (b?.schnitt || 0) * (b?.anzahl || 0)) / n : 0;
  const y = 25 - 22 * schnitt / 10, id = 'g' + (glasNr++);
  const form = 'M5 3H27C28 15 24 25 16 25S4 15 5 3Z';
  const daumenZahl = z.hoch || z.runter ? ` · 👍 ${z.hoch || 0} 👎 ${z.runter || 0}` : '';
  return `<div class="gaeste" data-glas="${esc(key)}"><svg class="glas${schnitt >= 9 ? ' gold' : ''}" viewBox="0 0 32 40" aria-hidden="true"><clipPath id="${id}"><path d="${form}"/></clipPath><rect class="wein" x="0" y="${y}" width="32" height="${n ? 26 - y : 0}" clip-path="url(#${id})"/><path class="rand" d="${form}M16 25V37M9 37H23"/></svg><span>${n ? `<b>${zahl(schnitt.toFixed(1))} / 10</b> <strong class="anzahl">${x.aus} ${n.toLocaleString(lang)} ${n === 1 ? x.stimme : x.stimmen}</strong>${n < 10 ? `<small>${x.wenige}</small>` : ''}` : x.keineGaeste}${daumenZahl}</span></div>`;
}
let glasNr = 0;
// Stimmen, die unter einem frueheren Eintrag desselben Hauses abgegeben wurden, zaehlen beim heutigen mit
const ZUSAMMEN = {
  // Brasserie Leweck im Hotel Leweck in Lipperscheid (Burscheid ist nur die Gemeinde): "Leweck" aus der Kartenliste ist dasselbe Haus
  'Leweck@49.92329,6.09251': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Restaurant Leweck@49.92329,6.09251': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Hotel Leweck@49.92329,6.09251': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Restaurant Leweck (Hotel Leweck)@49.91839,6.08672': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Brasserie (Hotel Leweck)@49.91839,6.08672': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Brasserie Leweck@49.91839,6.08672': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Brasserie Leweck (Hotel Leweck)@49.91839,6.08672': 'Brasserie Leweck (Sporthotel Leweck)@49.91839,6.08672',
  'Schloss Niederweis@49.8702,6.46531': 'schloss-niederweis'
};
function zusammenlegen() {
  for (const [frueher, heute] of Object.entries(ZUSAMMEN)) {
    const a = stand[frueher];
    if (!a) continue;
    const b = stand[heute] || {}, anzahl = (a.anzahl || 0) + (b.anzahl || 0);
    stand[heute] = { ort: heute, hoch: (a.hoch || 0) + (b.hoch || 0), runter: (a.runter || 0) + (b.runter || 0), anzahl,
      schnitt: anzahl ? ((a.schnitt || 0) * (a.anzahl || 0) + (b.schnitt || 0) * (b.anzahl || 0)) / anzahl : null };
    delete stand[frueher];
  }
}
// Aktuell vorn: die meisten Daumen hoch, bei Gleichstand die bessere Durchschnittsnote, mindestens 2 Daumen hoch
async function vornZeigen() {
  const z = document.getElementById('vorn');
  if (!z) return;
  const l = Object.values(stand).filter(e => (e.hoch || 0) >= 2).map(e => {
    const r = D.items.find(i => i.id === e.ort);
    return { e, r, n: r ? r.name : String(e.ort).split('@')[0] };
  }).filter(v => !v.r || v.r.kind === 'restaurant')
    .sort((a, b) => b.e.hoch - a.e.hoch || (+b.e.schnitt || 0) - (+a.e.schnitt || 0));
  if (!l.length) { z.hidden = true; return; }
  const { e, r, n } = l[0], titel = { de: 'Aktuell vorn', fr: 'Actuellement en t\u00eate', en: 'Currently leading', nl: 'Momenteel aan kop' }[lang];
  const name = esc(ort(n));
  let stadt = r ? ort(r.city) : '', ziel = r ? '#ort/' + r.id : (() => { const ps = String(e.ort).split('@')[1]; return ps ? 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(n) + '&center=' + ps : ''; })();
  const zeigen = () => {
    z.hidden = false;
    z.innerHTML = `<b>${titel}</b>${ziel ? `<a href="${esc(ziel)}"${r ? '' : ' target="_blank" rel="noopener"'}>${name}</a>` : `<span>${name}</span>`}${stadt ? `<div class="leise">${esc(stadt)}</div>` : ''}<div class="leise">${e.hoch} \u00d7 \ud83d\udc4d${e.schnitt ? ` \u00b7 \u00d8 ${zahl((+e.schnitt).toFixed(1))} / 10` : ''}</div>`;

    // Haus ohne eigene Seite: in der App nach dem Namen suchen (zeigt die Karte des Hauses), nicht nach Google Maps springen
    if (!r) { const l = z.querySelector('a'); if (l && $('#hausq') && $('#hausform')) l.onclick = ev => { ev.preventDefault(); $('#hausq').value = n; $('#hausform').requestSubmit(); }; }
  };
  zeigen();
  if (!r) {
    try { const h = (await haeuserImHintergrund()).find(o => schluessel(o) === e.ort); if (h) { stadt = ort(h.c || ''); ziel = h.w || ('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(h.n + ' ' + (h.c || ''))); zeigen(); } } catch {}
  }
}
const standLaden = async () => {
  try {
    const l = await (await fetch(ZAEHLER + '/stand')).json();
    if (!Array.isArray(l)) return;
    stand = Object.fromEntries(l.map(e => [e.ort, e]));
    zusammenlegen();
    vornZeigen();
    document.querySelectorAll('[data-glas]').forEach(e => e.outerHTML = glas(e.dataset.glas));
  } catch {}
};
async function stimmeSenden(key) {
  let person = laden('bv-person', null);
  if (!person) { person = crypto.randomUUID(); merken('bv-person', person); }
  try {
    await fetch(ZAEHLER + '/stimme', { method: 'POST', body: JSON.stringify({ ort: key, person, daumen: daumen[key] === 'hoch' ? 1 : daumen[key] === 'runter' ? -1 : null, note: eigene[key] ?? null }) });
    standLaden();
  } catch {}
}
const geraet = () => { let p = laden('bv-person', null); if (!p) { p = crypto.randomUUID(); merken('bv-person', p); } return p; };
function preisFormulare() {
  document.querySelectorAll('.pform').forEach(f => f.onsubmit = async e => {
    e.preventDefault();
    let ok = false;
    try { ok = (await fetch(ZAEHLER + '/preis', { method: 'POST', body: JSON.stringify({ ort: f.dataset.ort, person: geraet(), betrag: Number(f.querySelector('input').value) }) })).ok; } catch {}
    f.innerHTML = `<div class="hinweis">${ok ? t().pdanke : t().pfehler}</div>`;
  });
}
// Freigegebene Gaestepreise uebernehmen
const preiseLaden = async () => {
  try {
    const l = await (await fetch(ZAEHLER + '/preise')).json();
    if (!Array.isArray(l) || !l.length) return;
    const m = new Map(l.map(e => [e.ort, e]));
    for (const o of await haeuserImHintergrund()) { const g = m.get(schluessel(o)); if (g && !o.test?.preis) o.preis = { art: 'menu', ab: g.ab, bis: g.bis, quelle: t().gast_q }; }
    zeige();
  } catch {}
};
const preisText = r => {
  const p = r.preis; if (!p) return '';
  const bereich = (a, b) => a === b ? euro(a) : euro(a) + ' – ' + euro(b);
  if (p.w && p.w !== 'EUR') { const k = inEuro(p), rd = n => Math.round(n); return `<div class="preis">${t()['art_' + p.art]}: ${p.offen ? t().vonab : ''}${p.w} ${bereich(p.ab, p.bis)} (ca. ${bereich(rd(p.ab * k), rd(p.bis * k))} €)</div>`; }
  return `<div class="preis">${t()['art_' + p.art]}: ${p.offen ? t().vonab : ''}${bereich(p.ab, p.bis)} €</div>`;
};
// Urteil des Clubs auf einen Blick: ab 7,5 empfohlen, darunter nicht empfohlen
const urteil = r => r.score == null ? '' : r.score >= 7.5
  ? `<div class="urteil ja">\u{1F44D} ${({ de: 'Von uns empfohlen', fr: 'Recommandé par nous', en: 'Recommended by us', nl: 'Door ons aanbevolen' })[lang]}</div>`
  : `<div class="urteil nein">\u{1F44E} ${({ de: 'Nicht empfohlen', fr: 'Non recommandé', en: 'Not recommended', nl: 'Niet aanbevolen' })[lang]}</div>`;
const marke = r => urteil(r) + (r.kind !== 'restaurant' ? '' : `<div class="marke">${r.score === 10 ? `<img class="siegel" src="img/seal.png" alt="${t().siegel}"><span>${t().siegel}</span>` : `<img class="bv" src="img/zeichen.png" alt=""><span>${t().zeichen}</span>`}</div>`);

// Kommentare der Gaeste: erscheinen erst nach Freigabe durch den Club; das Formular zeigt sich nur, wenn der Zaehler-Server sie kennt
const KT = {
  de: { schr: 'Kommentar schreiben', kopf: 'Kommentare unserer Gäste', ph: 'Wie hat es dir gefallen? (kurz, höflich, ohne Namen)', senden: 'Kommentar senden', hinweis: 'Dein Kommentar ist öffentlich und erscheint nach Prüfung durch den Club. Kein Name nötig.', danke: 'Danke! Dein Kommentar erscheint nach Prüfung durch den Club.', fehler: 'Das hat leider nicht geklappt. Bitte später noch einmal versuchen.', zukurz: 'Bitte mindestens ein paar Wörter schreiben.' },
  fr: { schr: 'Écrire un commentaire', kopf: 'Commentaires de nos invités', ph: 'Comment avez-vous trouvé ? (court, poli, sans nom)', senden: 'Envoyer le commentaire', hinweis: 'Votre commentaire est public et paraît après vérification par le club. Aucun nom requis.', danke: 'Merci ! Votre commentaire paraîtra après vérification par le club.', fehler: 'Cela n’a pas fonctionné. Veuillez réessayer plus tard.', zukurz: 'Veuillez écrire quelques mots.' },
  en: { schr: 'Write a comment', kopf: 'Comments from our guests', ph: 'How did you like it? (short, polite, no names)', senden: 'Send comment', hinweis: 'Your comment is public and appears after the club has checked it. No name needed.', danke: 'Thank you! Your comment appears after the club has checked it.', fehler: 'That did not work. Please try again later.', zukurz: 'Please write a few words.' },
  nl: { schr: 'Reactie schrijven', kopf: 'Reacties van onze gasten', ph: 'Hoe vond je het? (kort, beleefd, zonder naam)', senden: 'Reactie versturen', hinweis: 'Je reactie is openbaar en verschijnt na controle door de club. Geen naam nodig.', danke: 'Bedankt! Je reactie verschijnt na controle door de club.', fehler: 'Dat is niet gelukt. Probeer het later opnieuw.', zukurz: 'Schrijf een paar woorden.' }
};
// Themen-Knoepfe: tippen schreibt den Anfang ins Textfeld (kein neues Feld, der Server bleibt unveraendert)
const KTHEMEN = {
  de: ['Essen', 'Service', 'Atmosphäre', 'Preis'],
  fr: ['Cuisine', 'Service', 'Ambiance', 'Prix'],
  en: ['Food', 'Service', 'Atmosphere', 'Price'],
  nl: ['Eten', 'Service', 'Sfeer', 'Prijs']
};
const KTHEMA_FRAGE = { de: 'Was möchtest du sagen?', fr: 'Que souhaitez-vous dire ?', en: 'What would you like to say?', nl: 'Wat wil je zeggen?' };
let kommentare = {}, kommentareOK = false;
function kBlock(key) {
  const k = KT[lang] || KT.en, l = kommentare[key] || [];
  const liste = l.length ? `<div class="kliste"><b>${k.kopf}</b>${l.slice(0, 6).map(c => `<blockquote>${esc(c.text)}<small>${esc(String(c.datum || '').slice(0, 10))}</small></blockquote>`).join('')}</div>` : '';
  const form = kommentareOK ? `<details class="kdet"><summary>✎ ${k.schr}</summary><form class="kform" data-ort="${esc(key)}"><div class="kthemen" role="group" aria-label="${esc(KTHEMA_FRAGE[lang] || KTHEMA_FRAGE.en)}"><span class="leise">${KTHEMA_FRAGE[lang] || KTHEMA_FRAGE.en}</span>${(KTHEMEN[lang] || KTHEMEN.en).map(w => `<button type="button" class="chip kthema" data-thema="${esc(w)}">${w}</button>`).join("")}</div><textarea maxlength="500" rows="3" placeholder="${esc(k.ph)}" aria-label="${esc(k.ph)}"></textarea><div class="leise">${k.hinweis}</div><button type="submit" class="knopf">${k.senden}</button></form></details>` : '';
  return liste + form;
}
// Startseite: der neueste freigegebene Gaestekommentar, hoechstens eine Woche lang
let neuesterKommentar = null;
function neueStimme() {
  const z = document.getElementById('neustimme');
  if (!z) return;
  const c = neuesterKommentar;
  if (!c || !(Date.now() - Date.parse(c.datum) < 8 * 864e5)) { z.innerHTML = ''; return; }
  const r = D.items.find(i => i.id === c.ort), name = r ? ort(r.name) : String(c.ort).split('@')[0];
  const titel = ({ de: 'Neueste G\u00e4stestimme', fr: 'Dernier avis d\u2019un convive', en: 'Latest guest comment', nl: 'Nieuwste reactie van een gast' })[lang];
  const zum = ({ de: 'Zum Restaurant', fr: 'Voir le restaurant', en: 'See the restaurant', nl: 'Naar het restaurant' })[lang];
  const tag = c.datum.slice(8, 10) + '.' + c.datum.slice(5, 7) + '.';
  z.innerHTML = `<a class="neustimme" href="${r ? '#ort/' + esc(r.id) : '#wohin'}"><small>${titel} \u00b7 ${tag}</small><b>${esc(name)}</b><small class="nsort"></small><q>${esc(c.text)}</q><span>${zum} \u2192</span></a>`;
  if (!r) z.firstChild.onclick = e => { e.preventDefault(); $('#hausq').value = name; $('#hausform').requestSubmit(); };
  // Ort und Land darunter: "Stegen (Luxemburg)"
  const p = String(c.ort).split('@')[1]?.split(',').map(Number) || r?.p;
  const reg = p && regionPunkt(p), land = reg ? (DEUFERTIG.includes(reg) ? REGNAMEN.deutschland : FRAFERTIG.includes(reg) ? REGNAMEN.frankreich : ITFERTIG.includes(reg) ? REGNAMEN.italien : ESFERTIG.includes(reg) ? REGNAMEN.spanien : REGNAMEN[reg])?.[lang] : '';
  const zeigeOrt = stadt => { const e = z.querySelector('.nsort'); if (e) e.textContent = [stadt, land && (stadt ? `(${land})` : land)].filter(Boolean).join(' '); };
  zeigeOrt(r ? ort(r.city) : '');
  if (!r && p) haeuserImHintergrund().then(h => { const o = h.find(o => o.n === name && Math.abs(o.p[0] - p[0]) < 0.001 && Math.abs(o.p[1] - p[1]) < 0.001); if (o) zeigeOrt(ort(o.c || stadtVon(o) || '')); });
}
async function kommentareLaden() {
  try {
    const l = await (await fetch(ZAEHLER + '/kommentare')).json();
    if (!Array.isArray(l)) return;
    kommentareOK = true; kommentare = {};
    for (const c of l) (kommentare[c.ort] = kommentare[c.ort] || []).push(c);
    neuesterKommentar = l[0] || null; neueStimme();
    document.querySelectorAll('.kblock').forEach(e => { if (!e.querySelector('textarea:focus')) e.innerHTML = kBlock(e.dataset.k); });
  } catch {}
}
document.addEventListener('click', e => {
  const b = e.target.closest?.('.kthema'); if (!b) return;
  const ta = b.closest('.kform').querySelector('textarea'), kopf = b.dataset.thema + ': ';
  if (ta.value.includes(kopf)) { ta.focus(); return; }
  ta.value = ta.value.trim() ? ta.value.replace(/\s+$/, '') + '\n' + kopf : kopf;
  b.classList.add('an'); ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length);
});
document.addEventListener('submit', async e => {
  const f = e.target.closest?.('.kform'); if (!f) return;
  e.preventDefault();
  const k = KT[lang] || KT.en, text = f.querySelector('textarea').value.trim();
  const rein = (KTHEMEN[lang] || KTHEMEN.en).reduce((s, w) => s.split(w + ':').join(''), text).trim();
  if (rein.length < 5) { f.insertAdjacentHTML('beforeend', `<div class="hinweis">${k.zukurz}</div>`); return; }
  let ok = false;
  try { ok = (await fetch(ZAEHLER + '/kommentar', { method: 'POST', body: JSON.stringify({ ort: f.dataset.ort, person: geraet(), text, sprache: lang }) })).ok; } catch {}
  f.innerHTML = `<div class="hinweis">${ok ? k.danke : k.fehler}</div>`;
});
// Schieberegler 0,0 bis 10,0; in der Vorschau nur auf diesem Geraet gespeichert
// Skala 0,0 bis 10,0 mit Strichen und Zahlen
const skala = (wert, attribute) => `<div class="skala"><input type="range" min="0" max="10" step="0.1" value="${wert}" ${attribute}><div class="striche" aria-hidden="true">${[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(n => `<span style="--n:${n}">${n}</span>`).join('')}</div></div>`;
const regler = key => `<div class="regler"><span>${t().eigene}: <output>${eigene[key] == null ? '–' : zahl(eigene[key].toFixed(1))}</output> / 10</span>${skala(eigene[key] ?? 5, `data-note="${esc(key)}" aria-label="${t().eigene}"`)}<div class="leise">${t().anonym}</div><div class="kblock" data-k="${esc(key)}">${kBlock(key)}</div></div>`;
// Daumen und Note duerfen sich nicht widersprechen: ab 7 hoch, unter 5 runter, dazwischen keiner
const passend = note => note >= 7 ? 'hoch' : note < 5 ? 'runter' : null;
function daumenSetzen(id, wert) {
  if (wert) daumen[id] = wert; else delete daumen[id];
  merken('bv-daumen', daumen);
}
function daumenZeigen(id) {
  document.querySelectorAll('[data-daumen]').forEach(k => {
    k.classList.toggle('voll', daumen[id] === k.dataset.daumen);
    k.setAttribute('aria-pressed', daumen[id] === k.dataset.daumen);
    k.disabled = eigene[id] != null && k.dataset.daumen !== passend(eigene[id]);
  });
  const h = $('#daumenregel');
  if (h) h.textContent = t().daumenregel;
}
function reglerAn() {
  document.querySelectorAll('[data-note]').forEach(i => i.oninput = () => {
    eigene[i.dataset.note] = Number(i.value);
    merken('bv-noten', eigene);
    if (D.items.some(r => r.id === i.dataset.note)) { daumenSetzen(i.dataset.note, passend(eigene[i.dataset.note])); if (document.querySelector('[data-daumen]')) daumenZeigen(i.dataset.note); }
    i.closest('.regler').querySelector('output').value = zahl(Number(i.value).toFixed(1));
  });
  document.querySelectorAll('[data-note]').forEach(i => i.onchange = () => stimmeSenden(i.dataset.note));
}

// Piktogramme fuer die Startseite (feine Linien)
const BILDZEICHEN = {
  sonne: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  haus: '<path d="M3 11l9-8 9 8M5 9.5V21h14V9.5M10 21v-6h4v6"/>',
  koffer: '<path d="M4 8h16v12H4zM9 8V4h6v4M9 8v12M15 8v12"/>',
  herz: '<path d="M12 20C5 15 3 12 3 8.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 9 1.5C21 12 19 15 12 20z"/>',
  stift: '<path d="M4 20l1-5L16 4l4 4L9 19zM14 6l4 4"/>',
  glas: '<path d="M7 3h10c0 5-1.5 9-5 9S7 8 7 3zM12 12v8M8 21h8"/>',
  stern: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
  glocke: '<path d="M3 18h18M5 18a7 7 0 0 1 14 0M12 11V8M10 8h4"/>',
  besteck: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.5 2-3.5 5-3.5 9H17"/>',
  siegel: '<circle cx="12" cy="9" r="6"/><path d="M9 14l-2 7 5-3 5 3-2-7"/>',
  buch: '<path d="M12 6C10 4.5 7 4 3 4.5v14c4-.5 7 0 9 1.5 2-1.5 5-2 9-1.5v-14C17 4 14 4.5 12 6zM12 6v14"/>'
};
// Wohin heute Mittag? (Vorschau): drei Preisgruppen fuer das Mittagessen
// Telefonnummer fehlt (in den fertigen Regionen): Nutzer duerfen die Nummer melden
const TELMELD = {
  de: { hinweis: 'Telefonnummer fehlt. Kennst du sie? Schick sie uns.', knopf: 'Nummer senden', betreff: 'Telefonnummer', text: 'Telefonnummer:\nQuelle (z. B. Webseite des Hauses):' },
  fr: { hinweis: 'Numéro de téléphone manquant. Vous le connaissez ? Envoyez-le-nous.', knopf: 'Envoyer le numéro', betreff: 'Numéro de téléphone', text: 'Numéro de téléphone :\nSource (p. ex. site du restaurant) :' },
  en: { hinweis: 'Phone number missing. Do you know it? Send it to us.', knopf: 'Send the number', betreff: 'Phone number', text: 'Phone number:\nSource (e.g. the restaurant’s website):' }, nl: { hinweis: 'Telefoonnummer ontbreekt. Ken je het? Stuur het ons.', knopf: 'Nummer sturen', betreff: 'Telefoonnummer', text: 'Telefoonnummer:\nBron (bijv. de website van het restaurant):' }
};
const imLuxGebiet = o => !!o.p && REGFERTIG.some(r => (REGKASTEN[r] || []).some(k => imKasten(o, k)));
const MT = {
  de: { titel: 'Wo essen wir heute Mittag?', m25: 'Mittag<br>bis 25 €*', mplus: 'Mittag<br>über 25 €*', alle: 'Alle', stern: '\u273b Michelin-Stern', erfragen: 'Mittagspreis beim Restaurant erfragen', mittag: 'Mittagessen ab', melden: 'Mittagspreis melden', meldeBetreff: 'Mittagspreis', meldeText: 'Mittagspreis (Euro) und was dabei ist:\nWochentage:\nGesehen am (Datum):', fuss: '* Preise pro Person, laut Angabe der Restaurants', quelle: 'Quelle', alt: 'Datum der Angabe unklar', nichtTaeglich: 'Oft nur an Werktagen, bitte beim Haus prüfen.' },
  fr: { titel: 'Où manger ce midi ?', m25: 'Midi<br>jusqu’à 25 €*', mplus: 'Midi<br>plus de 25 €*', alle: 'Tous', stern: '\u273b Michelin', erfragen: 'Prix du midi à demander au restaurant', mittag: 'Déjeuner dès', melden: 'Signaler le prix du midi', meldeBetreff: 'Prix du midi', meldeText: 'Prix du midi (euros) et ce qui est compris :\nJours :\nVu le (date) :', fuss: '* Prix par personne, selon les indications des restaurants', quelle: 'Source', alt: 'date de l’information incertaine', nichtTaeglich: 'Souvent seulement en semaine, à vérifier auprès du restaurant.' },
  en: { titel: 'Where for lunch today?', m25: 'Lunch<br>up to €25*', mplus: 'Lunch<br>over €25*', alle: 'All', stern: '\u273b Michelin star', erfragen: 'Ask the restaurant for the lunch price', mittag: 'Lunch from', melden: 'Report the lunch price', meldeBetreff: 'Lunch price', meldeText: 'Lunch price (euros) and what is included:\nDays:\nSeen on (date):', fuss: '* Prices per person, as stated by the restaurants', quelle: 'Source', alt: 'date of the information unclear', nichtTaeglich: 'Often weekdays only, please check with the restaurant.' }, nl: { titel: 'Waar eten we vandaag lunch?', m25: 'Lunch<br>tot €25*', mplus: 'Lunch<br>boven €25*', alle: 'Alle', stern: '✻ Michelin-ster', erfragen: 'Vraag het restaurant naar de lunchprijs', mittag: 'Lunch vanaf', melden: 'Lunchprijs doorgeven', meldeBetreff: 'Lunchprijs', meldeText: 'Lunchprijs (euro) en wat erbij zit:\nDagen:\nGezien op (datum):', fuss: '* Prijzen per persoon, volgens opgave van de restaurants', quelle: 'Bron', alt: 'datum van de informatie onduidelijk', nichtTaeglich: 'Vaak alleen op weekdagen, vraag het even aan het restaurant.' }
};
// Mittagspreis ab (Euro), Quelle und Link; Stand 06.12.2026. Nicht jeden Tag, oft nur Werktage.
// Restaurants rund um Moestroff (OpenStreetMap, ODbL): Mittagspreis meist beim Haus zu erfragen
const NORD = [
  ["La belle vallée Pizzeria","",49.91138,6.19471,""],
  ["Hot Stone Chalet","Vianden",49.93621,6.2063,"https://www.chalethotstone.lu/fr-FR"],
  ["Café du Pont","Vianden",49.93365,6.20744,"https://cafedupont.lu/"],
  ["Restaurant Sardinia","",49.91698,6.22615,""],
  ["Fiducia","",49.84819,6.1009,""],
  ["Galileo-Galilei","",49.84603,6.09683,""],
  ["Villa de Jade","",49.846,6.09708,""],
  ["Huberty","Kautenbach",49.95232,6.01707,""],
  ["Sauerstuff","",49.85893,6.14174,"https://sauerstuff.lu/"],
  ["Moulin de Bivels","",49.9497,6.19636,""],
  ["Burg Bollendorf","",49.84941,6.36786,""],
  ["Bloën Eck","Stegen",49.82691,6.18243,""],
  ["Buvette du Télésiège","",49.93732,6.20035,""],
  ["Veiner Stuff","",49.9341,6.20843,"http://veistuff.lu/"],
  ["Brasserie des Arts","Vianden",49.93357,6.20737,""],
  ["Hotel Hauer","Bollendorf",49.85141,6.35992,"https://www.hotel-hauer.de/"],
  ["Bollendorfer Stube","Bollendorf",49.85164,6.35817,""],
  ["Maartplaaz","",49.84595,6.09739,""],
  ["Neptwone","",49.79614,6.10465,"https://www.neptwone.lu/"],
  ["Pizzeria O Pastor","Consdorf",49.77947,6.33765,""],
  ["Beim Troterbatti (HMC)","Erpeldange-sur-Sûre",49.86099,6.11795,"https://ligue-hmc.lu/index2.php?sssm=ligue_hmc_fr-21"],
  ["Hotel Restaurant Im Goldenen Grund","Körperich",49.92208,6.25754,""],
  ["Auberge de la Sûre","",49.92046,6.03779,"https://dirbach.eu/"],
  ["Ieselsstiffchen","",49.867,6.15669,""],
  ["D'Fielser Stuff","",49.78435,6.2189,"http://www.fielserstuff.lu"],
  ["Bella Napoli","Niederfeulen",49.85454,6.04443,""],
  ["Waldhotel Sonnenberg","",49.85525,6.3488,"https://www.waldhotel.com/"],
  ["El Payador","Bissen",49.78779,6.06536,"https://www.elpayador.lu"],
  ["Restaurant la delizia","Bissen",49.78923,6.06327,""],
  ["Brasserie beim Jenny","",49.84643,6.09925,""],
  ["Gasthaus Ambros","Bettingen",49.94156,6.39922,"https://www.ambros-online.de/"],
  ["Le Phénix","Beaufort",49.83766,6.28658,""],
  ["Café-Pizzeria Le Millénaire","Niederfeulen",49.85426,6.04429,""],
  ["Hostellerie de Beaufort","Beaufort",49.83707,6.29047,""],
  ["Auberge Rustique","Beaufort",49.83488,6.28772,"https://www.aubergerustique.lu/"],
  ["Hotel Kickert","Mettendorf",49.94521,6.33291,"https://www.hotel-kickert.de/"],
  ["Saint-Fiacre","Bourscheid",49.90721,6.06049,"http://www.bourscheid.com"],
  ["Lenert","Berdorf",49.82376,6.35366,"https://www.restaurant-lenert.lu/"],
  ["Ginza","",49.78657,6.22009,""],
  ["Hua Ting","",49.78373,6.21954,""],
  ["am Sportslokal","Medernach",49.80728,6.21422,""],
  ["Pérékop","Berdorf",49.8199,6.35911,"https://hotel-perekop.com/"],
  ["Gasthaus Bei Anni","Bollendorf",49.84031,6.37889,""],
  ["Café-Restaurant Op Der Millen Sàrl","Medernach",49.79616,6.22021,""],
  ["Solo Pizza","Dillingen",49.85284,6.31971,""],
  ["Café Restaurant am Hennesbau","Niederfeulen",49.85667,6.04442,"http://www.caferestaurantamhennesbau.lu"],
  ["OA6","",49.8471,6.03348,""],
  ["Auberge Aal Veianen","Vianden",49.9342,6.2018,"https://www.beimhunn.lu/de/"],
  ["Le Nouveau Cygne","Niederfeulen",49.8546,6.0442,""],
  ["Restaurant Op der Gare","Medernach",49.80567,6.21361,"https://opdergare2.lu/"],
  ["Non Solo Vino - Beim Franco","Diekirch",49.86847,6.15991,""],
  ["Am Häffchen","",49.87642,6.28801,""],
  ["Jardin du Portugal","Diekirch",49.8654,6.15736,""],
  ["Beim Nuddels Kniwweler","Moesdorf",49.76802,6.11525,"https://www.nuddelskniwweler.lu"],
  ["Openrice Roost","Roost",49.788,6.09637,"https://openrice-roost.lu/"],
  ["Restaurant Grill Neimillen","",49.8383,6.22452,""],
  ["Osaka","",49.86969,6.16274,""],
  ["Uni","Schieren",49.82918,6.09649,"http://restaurant-uni.lu/"],
  ["La Rive","",49.91158,6.08284,""],
  ["Café de la Place","Bissen",49.78759,6.06691,""],
  ["Open Rice","Diekirch",49.86532,6.15723,""],
  ["Restaurant um Grill","Diekirch",49.86997,6.15866,""],
  ["Restaurant \"Bei der Blees\"","",49.87333,6.18858,"https://www.camping-bleesbruck.lu/"],
  ["Am Duerf - Coco NELA","Dillingen",49.85278,6.31936,""],
  ["Heringer Millen","",49.78964,6.30551,"https://heringermillen.lu/"],
  ["La Friture D'Or","",49.86792,6.16009,""],
  ["Zinda & João","",49.87018,6.16002,""],
  ["Feng Chengs","",49.86994,6.15959,""],
  ["El Cubano","",49.86865,6.15988,""],
  ["Bistrot Camping Kautenbach","",49.95638,6.03031,""],
  ["Bar Bari","",49.84798,6.10066,"https://www.bar-bari.lu/"],
  ["Kim Sushi","Ettelbruck",49.84801,6.10053,""],
  ["Am Park","Colmar-Berg",49.80944,6.09085,""],
  ["Ristorante-Pizzeria Leonardo","Beaufort",49.84554,6.28528,"http://pizzerialeonardo.lu/notre-restaurant.html"],
  ["Gasthaus zur Burg","",49.94243,6.39817,""],
  ["Steakbar Diekirch","",49.86748,6.1599,""],
  ["Auberge du Musée","",49.93345,6.20241,""],
  ["Sushi IWO","",49.8454,6.09814,""],
  ["Kurkuma","",49.84616,6.09916,""],
  ["Snack Le Bosphore","",49.8472,6.10155,""],
  ["D’Amici","Diekirch",49.86913,6.15967,""],
  ["Oishi","",49.84633,6.09764,""],
  ["Atithi","",49.84806,6.10369,"https://www.restaurant-atithi.lu/"],
  ["Le Restone","",49.84652,6.0991,""],
  ["Victoria","Berdorf",49.82385,6.35313,"https://www.berdorfereck.lu/fr/restaurant/"],
  ["Brasserie Phillies","Boevange-sur-Attert",49.7757,6.01353,""],
  ["Daisy","Scheidgen",49.78252,6.35452,"https://daisy.lu/"],
  ["Konsdreffer Millen","",49.78024,6.32373,"https://www.echternacher-brauerei.lu/konsdreffer-millen"],
  ["Petry","Vianden",49.93397,6.20929,"https://hotel-petry.com/de/unsere-kueche-ist-von-mittwoch-bis-montag-geoeffnet-12-1430u-und-18-21u"],
  ["Victor Hugo","Vianden",49.93409,6.20751,"https://www.hotelvictorhugo.lu/restaurant/"],
  ["Leweck","",49.92329,6.09251,"https://www.sporthotel.lu/de/restaurant-burscheid/31-0.html"],
  ["The Grill","",49.78177,6.36015,"https://lebonrepos.lu/de/restaurant/"],
  ["Meyer","Beaufort",49.84356,6.28926,"https://www.hotel-meyer.lu/restaurant/restaurant/"],
  ["Dimmer","Wallendorf-Pont",49.87423,6.28974,"https://www.hoteldimmer.com/de/restaurant"],
  ["Rodizio Grill","",49.86995,6.15929,""],
  ["La Fondue","",49.86994,6.15913,""],
  ["Brasserie Beim Adelheid","",49.84162,6.28693,""],
  ["Archibald de Prince","Lauterborn",49.79738,6.38812,"https://www.archibalddeprince.lu/"],
  ["Il Triangolo","Ettelbruck",49.84628,6.09821,"https://www.il-triangolo.lu"],
  ["Fuku","",49.93404,6.2101,"http://Fuku.lu"],
  ["Le Cigalon","Mullerthal",49.79133,6.30863,""],
  ["","",49.94779,6.33007,""],
  ["Chiche! Ettelbruck","",49.8462,6.09626,"https://www.chiche.lu/"],
  ["Doré","",49.84731,6.10481,"https://www.dore.lu"],
  ["7 saveurs","",49.80892,6.21555,"https://7saveurs.lu"],
  ["Patati Patata","",49.86907,6.16034,""],
  ["46 Am Tuerm","Diekirch",49.86346,6.15051,""],
  ["Bonne Étoile","Ettelbruck",49.84715,6.0979,"https://www.bonne-etoile.lu/?section=notre-carte#","+352 58 78 55"],
  ["Carpe Diem","Mertzig",49.83697,6.01291,""],
  ["","",49.80028,6.19827,""],
  ["Restaurant - Pizzeria DOBAO","Wallendorf-Pont",49.87388,6.29015,"https://www.facebook.com/restaurantdobao/"],
  ["Gudde Kascht","Haller",49.8174,6.28112,"https://www.guddekascht.lu/"],
  ["20Nove","",49.86776,6.16009,"https://www.20nove.lu/"],
  ["Chez Pala","Beaufort",49.83488,6.29114,""],
  ["Restaurant Faust","Longsdorf",49.89814,6.20354,"https://www.restaurant-faust.lu/"],
  ["Gran Sasso","Schieren",49.82982,6.09602,"https://www.gransasso.lu/fr-FR"],
  ["Yuki","",49.8686,6.16087,""],
  ["Auberge de l'Our","Vianden",49.93396,6.20796,"https://aubergedelour.com/restaurant/"],
  ["","",49.78466,6.21141,""],
  ["El Brasero","",49.85343,6.13171,"https://elbrasero.lu/"],
  ["Oishi Sushi","Beaufort",49.8341,6.29044,"https://www.oishisushi.lu/"],
  ["Bistro Martbusch","Berdorf",49.82678,6.34244,"https://camping-martbusch.lu/ausstattung/restaurant/"],
  ["Ying","",49.8228,6.35134,""],
  ["Bistro Molkerei","",49.7791,6.08238,""],
  ["An de Nommerlayen","",49.78449,6.16579,"https://www.nommerlayen-ec.lu/en/restaurant.html"],
  ["Op der Gare III","",49.87591,6.21684,""],
  ["Go Sushi","",49.86413,6.17651,""],
  ["Les étoiles du Cap Vert","",49.8485,6.10478,"https://www.lesetoilesducapvert.com/"],
  ["Angelsbierg Stuff","Angelsberg",49.76256,6.16016,""],
  ["Genusswerk Eifel","Körperich",49.93534,6.25152,"http://www.genusswerk-eifel.de/"],
  ["Brasserie Al Schwemm","Diekirch",49.86176,6.14901,""],
  ["Rock de Puck","Beaufort",49.84042,6.28597,""],
  ["Palais d'Été","Moestroff",49.86907,6.23949,""],
  ["Restaurant du Commerce","Diekirch",49.86928,6.16028,""],
  ["Le Bisdorff","Berdorf",49.81143,6.34867,""],
  ["Cafe Barros","Erpeldange-sur-Sûre",49.86396,6.11282,""],
  ["Nagel","Vianden",49.92891,6.222,""],
  ["Op Buergkapp","",49.78074,6.33147,""],
  ["","Reisdorf",49.86819,6.26496,""],
  ["Camping de la Sûre","Reisdorf",49.87011,6.26794,""],
  ["Ierpeldenger Weier","",49.87408,6.11764,"https://weier.lu/"],
  ["Restaurant Alexis-Heck","Diekirch",49.86694,6.15924,"https://www.ehtl.lu/restaurants/"],
  ["De Griffel","Brandenbourg",49.91143,6.13652,"http://degriffel.lu/v2/"],
  ["Um Will's Pull","Michelau",49.88837,6.09526,""],
  ["Brasserie du Vieux Moulin Sàrl","Bourscheid-Moulin",49.91263,6.08919,""],
  ["Petit Restaurant / City Corner","Vianden",49.93396,6.20645,""],
  ["Pepperoni","Diekirch",49.86494,6.15607,"www.tivoli.lu"],
  ["Cyclo Croc' Biissen","Bissen",49.7896,6.07299,"https://cyclocroc.lu/"]
,
  ["L'Astoria","",49.4862315,6.0443635,""],
  ["Roi de la Frite","",49.4793951,5.9602607,""],
  ["L'Orchidée","Belvaux",49.5111152,5.929806,""],
  ["Stella Rosa","Soleuvre",49.5140181,5.9477233,""],
  ["Restaurant le Colibri Bleu","",49.533565,5.9889472,"https://www.lecolibribleu.lu/"],
  ["Rugova","",49.5309072,5.987822,"https://www.rugova.lu/"],
  ["Royal Alzette","",49.4759831,5.955275,""],
  ["Cômo","",49.4961365,5.9803421,"https://comoresto.lu/"],
  ["Fu Cheng","",49.4862438,6.0442023,""],
  ["La Tour d'Or","Kayl",49.486701,6.039697,""],
  ["Thai tae","Rumelange",49.4600829,6.0313849,"https://thaitae.lu/"],
  ["Shenyang","",49.4610809,6.0295855,""],
  ["Le Colibri Bleu","",49.4619011,6.0269566,""],
  ["New Boston","Pontpierre",49.534588,6.0281057,"https://www.newboston.lu"],
  ["Chez Toni","",49.5056041,6.011964,""],
  ["de la Poste","",49.5054595,6.0119854,""],
  ["Beim Stadhaus","Schifflange",49.5059525,6.0114904,"https://beimstadthaus.lu/"],
  ["Dragon de Jade","",49.5052051,6.0078418,""],
  ["Golden Bambou","",49.5044126,6.0022115,""],
  ["Brasserie Restaurant Am Duerf","Kayl",49.4862014,6.0422818,"http://brasserieamduerf.lu"],
  ["Il Milone","",49.4966144,5.9861567,""],
  ["Pizza Enzo","",49.4943218,5.9832009,""],
  ["Il Mangia","",49.4961299,5.9818168,""],
  ["Tchiz","",49.50141,5.9458765,"https://tchiz.lu"],
  ["Sushi Panda","",49.493591,5.9839913,""],
  ["L'Appuntamento","Bergem",49.5241746,6.0405554,"http://appuntamento.lu/accueil.html"],
  ["Frat Restaurant","",49.4821126,6.0426786,""],
  ["Aal Kayl","Kayl",49.4823519,6.0248377,"https://www.pizzeria-aal-kayl.lu/"],
  ["La Mia Terra","",49.5230283,6.0082495,"http://mia-terra.lu/accueil.html"],
  ["Shirafù","",49.5212007,6.0117085,""],
  ["Belle Vue","Kayl",49.4994735,6.0370623,""],
  ["Gregorius","",49.4735011,6.038377,""],
  ["Restaurant Aux 3 Sens","Esch-sur-Alzette",49.4909541,5.9790901,""],
  ["Origami Sushi","",49.5016813,5.9459944,"https://origamibelval.lu/"],
  ["Rockhal-Café","",49.5001466,5.9472227,"https://www.rockhalcafe.lu/"],
  ["O'Zen","",49.5050275,6.0122439,""],
  ["Brasserie Restaurant - Am Brill","",49.5080325,6.0092278,""],
  ["Chez Mario","",49.4812007,5.952375,""],
  ["La Petite Auberge","",49.5318912,5.9435945,""],
  ["Oishii","",49.4925291,5.977104,""],
  ["Santiago","",49.4929778,5.9765756,""],
  ["Koto","",49.5085659,5.9434668,""],
  ["Rosso di Sera","",49.5199944,5.9438483,""],
  ["Gang Nam","",49.4910271,5.979353,"https://gangnam.lu/"],
  ["Mise en scène","Esch-sur-Alzette",49.4927898,5.9772239,""],
  ["Per Bacco","Esch-sur-Alzette",49.4909614,5.9784694,"http://www.perbacco.lu"],
  ["Ramen Noodle","",49.5013381,5.9435965,""],
  ["The Copper","Belvaux",49.5012316,5.9435709,""],
  ["Burgers & Friends","Esch-sur-Alzette",49.5008599,5.9469113,"https://www.burgersandfriends.lu"],
  ["Aroma","",49.5213282,6.0078698,"https://www.caffearoma.lu/"],
  ["Restaurant Niddeschgaass","",49.5058582,6.0149307,""],
  ["Food Lab","",49.5040425,5.9467402,"https://ssl.education.lu/eRestauration/CustomerServices/Menu/BtnChangeRestaurant?pRestaurantSelection=150"],
  ["Fu Don Lou","",49.5132841,5.9455687,""],
  ["Food Zone","",49.5018781,5.948952,""],
  ["Jay Nepal","",49.5025963,5.9421157,"https://jaynepal.lu"],
  ["KYO Restaurant","Belvaux",49.5104672,5.938805,"https://www.kyo-belvaux.lu/"],
  ["Thai Thai Restaurant","",49.4969071,5.9867147,""],
  ["Good Tasty Boulangerie","",49.4939865,5.9834021,"https://good-tasty.lu"],
  ["Vecchia Roma","",49.4606265,6.0282862,""],
  ["Hong Kong Garden","",49.4751665,6.0407182,""],
  ["L'Angolo Divino","Soleuvre",49.5222193,5.9212965,"https://www.langolodivino.lu/"],
  ["Xanh","",49.503019,5.9468169,"https://www.xanhcuisine.com"],
  ["Abadia","",49.4972683,5.9862227,""],
  ["Nonna Nenetta","Belvaux",49.5019079,5.9415416,"https://www.nonna-nenetta.lu/"],
  ["Annapurna 2","Foetz",49.519668,6.0119127,"https://www.anpurn.lu/"],
  ["Legend's","",49.5117828,6.0175331,"https://www.restaurant-legends.lu/fr/contact"],
  ["Curry Pot","",49.5057956,6.0147498,""],
  ["Dolce e Piccante","Kayl",49.4880986,6.0371506,"https://www.shop-dolcepiccante.lu/"],
  ["Snooze Belval","Esch-sur-Alzette",49.5019715,5.9461892,"https://belval.snooze.pub/"],
  ["Bistrot V'Diterraneo","Esch-sur-Alzette",49.5016426,5.9483157,"https://www.bistrotvditerraneo.lu/"],
  ["Il Belvedere","",49.4910434,5.98761,""],
  ["Bombay Inn","",49.5025088,5.9438824,""],
  ["La Broche","",49.5024256,5.9437603,""],
  ["Snack Palas","",49.4911658,5.9788303,""],
  ["Celeste","Esch-sur-Alzette",49.5100381,5.9721374,"https://www.grupoceleste.com/maplux.php"],
  ["OpusMer","Esch-sur-Alzette",49.4942604,5.9761387,""],
  ["Moustache","",49.4968342,5.9822839,"http://moustache.lu"],
  ["Good Taste","",49.4947058,5.9781456,""],
  ["L'Osteria","Esch-sur-Alzette",49.5012946,5.9464675,"https://losteria.net/de/restaurants/restaurant/belval-avenue-du-rockn-roll/"],
  ["Schmelz","Esch-sur-Alzette",49.5015383,5.9478841,"https://www.dschmelz.lu"],
  ["NYX Food & Wine Experience","Belvaux",49.5030871,5.940879,"https://www.nyx.lu/"],
  ["Fevi Bosque","Esch-sur-Alzette",49.4868842,5.9851717,"https://www.fevi.lu"],
  ["Duca & Friends","",49.501512,5.9459328,"http://www.duca-friends.com"],
  ["Nonbe","",49.505075,5.9460776,"https://www.nonbe.lu/"],
  ["Sushi Panda","Esch-sur-Alzette",49.4935697,5.9839645,"https://sushipanda.lu"],
  ["Brasserie du Musée","Rumelange",49.4613172,6.0231075,"http://brasseriedumusee.lu"],
  ["Restaurant Fire","Belvaux",49.5020193,5.9412376,"http://Restaurantfire.lu"],
  ["Madame Witzeg","",49.5082182,5.9341493,"https://www.madame-witzeg.lu"],
  ["La Porta Vecchia","Esch-sur-Alzette",49.4941603,5.9757101,""],
  ["Miazia","Belvaux",49.5091993,5.9238884,"https://miazia.lu/"],
  ["Restaurant Gurman","Belvaux",49.5096704,5.9211428,""],
  ["Bisti","",49.5007509,5.9462898,""],
  ["100 Raisons","Soleuvre",49.5217433,5.9367219,""],
  ["Snack Kayl","Kayl",49.4865958,6.0415611,""],
  ["24 brunch&cocktails","Esch-sur-Alzette",49.4932223,5.9795556,""],
  ["Food Hub","Esch-sur-Alzette",49.5035728,5.9466554,""],
  ["Restaurant Chez Luis","",49.4939745,5.9730944,""],
  ["Food Lounge","",49.5035926,5.9465157,""],
  ["Moien Vietnam","",49.5018195,5.9460915,"https://moienvietnam.lu/menu-today.html"],
  ["Brasserie Terres Rouges","",49.4894358,5.9775873,"http://terresrouges.lu"],
  ["Happy Ramen","",49.4922843,5.9795776,""]
];
const MITTAG = {
  'Piscine Krounebierg': { neu: 'Bistro Krounebierg', p: 19.5, nur: true, t: '+352 32 50 23 840', w: 'https://www.krounebierg.lu/', q: 'krounebierg.lu', u: 'https://www.krounebierg.lu/online/www/nav-content/10871/FRE/index.html', nahe: [49.74305, 6.0915], km: 1 },
  'Op der Gare III': { p: 16.9, tages: true, q: 'club', u: 'https://bonsvivants.lu', nahe: [49.87591, 6.21684], km: 2 },
  'Non Solo Vino - Beim Franco': { p: 19.9, q: 'club', u: 'https://bonsvivants.lu', nahe: [49.86847, 6.15991], km: 2 },
  'Restaurant Amrit': { p: 16.8, max: 28, q: 'club', u: 'https://www.restaurantamrit.com/menu-card/', nahe: [49.96543, 5.93628], km: 2 },
  'Artis restaurant': { p: 28, q: 'artis-restaurant.lu', u: 'https://www.artis-restaurant.lu' },
  'De Pefferkär': { p: 42, q: 'de-pefferkaer.lu', u: 'https://www.de-pefferkaer.lu/en/menus/' },
  "L'Orgue": { p: 52, q: 'orgue-restaurant.lu', u: 'https://www.orgue-restaurant.lu/menu' },
  'Le Jardin de la Gaichel': { p: 39, q: 'lagaichel.lu', u: 'https://www.lagaichel.lu/fr/les-restaurants/le-jardin' },
  'A Guddesch': { p: 20, q: 'gudd.lu', u: 'https://gudd.lu/restaurant-menu-jour/' },
  'Guillou Campagne': { p: 65, q: 'guilloucampagne.lu', u: 'https://www.guilloucampagne.lu/les-menus' },
  'La Maison Lefèvre': { p: 35, q: 'lamaisonlefevre.lu', u: 'https://www.lamaisonlefevre.lu/lunch' },
  'Becker’s Weinhaus': { p: 25, q: 'beckers-trier.de', u: 'http://www.beckers-trier.de/beckers-weinhaus', km: 70 },
  'Maison AS': { p: 65, q: 'as-restaurant.fr', u: 'https://www.as-restaurant.fr/', km: 70 },
  'Quai des Saveurs': { p: 55, q: 'gaultmillau.com', u: 'https://fr.gaultmillau.com/fr/restaurants/quai-des-saveurs-restaurant', km: 70 },
  "Rüssel's Landhaus": { p: 150, q: 'ruessels-landhaus.de', u: 'https://ruessels-landhaus.de', km: 70 },
  // Normale Lokale (Luxemburg-Stadt); Presseartikel ohne Datum sind als alt:true markiert
  'The Red Face': { p: 15, q: 'luxtoday.lu', u: 'https://luxtoday.lu/fr/knowledge/restaurants-asiatiques-au-luxembourg', d: '29.12.2025', nahe: [49.61289, 6.12921], km: 0.3 },
  'Little Saigon': { p: 12.8, q: 'paperjam.lu', u: 'https://paperjam.lu/article/on-a-teste-little-saigon', alt: true, nahe: [49.60304, 6.13448], km: 0.3 },
  'Hong Kong House': { p: 17, q: 'paperjam.lu', u: 'https://paperjam.lu/article/place-de-paris-trois-adresses-qui-ont-du-gout', alt: true, nahe: [49.60297, 6.13381], km: 0.3 },
  'New Bona Via': { p: 13.5, q: 'paperjam.lu', u: 'https://paperjam.lu/article/quand-italie-et-luxembourg-se-', alt: true, nahe: [49.60147, 6.13996], km: 0.3 },
  // Facebook-Seiten der Haeuser (nur was oeffentlich sichtbar war), Datum der Angabe unklar
  'Pasta Mery': { p: 13, q: 'facebook.com', u: 'https://www.facebook.com/pastamery/', alt: true, nahe: [49.1197, 6.1727], km: 0.3 },
  'Les Pissenlits': { p: 14.8, q: 'facebook.com', u: 'https://www.facebook.com/p/Restaurant-Les-Pissenlits-100051149301257/', alt: true, nahe: [48.6883, 6.182], km: 0.3 },
  'La Cour des Arts': { p: 8.5, q: 'facebook.com', u: 'https://www.facebook.com/p/La-Cour-des-Arts-100068396974991/', alt: true, nahe: [48.6916, 6.1826], km: 0.3 },
  'L’Auberge Francine': { p: 23, q: 'facebook.com', u: 'https://www.facebook.com/AubergeFrancine/', alt: true, nahe: [48.6727, 6.1941], km: 0.3 },
  'Le Kuhn': { p: 9.5, q: 'facebook.com', u: 'https://www.facebook.com/restaurant.lekuhn/', alt: true, nahe: [48.5849, 7.7376], km: 0.3 },
  'Lard et Crème': { p: 14.5, q: 'facebook.com', u: 'https://www.facebook.com/people/RESTAURANT-LARD-ET-CREME/100063652266173/', alt: true, nahe: [48.5672, 7.7589], km: 0.3 },
  'Au Passé Retrouvé': { p: 14.5, q: 'facebook.com', u: 'https://www.facebook.com/Mouradova/', alt: true, nahe: [48.5899, 7.7535], km: 0.3 },
  'Z&B Restaurant': { p: 14.9, q: 'facebook.com', u: 'https://www.facebook.com/p/ZB-Restaurant-100064033302377/', alt: true, nahe: [49.7594, 6.6445], km: 0.3 },
  'Brüsseler Stuben': { p: 10.5, q: 'facebook.com', u: 'https://www.facebook.com/p/Br%C3%BCsseler-Stuben-100063567971021/', alt: true, nahe: [49.224, 6.9859], km: 0.3 },
  'Reilander Millen': { p: 20, q: 'facebook.com', u: 'https://www.facebook.com/RM.Luxembourg/photos', alt: true, nahe: [49.75194, 6.27042], km: 0.3 },
  'The Everest Restaurant': { p: 11.9, q: 'facebook.com', u: 'https://www.facebook.com/people/The-Everest-Restaurant/100058599295256/', alt: true, nahe: [48.18578, 16.36969], km: 0.3 },
  'In-Dish': { p: 9.9, q: 'facebook.com', u: 'https://www.facebook.com/InDishRestaurant/', alt: true, nahe: [48.20235, 16.37364], km: 0.3 },
  'Pointer Madrid': { p: 12.5, q: 'facebook.com', u: 'https://www.facebook.com/gruporantanplan/', alt: true, nahe: [40.42519, -3.69205], km: 0.3 },
  '20Nove': { p: 14.9, q: '20nove.lu', u: 'https://www.20nove.lu/-FORMULES_a23.html', nahe: [49.86776, 6.16009], km: 0.3 },
  'Gran Sasso': { p: 14.5, q: 'editus.lu', u: 'https://www.editus.lu/de/schieren-705v/restaurant-800r', nahe: [49.82982, 6.09602], km: 0.3 },
  'Le Sud': { p: 31, q: 'le-sud.lu', u: 'https://le-sud.lu/menu-du-marche/', nahe: [49.61301, 6.14269], km: 0.3 },
  'L\'atelier Windsor': { p: 36, q: 'atelierwindsor.lu', u: 'https://atelierwindsor.lu/', nahe: [49.61395, 6.11914], km: 0.3 },
  'La Table du Belvedere': { p: 25, q: 'latabledubelvedere.lu', u: 'https://latabledubelvedere.lu/menu-lunch/', nahe: [49.61736, 6.14282], km: 0.3 },
  'Brasserie Seppl': { p: 13.9, q: 'leseppl.lu', u: 'https://www.leseppl.lu/de/menus-karte/', nahe: [49.61773, 6.11982], km: 0.3 },
  'Centser Roud Haus': { p: 18.5, q: 'centser-roudhaus.lu', u: 'https://www.centser-roudhaus.lu/', nahe: [49.61423, 6.15502], km: 0.3 },
  'NYX Food & Wine Experience': { p: 17, q: 'nyx.lu', u: 'https://www.nyx.lu/en/lunch-menu', nahe: [49.5030871, 5.940879], km: 0.3 },
  'Bistrot V\'Diterraneo': { p: 14.9, q: 'bistrotvditerraneo.lu', u: 'https://www.bistrotvditerraneo.lu/', nahe: [49.5016426, 5.9483157], km: 0.3 },
  'New Boston': { p: 16, q: 'newboston.lu', u: 'https://newboston.lu/menu-de-la-semaine', nahe: [49.534588, 6.0281057], km: 0.3 },
  'Tchiz': { p: 20, q: 'tchiz.lu', u: 'https://tchiz.lu/', nahe: [49.50141, 5.9458765], km: 0.3 },
  'L\'Angolo Divino': { p: 15.9, q: 'langolodivino.lu', u: 'https://www.langolodivino.lu/', nahe: [49.5222193, 5.9212965], km: 0.3 },
  'Wok Grill': { p: 13, q: 'lacarte.menu', u: 'https://lacarte.menu/restaurants/thionville/work-grill/menu', nahe: [49.3583608, 6.1369597], km: 0.3 },
  'WY. in Maastricht': { p: 95, q: 'wyinmaastricht.nl', u: 'https://wyinmaastricht.nl/', nahe: [50.84618, 5.68658], km: 0.3 },
  'Haricot': { p: 125, q: 'haricotmaastricht.nl', u: 'https://haricotmaastricht.nl/menu/', nahe: [50.85799, 5.69699], km: 0.3 },
  'Hesperius': { p: 11.9, q: 'restaurant-hesperius.fr', u: 'http://restaurant-hesperius.fr/notre-carte.html', nahe: [49.11953, 6.1728], km: 0.3 },
  'Di Zen': { p: 12.5, q: 'dizenmetz.fr', u: 'https://dizenmetz.fr/menu/', nahe: [49.11962, 6.17271], km: 0.3 },
  'Le Bistrot de G.': { p: 12.5, q: 'restaurant-bistrotdeg.com', u: 'https://restaurant-bistrotdeg.com/carte-menus-restaurant-bistrot-g-metz.html', nahe: [49.11954, 6.17263], km: 0.3 },
  'Le Rond Point': { p: 13.9, q: 'lerondpointmetz.fr', u: 'https://lerondpointmetz.fr/', nahe: [49.10894, 6.16633], km: 0.3 },
  "2'Moiselles": { p: 15, q: '2moiselles.net', u: 'https://www.2moiselles.net/', nahe: [49.1164, 6.18337], km: 0.3 },
  'Restaurant Bastion': { p: 30, q: 'bastion-nancy.fr', u: 'https://www.bastion-nancy.fr/dejeuner', nahe: [48.69893, 6.18786], km: 0.3 },
  'La Petite Cuillère': { p: 16, q: 'lapetitecuillere.fr', u: 'https://www.lapetitecuillere.fr/formule-midi/', nahe: [48.698, 6.17849], km: 0.3 },
  'TT histoire': { p: 28, q: 'tthistoirerestaurant.com', u: 'https://www.tthistoirerestaurant.com/nos-menus.html', nahe: [48.69241, 6.18697], km: 0.3 },
  'Le Vivier': { p: 15.9, q: 'le-vivier-nancy.fr', u: 'https://www.le-vivier-nancy.fr/la-carte-w1', nahe: [48.69423, 6.18152], km: 0.3 },
  'La Gentilhommière': { p: 27, q: 'lagentilhommierenancy.fr', u: 'https://www.lagentilhommierenancy.fr', nahe: [48.69408, 6.18097], km: 0.3 },
  'Épicéa': { p: 31, q: 'epicea-nancy.fr', u: 'https://epicea-nancy.fr/la-carte/', nahe: [48.6862, 6.19171], km: 0.3 },
  "La Toq'": { p: 29, q: 'latoq.fr', u: 'https://www.latoq.fr/menus', nahe: [48.69622, 6.17868], km: 0.3 },
  'Sauerstuff': { p: 18, q: 'sauerstuff.lu', u: 'https://sauerstuff.lu/', nahe: [49.85893, 6.14174], km: 0.3 },
  'Beim Nuddels Kniwweler': { p: 14.5, q: 'nuddelskniwweler.lu', u: 'https://www.nuddelskniwweler.lu/fr/3/menu-du-jour/', nahe: [49.76802, 6.11525], km: 0.3 },
  'Openrice Roost': { p: 14.9, q: 'openrice-roost.lu', u: 'https://openrice-roost.lu/', nahe: [49.788, 6.09637], km: 0.3 },
  'Bar Bari': { p: 10, q: 'bar-bari.lu', u: 'https://www.bar-bari.lu/', nahe: [49.84798, 6.10066], km: 0.3 },
  'Restaurant Alexis-Heck': { p: 30, q: 'ehtl.lu', u: 'https://www.ehtl.lu/restaurants/', nahe: [49.86694, 6.15924], km: 0.3 },
  'Fiducia': { p: 19, q: 'facebook.com', u: 'https://www.facebook.com/restaurantlafiducia/', nahe: [49.84819, 6.1009], km: 0.3 },
  'L\'Osteria': { p: 14.95, q: 'facebook.com', u: 'https://www.facebook.com/losteria.Saarbruecken.TriererStr/', alt: true, nahe: [49.2409, 6.9856], km: 0.3 },
  'Zur Wilden Ente': { p: 12.9, q: 'facebook.com', u: 'https://www.facebook.com/@WirtshausWildeEnte/', alt: true, nahe: [49.1969, 7.0272], km: 0.3 },
  'Sadler': { p: 52, q: 'dissapore.com', u: 'https://www.dissapore.com/ristoranti/quanto-costa-mangiare-negli-stellati-di-milano/', nahe: [45.46, 9.19], km: 15 },
  'IYO': { p: 35, q: 'guide.michelin.com', u: 'https://guide.michelin.com/it/it/notizia/dining-out/i-ristoranti-stellati-meno-cari-d-italia-guida-michelin-2026', nahe: [45.46, 9.19], km: 15 },
  'Osteria del Viandante': { p: 35, q: 'guide.michelin.com', u: 'https://guide.michelin.com/it/it/notizia/dining-out/i-ristoranti-stellati-meno-cari-d-italia-guida-michelin-2026', nahe: [44.65, 10.78], km: 15 },
  'Prodigi': { p: 45, q: 'timeout.es', u: 'https://www.timeout.es/barcelona/es/restaurantes/menus-de-mediodia-de-estrella-michelin', nahe: [41.39, 2.17], km: 15 },
  'Caelis': { p: 42, q: 'timeout.es', u: 'https://www.timeout.es/barcelona/es/restaurantes/menus-de-mediodia-de-estrella-michelin', nahe: [41.39, 2.17], km: 15 },
  'Clairefontaine': { p: 62, q: 'tables-auberges.com', u: 'https://www.tables-auberges.com/en/hotels-restaurants/luxembourg/luxembourg/46482-restaurant-clairefontaine' }
};
// Name der Quelle fuer die Anzeige: Facebook, Presse oder die Seite des Hauses
const QUELLEN = { 'paperjam.lu': 'Paperjam', 'luxtoday.lu': 'Luxtoday', 'gaultmillau.com': 'Gault&Millau', 'tables-auberges.com': 'Tables & Auberges', 'dissapore.com': 'Dissapore', 'editus.lu': 'Editus', 'lacarte.menu': 'lacarte.menu', 'guide.michelin.com': 'Michelin Guide', 'timeout.es': 'Time Out', 'club': 'bonsvivants.lu' };
const quellenName = o => o.mittag.q === 'facebook.com' ? 'Facebook' : QUELLEN[o.mittag.q] || o.n;
// Ohne bekannten Mittagspreis: Richtwert "meist bis 25 EUR" (nicht bestaetigt), aber nie fuer Sterne, teure Abendmenues und von uns getestete Haeuser
const richtwert = o => !o.mittag && !o.test && !(o.s > 0) && !o.k100 && !o.k50 && !o.bib && !((abPreis(o) || 0) >= 40);
const RICHT = { de: ['Mittagsmen\u00fc meist bis 25 \u20ac', 'Preis bitte beim Haus pr\u00fcfen'], fr: ['Menu du midi le plus souvent jusqu\u2019\u00e0 25 \u20ac', 'Prix \u00e0 v\u00e9rifier aupr\u00e8s du restaurant'], en: ['Lunch menu usually up to \u20ac25', 'Please check the price with the restaurant'], nl: ['Lunchmenu meestal tot \u20ac25', 'Vraag de prijs na bij het restaurant'] };
const teuerM = o => !o.mittag && !o.test && !(o.s > 0) && !!(o.k100 || o.k50 || o.bib || (abPreis(o) || 0) >= 40);
const TEUERM = { de: ['Abendmen\u00fc ab 40 \u20ac', 'Abendmen\u00fc ab 100 \u20ac', 'Mittagspreis bitte erfragen'], fr: ['Menu du soir dès 40 \u20ac', 'Menu du soir dès 100 \u20ac', 'Prix du midi à demander'], en: ['Dinner menu from \u20ac40', 'Dinner menu from \u20ac100', 'Please ask for the lunch price'], nl: ['Dinermenu vanaf \u20ac40', 'Dinermenu vanaf \u20ac100', 'Vraag de lunchprijs na'] };
const KATM = { m25: o => (o.mittag && o.mittag.p <= 25) || richtwert(o), mplus: o => (o.mittag && o.mittag.p > 25) || teuerM(o), stern: o => o.s > 0 };
// Kurze Erklaerung unter den Kacheln Mittag und Abend
const KACHELTEXT = {

  wohin: { de: 'Sterne, Men\u00fcs ab 40 \u20ac und weitere Restaurants', fr: '\u00e9toil\u00e9s, menus d\u00e9s 40 \u20ac et autres restaurants', en: 'Stars, menus from \u20ac40 and other restaurants', nl: 'Sterren, menu’s vanaf €40 en andere restaurants' }
};
const MITTAGHINWEIS = { de: 'Diese Liste zeigt alle Restaurants, von g\u00fcnstig bis Stern, und gilt auch f\u00fcr abends. Die Preise sind Mittagspreise.', fr: 'Cette liste montre tous les restaurants, de l\u2019abordable \u00e0 l\u2019\u00e9toil\u00e9, et vaut aussi pour le soir. Les prix sont ceux du midi.', en: 'This list shows all restaurants, from affordable to starred, and also applies to the evening. Prices are lunch prices.', nl: 'Deze lijst toont alle restaurants, van betaalbaar tot met sterren, en geldt ook voor de avond. De prijzen zijn lunchprijzen.' };
const RICHTA = { de: ['Preis nicht gepr\u00fcft', 'Abendmen\u00fc meist unter 40 \u20ac \u00b7 bitte beim Haus pr\u00fcfen'], fr: ['Prix non v\u00e9rifi\u00e9', 'Menu du soir souvent sous 40 \u20ac \u00b7 \u00e0 v\u00e9rifier aupr\u00e8s du restaurant'], en: ['Price not checked', 'Dinner menu usually under \u20ac40 \u00b7 please check with the restaurant'], nl: ['Prijs niet gecontroleerd', 'Dinermenu meestal onder \u20ac40 \u00b7 vraag het na bij het restaurant'] };
const richtA = o => !o.test && !o.preis && KAT.rest(o);
const ABENDFUSS = { de: '* Men\u00fcpreise pro Person, ohne Wein', fr: '* Prix des menus par personne, sans les vins', en: '* Menu prices per person, without wine', nl: '* Menuprijzen per persoon, zonder wijn' };
// Regionen: gewaehlt auf der Startseite, gespeichert nur als Auswahl auf dem Geraet. Kaesten duerfen sich an Grenzen ueberlappen.
const REGIONEN = ['luxemburg', 'belgien', 'niederlande', 'slowakei', 'saarland', 'rheinlandpfalz', 'nordrheinwestfalen', 'hessen', 'niedersachsen', 'schleswigholstein', 'brandenburg', 'badenwuerttemberg', 'bayern', 'thueringen', 'sachsen', 'mecklenburgvorpommern', 'sachsenanhalt', 'bremen', 'berlin', 'hamburg', 'grandest', 'hautsdefrance', 'iledefrance', 'normandie', 'bretagne', 'paysdelaloire', 'centrevaldeloire', 'bourgognefranchecomte', 'auvergnerhonealpes', 'paca', 'occitanie', 'nouvelleaquitaine', 'korsika', 'lombardia', 'piemonte', 'valledaosta', 'liguria', 'trentino', 'veneto', 'friuli', 'emiliaromagna', 'toscana', 'umbria', 'marche', 'lazio', 'abruzzo', 'molise', 'campania', 'puglia', 'basilicata', 'calabria', 'sicilia', 'sardegna', 'cataluna', 'madrid', 'andalucia', 'valencia', 'baleares', 'paisvasco', 'galicia', 'asturias', 'cantabria', 'navarra', 'larioja', 'aragon', 'castillaleon', 'castillalamancha', 'extremadura', 'murcia', 'frankreich', 'deutschland', 'alpen', 'sued', 'weitere'];
const REGFERTIG = ['luxemburg', 'belgien', 'niederlande', 'saarland', 'rheinlandpfalz', 'nordrheinwestfalen', 'hessen', 'niedersachsen', 'schleswigholstein', 'brandenburg', 'badenwuerttemberg', 'bayern', 'thueringen', 'sachsen', 'mecklenburgvorpommern', 'sachsenanhalt', 'bremen', 'berlin', 'hamburg', 'slowakei', 'grandest', 'hautsdefrance', 'iledefrance', 'normandie', 'bretagne', 'paysdelaloire', 'centrevaldeloire', 'bourgognefranchecomte', 'auvergnerhonealpes', 'paca', 'occitanie', 'nouvelleaquitaine', 'korsika', 'lombardia', 'piemonte', 'valledaosta', 'liguria', 'trentino', 'veneto', 'friuli', 'emiliaromagna', 'toscana', 'umbria', 'marche', 'lazio', 'abruzzo', 'molise', 'campania', 'puglia', 'basilicata', 'calabria', 'sicilia', 'sardegna', 'cataluna', 'madrid', 'andalucia', 'valencia', 'baleares', 'paisvasco', 'galicia', 'asturias', 'cantabria', 'navarra', 'larioja', 'aragon', 'castillaleon', 'castillalamancha', 'extremadura', 'murcia'];
const FRAFERTIG = ['grandest', 'hautsdefrance', 'iledefrance', 'normandie', 'bretagne', 'paysdelaloire', 'centrevaldeloire', 'bourgognefranchecomte', 'auvergnerhonealpes', 'paca', 'occitanie', 'nouvelleaquitaine', 'korsika']; // fertige franzoesische Regionen
const FRAALLE = [['grandest', 'Grand Est'], ['hautsdefrance', 'Hauts-de-France'], ['iledefrance', '\u00cele-de-France'], ['normandie', 'Normandie'], ['bretagne', 'Bretagne'], ['paysdelaloire', 'Pays de la Loire'], ['centrevaldeloire', 'Centre-Val de Loire'], ['bourgognefranchecomte', 'Bourgogne-Franche-Comt\u00e9'], ['auvergnerhonealpes', 'Auvergne-Rh\u00f4ne-Alpes'], ['paca', 'Provence-Alpes-C\u00f4te d\u2019Azur'], ['occitanie', 'Occitanie'], ['nouvelleaquitaine', 'Nouvelle-Aquitaine'], ['korsika', 'Korsika / Corse']];
const ITFERTIG = ['lombardia', 'piemonte', 'valledaosta', 'liguria', 'trentino', 'veneto', 'friuli', 'emiliaromagna', 'toscana', 'umbria', 'marche', 'lazio', 'abruzzo', 'molise', 'campania', 'puglia', 'basilicata', 'calabria', 'sicilia', 'sardegna']; // Italien
const ESFERTIG = ['cataluna', 'madrid', 'andalucia', 'valencia', 'baleares', 'paisvasco', 'galicia', 'asturias', 'cantabria', 'navarra', 'larioja', 'aragon', 'castillaleon', 'castillalamancha', 'extremadura', 'murcia']; // Spanien
const DEUFERTIG = ['saarland', 'rheinlandpfalz', 'nordrheinwestfalen', 'hessen', 'niedersachsen', 'schleswigholstein', 'brandenburg', 'badenwuerttemberg', 'bayern', 'thueringen', 'sachsen', 'mecklenburgvorpommern', 'sachsenanhalt', 'bremen', 'berlin', 'hamburg']; // fertige deutsche Bundeslaender (Unterpunkte von Deutschland)
const REGSTAND = { niederlande: { de: 'Nummern teils offen', fr: 'num\u00e9ros en partie manquants', en: 'some numbers still missing', nl: 'sommige nummers ontbreken nog' }, belgien: { de: 'Nummern teils offen', fr: 'num\u00e9ros en partie manquants', en: 'some numbers still missing', nl: 'sommige nummers ontbreken nog' } }; // nur diese Regionen sind fertig geprueft, alle anderen zeigen "kommt noch"
// Der Kern von Luxemburg gehoert nicht zur Region Belgien, auch wenn der Belgien-Kasten ihn umschliesst
const REGAUS = { belgien: [[49.40, 50.17, 5.95, 6.55]] };
const REGKASTEN = {
  luxemburg: [[49.40, 50.20, 5.70, 6.55]],
  belgien: [[49.45, 51.55, 2.50, 6.45]],
  niederlande: [[50.70, 53.60, 3.30, 7.25]],
  saarland: [[49.10, 49.65, 6.34, 7.42]],
  rheinlandpfalz: [[48.90, 50.95, 6.10, 8.55]],
  nordrheinwestfalen: [[50.30, 52.55, 5.85, 9.50]],
  hessen: [[49.39, 51.66, 7.77, 10.24]],
  niedersachsen: [[51.29, 53.90, 6.65, 11.60]],
  schleswigholstein: [[53.36, 55.06, 7.80, 11.35]],
  brandenburg: [[51.35, 53.57, 11.25, 14.78]],
  badenwuerttemberg: [[47.50, 49.80, 7.45, 10.55]],
  bayern: [[47.27, 50.57, 8.97, 13.85]],
  thueringen: [[50.20, 51.65, 9.87, 12.66]],
  sachsen: [[50.17, 51.69, 11.87, 15.05]],
  mecklenburgvorpommern: [[53.11, 54.69, 10.59, 14.42]],
  sachsenanhalt: [[50.93, 53.05, 10.56, 13.19]],
  bremen: [[52.97, 53.66, 8.45, 9.02]],
  berlin: [[52.33, 52.68, 13.08, 13.77]],
  hamburg: [[53.39, 53.75, 9.70, 10.35]],
  slowakei: [[47.70, 49.62, 16.80, 22.60]],
  grandest: [[47.40, 50.17, 3.38, 8.24]],
  hautsdefrance: [[48.84, 51.09, 1.38, 4.26]],
  iledefrance: [[48.12, 49.24, 1.45, 3.56]],
  normandie: [[48.18, 50.07, -1.96, 1.8]],
  bretagne: [[47.28, 49.11, -5.14, -1.02]],
  paysdelaloire: [[46.27, 48.57, -2.63, 0.92]],
  centrevaldeloire: [[46.35, 48.94, 0.05, 3.13]],
  bourgognefranchecomte: [[46.16, 48.4, 2.84, 7.14]],
  auvergnerhonealpes: [[44.12, 46.8, 2.06, 7.19]],
  paca: [[42.98, 45.13, 4.23, 7.72]],
  occitanie: [[42.33, 45.05, -0.33, 4.85]],
  nouvelleaquitaine: [[42.78, 47.18, -1.79, 2.61]],
  korsika: [[41.33, 43.03, 8.53, 9.56]],
  lombardia: [[44.68, 46.64, 8.5, 11.43]],
  piemonte: [[44.06, 46.46, 6.63, 9.21]],
  valledaosta: [[45.47, 45.99, 6.8, 7.94]],
  liguria: [[43.78, 44.68, 7.5, 10.07]],
  trentino: [[45.67, 47.09, 10.38, 12.48]],
  veneto: [[44.79, 46.68, 10.62, 13.1]],
  friuli: [[45.58, 46.65, 12.32, 13.92]],
  emiliaromagna: [[43.73, 45.14, 9.2, 12.76]],
  toscana: [[42.24, 44.47, 9.69, 12.37]],
  umbria: [[42.36, 43.62, 11.89, 13.26]],
  marche: [[42.69, 43.97, 12.19, 13.92]],
  lazio: [[40.78, 42.84, 11.45, 14.03]],
  abruzzo: [[41.68, 42.9, 13.02, 14.78]],
  molise: [[41.36, 42.07, 13.94, 15.16]],
  campania: [[39.99, 41.51, 13.76, 15.81]],
  puglia: [[39.79, 42.23, 14.93, 18.52]],
  basilicata: [[39.9, 41.14, 15.33, 16.87]],
  calabria: [[37.92, 40.14, 15.63, 17.21]],
  sicilia: [[35.49, 38.82, 11.93, 15.65]],
  sardegna: [[38.86, 41.31, 8.13, 9.83]],
  cataluna: [[40.52, 42.86, 0.16, 3.32]],
  madrid: [[39.88, 41.17, -4.58, -3.05]],
  andalucia: [[35.94, 38.73, -7.52, -1.63]],
  valencia: [[37.84, 40.79, -1.53, 0.69]],
  baleares: [[38.64, 40.09, 1.16, 4.33]],
  paisvasco: [[42.47, 43.46, -3.45, -1.73]],
  galicia: [[41.81, 43.79, -9.3, -6.73]],
  asturias: [[42.88, 43.67, -7.18, -4.51]],
  cantabria: [[42.76, 43.51, -4.85, -3.15]],
  navarra: [[41.91, 43.31, -2.5, -0.72]],
  larioja: [[41.92, 42.64, -3.13, -1.68]],
  aragon: [[39.85, 42.92, -2.17, 0.77]],
  castillaleon: [[40.08, 43.24, -7.08, -1.78]],
  castillalamancha: [[38.02, 41.33, -5.41, -0.92]],
  extremadura: [[37.94, 40.49, -7.54, -4.65]],
  murcia: [[37.37, 38.76, -2.34, -0.65]],
  frankreich: [[41.30, 51.10, -5.30, 8.30]],
  deutschland: [[47.20, 55.10, 5.80, 15.10]],
  alpen: [[45.80, 47.90, 5.90, 10.60], [46.30, 49.10, 9.50, 17.20]],
  sued: [[34.80, 43.90, -10.00, 3.50], [34.50, 47.10, 6.60, 28.50]]
};
const REGNAMEN = {
  luxemburg: { de: 'Luxemburg', fr: 'Luxembourg', en: 'Luxembourg', nl: 'Luxemburg' },
  belgien: { de: 'Belgien', fr: 'Belgique', en: 'Belgium', nl: 'België' },
  niederlande: { de: 'Niederlande', fr: 'Pays-Bas', en: 'Netherlands', nl: 'Nederland' },
  saarland: { de: 'Saarland', fr: 'Sarre', en: 'Saarland', nl: 'Saarland' },
  rheinlandpfalz: { de: 'Rheinland-Pfalz', fr: 'Rh\u00e9nanie-Palatinat', en: 'Rhineland-Palatinate', nl: 'Rijnland-Palts' },
  nordrheinwestfalen: { de: 'Nordrhein-Westfalen', fr: 'Rh\u00e9nanie-du-Nord-Westphalie', en: 'North Rhine-Westphalia', nl: 'Noordrijn-Westfalen' },
  hessen: { de: 'Hessen', fr: 'Hesse', en: 'Hesse', nl: 'Hessen' },
  niedersachsen: { de: 'Niedersachsen', fr: 'Basse-Saxe', en: 'Lower Saxony', nl: 'Nedersaksen' },
  schleswigholstein: { de: 'Schleswig-Holstein', fr: 'Schleswig-Holstein', en: 'Schleswig-Holstein', nl: 'Sleeswijk-Holstein' },
  brandenburg: { de: 'Brandenburg', fr: 'Brandebourg', en: 'Brandenburg', nl: 'Brandenburg' },
  badenwuerttemberg: { de: 'Baden-W\u00fcrttemberg', fr: 'Bade-Wurtemberg', en: 'Baden-W\u00fcrttemberg', nl: 'Baden-W\u00fcrttemberg' },
  bayern: { de: 'Bayern', fr: 'Bavi\u00e8re', en: 'Bavaria', nl: 'Beieren' },
  thueringen: { de: 'Th\u00fcringen', fr: 'Thuringe', en: 'Thuringia', nl: 'Thüringen' },
  sachsen: { de: 'Sachsen', fr: 'Saxe', en: 'Saxony', nl: 'Saksen' },
  mecklenburgvorpommern: { de: 'Mecklenburg-Vorpommern', fr: 'Mecklembourg-Pom\u00e9ranie', en: 'Mecklenburg-Western Pomerania', nl: 'Mecklenburg-Voor-Pommeren' },
  sachsenanhalt: { de: 'Sachsen-Anhalt', fr: 'Saxe-Anhalt', en: 'Saxony-Anhalt', nl: 'Saksen-Anhalt' },
  bremen: { de: 'Bremen', fr: 'Br\u00eame', en: 'Bremen', nl: 'Bremen' },
  berlin: { de: 'Berlin', fr: 'Berlin', en: 'Berlin', nl: 'Berlijn' },
  hamburg: { de: 'Hamburg', fr: 'Hambourg', en: 'Hamburg', nl: 'Hamburg' },
  slowakei: { de: 'Slowakei', fr: 'Slovaquie', en: 'Slovakia', nl: 'Slowakije' },
  grandest: { de: 'Grand Est', fr: 'Grand Est', en: 'Grand Est', nl: 'Grand Est' },
  hautsdefrance: { de: "Hauts-de-France", fr: "Hauts-de-France", en: "Hauts-de-France", nl: "Hauts-de-France" },
  iledefrance: { de: "Île-de-France", fr: "Île-de-France", en: "Île-de-France", nl: "Île-de-France" },
  normandie: { de: "Normandie", fr: "Normandie", en: "Normandy", nl: "Normandië" },
  bretagne: { de: "Bretagne", fr: "Bretagne", en: "Brittany", nl: "Bretagne" },
  paysdelaloire: { de: "Pays de la Loire", fr: "Pays de la Loire", en: "Pays de la Loire", nl: "Pays de la Loire" },
  centrevaldeloire: { de: "Centre-Val de Loire", fr: "Centre-Val de Loire", en: "Centre-Val de Loire", nl: "Centre-Val de Loire" },
  bourgognefranchecomte: { de: "Bourgogne-Franche-Comté", fr: "Bourgogne-Franche-Comté", en: "Bourgogne-Franche-Comté", nl: "Bourgogne-Franche-Comté" },
  auvergnerhonealpes: { de: "Auvergne-Rhône-Alpes", fr: "Auvergne-Rhône-Alpes", en: "Auvergne-Rhône-Alpes", nl: "Auvergne-Rhône-Alpes" },
  paca: { de: "Provence-Alpes-Côte d’Azur", fr: "Provence-Alpes-Côte d’Azur", en: "Provence-Alpes-Côte d’Azur", nl: "Provence-Alpes-Côte d’Azur" },
  occitanie: { de: "Occitanie", fr: "Occitanie", en: "Occitanie", nl: "Occitanie" },
  nouvelleaquitaine: { de: "Nouvelle-Aquitaine", fr: "Nouvelle-Aquitaine", en: "Nouvelle-Aquitaine", nl: "Nouvelle-Aquitaine" },
  korsika: { de: "Korsika", fr: "Corse", en: "Corsica", nl: "Corsica" },
  lombardia: { de: "Lombardei", fr: "Lombardie", en: "Lombardy", nl: "Lombardije" },
  piemonte: { de: "Piemont", fr: "Piémont", en: "Piedmont", nl: "Piëmont" },
  valledaosta: { de: "Aostatal", fr: "Vallée d’Aoste", en: "Aosta Valley", nl: "Valle d’Aosta" },
  liguria: { de: "Ligurien", fr: "Ligurie", en: "Liguria", nl: "Ligurië" },
  trentino: { de: "Trentino-Südtirol", fr: "Trentin-Haut-Adige", en: "Trentino-South Tyrol", nl: "Trentino-Zuid-Tirol" },
  veneto: { de: "Venetien", fr: "Vénétie", en: "Veneto", nl: "Veneto" },
  friuli: { de: "Friaul-Julisch Venetien", fr: "Frioul-Vénétie Julienne", en: "Friuli Venezia Giulia", nl: "Friuli-Venezia Giulia" },
  emiliaromagna: { de: "Emilia-Romagna", fr: "Émilie-Romagne", en: "Emilia-Romagna", nl: "Emilia-Romagna" },
  toscana: { de: "Toskana", fr: "Toscane", en: "Tuscany", nl: "Toscane" },
  umbria: { de: "Umbrien", fr: "Ombrie", en: "Umbria", nl: "Umbrië" },
  marche: { de: "Marken", fr: "Marches", en: "Marche", nl: "Marche" },
  lazio: { de: "Latium", fr: "Latium", en: "Lazio", nl: "Lazio" },
  abruzzo: { de: "Abruzzen", fr: "Abruzzes", en: "Abruzzo", nl: "Abruzzen" },
  molise: { de: "Molise", fr: "Molise", en: "Molise", nl: "Molise" },
  campania: { de: "Kampanien", fr: "Campanie", en: "Campania", nl: "Campanië" },
  puglia: { de: "Apulien", fr: "Pouilles", en: "Apulia", nl: "Apulië" },
  basilicata: { de: "Basilikata", fr: "Basilicate", en: "Basilicata", nl: "Basilicata" },
  calabria: { de: "Kalabrien", fr: "Calabre", en: "Calabria", nl: "Calabrië" },
  sicilia: { de: "Sizilien", fr: "Sicile", en: "Sicily", nl: "Sicilië" },
  sardegna: { de: "Sardinien", fr: "Sardaigne", en: "Sardinia", nl: "Sardinië" },
  cataluna: { de: "Katalonien", fr: "Catalogne", en: "Catalonia", nl: "Catalonië" },
  madrid: { de: "Madrid", fr: "Madrid", en: "Madrid", nl: "Madrid" },
  andalucia: { de: "Andalusien", fr: "Andalousie", en: "Andalusia", nl: "Andalusië" },
  valencia: { de: "Valencia", fr: "Communauté valencienne", en: "Valencia", nl: "Valencia" },
  baleares: { de: "Balearen", fr: "Baléares", en: "Balearic Islands", nl: "Balearen" },
  paisvasco: { de: "Baskenland", fr: "Pays basque", en: "Basque Country", nl: "Baskenland" },
  galicia: { de: "Galicien", fr: "Galice", en: "Galicia", nl: "Galicië" },
  asturias: { de: "Asturien", fr: "Asturies", en: "Asturias", nl: "Asturië" },
  cantabria: { de: "Kantabrien", fr: "Cantabrie", en: "Cantabria", nl: "Cantabrië" },
  navarra: { de: "Navarra", fr: "Navarre", en: "Navarre", nl: "Navarra" },
  larioja: { de: "La Rioja", fr: "La Rioja", en: "La Rioja", nl: "La Rioja" },
  aragon: { de: "Aragonien", fr: "Aragon", en: "Aragon", nl: "Aragón" },
  castillaleon: { de: "Kastilien-León", fr: "Castille-et-León", en: "Castile and León", nl: "Castilië en León" },
  castillalamancha: { de: "Kastilien-La Mancha", fr: "Castille-La Manche", en: "Castilla-La Mancha", nl: "Castilië-La Mancha" },
  extremadura: { de: "Extremadura", fr: "Estrémadure", en: "Extremadura", nl: "Extremadura" },
  murcia: { de: "Murcia", fr: "Murcie", en: "Murcia", nl: "Murcia" },
  frankreich: { de: 'Frankreich', fr: 'France', en: 'France', nl: 'Frankrijk' },
  deutschland: { de: 'Deutschland', fr: 'Allemagne', en: 'Germany', nl: 'Duitsland' },
  alpen: { de: 'Schweiz & \u00d6sterreich', fr: 'Suisse & Autriche', en: 'Switzerland & Austria', nl: 'Zwitserland & Oostenrijk' },
  sued: { de: 'S\u00fcdeuropa', fr: 'Europe du Sud', en: 'Southern Europe', nl: 'Zuid-Europa' },
  italien: { de: 'Italien', fr: 'Italie', en: 'Italy', nl: 'Itali\u00eb' },
  spanien: { de: 'Spanien', fr: 'Espagne', en: 'Spain', nl: 'Spanje' },
  weitere: { de: 'Weitere L\u00e4nder', fr: 'Autres pays', en: 'Other countries', nl: 'Overige landen' }
};
const imKasten = (o, k) => o.p[0] >= k[0] && o.p[0] <= k[1] && o.p[1] >= k[2] && o.p[1] <= k[3];
const regionenAuswahl = () => (window.BV_REGIONEN && window.BV_REGIONEN.length ? window.BV_REGIONEN : ['luxemburg']);
// Nur Regionen laden, die hoechstens 100 km vom gewaehlten Ort entfernt liegen (Kasten-Abstand); weiter entfernte angehakte Regionen kommen erst beim Verschieben dorthin
const NAHE_KM = 100;
const regionAbstandKm = (r, p) => { let best = Infinity; for (const k of REGKASTEN[r] || []) { const dy = Math.max(k[0] - p[0], 0, p[0] - k[1]) * 111.2, dx = Math.max(k[2] - p[1], 0, p[1] - k[3]) * 111.2 * Math.cos(p[0] * Math.PI / 180); best = Math.min(best, Math.hypot(dx, dy)); } return best; };
const nahUngeladen = p => regionenAuswahl().filter(r => window.BV_DATEIEN && window.BV_DATEIEN[r] && !(window.BV_GELADEN || {})[r] && regionAbstandKm(r, p) <= NAHE_KM);
const naheNachladen = () => { const f = nahUngeladen(fdMitte || STAEDTE.Luxembourg); if (!f.length) return false; regionenLaden(f); return true; };
// Haeuser mit Stadtnamen jenseits der Grenze (z. B. Maastricht im Belgien-Kasten) gehoeren nicht zu Luxemburg/Belgien
const FREMDSTADT = /^(Maastricht|Roermond|Venlo|Heerlen|Weert|Eindhoven|Tilburg|Breda|Bergen op Zoom|Roosendaal|Valkenswaard|Geleen|Sittard|Kerkrade|Heinsberg|Aachen|M\u00f6nchengladbach|D\u00fcsseldorf|K\u00f6ln|Trier|Paris|Lille|Metz|Dunkerque|Valenciennes|Maubeuge|Charleville|Sedan|Longwy|Thionville)/i;
// Zuordnung nach echter Landesgrenze (grenzen.js, vereinfacht): jeder Punkt gehoert zu genau einer Region oder zu keiner
const GRENZREGION = { luxemburg: 'luxemburg', belgien: 'belgien', niederlande: 'niederlande', saarland: 'saarland', rheinlandpfalz: 'rheinlandpfalz', nordrheinwestfalen: 'nordrheinwestfalen', hessen: 'hessen', niedersachsen: 'niedersachsen', schleswigholstein: 'schleswigholstein', brandenburg: 'brandenburg', badenwuerttemberg: 'badenwuerttemberg', bayern: 'bayern', thueringen: 'thueringen', sachsen: 'sachsen', mecklenburgvorpommern: 'mecklenburgvorpommern', sachsenanhalt: 'sachsenanhalt', bremen: 'bremen', berlin: 'berlin', hamburg: 'hamburg', slowakei: 'slowakei', grandest: 'grandest', hautsdefrance: 'hautsdefrance', iledefrance: 'iledefrance', normandie: 'normandie', bretagne: 'bretagne', paysdelaloire: 'paysdelaloire', centrevaldeloire: 'centrevaldeloire', bourgognefranchecomte: 'bourgognefranchecomte', auvergnerhonealpes: 'auvergnerhonealpes', paca: 'paca', occitanie: 'occitanie', nouvelleaquitaine: 'nouvelleaquitaine', korsika: 'korsika', lombardia: 'lombardia', piemonte: 'piemonte', valledaosta: 'valledaosta', liguria: 'liguria', trentino: 'trentino', veneto: 'veneto', friuli: 'friuli', emiliaromagna: 'emiliaromagna', toscana: 'toscana', umbria: 'umbria', marche: 'marche', lazio: 'lazio', abruzzo: 'abruzzo', molise: 'molise', campania: 'campania', puglia: 'puglia', basilicata: 'basilicata', calabria: 'calabria', sicilia: 'sicilia', sardegna: 'sardegna', cataluna: 'cataluna', madrid: 'madrid', andalucia: 'andalucia', valencia: 'valencia', baleares: 'baleares', paisvasco: 'paisvasco', galicia: 'galicia', asturias: 'asturias', cantabria: 'cantabria', navarra: 'navarra', larioja: 'larioja', aragon: 'aragon', castillaleon: 'castillaleon', castillalamancha: 'castillalamancha', extremadura: 'extremadura', murcia: 'murcia' };
const GRENZEN = Object.entries(window.GRENZEN || {}).map(([name, ringe]) => ({ name, ringe: ringe.map(r => { let a = 90, b = -90, c = 180, d = -180; for (let i = 0; i < r.length; i += 2) { if (r[i] < a) a = r[i]; if (r[i] > b) b = r[i]; if (r[i + 1] < c) c = r[i + 1]; if (r[i + 1] > d) d = r[i + 1]; } return { r, a, b, c, d }; }) }));
const imRing = (g, la, lo) => { if (la < g.a || la > g.b || lo < g.c || lo > g.d) return false; const r = g.r; let drin = false; for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) { const yi = r[i], xi = r[i + 1], yj = r[j], xj = r[j + 1]; if ((yi > la) !== (yj > la) && lo < (xj - xi) * (la - yi) / (yj - yi) + xi) drin = !drin; } return drin; };
const regionCache = new Map();
const regionPunkt = p => { if (!p) return null; const k = p[0] + ',' + p[1]; let x = regionCache.get(k); if (x !== undefined) return x; x = null; for (const g of GRENZEN) if (g.ringe.some(r => imRing(r, p[0], p[1]))) { x = GRENZREGION[g.name] || g.name; break; } regionCache.set(k, x); return x; };
const ANDEREKASTEN = ['frankreich', 'deutschland', 'alpen', 'sued'];
const inRegion = o => {
  const w = regionenAuswahl();
  if (w.length >= REGIONEN.length) return true;
  const r = regionPunkt(o.p);
  if (r === 'deutschland' && !REGFERTIG.includes('deutschland')) return false;
  if (r) return w.includes(r);
  return w.includes('weitere') && (imKasten(o, SKKASTEN) || !ANDEREKASTEN.some(x => (REGKASTEN[x] || []).some(k => imKasten(o, k))));
};const regionenKasten = () => {
  const titel = ({ de: 'Wo suchst du?', fr: 'O\u00f9 cherchez-vous ?', en: 'Where are you looking?', nl: 'Waar zoek je?' })[lang];
  const hinweis = ({ de: 'Alle Regionen sind angehakt. Tippe auf eine Region, um sie abzuwählen. Die anderen Regionen kommen, sobald sie fertig sind.', fr: 'Toutes les régions sont cochées. Touchez une région pour la retirer. Les autres régions suivront dès qu\u2019elles seront prêtes.', en: 'All regions are ticked. Tap a region to remove it. The other regions will follow as soon as they are ready.', nl: 'Alle regio’s staan aangevinkt. Tik op een regio om die uit te zetten. De andere regio’s volgen zodra ze klaar zijn.' })[lang];
  const bald = ({ de: 'kommt noch', fr: 'bient\u00f4t', en: 'coming soon', nl: 'komt eraan' })[lang];
  const knopf = r => REGFERTIG.includes(r)
    ? `<button type="button" class="knopf${regionenAuswahl().includes(r) ? ' voll' : ''}" data-reg="${r}" aria-pressed="${regionenAuswahl().includes(r)}">${REGNAMEN[r][lang]}${regionenAuswahl().includes(r) ? ' \u2713' : ''}</button>`
    : `<button type="button" class="knopf" disabled aria-disabled="true">${REGNAMEN[r][lang]} <small>(${bald})</small></button>`;
  // Deutschland: vorlaeufig ein Knopf mit den fertigen Bundeslaendern darunter (wenn alle 16 fertig sind, wird daraus ein einfacher Knopf)
  const DEUBALD = [];
  const deuAn = DEUFERTIG.some(r => regionenAuswahl().includes(r));
  const deuKnopf = `<button type="button" class="knopf${deuAn ? ' voll' : ''}" data-deu="1" aria-pressed="${deuAn}">${REGNAMEN.deutschland[lang]}${deuAn ? ' \u2713' : ''}</button><button type="button" class="knopf klein" data-deuoffen="1" aria-expanded="${deuOffen}">${({ de: 'Bundesl\u00e4nder', fr: 'L\u00e4nder', en: 'States', nl: 'Deelstaten' })[lang]} ${deuOffen ? '\u25b4' : '\u25be'}</button>`;
  const bl = ({ de: 'Bundesland', fr: 'Land allemand', en: 'German state', nl: 'Deelstaat' })[lang], blAlle = ({ de: 'Verfügbare deutsche Bundesländer', fr: 'Länder allemands disponibles', en: 'Available German states', nl: 'Beschikbare Duitse deelstaten' })[lang];
  const wahlAn = DEUFERTIG.filter(r => regionenAuswahl().includes(r));
  const alleTxt = ({ de: 'Alle Bundesländer', fr: 'Tous', en: 'All states', nl: 'Alle deelstaten' })[lang], alleAn = DEUFERTIG.every(r => regionenAuswahl().includes(r));
  const deuWahl = deuOffen ? `<div class="deusub2"><button type="button" class="knopf klein${alleAn ? ' voll' : ''}" data-deualle="1" aria-pressed="${alleAn}">${alleTxt}${alleAn ? ' ✓' : ''}</button>${DEUFERTIG.map(r => { const an = regionenAuswahl().includes(r); return `<button type="button" class="knopf klein${an ? ' voll' : ''}" data-bl="${r}" aria-pressed="${an}">${REGNAMEN[r][lang]}${an ? ' \u2713' : ''}</button>`; }).join('')}${DEUBALD.map(b => `<button type="button" class="knopf klein" disabled aria-disabled="true">${b[lang]} <small>(${bald})</small></button>`).join('')}</div>` : '';
  const fraAn = FRAFERTIG.some(r => regionenAuswahl().includes(r));
  const fraKnopf = `<button type="button" class="knopf${fraAn ? ' voll' : ''}" data-fra="1" aria-pressed="${fraAn}">${REGNAMEN.frankreich[lang]}${fraAn ? ' \u2713' : ''}</button><button type="button" class="knopf klein" data-fraoffen="1" aria-expanded="${fraOffen}">${({ de: 'Regionen', fr: 'R\u00e9gions', en: 'Regions', nl: 'Regio\u2019s' })[lang]} ${fraOffen ? '\u25b4' : '\u25be'}</button>`;
  const fraAlleAn = FRAFERTIG.every(r => regionenAuswahl().includes(r));
  const fraWahl = fraOffen ? `<div class="deusub2"><button type="button" class="knopf klein${fraAlleAn ? ' voll' : ''}" data-fraalle="1" aria-pressed="${fraAlleAn}">${({ de: 'Alle Regionen', fr: 'Toutes', en: 'All regions', nl: 'Alle regio\u2019s' })[lang]}${fraAlleAn ? ' \u2713' : ''}</button>${FRAALLE.map(([r, nm]) => { if (!FRAFERTIG.includes(r)) return `<button type="button" class="knopf klein" disabled aria-disabled="true">${nm} <small>(${bald})</small></button>`; const an = regionenAuswahl().includes(r); return `<button type="button" class="knopf klein${an ? ' voll' : ''}" data-bl="${r}" aria-pressed="${an}">${REGNAMEN[r][lang]}${an ? ' \u2713' : ''}</button>`; }).join('')}</div>` : '';
  const landZelle = (land, teile) => { const w = regionenAuswahl(), an = teile.some(r => w.includes(r)), alle = teile.every(r => w.includes(r)), offen = landOffen === land;
    return `<div class="deuzelle"><button type="button" class="knopf${an ? ' voll' : ''}" data-land="${land}" aria-pressed="${an}">${REGNAMEN[land][lang]}${an ? ' \u2713' : ''}</button><button type="button" class="knopf klein" data-landoffen="${land}" aria-expanded="${offen}">${({ de: 'Regionen', fr: 'R\u00e9gions', en: 'Regions', nl: 'Regio\u2019s' })[lang]} ${offen ? '\u25b4' : '\u25be'}</button>${offen ? `<div class="deusub2"><button type="button" class="knopf klein${alle ? ' voll' : ''}" data-landalle="${land}" aria-pressed="${alle}">${({ de: 'Alle Regionen', fr: 'Toutes', en: 'All regions', nl: 'Alle regio\u2019s' })[lang]}${alle ? ' \u2713' : ''}</button>${teile.map(r => `<button type="button" class="knopf klein${w.includes(r) ? ' voll' : ''}" data-bl="${r}" aria-pressed="${w.includes(r)}">${REGNAMEN[r][lang]}${w.includes(r) ? ' \u2713' : ''}</button>`).join('')}</div>` : ''}</div>`; };
  const baldListe = landZelle('italien', ITFERTIG) + landZelle('spanien', ESFERTIG);
  const liste = REGIONEN.filter(r => r !== 'deutschland' && REGFERTIG.includes(r)).map(r => FRAFERTIG.includes(r) ? (r === FRAFERTIG[0] ? `<div class="deuzelle">${fraKnopf}${fraWahl}</div>` : '') : ITFERTIG.includes(r) || ESFERTIG.includes(r) || (DEUFERTIG.includes(r) && r !== 'saarland') ? '' : r === 'saarland' ? `<div class="deuzelle">${deuKnopf}${deuWahl}</div>` : knopf(r) + (r === 'slowakei' ? baldListe : '')).join('');
  return `<div class="box regionen"><h3>${titel}</h3><div class="regionwahl">${liste}</div><p class="fein">${hinweis}</p>${ortKasten()}</div>`;
};// Regionen umschalten ohne Neuladen: alle Regionsdateien sind geladen, nur der Filter der Liste wechselt
// Regionsdateien erst laden, wenn die Region gewaehlt wird; danach werden die Haeuser neu aufgebaut
const regionenLaden = fehlend => {
  let offen = 0; const fertig = () => { if (--offen > 0) return; fdBasis = null; fdAlle = null; bauLauf = null; bauFertig = null; regionenNeuZeichnen(); };
  for (const r of fehlend) { window.BV_GELADEN[r] = 1; for (const f of window.BV_DATEIEN[r] || []) { offen++; const sk = document.createElement('script'); sk.src = f; sk.onload = fertig; sk.onerror = fertig; document.head.appendChild(sk); } }
};
const regionenSetzen = cur => {
  window.BV_REGIONEN = [...cur];
  try { localStorage.setItem('bv-regionen', JSON.stringify([...cur])); } catch {}
  const mitte = fdMitte || STAEDTE.Luxembourg;
  const fehlend = [...cur].filter(r => window.BV_DATEIEN && window.BV_DATEIEN[r] && !(window.BV_GELADEN || {})[r] && regionAbstandKm(r, mitte) <= NAHE_KM);
  if (fehlend.length) regionenLaden(fehlend);
  if (fdBasis) fdAlle = fdBasis.filter(o => o.test || inRegion(o));
};
let deuOffen = false, fraOffen = false, landOffen = '';
const LANDTEILE = { italien: ITFERTIG, spanien: ESFERTIG };
const regionenNeuZeichnen = () => { const y = scrollY; zeige(); scrollTo(0, y); };
const regionenAnschliessen = () => { document.querySelectorAll('[data-deu]').forEach(b => b.onclick = () => { const cur = new Set(regionenAuswahl()); if (DEUFERTIG.some(r => cur.has(r))) { DEUFERTIG.forEach(r => cur.delete(r)); if (!cur.size) cur.add('luxemburg'); } else DEUFERTIG.forEach(r => cur.add(r)); regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-fra]').forEach(b => b.onclick = () => { const cur = new Set(regionenAuswahl()); if (FRAFERTIG.some(r => cur.has(r))) { FRAFERTIG.forEach(r => cur.delete(r)); if (!cur.size) cur.add('luxemburg'); } else FRAFERTIG.forEach(r => cur.add(r)); regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-land]').forEach(b => b.onclick = () => { const teile = LANDTEILE[b.dataset.land], cur = new Set(regionenAuswahl()); if (teile.some(r => cur.has(r))) { teile.forEach(r => cur.delete(r)); if (!cur.size) cur.add('luxemburg'); } else teile.forEach(r => cur.add(r)); regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-landalle]').forEach(b => b.onclick = () => { const teile = LANDTEILE[b.dataset.landalle], cur = new Set(regionenAuswahl()); if (teile.every(r => cur.has(r))) teile.forEach(r => cur.delete(r)); else teile.forEach(r => cur.add(r)); if (!cur.size) cur.add('luxemburg'); regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-landoffen]').forEach(b => b.onclick = () => { landOffen = landOffen === b.dataset.landoffen ? '' : b.dataset.landoffen; regionenNeuZeichnen(); });
 document.querySelectorAll('[data-fraoffen]').forEach(b => b.onclick = () => { fraOffen = !fraOffen; regionenNeuZeichnen(); });
 document.querySelectorAll('[data-fraalle]').forEach(b => b.onclick = () => { const cur = new Set(regionenAuswahl()); if (FRAFERTIG.some(r => cur.has(r))) FRAFERTIG.forEach(r => cur.delete(r)); else FRAFERTIG.forEach(r => cur.add(r)); if (!cur.size) { cur.add('luxemburg'); fraOffen = true; } regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-deuoffen]').forEach(b => b.onclick = () => { deuOffen = !deuOffen; regionenNeuZeichnen(); });
 document.querySelectorAll('[data-deualle]').forEach(b => b.onclick = () => {
  const cur = new Set(regionenAuswahl()), fertig = DEUFERTIG;
  if (fertig.some(r => cur.has(r))) fertig.forEach(r => cur.delete(r)); else fertig.forEach(r => cur.add(r));
  if (!cur.size) { cur.add('luxemburg'); deuOffen = true; }
  regionenSetzen(cur); regionenNeuZeichnen();
}); document.querySelectorAll('[data-bl]').forEach(b => b.onclick = () => { const cur = new Set(regionenAuswahl()); if (cur.has(b.dataset.bl)) cur.delete(b.dataset.bl); else cur.add(b.dataset.bl); if (!cur.size) { cur.add('luxemburg'); deuOffen = true; } regionenSetzen(cur); regionenNeuZeichnen(); });
 document.querySelectorAll('[data-reg]').forEach(b => b.onclick = () => {
  const cur = new Set(regionenAuswahl()), r = b.dataset.reg;
  if (cur.has(r)) cur.delete(r); else cur.add(r);
  if (!cur.size) return;
  regionenSetzen(cur); regionenNeuZeichnen();
}); };// Standort ausserhalb der geladenen Regionen: Hinweis mit Knopf zum Dazuschalten
const SKKASTEN = [47.70, 49.62, 16.80, 22.60]; // Slowakei und Umgebung: Daten liegen unter Weitere Laender
const regionVonPunkt = p => regionPunkt(p) || (imKasten({ p }, SKKASTEN) ? 'weitere' : Object.keys(REGKASTEN).find(r => ANDEREKASTEN.includes(r) && REGKASTEN[r].some(k => imKasten({ p }, k))) || 'weitere');
const regionHinweis = p => {
  if (!p || inRegion({ p })) return '';
  const s = ({ de: 'Hier sind wir noch nicht. Bisher sind Luxemburg, Belgien, die Niederlande, das Saarland, Rheinland-Pfalz, Nordrhein-Westfalen, Hessen, Niedersachsen, Schleswig-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Bayern, Th\u00fcringen, Sachsen, Mecklenburg-Vorpommern, Sachsen-Anhalt, Bremen, Berlin, Hamburg, die Slowakei, Frankreich, Italien und Spanien da, weitere Regionen kommen noch.', fr: 'Nous n\u2019y sommes pas encore. Pour l\u2019instant, le Luxembourg, la Belgique, les Pays-Bas, la Sarre, la Rh\u00e9nanie-Palatinat, la Rh\u00e9nanie-du-Nord-Westphalie, la Hesse, la Basse-Saxe, le Schleswig-Holstein, le Brandebourg, le Bade-Wurtemberg, la Bavi\u00e8re, la Thuringe, la Saxe, le Mecklembourg-Pom\u00e9ranie, la Saxe-Anhalt, Br\u00eame, Berlin et Hambourg sont l\u00e0, d\u2019autres r\u00e9gions suivront.', en: 'We are not there yet. So far Luxembourg, Belgium, the Netherlands, Saarland, Rhineland-Palatinate, North Rhine-Westphalia, Hesse, Lower Saxony, Schleswig-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Bavaria, Thuringia, Saxony, Mecklenburg-Western Pomerania, Saxony-Anhalt, Bremen, Berlin and Hamburg are here, more regions are coming.', nl: 'Daar zijn we nog niet. Tot nu toe zijn Luxemburg, België, Nederland, het Saarland, Rijnland-Palts, Noordrijn-Westfalen, Hessen, Nedersaksen, Sleeswijk-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Beieren, Th\u00fcringen, Saksen, Mecklenburg-Voor-Pommeren, Saksen-Anhalt, Bremen, Berlijn en Hamburg er, meer regio’s volgen.' })[lang];
  return `<div class="hinweis">${s}${bescheidLink('')}</div>`;
};// Ort auf der Startseite: Feld und Standort-Knopf; die passende Region wird bei Bedarf dazugeschaltet
// Wunsch "meldet euch, wenn mein Land dazukommt": oeffnet das Mailprogramm, gesendet wird erst vom Besucher; kein Standort in der Nachricht
const BESCHEID = {
  de: { knopf: 'Bescheid geben, wenn mein Land dazukommt', betreff: 'App: Mein Land fehlt noch', text: 'Bitte meldet euch bei mir, wenn dieses Land dazukommt.\nLand oder Ort:' },
  fr: { knopf: 'Me pr\u00e9venir quand mon pays arrive', betreff: 'Appli : mon pays manque encore', text: 'Merci de me pr\u00e9venir quand ce pays sera disponible.\nPays ou lieu :' },
  en: { knopf: 'Let me know when my country is added', betreff: 'App: my country is still missing', text: 'Please let me know when this country is added.\nCountry or place:' }, nl: { knopf: 'Laat het me weten als mijn land erbij komt', betreff: 'App: mijn land ontbreekt nog', text: 'Laat het me weten wanneer dit land erbij komt.\nLand of plaats:' }
};
// Name gesucht, aber nicht in unseren Listen: freundlicher Hinweis mit Knopf zum Vorschlagen
const HAUSFEHLT = {
  de: { satz: 'Dieses Haus kennen wir noch nicht. Wenn es ein gutes Haus ist, verrate es uns: Wir schauen es uns gern an und erzählen euch davon. 🍽️', knopf: 'Dieses Restaurant vorschlagen', betreff: 'App: Restaurant-Tipp', text: 'Dieses Restaurant fehlt in der App und ist ein gutes Haus.\nName und Ort:', warum: '\nWarum es gut ist:' },
  fr: { satz: 'Cette maison, nous ne la connaissons pas encore. Si c’est une bonne adresse, dites-le-nous : nous irons volontiers la découvrir et vous en parlerons. 🍽️', knopf: 'Proposer ce restaurant', betreff: 'Appli : conseil de restaurant', text: 'Ce restaurant manque dans l’appli et c’est une bonne adresse.\nNom et lieu :', warum: '\nPourquoi il est bon :' },
  en: { satz: 'We don’t know this place yet. If it is a good one, tell us: we will gladly go and tell you about it. 🍽️', knopf: 'Suggest this restaurant', betreff: 'App: restaurant tip', text: 'This restaurant is missing in the app and it is a good one.\nName and place:', warum: '\nWhy it is good:' },
  nl: { satz: 'Dit huis kennen we nog niet. Als het een goed adres is, laat het ons weten: we gaan er graag langs en vertellen er daarna over. 🍽️', knopf: 'Dit restaurant voorstellen', betreff: 'App: restauranttip', text: 'Dit restaurant ontbreekt in de app en is een goed adres.\nNaam en plaats:', warum: '\nWaarom het goed is:' }
};
const unbekanntHaus = name => { const h = HAUSFEHLT[lang]; return `<div class="box"><p>${h.satz}</p><p><a class="knopf voll" href="mailto:${CLUBMAIL}?subject=${encodeURIComponent(h.betreff)}&body=${encodeURIComponent(h.text + ' ' + name + h.warum)}">✉ ${h.knopf}</a></p></div>`; };
const bescheidLink = ort => { const b = BESCHEID[lang]; return `<p><a class="knopf" href="mailto:${CLUBMAIL}?subject=${encodeURIComponent(b.betreff)}&body=${encodeURIComponent(b.text + (ort ? ' ' + ort : ''))}">\u2709 ${b.knopf}</a></p>`; };// In Luxemburg gebraeuchliche Kurzformen von Ortsnamen
const KURZORT = { esch: 'Esch-sur-Alzette', eschalzette: 'Esch-sur-Alzette', eschsuralzette: 'Esch-sur-Alzette', eschsauer: 'Esch-sur-S\u00fbre', eschsursure: 'Esch-sur-S\u00fbre', eschsure: 'Esch-sur-S\u00fbre', eschsauerlux: 'Esch-sur-S\u00fbre', diekirch: 'Diekirch', ettelbruck: 'Ettelbruck' };
const ORTTEXT = {
  de: { bald: 'Dort sind wir noch nicht. Bisher sind Luxemburg, Belgien, die Niederlande, das Saarland, Rheinland-Pfalz, Nordrhein-Westfalen, Hessen, Niedersachsen, Schleswig-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Bayern, Th\u00fcringen, Sachsen, Mecklenburg-Vorpommern, Sachsen-Anhalt, Bremen, Berlin, Hamburg, die Slowakei, Frankreich, Italien und Spanien da, weitere L\u00e4nder kommen noch.', ph: 'Ort eingeben, z. B. Ettelbruck', los: 'Ort suchen', orten: '\u{1F4CD} Meinen Standort verwenden', gesetzt: 'Gew\u00e4hlter Ort', laedt: 'Suche \u2026', nein: 'Ort nicht gefunden. Bitte anders schreiben.', fehler: 'Standort nicht verf\u00fcgbar. Bitte einen Ort eingeben.', mein: 'Dein Standort' },
  fr: { bald: 'Nous n\u2019y sommes pas encore. Pour l\u2019instant, le Luxembourg, la Belgique, les Pays-Bas, la Sarre et la Rh\u00e9nanie-Palatinat sont l\u00e0, d\u2019autres pays suivront.', ph: 'Entrer un lieu, p. ex. Ettelbruck', los: 'Chercher', orten: '\u{1F4CD} Utiliser ma position', gesetzt: 'Lieu choisi', laedt: 'Recherche \u2026', nein: 'Lieu introuvable. Essayez une autre graphie.', fehler: 'Position indisponible. Entrez un lieu.', mein: 'Votre position' },
  en: { bald: 'We are not there yet. So far Luxembourg, Belgium, the Netherlands, Saarland, Rhineland-Palatinate, North Rhine-Westphalia, Hesse, Lower Saxony, Schleswig-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Bavaria, Thuringia, Saxony, Mecklenburg-Western Pomerania, Saxony-Anhalt, Bremen, Berlin and Hamburg are here, more countries are coming.', ph: 'Enter a place, e.g. Ettelbruck', los: 'Search', orten: '\u{1F4CD} Use my location', gesetzt: 'Chosen place', laedt: 'Searching \u2026', nein: 'Place not found. Try another spelling.', fehler: 'Location unavailable. Please enter a place.', mein: 'Your location' }, nl: { bald: 'Daar zijn we nog niet. Tot nu toe zijn Luxemburg, België, Nederland, het Saarland, Rijnland-Palts, Noordrijn-Westfalen, Hessen, Nedersaksen, Sleeswijk-Holstein, Brandenburg, Baden-W\u00fcrttemberg, Beieren, Th\u00fcringen, Saksen, Mecklenburg-Voor-Pommeren, Saksen-Anhalt, Bremen, Berlijn en Hamburg er, meer landen volgen.', ph: 'Plaats invoeren, bijv. Ettelbruck', los: 'Zoeken', orten: '\u{1F4CD} Mijn locatie gebruiken', gesetzt: 'Gekozen plaats', laedt: 'Zoeken …', nein: 'Plaats niet gevonden. Probeer een andere schrijfwijze.', fehler: 'Locatie niet beschikbaar. Voer een plaats in.', mein: 'Jouw locatie' }
};
// Beispielort im Feld passend zu den gewaehlten Regionen: nur Belgien -> Bruessel, sonst Ettelbruck
const ortPh = () => { const w = regionenAuswahl(), p = ORTTEXT[lang].ph; if (w.length === 1 && w[0] === 'niederlande') return p.replace('Ettelbruck', 'Amsterdam'); return w.includes('belgien') && !w.includes('luxemburg') ? p.replace('Ettelbruck', ({ de: 'Br\u00fcssel', fr: 'Bruxelles', en: 'Brussels', nl: 'Brussel' })[lang]) : p; };
const ortKasten = () => { const o = ORTTEXT[lang]; return `<form id="ortform" class="ortzeile"><input id="ortq" type="search" placeholder="${ortPh()}" enterkeyhint="search"></form><div id="ortmeldung" class="fein ortmeldung">${ortName ? `${o.gesetzt}: <b>${esc(ortName)}</b> \u2713` : ''}</div><div class="ortknoepfe"><button type="submit" form="ortform" class="knopf voll">${o.los}</button><button type="button" class="knopf" id="ortorten">${o.orten}</button></div>`; };
// Fertige Region, die noch nicht gewaehlt ist: dazuschalten und neu laden, der Ort bleibt gemerkt
const regionDazuUndNeuLaden = (p, name, weiter) => {
  try { sessionStorage.setItem('bv-ort', JSON.stringify({ p, name })); } catch {}
  const cur = new Set(regionenAuswahl()); cur.add(regionVonPunkt(p) === 'deutschland' ? 'saarland' : regionVonPunkt(p));
  fdMitte = p; fdZoom = 12; fdSuche = ''; ortName = name;
  regionenSetzen(cur);
  if (weiter) { if (location.hash === '#' + startWahl) regionenNeuZeichnen(); else location.hash = '#' + startWahl; } else regionenNeuZeichnen();
};
const ortSetzen = (p, name, weiter) => {
  // Nur fertig gepruefte Regionen: ausserhalb bleibt der bisherige Ort stehen
  if (!inRegion({ p })) {
    if (!REGFERTIG.includes(regionVonPunkt(p))) { const m = document.getElementById('ortmeldung'); if (m) m.innerHTML = esc(ORTTEXT[lang].bald) + bescheidLink(name === ORTTEXT[lang].mein ? '' : name); return false; }
    regionDazuUndNeuLaden(p, name, weiter); return true;
  }
  fdMitte = p; fdZoom = 12; fdSuche = ''; ortName = name;
  try { sessionStorage.setItem('bv-ort', JSON.stringify({ p, name })); } catch {}
  if (!weiter) startseite();
  return true;
};
function startOrt() {
  const o = ORTTEXT[lang], meld = s => { $('#ortmeldung').textContent = s; };
  // Ort aus dem Feld aufloesen; null, wenn nicht gefunden
  const aufloesen = async q => {
    meld(o.laedt);
    try {
      const url = 'https://nominatim.openstreetmap.org/search?format=json&limit=10&addressdetails=1&accept-language=' + lang + '&q=' + encodeURIComponent(KURZORT[nurText(q)] || q);
      // Bis zu zwei Versuche, bevor der Ersatz aus den eigenen Daten greift
      let g;
      try { g = await (await fetch(url, { signal: AbortSignal.timeout(7000) })).json(); }
      catch { await new Promise(r => setTimeout(r, 700)); g = await (await fetch(url, { signal: AbortSignal.timeout(7000) })).json(); }
      const arten = ['city', 'town', 'village', 'municipality', 'suburb', 'county', 'state', 'island', 'country', 'quarter', 'neighbourhood', 'city_district'];
      const gut = g.filter(t => arten.includes(t.addresstype));
      const gesucht = nurText(KURZORT[nurText(q)] || q);
      // Gleichnamige Orte: ein Treffer in einer fertigen Region gewinnt nur bei gleichem Namen (Rom ist nicht Rombach)
      const t = gut.find(t => inRegion({ p: [Number(t.lat), Number(t.lon)] }) && nurText(t.name || '') === gesucht) || gut[0];
      if (!t) return lokal(q);
      return { p: [Number(t.lat), Number(t.lon)], name: (t.name || q) + (t.address?.country ? ' (' + t.address.country + ')' : '') };
    } catch { return lokal(q); }
  };
  // Ersatz, wenn die Ortssuche im Netz nicht antwortet oder nichts findet: Ort aus den geladenen Haeusern (Mittelpunkt aller Haeuser mit diesem Ortsnamen)
  const lokal = q => {
    const k = nurText(KURZORT[nurText(q)] || q), alle = alleHaeuser();
    // erst genauer Name, dann Anfang des Namens (Trier -> Trier-Ehrang), mit dem Ort, der die meisten Haeuser hat
    for (const weich of [false, true]) {
      const z = {};
      for (const h of alle) { if (!h.c) continue; const c1 = nurText(h.c), c2 = nurText(ort(h.c)); if (weich ? (k.length >= 4 && (c1.startsWith(k) || c2.startsWith(k))) : (c1 === k || c2 === k)) { const e = z[h.c] ||= { n: 0, a: 0, b: 0 }; e.n++; e.a += h.p[0]; e.b += h.p[1]; } }
      const best = Object.entries(z).sort((u, v) => v[1].n - u[1].n)[0];
      if (best) return { p: [best[1].a / best[1].n, best[1].b / best[1].n], name: ort(best[0]) };
    }
    meld(o.nein); return null;
  };
  $('#ortform').onsubmit = async e => {
    e.preventDefault();
    const q = $('#ortq').value.trim(); if (!q) return;
    const r = await aufloesen(q); if (r) ortSetzen(r.p, r.name);
  };
  $('#ortorten').onclick = () => {
    if (!navigator.geolocation) return meld(o.fehler);
    navigator.geolocation.getCurrentPosition(p => {
      standort = [p.coords.latitude, p.coords.longitude];
      const r = regionVonPunkt(standort);
      // Standort in einer fertigen, aber nicht gewaehlten Region: nicht heimlich wechseln, sondern fragen
      if (!inRegion({ p: standort }) && REGFERTIG.includes(r)) {
        const n = REGNAMEN[r][lang], gew = regionenAuswahl().map(x => REGNAMEN[x][lang]).join(' / ');
        const s = ({ de: `Dein Standort liegt in ${n}, du hast aber ${gew} gew\u00e4hlt. Gib einen Ort in ${gew} ein oder nimm ${n} dazu.`, fr: `Votre position est en ${n}, mais vous avez choisi ${gew}. Entrez un lieu en ${gew} ou ajoutez ${n}.`, en: `Your location is in ${n}, but you chose ${gew}. Enter a place in ${gew} or add ${n}.`, nl: `Je locatie ligt in ${n}, maar je hebt ${gew} gekozen. Voer een plaats in ${gew} in of voeg ${n} toe.` })[lang];
        const k = ({ de: `${n} dazunehmen`, fr: `Ajouter ${n}`, en: `Add ${n}`, nl: `${n} toevoegen` })[lang];
        $('#ortmeldung').innerHTML = `${esc(s)}<p><button type="button" class="knopf voll" id="regplus">${esc(k)}</button></p>`;
        $('#regplus').onclick = () => regionDazuUndNeuLaden(standort, o.mein);
        return;
      }
      ortSetzen(standort, o.mein);
    }, () => meld(o.fehler), { timeout: 8000 });
  };
  // "Restaurants zeigen": ein getippter, noch nicht bestaetigter Ort gilt auch ohne "Ort suchen"
  $('#startgo').onclick = async () => {
    const q = $('#ortq').value.trim();
    if (q) { const r = await aufloesen(q); if (!r || !ortSetzen(r.p, r.name, true)) return; }
    // Liegt der bisherige Ort ausserhalb der gewaehlten Regionen (z. B. nur Belgien gewaehlt, Ort aber in Luxemburg): erst einen Ort eingeben lassen
    // Immer zuerst einen Ort waehlen (eingeben oder Standort), auch wenn Luxemburg angehakt ist
    if (!ortName || !inRegion({ p: fdMitte || standort || STAEDTE.Luxembourg })) {
      const namen = ortName ? regionenAuswahl().map(r => REGNAMEN[r][lang]).join(' / ') : '';
      const bsp = (ortPh().split(/z\. B\. |p\. ex\. |e\.g\. /)[1] || '');
      meld(({ de: `Bitte gib zuerst einen Ort ${namen ? `in ${namen} ` : ''}ein, z. B. ${bsp}, oder tippe auf \u201eMeinen Standort verwenden\u201c.`, fr: `Entrez d\u2019abord un lieu ${namen ? `en ${namen} ` : ''}, p. ex. ${bsp}, ou touchez \u00ab Utiliser ma position \u00bb.`, en: `Please enter a place ${namen ? `in ${namen} ` : ''}first, e.g. ${bsp}, or tap \u201cUse my location\u201d.`, nl: `Voer eerst een plaats ${namen ? `in ${namen} ` : ''}in, bijv. ${bsp}, of tik op \u201cMijn locatie gebruiken\u201d.` })[lang]);
      $('#ortq').focus(); return;
    }
    location.hash = '#' + startWahl;
  };
}// Gewaehlter Ort bleibt auf jeder Seite sichtbar, mit Link zum Aendern auf der Startseite
const ortLeiste = () => {
  const name = ortName || (fdMitte && fdMitte[0] === STAEDTE.Luxembourg[0] && fdMitte[1] === STAEDTE.Luxembourg[1] ? 'Luxembourg' : ({ de: 'frei gew\u00e4hlter Kartenausschnitt', fr: 'zone de carte choisie', en: 'chosen map area', nl: 'gekozen kaartuitsnede' })[lang]);
  return `<div id="ortleiste" class="ortleiste">\u{1F4CD} ${({ de: 'Ort', fr: 'Lieu', en: 'Place', nl: 'Plaats' })[lang]}: <b>${esc(name)}</b> \u00b7 <a href="#">${({ de: 'Ort \u00e4ndern', fr: 'Changer de lieu', en: 'Change place', nl: 'Plaats wijzigen' })[lang]}</a></div>`;
};
const ortMerken = name => {
  ortName = name || '';
  try { if (name && fdMitte) sessionStorage.setItem('bv-ort', JSON.stringify({ p: fdMitte, name })); else sessionStorage.removeItem('bv-ort'); } catch {}
  const el = document.getElementById('ortleiste'); if (el) el.outerHTML = ortLeiste();
};let startWahl = '';
function startseite() {
  const x = t();
  const kachel = (h, s, zeichen, bild) => `<a href="#${h}" style="background-image:url(img/${bild})"><svg viewBox="0 0 24 24" aria-hidden="true">${BILDZEICHEN[zeichen]}</svg><span>${s}${KACHELTEXT[h] ? `<small>${KACHELTEXT[h][lang]}</small>` : ''}</span></a>`;
    if (!startWahl) startWahl = new Date().getHours() < 15 ? 'mittag' : 'wohin';
  const wahlKachel = (h, s, zeichen, bild) => kachel(h, s, zeichen, bild).replace('<a ', `<a data-was="${h}" class="${startWahl === h ? 'gewaehlt' : ''}" `);
  const los = ({ de: 'Restaurants zeigen', fr: 'Voir les restaurants', en: 'Show restaurants', nl: 'Restaurants tonen' })[lang];
  fdSuche = '';
  const hausTxt = ({ de: ['Ich suche ein bestimmtes Restaurant', 'z. B. Osaka Diekirch', 'Suchen'], fr: ['Je cherche un restaurant précis', 'p. ex. Osaka Diekirch', 'Chercher'], en: ['I am looking for a specific restaurant', 'e.g. Osaka Diekirch', 'Search'], nl: ['Ik zoek een bepaald restaurant', 'bijv. Osaka Diekirch', 'Zoeken'] })[lang];
  $('#seite').innerHTML = `<div class="willkommen"><img src="img/logo.png" alt="bonsvivants.lu"></div><form id="hausform" class="hausform"><label for="hausq">${hausTxt[0]}</label><div class="hausreihe"><input id="hausq" type="search" placeholder="${hausTxt[1]}" enterkeyhint="search" autocomplete="off"><button class="knopf voll">${hausTxt[2]}</button></div></form><h2>${x.frage}</h2><div class="auswahl kacheln">
  ${wahlKachel('mittag', MT[lang].titel, 'sonne', 'kachel7.png')}${wahlKachel('wohin', x.wohin, 'glas', 'kachel1.png')}</div><div id="neustimme"></div>${regionenKasten()}<button type="button" class="knopf voll startgo" id="startgo">${los}</button><div class="auswahl kacheln">
  ${kachel('alle', ({ de: 'Restaurants, Hotels, Kultur', fr: 'Restaurants, h\u00f4tels, culture', en: 'Restaurants, hotels, culture', nl: 'Restaurants, hotels, cultuur' })[lang], 'siegel', 'kachel5.png').replace('<a ', '<a class="breit" ')}</div>
  <div class="box aufruf"><div class="markiert">${({ de: 'Restaurant des Monats', fr: 'Restaurant du mois', en: 'Restaurant of the Month', nl: 'Restaurant van de maand' })[lang]}</div><div class="sterne" aria-hidden="true">★ ★ ★</div><div class="vorn" id="vorn" hidden></div><h3>${({ de: 'Bewerte dein Restaurant!', fr: 'Note ton restaurant !', en: 'Rate your restaurant!', nl: 'Beoordeel je restaurant!' })[lang]}</h3><p>${({ de: 'Das Restaurant mit den meisten positiven Bewertungen des Monats wird unser Restaurant des Monats.', fr: 'Le restaurant avec le plus d’avis positifs du mois devient notre Restaurant du mois.', en: 'The restaurant with the most positive ratings of the month becomes our Restaurant of the Month.', nl: 'Het restaurant met de meeste positieve beoordelingen van de maand wordt ons Restaurant van de maand.' })[lang]}</p></div>
  <p class="urheber">${({ de: 'Konzipiert und entwickelt von', fr: 'Conçu et développé par', en: 'Designed and developed by', nl: 'Ontworpen en ontwikkeld door' })[lang]} Lucien Kurtisi<br><a href="#recht">${RECHT[lang].link}</a></p>`;
  vornZeigen();
  neueStimme();
  regionenAnschliessen();
  startOrt();
  $('#hausform').onsubmit = e => { e.preventDefault(); const q = $('#hausq').value.trim(); if (!q) return; fdSuche = q; fdAnzahl = 25; if (location.hash === '#wohin') zeige(); else location.hash = '#wohin'; setTimeout(() => { const f = document.getElementById('suchform'); if (f) { f.style.scrollMarginTop = '70px'; f.scrollIntoView({ block: 'start' }); } }, 500); };
  document.querySelectorAll('[data-was]').forEach(a => a.onclick = e => { e.preventDefault(); startWahl = a.dataset.was; document.querySelectorAll('[data-was]').forEach(b => b.classList.toggle('gewaehlt', b === a)); });
}

// Getestete Haeuser und die Liste aus OpenStreetMap zusammenfuehren
const nurTextCache = new Map();
const nurText = s => { let k = nurTextCache.get(s); if (k === undefined) nurTextCache.set(s, k = s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '')); return k; };
let fdAlle = null, fdBasis = null;
// Die Restaurantliste entsteht nach dem Start in kleinen Schritten im Hintergrund.
// Wer sie vorher braucht, bekommt den Rest sofort in einem Zug.
let bauLauf = null, bauFertig = null;
// Haeuser, die schliessen: Hinweis auf der Karte, ab dem Datum nicht mehr in den Listen
const SCHLIESST = { 'Apdikt|Steinfort': { ab: '2026-12-23', de: 'Schließt am 23. Dezember 2026 dauerhaft', fr: 'Fermeture définitive le 23 décembre 2026', en: 'Closing for good on 23 December 2026', nl: 'Sluit definitief op 23 december 2026' } };
const schliesstInfo = o => SCHLIESST[o.n + '|' + (o.c || '')];
const geschlossen = o => { const s = schliesstInfo(o); return !!s && new Date().toISOString().slice(0, 10) >= s.ab; };
const stadtVon = o => o.c || (window.ORTSNAME || {})[o.p[0].toFixed(4) + ',' + o.p[1].toFixed(4)] || '';
const telnameVon = o => { const T = window.TELNAME || {}; const st = stadtVon(o); return T[o.n + '|' + o.c] || (st && T[o.n + '|' + st]) || (!o.c && !st && T[o.n + '|']) || null; };
// Gerichtspreise: Haus -> [Preis des guenstigsten Hauptgerichts in Euro, Quelle]. Nur geprueft, mit Quelle.
const gerichtVon = o => { const G = window.GERICHT || {}; const st = stadtVon(o); return G[o.n + '|' + o.c] || (st && G[o.n + '|' + st]) || (!o.c && !st && G[o.n + '|']) || null; };
const gerichtEintragen = o => { const k = gerichtVon(o); if (k && !o.preis && !o.test?.preis) o.preis = { art: 'gericht', ab: k[0], bis: k[0], offen: true, quelle: k[1] }; };
const HINWEIS = { 'Ourblick Mountain Chalet|Vianden': { bis: '2027-04-30', de: 'Winterpause, öffnet voraussichtlich im März oder April 2027 wieder', fr: 'Pause hivernale, réouverture prévue en mars ou avril 2027', en: 'Winter break, expected to reopen in March or April 2027', nl: 'Winterpauze, naar verwachting weer open in maart of april 2027' }, 'Restaurant Alexis-Heck|Diekirch': { de: 'Ausbildungsrestaurant (Restaurant d’Application) der École d’Hôtellerie et de Tourisme du Luxembourg', fr: 'Restaurant d’application de l’École d’Hôtellerie et de Tourisme du Luxembourg', en: 'Training restaurant (restaurant d’application) of the École d’Hôtellerie et de Tourisme du Luxembourg', nl: 'Opleidingsrestaurant (restaurant d’application) van de École d’Hôtellerie et de Tourisme du Luxembourg' } };
nlFb(HINWEIS); if (typeof SCHLIESST !== 'undefined') nlFb(SCHLIESST);
HINWEIS['Bistrot Camping Kautenbach|Kautenbach'] = { bis: '2027-02-18', de: 'Geschlossen bis einschlie\u00dflich 18. Februar 2027 (Saison meist Mitte/Ende Februar bis Ende November)', fr: 'Ferm\u00e9 jusqu\u2019au 18 f\u00e9vrier 2027 inclus (saison g\u00e9n\u00e9ralement de mi/fin f\u00e9vrier \u00e0 fin novembre)', en: 'Closed until 18 February 2027 inclusive (season usually mid/late February to end of November)', nl: 'Gesloten tot en met 18 februari 2027 (seizoen meestal half/eind februari tot eind november)' };
const hinweisText = o => { const h = HINWEIS[o.n + '|' + o.c]; if (h && h.bis && new Date().toISOString().slice(0, 10) > h.bis) return ''; return h ? `<div class="fein">${h[lang]}</div>` : ''; };
const schliesstHinweis = o => { const s = schliesstInfo(o); return s ? `<div class="fein" style="color:#8a1c1c;font-weight:600">${s[lang]}</div>` : ''; };
function alleHaeuser() {
  if (fdAlle) return fdAlle;
  bauLauf ||= bauHaeuser();
  while (!bauLauf.next().done);
  return fdAlle;
}
function haeuserImHintergrund() {
  return bauFertig ||= new Promise((fertig, fehler) => {
    const schritt = () => {
      try {
        if (!fdAlle) {
          bauLauf ||= bauHaeuser();
          const bis = performance.now() + 14;
          let s;
          do s = bauLauf.next(); while (!s.done && performance.now() < bis);
          if (!s.done) return setTimeout(schritt, 0);
        }
        fertig(fdAlle);
      } catch (e) { fehler(e); }
    };
    setTimeout(schritt, 100);
  });
}
function* bauHaeuser() {
  if (fdAlle) return fdAlle;
  // Fertig vorberechnete Liste (tools/bauen.js) nur bei reiner Luxemburg-Auswahl und solange sie noch gilt (Schliessdatum)
  { const g = Object.keys(window.BV_GELADEN || {}), r = regionenAuswahl(), alleR = Object.keys(window.BV_DATEIEN || {}).length;
    const nurLu = g.length === 1 && g[0] === 'luxemburg' && r.length === 1 && r[0] === 'luxemburg', alle = alleR > 1 && g.length === alleR && r.length === alleR;
    const sn = nurLu ? window.SNAP_LU : alle ? window.SNAP_ALLE : null;
    if (sn && new Date().toISOString().slice(0, 10) < sn.bis) {
      for (const o of sn.haeuser) if (o.test && o.test.__d !== undefined) o.test = D.items[o.test.__d];
      if (alle) fdBasis = sn.haeuser; // Basis fuer das spaetere Abwaehlen einzelner Regionen
      return fdAlle = sn.haeuser; } }
  const unsere = D.items.filter(r => r.kind === 'restaurant' && r.pos).map(r => ({ n: r.name, p: r.pos, c: r.city, t: r.id === 'schloss-niederweis' ? '+49 6568 9696450' : '', w: r.web || '', r: '', s: 0, test: r }));
  // Gitter (Zellen von ca. 1 km) statt jeden gegen jeden zu vergleichen; bei mehreren Treffern gewinnt wie frueher der erste in der Reihenfolge von "unsere"
  const gitterNah = liste => { const m = new Map(); liste.forEach((v, i) => { const k = Math.floor(v.p[0] * 100) + ',' + Math.floor(v.p[1] * 100); (m.get(k) || m.set(k, []).get(k)).push([v, i]); }); return p => { const x = Math.floor(p[0] * 100), y = Math.floor(p[1] * 100), r = []; for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const g = m.get((x + dx) + ',' + (y + dy)); if (g) for (const e of g) r.push(e); } return r.sort((a, b) => a[1] - b[1]).map(e => e[0]); }; };
  const nahUnsere = gitterNah(unsere);
  // Bei jedem neuen Aufbau (z. B. nach dem Nachladen einer Region) die Markierungen der vorigen Runde loeschen, sonst werden Sterne-Haeuser doppelt angelegt oder Nachbarhaeuser umbenannt
  for (const o of window.FD) for (const k in o) if (k.charCodeAt(0) === 95) delete o[k];
  const rest = window.FD.filter(o => {
    const u = nahUnsere(o.p).find(v => entfernung(v.p, o.p) < 0.3 && (nurText(o.n).includes(nurText(v.n)) || nurText(v.n).includes(nurText(o.n))));
    if (u) { u.t ||= o.t; u.w ||= o.w; u.r ||= o.r; u.s ||= o.s; u.h ||= o.h; }
    return !u;
  });
  // Vorab geladene Staedte: alle Restaurants, noch nicht eingeordnet
  const bekannt = [...unsere, ...rest];
  yield;
  const nahBekannt = gitterNah(bekannt);
  for (const o of window.ORTE || []) {
    yield;
    const k = nurText(o.n);
    if (!nahBekannt(o.p).some(v => Math.abs(v.p[0] - o.p[0]) < 0.01 && entfernung(v.p, o.p) < 0.3 && (nurText(v.n).includes(k) || k.includes(nurText(v.n))))) rest.push({ ...o, r: '', s: 0, weitere: true, nord: true });
  }
  // Nur Luxemburg: gleicher Name anderswo bekommt keinen Preis
  yield;
  for (const o of rest) if (PREISE_EXTERN[o.n] && [[[49.65, 6.13], 140], [STAEDTE['Bruxelles'], 20], [[51.054, 3.725], 20], [STAEDTE.Paris, 15], [STAEDTE.Roma, 20]].some(([m, km]) => entfernung(o.p, m) < km)) o.preis = PREISE_EXTERN[o.n];
  // Nur Luxemburg-Stadt (8 km), weil es dieselben Namen auch anderswo gibt
  const LUXSTADT = {
    'Le Bouquet Garni-Salon Saint-Michel': menue(39, 76, 'go-citybreak.love'),
    "L'Annexe": menue(85, 105, 'go-citybreak.love'),
    'Le Sud': menue(38, 46, 'go-citybreak.love (Mittagsmenue)'),
    'La Cristallerie': menue(98, 228, 'go-citybreak.love'),
    'Ryodo': menue(98, 98, 'paperjam.lu (aelterer Artikel)'),
    'La Villa de Camille & Julien': menue(92, 130, 'paperjam.lu (zur Eroeffnung)')
  };
  // Umland, noch nicht in den Kartendaten (05.12.2026)
  rest.push(
    { n: 'Le Jardin de la Gaichel', p: [49.69436, 5.86841], c: 'Eischen', t: '', w: 'https://www.lagaichel.lu/fr/les-restaurants/le-jardin', r: '', s: 0, h: '', preis: menue(65, 110, 'lagaichel.lu') },
    { n: 'De Pefferk\u00e4r', p: [49.51746, 6.06325], c: 'Huncherange', t: '', w: 'https://www.de-pefferkaer.lu/en/menus/', r: '', s: 0, h: '', preis: menue(68, 119, 'de-pefferkaer.lu') },
    { n: 'Les Roses (Casino 2000)', p: [49.50793, 6.27911], c: 'Mondorf-les-Bains', t: '', w: '', r: '', s: 0, h: '', preis: menue(85, 85, 'visitluxembourg.com u. a.') },
    { n: 'Becker’s Weinhaus', p: [49.74201, 6.66773], c: 'Trier', t: '', w: '', r: '', s: 0, h: '', preis: menue(58, 69, 'schlemmer-atlas.de') },
    { n: 'Manoir Kasselslay', p: [50.05599, 6.08238], c: 'Roder', t: '', w: '', r: '', s: 0, h: '', preis: menue(69, 99, 'rankeat.fr') },
    { n: 'Brasserie Leweck (Sporthotel Leweck)', p: [49.91839, 6.08672], c: 'Lipperscheid', t: '+352 99 00 22', w: 'http://www.sporthotel.lu', r: '', s: 0, h: '' },
    { n: 'De Jangeli', p: [49.50299, 6.28386], c: 'Mondorf-les-Bains', t: '', w: 'https://www.mondorf.lu/en/dejangeli', r: '', s: 0, h: '', preis: menue(82, 119, 'mondorf.lu') }
  );
  // Grenzregion (05.12.2026): [Name, Mittelpunkt, Preis], nur im Umkreis von 8 km
  const METZ = [49.12, 6.176], ARLON = [49.684, 5.817];
  yield;
  for (const [n, m, preis] of [
    ["L'H\u00e9doniste", METZ, menue(65, 85, 'lhedonistemetz.com')],
    ["La Grappe d'Or", ARLON, menue(96, 141, 'thefork.be')],
    ['Le Chef est une Femme', ARLON, menue(59, 76, 'rankeat.fr (Gault&Millau)')],
    ['De La Terre \u00c0 L\u2019assiette', ARLON, menue(33, 59, 'rankeat.fr (Gault&Millau)')]
  ]) for (const o of rest) if (o.n.toLowerCase() === n.toLowerCase() && entfernung(o.p, m) < 8) o.preis = preis;
  yield;
  for (const o of rest) if (LUXSTADT[o.n] && entfernung(o.p, [49.6117, 6.1319]) < 8) o.preis = LUXSTADT[o.n];
  yield* clubliste(unsere, rest);
  rest.push({ n: 'New Bona Via', p: [49.60147, 6.13996], c: 'Luxembourg', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Reilander Millen', p: [49.75194, 6.27042], c: 'Heffingen', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'The Everest Restaurant', p: [48.18578, 16.36969], c: 'Wien', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'In-Dish', p: [48.20235, 16.37364], c: 'Wien', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Pointer Madrid', p: [40.42519, -3.69205], c: 'Madrid', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: '20Nove', p: [49.86776, 6.16009], c: 'Diekirch', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Gran Sasso', p: [49.82982, 6.09602], c: 'Schieren', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Sauerstuff', p: [49.85893, 6.14174], c: 'Ettelbruck', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Beim Nuddels Kniwweler', p: [49.76802, 6.11525], c: 'Moesdorf', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Openrice Roost', p: [49.788, 6.09637], c: 'Roost', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Bar Bari', p: [49.84798, 6.10066], c: 'Ettelbruck', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Restaurant Alexis-Heck', p: [49.86694, 6.15924], c: 'Diekirch', t: '', w: '', r: '', s: 0, h: '', weitere: true },
    { n: 'Fiducia', p: [49.84819, 6.1009], c: 'Ettelbruck', t: '', w: '', r: '', s: 0, h: '', weitere: true });
  // Schnelle Nachbarsuche: Gitter mit Zellen von ca. 1 km
  const gitter = new Map();
  const zelle = (la, lo) => Math.floor(la * 100) + ',' + Math.floor(lo * 100);
  const eintragen = v => { const k = zelle(v.p[0], v.p[1]); if (!gitter.has(k)) gitter.set(k, []); gitter.get(k).push(v); };
  const naehe = p => { const r = [], x = Math.floor(p[0] * 100), y = Math.floor(p[1] * 100); for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const g = gitter.get((x + dx) + ',' + (y + dy)); if (g) for (let i = 0; i < g.length; i++) r.push(g[i]); } return r; };
  yield;
  for (const v of [...unsere, ...rest]) eintragen(v);
  yield;
  for (const [n, c, la, lo, w, tel, mail, zeit, land] of [...NORD, ...(window.GROSS || []), ...(window.GROSS2 || [])]) {
    yield;
    const k = nurText(n);
    const gleich = naehe([la, lo]).find(v => Math.abs(v.p[0] - la) * 111 < 0.3 && entfernung(v.p, [la, lo]) < 0.3 && (nurText(v.n).includes(k) || k.includes(nurText(v.n))));
    if (gleich) { if (land && !gleich.land) gleich.land = land; if (!gleich.t && tel) gleich.t = tel; if (!gleich.m && mail) gleich.m = mail; if (!gleich.w && w) gleich.w = w; }
    else { const neu = { n, p: [la, lo], c, t: tel || '', w, r: '', s: 0, h: '', weitere: true, nord: true }; if (land) neu.land = land; if (mail) neu.m = mail; if (zeit === 'm' || zeit === 'a') neu.zeit = zeit; rest.push(neu); eintragen(neu); }
  }
  // Gleiches Haus unter leicht anderem Namen (z. B. Schreibweise): mit dem vorhandenen Eintrag zusammenfuehren, Webseite uebernehmen
  const erst = s => s.toLowerCase().split(/[^a-z0-9à-ÿ]+/).filter(Boolean)[0] || '';
  gitter.clear();
  yield;
  for (const v of [...unsere, ...rest]) if (!v.weitere) eintragen(v);
  yield;
  for (let i = rest.length - 1; i >= 0; i--) {
    yield;
    const w = rest[i];
    if (w.weitere && !(w.n || '').trim()) { rest.splice(i, 1); continue; }
    if (!w.weitere) continue;
    const wk = erst(w.n);
    if (wk.length < 3) continue;
    const o = naehe(w.p).find(v => v !== w && entfernung(v.p, w.p) < 0.1 && erst(v.n) === wk);
    if (o) { if (!o.w && w.w) o.w = w.w; if (!o.t && w.t) o.t = w.t; rest.splice(i, 1); }
  }
  // Mittagspreise: nur wo auf der Seite des Hauses (oder einer genannten Quelle) ein Preis steht, Stand 06.12.2026
  yield;
  for (const o of [...unsere, ...rest]) { const m = MITTAG[o.n]; if (m && entfernung(o.p, m.nahe || [49.6117, 6.1319]) < (m.km || 30)) { o.mittag = m; if (m.neu) o.n = m.neu; if (m.nur) o.zeit = 'm'; if (m.t && !o.t) o.t = m.t; if (m.w && !o.w) o.w = m.w; } }
  // Neuer Besitzer (laut Luss, 07.12.2026): Palais d'Ete in Moestroff heisst jetzt Le Bonheur; Telefon und Webseite von lebonheur.lu
  yield;
  for (const o of [...unsere, ...rest]) if (o.n === 'Palais d\'Été' && o.c === 'Moestroff') Object.assign(o, { n: 'Restaurant Le Bonheur', w: 'https://www.lebonheur.lu/', t: '+352 80 43 62', preis: { art: 'person', ab: 20, bis: 30, quelle: 'bonsvivants.lu' }, mittag: { p: 20, max: 30, q: 'club', u: 'https://www.lebonheur.lu/' } });
  // Restaurant Camping Krounebierg, Mersch: Telefon laut campingkrounebierg.lu (Recherche von Luss, 11.12.2026)
  yield;
  for (const o of [...unsere, ...rest]) if (o.n === 'Restaurant Camping Krounebierg') o.t = o.t || '+352 32 97 56';
  // Op der Gare III, Bettendorf: Tagesmenue 16,90 laut Wochenkarte 06.-12.12.2026 (Foto von Luss), Telefon von der Karte
  yield;
  for (const o of [...unsere, ...rest]) if (o.n === 'Op der Gare III' && entfernung(o.p, [49.87591, 6.21684]) < 2) o.t = o.t || '+352 28 66 94 08';
  // Telefon und E-Mail, von der eigenen Webseite des Hauses gelesen (telweb.js, Schluessel = Webadresse)
  let zz = 0;
  for (const o of [...unsere, ...rest]) { if (++zz % 1500 === 0) yield; const k = o.w && (window.TELWEB || {})[o.w]; if (k) { if (!o.t && k[0]) o.t = k[0]; if (!o.m && k[1]) o.m = k[1]; } }
  // Preis-Zeilen aus der Recherche noch einmal nach allen Sterne-Schritten (gleicher Name, gleicher Ort)
  { const ort = o => nurText(o.n) + '@' + o.p[0].toFixed(3) + ',' + o.p[1].toFixed(3);
    const pn = new Map([...(window.LISTE5 || []), ...(window.LISTE16 || [])].filter(e => e.nur && e.ab).map(e => [ort(e), e]));
    for (const o of [...unsere, ...rest]) { const e = o.p && !o.test?.preis && pn.get(ort(o)); if (e) { o.preis = { art: 'menu', ab: e.ab, bis: e.bis, offen: false, quelle: e.q || new URL(e.w).hostname.replace('www.', '') }; o.k100 ||= e.k100; o.k50 ||= e.k50; o.bib ||= e.bib; } } }
  for (const o of [...unsere, ...rest]) { if (++zz % 1500 === 0) yield; const k = o.p && telnameVon(o); if (k) { if (!o.t && k[0]) o.t = k[0]; if (!o.m && k[1]) o.m = k[1]; } }
  // Telefon und E-Mail aus dem Tourismusportal Visit Luxembourg (televl.js), zugeordnet ueber Lage (unter 120 m) und Namensteil
  { const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\b(restaurant|brasserie|cafe|hotel|le|la|les|de|du|des|the|bistro|bistrot|auberge|chez|op|der|den|an|am|im)\b/g, ' ').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter(w => w.length > 2);
    const vl = (window.TELGEO || []).map((e, idx) => ({ e, idx, w: norm(e[2]) }));
    const vlGitter = new Map(); for (const v of vl) { const k = Math.floor(v.e[0] * 100) + ',' + Math.floor(v.e[1] * 100); if (!vlGitter.has(k)) vlGitter.set(k, []); vlGitter.get(k).push(v); }
    for (const o of [...unsere, ...rest]) {
      if (++zz % 1500 === 0) yield;
      if (o.t || !o.p || !vl.length) continue;
      const nw = norm(o.n);
      const gx = Math.floor(o.p[0] * 100), gy = Math.floor(o.p[1] * 100), kand = [];
      for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) { const g = vlGitter.get((gx + dx) + ',' + (gy + dy)); if (g) kand.push(...g); }
      kand.sort((p, q) => p.idx - q.idx);
      for (const v of kand) {
        if (Math.abs(v.e[0] - o.p[0]) > 0.0012 || Math.abs(v.e[1] - o.p[1]) > 0.002) continue;
        if (entfernung(o.p, [v.e[0], v.e[1]]) > 0.12) continue;
        if (!nw.some(w => v.w.includes(w))) continue;
        if (v.e[3]) o.t = v.e[3]; if (!o.m && v.e[4]) o.m = v.e[4];
        break;
      }
    } }
  // Vorschlag eines Users (07.12.2026): Mittagessen; Webseite ergaenzt, Mittagspreis noch nicht bekannt
  yield;
  for (const o of [...unsere, ...rest]) if (o.n === 'Restaurant Amrit' && o.c === 'Wiltz') o.w = o.w || 'https://www.restaurantamrit.com/menu-card/';
  yield;
  for (const o of rest) if (o.n === 'Zur Post' && entfernung(o.p, [50.2844, 6.1221]) < 3 && !o.preis) o.preis = menue(85, 125, 'gaultmillau.be');
  // Vom Club bestaetigt: ohne Stern
  yield;
  for (const o of rest) if (o.n === 'La Cristallerie' && entfernung(o.p, [49.6117, 6.1319]) < 8) o.s = 0;
  yield;
  for (const o of [...unsere, ...rest]) if (!o.c || !String(o.c).trim()) { const nm = (window.ORTSNAME || {})[o.p[0].toFixed(4) + ',' + o.p[1].toFixed(4)]; if (nm) o.c = nm; }
  // Laut Michelin-Seiten (Stand 12/2026) kein Stern mehr, nur noch "Plate": Mylord (Stern verloren 2024), Kiin Kiin (2023), Bhoga
  yield;
  for (const [n, la, lo] of [['Le Château du Mylord', 50.7297, 3.6736], ['Kiin Kiin', 55.69187, 12.55724], ['Bhoga', 57.70623, 11.96261], ['Mirador de Ulía', 43.32872, -1.96767]])
    for (const o of [...unsere, ...rest]) if (o.n === n && o.s >= 1 && entfernung(o.p, [la, lo]) < 3) o.s = 0;
  // Doppelter Eintrag: "Leweck" (Kartenliste, Gemeinde Burscheid) ist dasselbe Haus wie "Brasserie Leweck" im Hotel Leweck in Lipperscheid
  { const di = rest.findIndex(o => o.n === 'Leweck' && entfernung(o.p, [49.91839, 6.08672]) < 2); if (di >= 0) rest.splice(di, 1); }
  // Michelin-Haeuser, die in der Datenbasis fehlten (Lage ungefaehr), und Haeuser mit abweichendem Namen
  yield;
  for (const [n, c, la, lo, s] of [["Skin's", 'Lenzburg', 47.3886, 8.1722, 2], ['Doubeck', 'Wien', 48.1979, 16.3626, 2], ['Le Skiff Club', 'Pyla-sur-Mer', 44.5886, -1.2133, 2], ['Gaptrast', 'Bergen', 60.3913, 5.3221, 2], ['The Table Kevin Fehling', 'Hamburg', 53.5424, 9.9967, 3], ['La Table du Valrose', 'Rougemont', 47.4906, 6.3611, 2], ['Table Bruno Verjus', 'Paris', 48.8497, 2.3745, 2], ['Trivet', 'London', 51.5036, -0.0866, 2]])
    if (!rest.some(v => v.s >= 1 && nurText(v.n) === nurText(n))) rest.push({ n, p: [la, lo], c, t: '', w: '', r: '', s, h: '', ungefaehr: true });
  // Florida: alle Sternehaeuser laut Michelin Guide Florida 2026 (guide.michelin.com, Stand 12/2026)
  yield;
  for (const [n, c, la, lo, s, w] of [
    ["L'Atelier de Joël Robuchon", 'Miami', 25.81477, -80.19203, 2, 'https://latelier-miami.com/'],
    ['Sorekara', 'Orlando', 28.56855, -81.32618, 2, 'https://sorekarafl.com/'],
    ['Ariete', 'Miami', 25.72514, -80.24543, 1, 'https://arietecoconutgrove.com/'],
    ['Boia De', 'Miami', 25.82376, -80.19125, 1, 'https://www.boiaderestaurant.com/'],
    ['Cote Miami', 'Miami', 25.81291, -80.19158, 1, 'https://cotemiami.com/'],
    ['Elcielo Miami', 'Miami', 25.76965, -80.19198, 1, 'https://elcielomiami.com/'],
    ['Hiden', 'Miami', 25.80082, -80.20139, 1, 'https://hidenmiami.com/'],
    ['Le Jardinier', 'Miami', 25.81471, -80.19203, 1, ''],
    ['Los Félix', 'Miami', 25.72773, -80.24244, 1, 'https://www.losfelixmiami.com/'],
    ['Ogawa', 'Miami', 25.84150, -80.20044, 1, 'https://ogawamiami.com/'],
    ['Mutra', 'North Miami', 25.88918, -80.15401, 1, 'https://mutramiami.com/'],
    ['Stubborn Seed', 'Miami Beach', 25.77013, -80.13489, 1, ''],
    ['Tambourine Room by Tristan Brandt', 'Miami Beach', 25.85251, -80.11981, 1, ''],
    ['Shingo', 'Coral Gables', 25.75295, -80.25660, 1, 'https://www.shingomiami.com/'],
    ['The Surf Club Restaurant', 'Surfside', 25.87732, -80.12117, 1, 'https://www.surfclubrestaurant.com/'],
    ["Chef's Counter at MAASS", 'Fort Lauderdale', 26.13079, -80.10317, 1, 'https://www.maassftl.com/'],
    ['Emelina', 'West Palm Beach', 26.69783, -80.05452, 1, 'https://emelinawpb.com/'],
    ['Camille', 'Orlando', 28.56838, -81.32610, 1, 'https://camilleorlando.com/'],
    ['Kadence', 'Orlando', 28.56904, -81.34600, 1, 'https://kadenceorlando.com/'],
    ["Victoria & Albert's", 'Lake Buena Vista', 28.41136, -81.58766, 1, ''],
    ['Ômo by Jônt', 'Winter Park', 28.59510, -81.35055, 1, 'https://www.omobyjont.com/'],
    ['Soseki', 'Winter Park', 28.59321, -81.36176, 1, 'https://www.sosekifl.com/'],
    ['Ebbe', 'Tampa', 27.95361, -82.46043, 1, 'https://www.chefebbe.com/'],
    ['Kōsen', 'Tampa', 27.96238, -82.46441, 1, 'https://www.kosentampa.com/'],
    ['Koya', 'Tampa', 27.94185, -82.46819, 1, 'https://www.koyatampa.com/'],
    ['Rocca', 'Tampa', 27.96238, -82.46513, 1, 'https://roccatampa.com/']
  ]) {
    yield;
    const da = rest.find(v => Math.abs(v.p[0] - la) < 0.03 && Math.abs(v.p[1] - lo) < 0.05 && entfernung(v.p, [la, lo]) < 2 && nurText(v.n) === nurText(n));
    if (da) { da.s = s; da.w ||= w; } else rest.push({ n, p: [la, lo], c, t: '', w, r: '', s, h: '' });
  }
  // New York und Umgebung: alle Sternehaeuser laut guide.michelin.com (71, Stand 07.12.2026). Aeltere Sterne dort werden ersetzt.
  {
    const inNY = p => p[0] > 40.4 && p[0] < 41.5 && p[1] > -74.3 && p[1] < -73.3;
    const gl = x => x.normalize('NFD').toLowerCase().replace(/[^a-z0-9]/g, '');
    const alt = rest.findIndex(o => o.n === "Chef's Table at Brooklyn Fare" && entfernung(o.p, [40.6887, -73.986]) < 0.5);
    if (alt >= 0) rest.splice(alt, 1);
    for (const o of rest) if (o.s > 0 && inNY(o.p)) o.s = 0;
    for (const [n, c, la, lo, s, w, ku] of [
    ['Sushi Sho', 'New York', 40.75227, -73.97986, 3, '', 'japanese'],
    ['Le Bernardin', 'New York', 40.76139, -73.98169, 3, 'https://www.le-bernardin.com/', 'fish'],
    ['Jungsik New York', 'New York', 40.71879, -74.00909, 3, '', 'korean'],
    ['Per Se', 'New York', 40.76825, -73.98285, 3, '', 'intl'],
    ['Eleven Madison Park', 'New York', 40.74160, -73.98719, 3, 'https://www.elevenmadisonpark.com/', 'intl'],
    ['Blue Hill at Stone Barns', 'Tarrytown', 41.10321, -73.82446, 2, 'https://www.bluehillfarm.com/', 'american'],
    ['Aquavit', 'New York', 40.76078, -73.97218, 2, 'http://www.aquavit.org', 'intl'],
    ['Jean-Georges', 'New York', 40.76897, -73.98167, 2, 'https://www.jean-georges.com/restaurants/united-states/new-york/jean-georges', 'intl'],
    ['Atera', 'New York', 40.71694, -74.00570, 2, 'https://ateranyc.com/', 'intl'],
    ['Gabriel Kreuther', 'New York', 40.75412, -73.98218, 2, 'https://www.gknyc.com/', 'french'],
    ['Saga', 'New York', 40.70647, -74.00774, 2, 'https://www.saga-nyc.com/', 'intl'],
    ['Masa', 'New York', 40.76853, -73.98277, 2, '', 'japanese'],
    ['Joo Ok', 'New York', 40.74753, -73.98693, 2, 'https://www.joo-ok.com/', 'korean'],
    ['César', 'New York', 40.72712, -74.00754, 2, 'https://www.cesar.restaurant/', 'intl'],
    ['Odo', 'New York', 40.74033, -73.99219, 2, 'https://www.odo.nyc/premier-shojin', 'japanese'],
    ['Sushi Noz', 'New York', 40.77389, -73.95813, 2, 'https://www.sushinoz.com/', 'japanese'],
    ['Chef\'s Table at Brooklyn Fare', 'New York', 40.75608, -73.99645, 2, 'https://www.brooklynfare.com/pages/chefs-table', 'intl'],
    ['The Modern', 'New York', 40.76119, -73.97701, 2, 'https://www.themodernnyc.com/the-modern/', 'intl'],
    ['Atomix', 'New York', 40.74422, -73.98285, 2, 'https://www.atomixnyc.com/', 'korean'],
    ['Aska', 'Brooklyn', 40.71242, -73.96649, 2, 'https://askanyc.com/', 'intl'],
    ['Le Coucou', 'New York', 40.71908, -74.00014, 1, 'https://lecoucou.com', 'french'],
    ['Le Pavillon', 'New York', 40.75297, -73.97854, 1, 'https://lepavillonnyc.com/', 'french'],
    ['Muku', 'New York', 40.72182, -74.00995, 1, 'https://www.restaurantmuku.nyc/', 'japanese'],
    ['Huso', 'New York', 40.71724, -74.01043, 1, 'https://husony.com/', 'intl'],
    ['Yamada', 'New York', 40.68547, -73.72107, 1, 'https://www.yamadanewyork.com/', 'japanese'],
    ['Bridges', 'New York', 40.71405, -73.99809, 1, 'https://www.bridges-nyc.com', 'intl'],
    ['La Bastide by Andrea Calstier', 'North Salem', 41.33702, -73.56338, 1, 'https://www.labastidebyac.com/', 'french'],
    ['Corima', 'New York', 40.71468, -73.99313, 1, 'https://corimanyc.com', 'mexican'],
    ['Jua', 'New York', 40.73973, -73.98780, 1, 'https://www.juanyc.com/', 'korean'],
    ['Kochi', 'New York', 40.76201, -73.99351, 1, 'https://kochinyc.com', 'korean'],
    ['Frevo', 'New York', 40.73304, -73.99873, 1, 'https://frevonyc.com/', 'intl'],
    ['Torien', 'New York', 40.72476, -73.99312, 1, 'https://torien-nyc.com/', 'japanese'],
    ['Tempura Matsui', 'New York', 40.74815, -73.97483, 1, 'https://www.tempuramatsui.com/', 'japanese'],
    ['Estela', 'New York', 40.72462, -73.99477, 1, 'https://estelanyc.com', 'intl'],
    ['Sushi Nakazawa', 'New York', 40.73174, -74.00454, 1, '', 'japanese'],
    ['Noda', 'New York', 40.74082, -73.99310, 1, 'https://www.noda.nyc/', 'japanese'],
    ['Jeju Noodle Bar', 'New York', 40.73301, -74.00733, 1, '', 'korean'],
    ['Meju', 'Queens', 40.74358, -73.95521, 1, 'https://mejunyc.com/', 'korean'],
    ['Café Boulud', 'New York', 40.77439, -73.96395, 1, 'https://www.cafeboulud.com/nyc/', 'french'],
    ['Semma', 'New York', 40.73601, -74.00053, 1, '', 'indian'],
    ['Francie', 'Brooklyn', 40.71016, -73.96413, 1, 'https://www.franciebrooklyn.com/', 'intl'],
    ['Yoshino', 'New York', 40.72620, -73.99211, 1, 'https://www.yoshinonewyork.com', 'japanese'],
    ['Oxomoco', 'Brooklyn', 40.72977, -73.95546, 1, 'https://www.oxomoconyc.com/', 'mexican'],
    ['Cote', 'New York', 40.74104, -73.99143, 1, 'https://www.cotenyc.com', 'korean'],
    ['Crown Shy', 'New York', 40.70623, -74.00751, 1, 'https://www.crownshy.nyc', 'intl'],
    ['Jōji', 'New York', 40.75297, -73.97854, 1, 'https://www.jojiny.com/', 'japanese'],
    ['YingTao', 'New York', 40.76563, -73.98751, 1, 'https://yingtaonyc.com/', 'intl'],
    ['Shmoné', 'New York', 40.73351, -73.99907, 1, 'https://www.shmonenyc.com', 'orient'],
    ['Gramercy Tavern', 'New York', 40.73839, -73.98841, 1, 'https://www.gramercytavern.com/', 'intl'],
    ['Oiji Mi', 'New York', 40.73967, -73.99249, 1, 'https://www.oijimi.com', 'korean'],
    ['The Four Horsemen', 'Brooklyn', 40.71305, -73.95732, 1, 'https://www.fourhorsemenbk.com', 'american'],
    ['Daniel', 'New York', 40.76678, -73.96757, 1, 'http://www.danielnyc.com/', 'french'],
    ['Family Meal at Blue Hill', 'New York', 40.73204, -73.99957, 1, 'https://www.bluehillfarm.com/', 'american'],
    ['Dirt Candy', 'New York', 40.71788, -73.99079, 1, 'https://www.dirtcandynyc.com/', 'veg'],
    ['Tuome', 'New York', 40.72400, -73.98297, 1, 'https://www.tuomenyc.com/', 'intl'],
    ['Shota Omakase', 'Brooklyn', 40.71358, -73.96623, 1, 'https://shotaomakase.com/', 'japanese'],
    ['Bar Miller', 'New York', 40.72390, -73.98086, 1, 'https://www.barmiller.com/', 'japanese'],
    ['bōm', 'New York', 40.73967, -73.99249, 1, 'https://www.bom-nyc.com/', 'korean'],
    ['Noz 17', 'New York', 40.74386, -74.00658, 1, 'https://www.noz.global/experience/noz-17', 'japanese'],
    ['Torrisi', 'New York', 40.72422, -73.99540, 1, 'https://www.torrisinyc.com', 'intl'],
    ['Casa Mono', 'New York', 40.73593, -73.98717, 1, 'https://casamononyc.com', 'spanish'],
    ['Kosaka', 'New York', 40.73819, -74.00149, 1, 'https://www.kosakanyc.com/', 'japanese'],
    ['Restaurant Yuu', 'Brooklyn', 40.72337, -73.95234, 1, 'https://www.yuunewyork.com/restaurantyuu/', 'french'],
    ['Sixty Three Clinton', 'New York', 40.71950, -73.98513, 1, 'https://www.63clinton.com/', 'intl'],
    ['Nōksu', 'New York', 40.74847, -73.98778, 1, 'https://noksunyc.com/', 'intl'],
    ['Essential by Christophe', 'New York', 40.78094, -73.97662, 1, 'https://www.essentialbychristophe.com/', 'intl'],
    ['Icca', 'New York', 40.71430, -74.00768, 1, 'https://icca.nyc/', 'japanese'],
    ['L\'Abeille', 'New York', 40.72182, -74.00995, 1, 'https://www.labeille.nyc/', 'french'],
    ['Mari', 'New York', 40.76152, -73.99061, 1, 'https://marinyc.com/', 'korean'],
    ['Tsukimi', 'New York', 40.72783, -73.98261, 1, 'https://www.tsukimi.nyc/', 'japanese'],
    ['Rezdôra', 'New York', 40.73909, -73.98937, 1, 'https://www.rezdora.nyc', 'italian']
    ]) {
      yield;
      const k = gl(n);
      const da = rest.find(v => inNY(v.p) && ((gl(v.n) === k && entfernung(v.p, [la, lo]) < 1) || (entfernung(v.p, [la, lo]) < 0.15 && gl(v.n).length > 3 && (k.includes(gl(v.n)) || gl(v.n).includes(k)))));
      if (da) { da.s = s; da.w = w || da.w; da.kueche = ku; da.c ||= c; } else rest.push({ n, p: [la, lo], c, t: '', w, r: '', s, h: '', kueche: ku });
    }
  }
  // Gehobene Kueche ohne Stern, Belgien (Gault&Millau 15+/20); Menuepreise von den Webseiten der Haeuser, Stand 06.12.2026
  yield;
  for (const [n, c, la, lo, w, ab, bis] of [['Maxime Colin', 'Kraainem', 50.8626, 4.4688, 'https://www.maximecolin.be', 110, 130], ['Hors-Champs', 'Ernage', 50.5909, 4.6787, 'https://www.hors-champs.be', 79, 99], ['Cécila by Mélanie Englebin', 'Ottignies-Louvain-la-Neuve', 50.6644, 4.5819, 'https://www.cecila-restaurant.com', 105, 150]])
    if (!rest.some(v => nurText(v.n) === nurText(n))) rest.push({ n, p: [la, lo], c, t: '', w, r: '', s: 0, h: '', preis: menue(ab, bis, new URL(w).hostname.replace('www.', '')) });
  // Niederlande, ohne Stern; gleiche Haeuser (Name + unter 1 km) bekommen nur den Preis, sonst neu angelegt
  yield;
  for (const [n, c, la, lo, w, ab, bis, quelle, wae] of [['Restaurant Mont Blanc', 'Amsterdam', 52.3563, 4.8988, 'https://restaurantmontblanc.nl', 125, 140], ['Tannay', 'Amsterdam', 52.3881, 4.89, 'https://tannay.nl', 74, 89], ['Restaurant Yano', 'Rotterdam', 51.9466, 4.4845, 'https://restaurantyano.nl', 95, 125], ['Restaurant Elea', 'Den Haag', 52.0825, 4.3054, 'https://restaurantelea.nl', 99, 154], ['Restaurant Oogst', 'Den Haag', 52.0846, 4.313, 'https://restaurantoogst.nl', 63, 63], ['Hemel & Aarde', 'Utrecht', 52.0922, 5.1229, 'https://hemel-aarde.nl', 110, 130], ['Damianz', 'Roermond', 51.1947, 5.9894, 'https://damianz.nl', 85, 128], ['Het Koetshuis', 'Bennekom', 52.008, 5.7223, 'https://hetkoetshuis.nl', 69.5, 125], ['Karels', 'Braamt', 51.9201, 6.2507, 'https://restaurantkarels.nl', 69.5, 99.5],
    ["Becker's", 'Trier', 49.742, 6.6677, 'https://www.beckers-trier.de', 125, 175], ['Skykitchen', 'Berlin', 52.5281, 13.4568, 'https://skykitchen.berlin', 149, 193], ['Hegel Eins', 'Stuttgart', 48.7827, 9.17, 'https://hegeleins.de', 84, 126], ['Schwarzreiter', 'München', 48.1392, 11.5819, 'https://www.schwarzreiter-muenchen.de', 135, 190],
    ['Gemellus', 'Paris', 48.8516, 2.3106, 'https://gemellus-restaurant.fr', 105, 135], ['Étude', 'Paris', 48.8658, 2.2908, 'https://restaurant-etude.fr', 85, 160], ['Mantra', 'Paris', 48.8785, 2.3428, 'https://mantra-paris.fr', 89, 145], ['La Place de Mougins', 'Mougins', 43.6003, 6.9943, 'https://laplacedemougins.com', 85, 130], ['Maison Joia', 'Nice', 43.6994, 7.2744, 'https://maison-joia.com', 89, 275], ['Ékume', 'Marseille', 43.2908, 5.3675, 'https://ekume-restaurant.com', 89, 135], ['La Bastide Saint-Antoine', 'Grasse', 43.6467, 6.9263, 'https://jacques-chibois.com', 159, 159], ['Louison (Villa La Coste)', 'Le Puy-Sainte-Réparade', 43.635, 5.4232, 'https://villalacoste.com', 190, 190], ['Le Greenstronome', 'Arles', 43.676, 4.627, 'https://rabanel.com', 145, 185], ['Maison Héritage', 'Sessenheim', 48.7993, 7.9856, 'https://maisonheritage.com', 98, 148],
    ["Chef's Table by Gesser", 'Sillian', 46.7482, 12.4244, 'https://www.hotel-gesser.at', 117, 156], ['Oniriq', 'Innsbruck', 47.2648, 11.3906, 'https://www.oniriq.at', 119, 189, 'schlemmer-atlas.de'], ['Restaurant 1908', 'Oberbozen', 46.5278, 11.4061, 'https://www.restaurant1908.com', 92, 137, 'schlemmer-atlas.de'], ['Kleine Flamme', 'Sterzing', 46.8975, 11.4319, '', 59, 105, 'schlemmer-atlas.de'], ['La Passion', 'Vintl', 46.8143, 11.7603, '', 65, 95, 'schlemmer-atlas.de'],
    ['Gašperov mlyn', 'Batizovce', 49.0786, 20.1753, 'https://www.gasperovmlyn.sk', 110, 110], ['Irin', 'Bratislava', 48.1421, 17.1057, 'https://irinrestaurant.com', 120, 120], ['ECK Restaurant', 'Bratislava', 48.1739, 16.9951, 'https://www.eckrestaurant.com', 150, 150], ['Bistronomy', 'Bratislava', 48.1406, 17.0994, 'https://www.bistronomy.sk', 95, 95], ['Colette', 'Bratislava', 48.1527, 17.1213, 'https://www.colette.sk', 55, 85], ['Edomae Sushi Matsuki', 'Bratislava', 48.1433, 17.1066, 'https://edomae-matsuki.sk', 170, 170], ['UFO', 'Bratislava', 48.1369, 17.1046, 'https://www.u-f-o.sk', 149, 149], ['Zalacaín', 'Madrid', 40.4387, -3.6887, 'https://zalacain.es', 190, 190], ['Le Château du Mylord', 'Ellezelles', 50.7297, 3.6736, 'https://www.restaurant-mylord.be', 80, 145], ['Mirador de Ulia', 'San Sebastián', 43.3288, -1.9676, 'https://www.miradordeulia.es', 120, 140],
    // Preise in Landeswaehrung (neunter Eintrag), Umrechnung nur ungefaehr ueber KURS
    ['MURA', 'Zürich', 47.3546, 8.5561, 'https://www.mura39.ch', 165, 165, '', 'CHF'], ['Restaurant Gandria', 'Zürich', 47.357, 8.5575, 'https://www.restaurantgandria.ch', 98, 125, '', 'CHF'],
    ['Kiin Kiin', 'København', 55.69187, 12.55724, 'https://www.kiin.dk', 775, 1370, '', 'DKK'], ['Mielcke & Hurtigkarl', 'Frederiksberg', 55.67466, 12.53128, 'https://www.mhcph.com', 1600, 1900, '', 'DKK'], ['Falsled Kro', 'Millinge', 55.15293, 10.14838, 'https://falsledkro.dk', 1275, 2475, '', 'DKK'], ['Restaurant Moment', 'Rønde', 56.28145, 10.58754, 'https://www.restaurantmoment.dk', 595, 1245, '', 'DKK'],
    ['Bhoga', 'Göteborg', 57.70623, 11.96261, 'https://bhoga.se', 895, 1395, '', 'SEK'], ['Essence', 'Stockholm', 59.33233, 18.00627, 'https://www.restaurantessence.com', 1995, 1995, '', 'SEK'], ['NISCH', 'Stockholm', 59.34089, 18.04659, 'https://www.nischrestaurant.com', 995, 995, '', 'SEK'],
    ['Restaurant Saga', 'Trondheim', 63.43447, 10.40379, 'https://www.spontanvinbar.no', 795, 1195, '', 'NOK'], ['Boen Gård', 'Kristiansand', 58.24006, 8.1356, 'https://www.boengaard.no', 1795, 1795, '', 'NOK'], ['Tollbua', 'Trondheim', 63.4393, 10.40263, 'https://tollbua-trondheim.no', 845, 1045, '', 'NOK'],
    ['Cardinal', 'Edinburgh', 55.96077, -3.19966, 'https://www.cardinal.scot', 55, 135, '', 'GBP'], ['Menu Gordon Jones', 'Bath', 51.37414, -2.36677, 'https://menugordonjones.co.uk', 110, 110, '', 'GBP'], ['Folium', 'Birmingham', 52.48593, -1.90686, 'https://www.restaurantfolium.com', 55, 90, '', 'GBP'], ['Cuubo', 'Birmingham', 52.45971, -1.94639, 'https://cuubo.co.uk', 55, 85, '', 'GBP']]) {
    yield;
    const k = nurText(n).replace(/^restaurant /, ''), dort = [...unsere, ...rest].filter(v => Math.abs(v.p[0] - la) * 111 < 1 && entfernung(v.p, [la, lo]) < 1 && (nurText(v.n).replace(/^restaurant /, '').includes(k) || k.includes(nurText(v.n).replace(/^restaurant /, ''))));
    const qu = quelle || new URL(w).hostname.replace('www.', '');
    if (dort.length) { for (const v of dort) if (!v.preis && !v.test?.preis) v.preis = menue(ab, bis, qu, wae); }
    else rest.push({ n, p: [la, lo], c, t: '', w, r: '', s: 0, h: '', preis: menue(ab, bis, qu, wae) });
  }
  yield;
  for (const [n, s, la, lo] of [['restaurant Ledoyen', 3, 48.8661, 2.3165], ['AM (Alexandre Mazzia)', 3, 43.27, 5.3863], ['La table du Castellet', 3, 43.25, 5.7833], ['La Marine', 3, 47.0164, -2.2891], ["L'Enclume", 3, 54.2017, -2.9539], ['Restaurant Jordnær', 3, 55.7481, 12.5412], ['Ynyshir', 2, 52.5447, -3.9449], ['Andrew Fairlie at Gleneagles', 2, 56.2832, -3.752], ['AURA by Alexander Herrmann & Tobias Bätz', 2, 50.1071, 11.6067]])
    for (const o of rest) if (o.n === n && o.s >= 1 && entfernung(o.p, [la, lo]) < 3) o.s = s;
  // Sternezahl 2 und 3 korrigiert (Quelle: Wikipedia-Listen, Stand Guide 2025/2026): Name und Ort muessen passen
  { const nn = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const tab = {}; for (const [n, c, s] of window.STERNE || []) (tab[nn(n)] ||= []).push([nn(c), s]);
    yield;
    for (const o of [...unsere, ...rest]) if (o.s >= 1) { const l = tab[nn(o.n)]; if (!l) continue; const oc = nn(o.c); const g = l.find(([c]) => !c || (oc && (oc.includes(c) || c.includes(oc)))); if (g) { o.s = g[1]; o._sk = 1; } }
    // zweiter Durchgang: Ortsnamen in anderer Sprache und Namenszusaetze (Restaurant, Le, The ...)
    const AL = { vienna: 'wien', munich: 'munchen', copenhagen: 'kopenhagen', nuremberg: 'nurnberg', florence: 'firenze', cologne: 'koln', 'indre by': 'kopenhagen', prati: 'rome', kruishoutem: 'kruisem', oetrange: 'contern' };
    const ck = s => { const x = nn(s); return AL[x] || x; };
    const nk = s => nn(s).replace(/\b(restaurant|the|le|la|les|l|chez|maison|der|die|das|by)\b/g, ' ').replace(/\s+/g, ' ').trim();
    const sl = (window.STERNE || []).map(([n, c, s]) => [nk(n), ck(c), s]).filter(e => e[0].length >= 5);
    yield;
    for (const o of [...unsere, ...rest]) if (o.s >= 1 && !o._sk) { const on = nk(o.n), oc = ck(o.c); if (!on || !oc) continue;
      const g = sl.find(([n, c]) => c === oc && (n === on || (n.length >= 7 && on.includes(n)) || (on.length >= 7 && n.includes(on)))); if (g) o.s = g[2]; } }  // Gehobene Kueche heisst: Menue ab 30 Euro. Bekannt guenstigere fallen weg.
  // Michelin-Sterne Niederlande 2026 (NL Times, 05.10.2026): Name und Ort muessen passen; nur Haeuser in den Niederlanden
  { const nn = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    const nk = s => nn(s).replace(/\b(restaurant|the|by .*|van|een|t)\b/g, ' ').replace(/\s+/g, ' ').trim();
    const ALS = { 'den haag': 'the hague', 's gravenhage': 'the hague', 'hague': 'the hague' };
    const ck = s => { const x = nn(s); return ALS[x] || x; };
    const liste = (window.STERNE_NL || []).map(([n, c, s]) => [nk(n), ck(c), s]);
    yield;
    for (const o of [...unsere, ...rest]) {
      if (++zz % 1500 === 0) yield;
      if (o.land !== 'nl' || !o.n) continue;
      const on = nk(o.n), oc = ck(o.c); if (on.length < 2 || !oc) continue;
      const g = liste.find(([n, c]) => (c === oc || (c.length >= 5 && oc.includes(c))) && (n === on || (n.length >= 5 && on.startsWith(n + ' ')) || (n.length >= 6 && on.includes(n)) || (on.length >= 6 && n.includes(on))));
      if (g) { o.s = g[2]; o._sk = 1; } else if (o.s > 0) o.s = 0; // nicht mehr in der Ausgabe 2026
  
    }
    yield;
    for (const [n, c, la, lo, s] of window.STERNE_NL_NEU || []) if (!rest.some(o => o.land === 'nl' && o.s === s && entfernung(o.p, [la, lo]) < 1)) rest.push({ n, p: [la, lo], c, t: '', w: '', r: '', s, h: '', weitere: true, nord: true, land: 'nl', _sk: 1 });
  // Michelin-Sterne Rheinland-Pfalz 2026: gleiches Vorgehen wie im Saarland
  yield;
  for (const [n, c, s, la, lo, tel, web] of window.STERNE_RP || []) {
    yield;
    let o = rest.filter(v => (v.land === 'rp' || !v.land) && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
    if (o) { o.s = s; o.n = n; o._sk = 1; o.land = 'rp'; if (!o.c) o.c = c; if (tel && !o.t) o.t = tel; if (web && !o.w) o.w = web; }
    else { o = { n, p: [la, lo], c, t: tel || '', w: web || '', r: '', s, h: '', weitere: true, nord: true, land: 'rp', _sk: 1 }; rest.push(o); }
    o._rp = 1;
    // Gleiches Haus unter anderem Namen (z. B. alter Sterne-Eintrag) zusammenfuehren: Daten uebernehmen, Doppel entfernen
    for (const v of rest.filter(x => x !== o && !x._rp && x.s > 0 && entfernung(x.p, o.p) < 0.15)) { if (!o.t && v.t) o.t = v.t; if (!o.w && v.w) o.w = v.w; rest.splice(rest.indexOf(v), 1); }
  }  for (const o of rest) if (o.land === 'rp' && o.s && !o._sk) o.s = 0; // alte Sterne ausserhalb der Ausgabe 2026 (z. B. Sanct Peter) entfallen
  // Michelin-Sterne Nordrhein-Westfalen 2026: gleiches Vorgehen wie in Rheinland-Pfalz
  yield;
  for (const [n, c, s, la, lo, tel, web] of window.STERNE_NRW || []) {
    yield;
    let o = rest.filter(v => (v.land === 'nrw' || !v.land) && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
    if (o) { o.s = s; o.n = n; o._sk = 1; o.land = 'nrw'; if (!o.c) o.c = c; if (tel && !o.t) o.t = tel; if (web && !o.w) o.w = web; }
    else { o = { n, p: [la, lo], c, t: tel || '', w: web || '', r: '', s, h: '', weitere: true, nord: true, land: 'nrw', _sk: 1 }; rest.push(o); }
    o._nrw = 1;
    for (const v of rest.filter(x => x !== o && !x._nrw && x.s > 0 && entfernung(x.p, o.p) < 0.15)) { if (!o.t && v.t) o.t = v.t; if (!o.w && v.w) o.w = v.w; rest.splice(rest.indexOf(v), 1); }
  } for (const o of rest) if (o.land === 'nrw' && o.s && !o._sk) o.s = 0;
  { const nrwSt = rest.filter(x => x._nrw); for (let i = rest.length - 1; i >= 0; i--) { const v = rest[i]; if (v._nrw || !(v.s > 0) || regionPunkt(v.p) !== 'nordrheinwestfalen') continue; const nv = nurText(v.n); const g = nrwSt.find(x => entfernung(x.p, v.p) < 15 && (nurText(x.n).includes(nv) || nv.includes(nurText(x.n)))); if (g) { if (!g.t && v.t) g.t = v.t; if (!g.w && v.w) g.w = v.w; rest.splice(i, 1); } else v.s = 0; } } // alte Stern-Eintraege mit Stadtmitte-Koordinaten: Doppel entfernen, nicht mehr gelistete ohne Stern
  // Michelin-Sterne Hessen 2026: gleiches Vorgehen wie in Nordrhein-Westfalen
  yield;
  for (const [n, c, s, la, lo, tel, web] of window.STERNE_HE || []) {
    yield;
    let o = rest.filter(v => (v.land === 'he' || !v.land) && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
    if (o) { o.s = s; o.n = n; o._sk = 1; o.land = 'he'; if (!o.c) o.c = c; if (tel && !o.t) o.t = tel; if (web && !o.w) o.w = web; }
    else { o = { n, p: [la, lo], c, t: tel || '', w: web || '', r: '', s, h: '', weitere: true, nord: true, land: 'he', _sk: 1 }; rest.push(o); }
    o._he = 1;
    for (const v of rest.filter(x => x !== o && !x._he && x.s > 0 && entfernung(x.p, o.p) < 0.15)) { if (!o.t && v.t) o.t = v.t; if (!o.w && v.w) o.w = v.w; rest.splice(rest.indexOf(v), 1); }
  } for (const o of rest) if (o.land === 'he' && o.s && !o._sk) o.s = 0;
  { const heSt = rest.filter(x => x._he); for (let i = rest.length - 1; i >= 0; i--) { const v = rest[i]; if (v._he || !(v.s > 0) || regionPunkt(v.p) !== 'hessen') continue; const nv = nurText(v.n); const g = heSt.find(x => entfernung(x.p, v.p) < 15 && (nurText(x.n).includes(nv) || nv.includes(nurText(x.n)))); if (g) { if (!g.t && v.t) g.t = v.t; if (!g.w && v.w) g.w = v.w; rest.splice(i, 1); } else v.s = 0; } } // alte Stern-Eintraege mit Stadtmitte-Koordinaten: Doppel entfernen, nicht mehr gelistete ohne Stern
  // Michelin-Sterne Niedersachsen 2026: gleiches Vorgehen wie in Hessen
  yield;
  for (const [n, c, s, la, lo, tel, web] of window.STERNE_NI || []) {
    yield;
    let o = rest.filter(v => (v.land === 'ni' || !v.land) && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
    if (o) { o.s = s; o.n = n; o._sk = 1; o.land = 'ni'; if (!o.c) o.c = c; if (tel && !o.t) o.t = tel; if (web && !o.w) o.w = web; }
    else { o = { n, p: [la, lo], c, t: tel || '', w: web || '', r: '', s, h: '', weitere: true, nord: true, land: 'ni', _sk: 1 }; rest.push(o); }
    o._ni = 1;
    for (const v of rest.filter(x => x !== o && !x._ni && x.s > 0 && entfernung(x.p, o.p) < 0.15)) { if (!o.t && v.t) o.t = v.t; if (!o.w && v.w) o.w = v.w; rest.splice(rest.indexOf(v), 1); }
  } for (const o of rest) if (o.land === 'ni' && o.s && !o._sk) o.s = 0;
  { const niSt = rest.filter(x => x._ni); for (let i = rest.length - 1; i >= 0; i--) { const v = rest[i]; if (v._ni || !(v.s > 0) || regionPunkt(v.p) !== 'niedersachsen') continue; const nv = nurText(v.n); const g = niSt.find(x => entfernung(x.p, v.p) < 15 && (nurText(x.n).includes(nv) || nv.includes(nurText(x.n)))); if (g) { if (!g.t && v.t) g.t = v.t; if (!g.w && v.w) g.w = v.w; rest.splice(i, 1); } else v.s = 0; } } // alte Stern-Eintraege mit Stadtmitte-Koordinaten: Doppel entfernen, nicht mehr gelistete ohne Stern
  // Michelin-Sterne Berlin und Hamburg 2026: gleiches Vorgehen wie in Niedersachsen (Bremen hat keine Sterne)
  for (const [liste, tag, reg] of [[window.STERNE_BLN, 'bln', 'berlin'], [window.STERNE_HH, 'hh', 'hamburg'], [window.STERNE_SH, 'sh', 'schleswigholstein'], [window.STERNE_BB, 'bb', 'brandenburg'], [window.STERNE_BW, 'bw', 'badenwuerttemberg'], [window.STERNE_BY, 'by', 'bayern'], [window.STERNE_TH, 'th', 'thueringen'], [window.STERNE_SN, 'sn', 'sachsen'], [window.STERNE_MV, 'mv', 'mecklenburgvorpommern'], [window.STERNE_ST, 'st', 'sachsenanhalt'], [window.STERNE_GE, 'ge', 'grandest'], [window.STERNE_HDF, 'hdf', 'hautsdefrance'], [window.STERNE_IDF, 'idf', 'iledefrance'], [window.STERNE_NOR, 'nor', 'normandie'], [window.STERNE_BRE, 'bre', 'bretagne'], [window.STERNE_PDL, 'pdl', 'paysdelaloire'], [window.STERNE_CVL, 'cvl', 'centrevaldeloire'], [window.STERNE_BFC, 'bfc', 'bourgognefranchecomte'], [window.STERNE_ARA, 'ara', 'auvergnerhonealpes'], [window.STERNE_PAC, 'pac', 'paca'], [window.STERNE_OCC, 'occ', 'occitanie'], [window.STERNE_NAQ, 'naq', 'nouvelleaquitaine'], [window.STERNE_COR, 'cor', 'korsika']]) {
    if (!liste) continue;
    yield;
    for (const [n, c, s, la, lo, tel, web] of liste) {
      let o = rest.filter(v => (v.land === tag || !v.land) && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk && ((tag !== 'sh' && tag !== 'bb' && tag !== 'bw' && tag !== 'by' && tag !== 'th' && tag !== 'sn' && tag !== 'mv' && tag !== 'st' && tag !== 'ge' && tag !== 'hdf' && tag !== 'idf' && tag !== 'nor' && tag !== 'bre' && tag !== 'pdl' && tag !== 'cvl' && tag !== 'bfc' && tag !== 'ara' && tag !== 'pac' && tag !== 'occ' && tag !== 'naq' && tag !== 'cor') || nurText(v.n).includes(nurText(n)) || nurText(n).includes(nurText(v.n)))).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
      if (o) { o.s = s; o.n = n; o._sk = 1; o.land = tag; if (!o.c) o.c = c; if (tel && !o.t) o.t = tel; if (web && !o.w) o.w = web; }
      else { o = { n, p: [la, lo], c, t: tel || '', w: web || '', r: '', s, h: '', weitere: true, nord: true, land: tag, _sk: 1 }; rest.push(o); }
      o._st = 1;
      for (const v of rest.filter(x => x !== o && !x._st && x.s > 0 && entfernung(x.p, o.p) < 0.15)) { if (!o.t && v.t) o.t = v.t; if (!o.w && v.w) o.w = v.w; rest.splice(rest.indexOf(v), 1); }
    }
    for (const o of rest) if (o.land === tag && o.s && !o._sk) o.s = 0;
    { const st = rest.filter(x => x._st && x.land === tag); for (let i = rest.length - 1; i >= 0; i--) { const v = rest[i]; if (v._st || !(v.s > 0) || regionPunkt(v.p) !== reg) continue; const nv = nurText(v.n); const g = st.find(x => entfernung(x.p, v.p) < 15 && (nurText(x.n).includes(nv) || nv.includes(nurText(x.n)))); if (g) { if (!g.t && v.t) g.t = v.t; if (!g.w && v.w) g.w = v.w; rest.splice(i, 1); } else v.s = 0; } }
  }
  // Menuepreise der Sterne-Haeuser (Name|Ort), nach allen Sterne-Schritten, damit neu angelegte Haeuser sie auch bekommen
  // Michelin-Sterne Saarland 2026: Haus in unmittelbarer Naehe (unter 250 m) bekommt Sterne und Namen, sonst wird es neu angelegt
  yield;
  for (const [n, c, s, la, lo] of window.STERNE_SL || []) {
    yield;
    const o = rest.filter(v => v.land === 'sl' && Math.abs(v.p[0] - la) * 111 < 0.25 && entfernung(v.p, [la, lo]) < 0.25 && !v._sk).sort((p, q) => entfernung(p.p, [la, lo]) - entfernung(q.p, [la, lo]))[0];
    if (o) { o.s = s; o.n = n; o._sk = 1; if (!o.c) o.c = c; }
    else rest.push({ n, p: [la, lo], c, t: '', w: '', r: '', s, h: '', weitere: true, nord: true, land: 'sl', _sk: 1 });
  }  }  // Doppelte Sternehaeuser zusammenfuehren (geprueft 07.12.2026)
  {
    yield;
    for (const o of rest) if (o.n === "Victor's Fine Dining by Chrisitan Bau") o.n = "Victor's Fine Dining by Christian Bau";
    const gemerkt = new Map(); const kurz = v => { let k = gemerkt.get(v.n); if (k === undefined) gemerkt.set(v.n, k = nurText(v.n).replace(/restaurant|weinhaus|gourmet/g, '')); return k; };
    const weg = new Set();
    // Gleiches Haus mit abweichendem Namen: der genaue Eintrag bleibt und bekommt Sterne und Namen
    for (const [kurzName, voll, la, lo, km] of [['The Table', 'The Table Kevin Fehling', 53.5425, 10.0, 1], ['Table', 'Table Bruno Verjus', 48.849, 2.375, 1], ['Tian Restaurant', 'TIAN', 48.207, 16.373, 1], ["Victor's Fine Dining by Christian Bau", "Victor's Fine Dining by christian bau", 49.535, 6.387, 10]]) {
      yield;
      const gut = rest.find(v => !v.ungefaehr && v.n === kurzName && entfernung(v.p, [la, lo]) < km);
      const doppelt = rest.find(v => v !== gut && v.n === voll && entfernung(v.p, [la, lo]) < km);
      if (!gut || !doppelt) continue;
      gut.s = Math.max(gut.s, doppelt.s); gut.c ||= doppelt.c; gut.w ||= doppelt.w;
      if (kurzName === 'The Table' || kurzName === 'Table') gut.n = voll;
      weg.add(doppelt);
    }
    // Gleicher Name unter 1,5 km: ungefaehrer Stern-Eintrag geht im Eintrag mit genauem Standort auf
    const genau = rest.map((v, i) => [v, i]).filter(([v]) => !v.ungefaehr).sort((p, q) => p[0].p[0] - q[0].p[0]);
    for (const u of rest) {
      yield;
      if (!u.ungefaehr || !(u.s > 0) || weg.has(u) || kurz(u).length < 5) continue;
      let g = null, gi = Infinity;
      { let lo = 0, hi = genau.length; const ziel = u.p[0] - 0.02; while (lo < hi) { const mid = (lo + hi) >> 1; if (genau[mid][0].p[0] <= ziel) lo = mid + 1; else hi = mid; }
        for (let i = lo; i < genau.length && genau[i][0].p[0] < u.p[0] + 0.02; i++) { const [v, vi] = genau[i]; if (vi < gi && v !== u && !weg.has(v) && entfernung(v.p, u.p) < 1.5 && kurz(v) === kurz(u)) { g = v; gi = vi; } } }
      if (g) { g.s = Math.max(g.s || 0, u.s); g.c ||= u.c; g.w ||= u.w; g.preis ||= u.preis; weg.add(u); }
    }
    for (let i = rest.length - 1; i >= 0; i--) if (weg.has(rest[i])) rest.splice(i, 1);
  }
  // Niederlande: Eintraege, die in der Michelin-Ausgabe 2026 nicht mehr stehen (Abgleich 2026-12-14): Stern weg; reine Stern-Eintraege ohne Telefon/Web verschwinden
  const STERN_WEG = new Set(["Demain|Cadzand","Rôtisserie Rue du Bois|Alkmaar","Koriander (restaurant)|Smallingerland","Mariënhof|Amersfoort","Chez Jacques|Maastricht","Chalet Royal|'s-Hertogenbosch","La Diligence|Beek","Bretelli|Weert","De Boterbloem|Heerlen","De Karpendonkse Hoeve|Eindhoven","De Heer Kocken|Vught","Lai Sin's|Utrechtse Heuvelrug","Der Bloasbalg|Gulpen-Wittem","De Zwaan|Etten-Leur","Lakes|Hilversum","De Vergulde Wagen|Heemskerk","Le Sapiche|Gulpen-Wittem","Cordial|Oss","&samhoud places|Amsterdam","De Boerderij|Amsterdam","Excelsior|Amsterdam","Lindenhorst|Valkenburg aan de Geul","Dikker & Thijs|Amsterdam","Adrian|Amsterdam","Christophe|Amsterdam","Gravenmolen|Amsterdam","Vossius|Amsterdam","Bord'Eau|Amsterdam","Imko's|Velsen","De Deyselhof|Landsmeer","Chapeau!|Bloemendaal","Hostellerie du Château|Heeze-Leende","De Oude Rosmolen|Hoorn","Glastronome|Castricum","Sebico|Hulst","'t Misverstant|'s-Hertogenbosch","De Acht Zaligheden|Eersel","Oud Sluis|Sluis","Hof van Sonoy|Steenwijkerland","Posthoorn|Waterland","Truite d'Or|Gulpen","Duurstede|Wijk bij Duurstede","Helianthushof|Uden","Corona|The Hague","Imko Binnerts|Rijswijk","Solo|Gorinchem","Chagall|Leidschendam-Voorburg","De Graaf van het Hoogveen|Noordwijk","Idylle|Coevorden","Le Mérinos d'Or|Groningen","Les Quatre Saisons|Tynaarlo","De Vrienden van Jacob|Santpoort-Zuid","De Hooge Heerlijkheid|Goeree-Overflakkee","De Oude Geleerde Man|Bennebroek","Beaulieu|Renkum","'t Schulten Hues|Zutphen","Onder de Boompjes|Roermond","De Brave Hendrik|Hendrik-Ido-Ambacht","Cour du Nord|Nooitgedacht","Le Marron|Heumen","De Bokkepruik|Hardenberg","De Grië|Oosterend","Frouckje State|Ryptsjerk","Coq d'Or|Rotterdam","Het Oude Jachthuis|Eursinge","Hostellerie De Hamert|Wellerlooi","Wollerich|Meierijstad","De Witte Holevoet|Scherpenzeel","Flicka|Maasdriel","O Mundo|Wageningen","Toine Hermsen|Maastricht","Le Restaurant|Amsterdam","Aubergine|Peel en Maas","Nolet Het Reymerswale|Reimerswaal","Pure C|Sluis","Mijn Keuken|Roosendaal","'t Veerhuis|Wolphaartsdijk","Noble Kitchen|Vught","De KasKantine|Amsterdam"]);
  for (let i = rest.length - 1; i >= 0; i--) { const o = rest[i]; if (o.s > 0 && !o.test && STERN_WEG.has(o.n + '|' + (o.c || ''))) { o.s = 0; if (!o.t && !o.w) rest.splice(i, 1); } }
  // Bib Gourmand (Michelin Guide 2026): erst nach den Regionsdaten, damit das echte Haus (mit Telefon) die Marke bekommt; Sterne-Haeuser nie.
  // Mit Koordinaten (p): Name und Naehe; ohne (ohnep): Name und Ort, nur vorhandene Haeuser; ca: nie neu anlegen
  yield;
  { const bk = s => nurText(String(s).replace(/&| et | and | und /gi, ' ')).replace(/\b(restaurant|le|la|les|l|the)\b/g, '').replace(/[^a-z0-9]/g, '');
    const ortk = s => nurText(String(s || '')).replace(/[^a-z0-9]/g, '');
    const alleBib = [...unsere, ...rest]; let nachOrt = null;
    const nameOk = (v, k) => { const m = bk(v.n); return m === k || (k.length > 4 && m.length > 4 && (m.includes(k) || k.includes(m))); };
    for (const e of (window.LISTE15 || [])) {
      const k = bk(e.n); let o;
      if (e.ohnep) { if (!nachOrt) { nachOrt = new Map(); for (const v of alleBib) if (v.c && !(v.s > 0)) { const ok2 = ortk(v.c); if (!nachOrt.has(ok2)) nachOrt.set(ok2, []); nachOrt.get(ok2).push(v); } } o = (nachOrt.get(ortk(e.c)) || []).find(v => nameOk(v, k)); }
      else { const weit = e.weit || 6; o = alleBib.find(v => !(v.s > 0) && v.p && Math.abs(v.p[0] - e.p[0]) < weit / 100 && entfernung(v.p, e.p) < weit && nameOk(v, k)); }
      if (o) { o.bib = true; if (!o.w && e.w) o.w = e.w; if (!o.t && e.t) o.t = e.t; }
      else if (!e.ohnep && !e.ca) rest.push({ n: e.n, p: e.p, c: e.c, t: e.t || '', w: e.w || '', r: '', s: 0, h: '', bib: true });
    } }
  // Menuepreise der Sterne-Haeuser (Name|Ort), nach allen Sterne-Schritten
  for (const o of rest) if (!o.preis && (o.s > 0 || o.land === 'hb' || o.land === 'bln' || o.land === 'hh') && PREISE_STERNE_N[nurText(o.n + '|' + (o.c || ''))]) o.preis = PREISE_STERNE_N[nurText(o.n + '|' + (o.c || ''))];
  // Preis-Zeilen aus der Recherche noch einmal nach allen Sterne-Schritten (gleicher Name, gleicher Ort)
  { const ort = o => nurText(o.n) + '@' + o.p[0].toFixed(3) + ',' + o.p[1].toFixed(3);
    const pn = new Map([...(window.LISTE5 || []), ...(window.LISTE16 || [])].filter(e => e.nur && e.ab).map(e => [ort(e), e]));
    for (const o of [...unsere, ...rest]) { const e = o.p && !o.test?.preis && pn.get(ort(o)); if (e) { o.preis = { art: 'menu', ab: e.ab, bis: e.bis, offen: false, quelle: e.q || new URL(e.w).hostname.replace('www.', '') }; o.k100 ||= e.k100; o.k50 ||= e.k50; o.bib ||= e.bib; } } }
  for (const o of [...unsere, ...rest]) { if (++zz % 1500 === 0) yield; const k = o.p && telnameVon(o); if (k) { if (!o.t && k[0]) o.t = k[0]; if (!o.m && k[1]) o.m = k[1]; } }
  const alleO = [...unsere, ...rest], basis = [], erg = [];
  for (let i = 0; i < alleO.length; i++) { if (i % 1500 === 0) yield; gerichtEintragen(alleO[i]); }
  for (let i = 0; i < alleO.length; i++) { if (i % 1500 === 0) yield; const o = alleO[i]; if (!(hoechst(o) < 30 && hoechst(o) != null) && !(!o.test && WEG.includes(o.n)) && !wegOrt(o) && !geschlossen(o)) basis.push(o); }
  for (let i = 0; i < basis.length; i++) { if (i % 1500 === 0) yield; const o = basis[i]; if (o.test || inRegion(o)) erg.push(o); }
  fdBasis = basis;
  return fdAlle = erg;
}

// Liste des Clubs (liste.js) einarbeiten; gleiche Haeuser werden ergaenzt statt doppelt angelegt
// Dieselben Haeuser unter anderem Namen
const ALIAS = {'Louis Linster': 'Lea Linster',  'Pic': 'Maison Pic', 'Les Pr\u00e9s d\u2019Eug\u00e9nie - Michel Gu\u00e9rard': 'Les Pr\u00e9s d\u2019Eug\u00e9nie - Maison Gu\u00e9rard', 'Alois - Dallmayr Fine Dining': 'Restaurant Alois', 'GEM. by Soenil Bahadour': 'GEM.', 'AM par Alexandre Mazzia': 'AM (Alexandre Mazzia)', 'Restaurant Bareiss': 'Hotel Bareiss', 'Bareiss': 'Hotel Bareiss', 'Eckert | Fine Dining': 'Das Eckert', '1741': 'Le 1741', 'La Table de Yoann Conte': 'Restaurant Yoann Conte', 'All\u00e9no Paris au Pavillon Ledoyen': 'restaurant Ledoyen' };
function* clubliste(unsere, rest) {
  const kurz = s => nurText(s.replace(/&| et | and | und /gi, ' ')).replace(/\b(restaurant|le|la|les|l|the)\b/g, '').replace(/[^a-z0-9]/g, '');
  const alle = [...unsere, ...rest].map((o, i) => [kurz(o.n), o, i]);
  let alleNr = alle.length; const alleNeu = [];
  const alleLat = alle.slice().sort((p, q) => p[1].p[0] - q[1].p[0]);
  yield;
  for (const e of [...(window.LISTE || []), ...(window.LISTE2 || []), ...(window.LISTE3 || []), ...(window.LISTE4 || []), ...(window.LISTE5 || []), ...(window.LISTE6 || []), ...(window.LISTE7 || []), ...(window.LISTE8 || []), ...(window.LISTE9 || []), ...(window.LISTE10 || []), ...(window.LISTE11 || []), ...(window.LISTE12 || []), ...(window.LISTE13 || []), ...(window.LISTE14 || []), ...(window.LISTE16 || [])]) {
    yield;
    const k = kurz(ALIAS[e.n] || e.n), weit = e.weit || (e.ca ? 25 : 6);
    const passt = ([m, o]) => Math.abs(o.p[0] - e.p[0]) < weit / 100 && (m === k || (k.length > 4 && m.length > 4 && (m.includes(k) || k.includes(m)))) && entfernung(o.p, e.p) < weit && o.n !== 'Bistro 100 maneiras';
    const treffer = [];
    { let lo = 0, hi = alleLat.length; const ziel = e.p[0] - weit / 100; while (lo < hi) { const mid = (lo + hi) >> 1; if (alleLat[mid][1].p[0] < ziel) lo = mid + 1; else hi = mid; }
      for (let i = lo; i < alleLat.length && alleLat[i][1].p[0] < e.p[0] + weit / 100; i++) if (passt(alleLat[i])) treffer.push(alleLat[i]);
      for (const a of alleNeu) if (passt(a)) treffer.push(a);
      treffer.sort((p, q) => p[2] - q[2]); for (let i = 0; i < treffer.length; i++) treffer[i] = treffer[i][1]; }
    let quelle = e.q || 'Clubliste';
    try { if (e.w) quelle = new URL(e.w).hostname.replace('www.', ''); } catch {}
    const ab = Number(e.ab) || 0, bis = Number(e.bis) || 0;
    const preis = ab ? { art: 'menu', ab, bis: bis || ab, offen: !bis, quelle } : null;
    const o = treffer.find(v => !v.weitere) || treffer[0];
    if (o) {
      o.s = Math.max(o.s || 0, e.s);
      o.w ||= e.w;
      if (preis && !o.test?.preis) o.preis = preis;
      o.k100 ||= e.k100; o.k50 ||= e.k50; o.bib ||= e.bib;
      if (e.ohne) o.s = 0; // laut Clubliste: im Guide ohne Stern
    } else if (!e.nur) { // reine Preis-Zeilen legen kein neues Haus an
      const neu = { n: e.n, p: e.p, c: e.c, t: e.t || '', w: e.w, r: '', s: e.s, h: '', ungefaehr: e.ca, k100: e.k100, k50: e.k50, bib: e.bib };
      if (preis) neu.preis = preis;
      rest.push(neu);
      alleNeu.push([k, neu, alleNr++]);
    }
  }
}

const STAEDTE = { Nancy:[48.6937,6.1834], Metz:[49.1193,6.1757], Trier:[49.7557,6.6394], 'Saarbrücken':[49.2354,6.9965], Strasbourg:[48.5812,7.7507], Arlon:[49.6839,5.8167], Luxembourg:[49.6117,6.1319], Paris:[48.8566,2.3522], 'Bruxelles':[50.8467,4.3525], Amsterdam:[52.3731,4.8922], London:[51.5074,-0.1278], Berlin:[52.52,13.405], 'München':[48.1372,11.5755], Wien:[48.2082,16.3738], 'Zürich':[47.3769,8.5417], Roma:[41.8933,12.4829], Milano:[45.4642,9.19], Venezia:[45.436,12.336], Madrid:[40.4168,-3.7038], Barcelona:[41.3874,2.1686], Lisboa:[38.7223,-9.1393], 'København':[55.6761,12.5683], Athina:[37.9838,23.7275], 'New York':[40.7128,-74.006], Tokyo:[35.6762,139.6503], 'Hong Kong':[22.3193,114.1694], Singapore:[1.3521,103.8198], Dubai:[25.2048,55.2708] };

// Kurze Schilder auf den Karten, damit sie in eine Zeile passen
const BIBTXT = { de: 'Bib Gourmand 2026 (Michelin Guide): gutes Essen zu fairem Preis', fr: 'Bib Gourmand 2026 (Guide Michelin) : bonne cuisine \u00e0 prix mod\u00e9r\u00e9', en: 'Bib Gourmand 2026 (Michelin Guide): good food at a fair price', nl: 'Bib Gourmand 2026 (Michelin Guide): goed eten voor een eerlijke prijs' };
const KURZ = { ab100: { de: 'Ohne Stern · ab 100 €', fr: 'Sans étoile · dès 100 €', en: 'No star · from €100', nl: 'Geen ster · vanaf €100' }, bis99: { de: 'Ohne Stern · 40–99 €', fr: 'Sans étoile · 40–99 €', en: 'No star · €40–99', nl: 'Geen ster · €40–99' } };
// Kategorien: Stern und gehobene Kueche ohne Stern
const KAT = { unsere: o => !!o.test, stern: o => o.s > 0, ab100: o => !(o.s > 0) && (o.k100 || abPreis(o) >= 100), bis99: o => !(o.s > 0) && (o.k50 || o.bib || abPreis(o) >= 40 && abPreis(o) < 100) };
KAT.rest = o => !KAT.stern(o) && !KAT.ab100(o) && !KAT.bis99(o);
// Einstiegspreis des Menues
// Naeherungskurse in Euro (Stand 12/2026), nur fuer die Einordnung in die Kategorien und die Angabe "ca."
const KURS = { EUR: 1, CHF: 1.07, GBP: 1.15, DKK: 0.134, SEK: 0.09, NOK: 0.086 };
const inEuro = p => KURS[p.w || 'EUR'] || 1;
function abPreis(o) { const p = o.test?.preis || o.preis; return p?.art === 'menu' ? p.ab * inEuro(p) : 0; }
// Hoechster bekannter Menuepreis ohne Wein
const hoechst = o => { const p = o.test?.preis || o.preis; return p?.art === 'menu' ? p.bis * inEuro(p) : null; };
// Recherchiert am 05.12.2026, Stand der Quellen kann aelter sein
const menue = (ab, bis, quelle, w) => w && w !== 'EUR' ? ({ art: 'menu', ab, bis, quelle, w }) : ({ art: 'menu', ab, bis, quelle });
// Menuepreise der Michelin-Haeuser, recherchiert 14.12.2026, nur mit genannter Quelle (Schluessel Name|Ort)
const PREISE_STERNE = {
  // Muenchen (Region noch nicht frei): Menuepreis laut Excel von Luss, 15.12.2026
  'Alois|M\u00fcnchen': menue(300, 300, 'dallmayr.com'),
  'Alois \u2013 Dallmayr Fine Dining|M\u00fcnchen': menue(300, 300, 'dallmayr.com'),
  'Restaurant Alois|M\u00fcnchen': menue(300, 300, 'dallmayr.com'),
  'Alois|Munich': menue(300, 300, 'dallmayr.com'),
  // Thueringen, recherchiert 16.12.2026
  'Clara|Erfurt': menue(158, 195, 'restaurant-clara.de'),
  'Masters|Blankenhain': menue(135, 245, 'gusto-online.de'),
  'The First|Blankenhain': menue(150, 220, 'gusto-online.de'),
  // Schleswig-Holstein: Menuepreise der Sternehaeuser laut Excel von Luss, 15.12.2026
  "Ahlmanns|Kiel": menue(109, 109, "kieler-kaufmann.de"),
  "Das Grace|Flensburg": menue(170, 210, "dasjames.com"),
  "Alt Wyk|Wyk auf F\u00f6hr": menue(135, 172, "alt-wyk.de"),
  "DiVa|Scharbeutz": menue(110, 169, "hotel-belveder.de"),
  "Orangerie|Timmendorfer Strand": menue(145, 190, "maritim.de"),
  "Bodendorf\u0027s|Tinnum (Sylt)": menue(264, 318, "landhaus-stricker.com"),
  "Bodendorf\u0027s|Tinnum": menue(264, 318, "landhaus-stricker.com"),
  // Berlin und Hamburg: Menuepreise der Michelin-Haeuser, recherchiert 15.12.2026, Quelle je Eintrag genannt (Preise koennen sich aendern)
  'Rutz|Berlin': menue(260, 360, 'schlemmer-atlas.de'),
  'Tim Raue|Berlin': menue(258, 292, 'schlemmer-atlas.de'),
  'Horv\u00e1th|Berlin': menue(160, 260, 'top10berlin.de (4 bis 7 Gaenge)'),
  'FACIL|Berlin': menue(175, 325, 'schlemmer-atlas.de'),
  'CODA Dessert Dining|Berlin': menue(264, 294, 'coda-berlin.com (15 Gaenge)'),
  'Lorenz Adlon Esszimmer|Berlin': menue(275, 295, 'kempinski.com (Pressemitteilung 2024)'),
  'Bandol sur mer|Berlin': menue(169, 184, 'schlemmer-atlas.de'),
  'Bonvivant Cocktail Bistro|Berlin': menue(130, 143, 'top10berlin.de (6 und 7 Gaenge)'),
  'hallmann & klee|Berlin': menue(120, 120, 'schlemmer-atlas.de (Menues ab 120 EUR)'),
  'Hugos|Berlin': menue(150, 180, 'berlin.intercontinental.com (Menuekarte 2024)'),
  'Loumi|Berlin': menue(110, 169, 'schlemmer-atlas.de'),
  'Pars|Berlin': menue(167, 199, 'schlemmer-atlas.de'),
  'Nobelhart & Schmutzig|Berlin': menue(120, 215, 'schlemmer-atlas.de'),
  'GOLVET|Berlin': menue(110, 185, 'tagesspiegel.de (Kritik 2026, 4 bis 7 Gaenge)'),
  'Tulus Lotrek|Berlin': menue(239, 239, 'schlemmer-atlas.de (Menues ab 239 EUR)'),
  'Irma la Douce|Berlin': menue(85, 99, 'top10berlin.de (Spargelmenue, saisonal)'),
  'Bricole|Berlin': menue(129, 149, 'schlemmer-atlas.de, opentable.com'),
  'Matthias|Berlin': menue(125, 135, 'schlemmer-atlas.de'),
  'Cookies Cream|Berlin': menue(115, 140, 'schlemmer-atlas.de'),
  'The Table Kevin Fehling|Hamburg': menue(315, 315, 'schlemmer-atlas.de (Menues ab 315 EUR)'),
  'Restaurant Haerlin|Hamburg': menue(350, 350, 'speisekarte.de, schlemmer-atlas.de'),
  '100/200 Kitchen|Hamburg': menue(175, 230, 'schlemmer-atlas.de, exploretock.com'),
  'Lakeside|Hamburg': menue(275, 275, 'schlemmer-atlas.de (Menues ab 275 EUR)'),
  'Landhaus Scherrer|Hamburg': menue(132, 182, 'schlemmer-atlas.de'),
  'Atlantic|Hamburg': menue(159, 209, 'brhhh.com (Menuekarte Hotel Atlantic 04/2025)'),
  'Jellyfish|Hamburg': menue(169, 209, 'schlemmer-atlas.de'),
  'Piment|Hamburg': menue(188, 188, 'schlemmer-atlas.de (Menues ab 188 EUR)'),
  'Arc|Hamburg': menue(99, 99, 'schlemmer-atlas.de (Menues ab 99 EUR)'),
  'haebel|Hamburg': menue(149, 169, 'schlemmer-atlas.de'),
  'Heimatjuwel|Hamburg': menue(87, 134, 'schlemmer-atlas.de'),
  'Petit Amour|Hamburg': menue(119, 159, 'schlemmer-atlas.de'),
  'The Lisbeth|Quartier Am Sandtorkai': menue(143, 164, 'opentable.com (Menues, Vorauszahlung)'),
  'Zeik|Hamburg': menue(119, 149, 'hamburg-tourism.de, schlemmer-atlas.de'),
  'Fukagawa|Berlin': menue(162, 162, 'meininger.de (Eroeffnung 01/2026, Menue 162 EUR)'),
  // Deutschland: Menuepreise weiterer Sterne-Haeuser, recherchiert 15.12.2026, Quelle je Eintrag
  "C\u0153ur D'Artichaut|M\u00fcnster": menue(150, 260, 'schlemmer-atlas.de'),
  "Rosin|Dorsten": menue(175, 175, 'schlemmer-atlas.de (Menues ab 175 EUR)'),
  "Reuter|Rheda-Wiedenbr\u00fcck": menue(174, 174, 'schlemmer-atlas.de (Menues ab 174 EUR)'),
  "Im Schiffchen|D\u00fcsseldorf": menue(175, 233, 'schlemmer-atlas.de'),
  "Pottkind|K\u00f6ln": menue(135, 135, 'schlemmer-atlas.de (Menues ab 135 EUR)'),
  "Troyka|Erkelenz": menue(89, 179, 'schlemmer-atlas.de'),
  "1876 Daniel Dal-Ben|D\u00fcsseldorf": menue(185, 185, 'schlemmer-atlas.de (Menues ab 185 EUR)'),
  "Hofstube Deimann|Schmallenberg": menue(185, 195, 'schlemmer-atlas.de'),
  "Seven Swans|Frankfurt am Main": menue(229, 229, 'schlemmer-atlas.de (Menues ab 229 EUR)'),
  "L'\u00e9table|Bad Hersfeld": menue(99, 159, 'schlemmer-atlas.de'),
  "Sommerfeld|Bahnhofsviertel": menue(159, 159, 'schlemmer-atlas.de (Menues ab 159 EUR)'),
  "Masa Japanese Cuisine|Ostend": menue(198, 198, 'schlemmer-atlas.de (Menues ab 198 EUR)'),
  "Jean|Eltville": menue(80, 160, 'schlemmer-atlas.de'),
  "La Vall\u00e9e Verte|Herleshausen": menue(160, 190, 'speisekarte.de (Karte 05/2026)'),
  "Sterneck|Cuxhaven": menue(95, 235, 'schlemmer-atlas.de (Speisekarte)'),
  "Jante|Hannover": menue(160, 200, 'schlemmer-atlas.de'),
  "Harzfenster by Johannes Steingr\u00fcber|Seesen": menue(165, 190, 'schlemmer-atlas.de'),
  "Kesselhaus|Osnabr\u00fcck": menue(164, 199, 'schlemmer-atlas.de'),
  "IKO|Osnabr\u00fcck": menue(170, 196, 'schlemmer-atlas.de'),
  "Handwerk|Hannover": menue(139, 149, 'schlemmer-atlas.de'),
  "Votum|Hannover": menue(140, 210, 'opentable.ae (4 bis 6 Gaenge)'),
  "Marie|Hannover": menue(130, 140, 'schlemmer-atlas.de'),
  "Seesteg|Norderney": menue(75, 115, 'schlemmer-atlas.de'),
  "Joseph's Fine Dining|Bad Sachsa": menue(110, 210, 'schlemmer-atlas.de'),
  "midi|Sankt Ingbert": menue(95, 150, 'schlemmer-atlas.de'),
  "Victor's Fine Dining by Christian Bau|Perl": menue(275, 415, 'schlemmer-atlas.de'),
  "irori|Knittelsheim": menue(140, 140, 'schlemmer-atlas.de (Menues ab 140 EUR)'),
  "Le temple|Neuh\u00fctten": menue(175, 195, 'schlemmer-atlas.de'),
  'Parkheuvel|Rotterdam': menue(150, 150, 'lespatronscuisiniers.nl (Menues ab 150 EUR)'),
  "'t Nonnetje|Harderwijk": menue(85, 188, 'hetnonnetje.nl'),
  "Ciel Bleu|Amsterdam": menue(275, 275, 'okura.nl (Menue ab 275 EUR)'),
  "L'Eau Vive|Profondeville": menue(110, 160, 'info-lux.com'),
  "Nuance|Antwerp": menue(175, 245, 'tripaligner.com'),
  "D'Eug\u00e9nie \u00e0 \u00c9milie|Baudour": menue(155, 155, 'mapstr.com (5 Gaenge)'),
  "Bartholomeus|Knokke-Heist": menue(230, 245, 'wanderlog.com, mapstr.com'),
  // Bremen (kein Michelin-Haus, Fine Dining nach Angabe von bonsvivants.lu)
  'BAR RIQUE Winehouse|\u00dcberseestadt': menue(54, 89, 'Angabe von bonsvivants.lu (Menues)'),
  'Chapeau La Vache|Barkhof': menue(59, 91, 'Angabe von bonsvivants.lu (Menues)'),
  'Al Pappagallo|Bremen': menue(80, 130, 'Angabe von bonsvivants.lu (Abend-Degustation)'),
  'Park Restaurant|B\u00fcrgerpark': menue(100, 100, 'Angabe von bonsvivants.lu (Menues ueber 100 EUR)'),
  'Alto|Bremen': menue(55, 85, 'Angabe von bonsvivants.lu (3 Gaenge a la carte)'),
  'De Librije|Zwolle': menue(319, 319, 'librije.com (8-Gang-Menue)'),
  'Boury|Roeselare': menue(340, 340, 'exploretock.com (Menu Boury)'),
  'Waldhotel Sonnora|Dreis': menue(195, 225, 'schlemmer-atlas.de'),
  'L.A. Jordan|Deidesheim': menue(155, 325, 'schlemmer-atlas.de'),
  'Vend\u00f4me|Bergisch Gladbach': menue(240, 285, 'schlemmer-atlas.de'),
  'Steinheuers Restaurant|Bad Neuenahr-Ahrweiler': menue(215, 290, 'schlemmer-atlas.de'),
  'Intense|Wachenheim an der Weinstra\u00dfe': menue(210, 250, 'schlemmer-atlas.de'),
  'Gotthardt\u2019s by Yannick Noack|Koblenz': menue(205, 295, 'schlemmer-atlas.de'),
  'Lafleur|Frankfurt am Main': menue(165, 290, 'schlemmer-atlas.de'),
  'RAUSCH|Frankfurt am Main': menue(175, 210, 'schlemmer-atlas.de'),
  'the dune|Frankfurt am Main': menue(169, 269, 'schlemmer-atlas.de'),
  'ATAMA by Martin Stopp|Sankt Ingbert': menue(89, 235, 'schlemmer-atlas.de'),
  'Esplanade|Saarbr\u00fccken': menue(159, 195, 'schlemmer-atlas.de'),
  'LOUIS restaurant|Saarlouis': menue(165, 235, 'schlemmer-atlas.de'),
  'Aan de Poel|Amstelveen': menue(149, 179, 'aandepoel.nl'),
  'FG Restaurant|Rotterdam': menue(195, 249, 'fgrestaurant.nl'),
  'FG - Fran\u00e7ois Geurds|Rotterdam': menue(195, 249, 'fgrestaurant.nl'),
  'Inter Scaldes|Kruiningen': menue(165, 385, 'interscaldes.nl'),
  'De Bokkedoorns|Overveen': menue(145, 220, 'bokkedoorns.nl'),
  'GEM.|Gemert': menue(245, 265, 'restaurantgem.com'),
  'Fred|Rotterdam': menue(99, 235, 'restaurantfred.nl'),
  'De Treeswijkhoeve|Waalre': menue(190, 215, 'treeswijkhoeve.nl'),
  'Bozar Restaurant|Brussels': menue(115, 325, 'bozarrestaurant.be'),
  'Cuines,33|Knokke-Heist': menue(225, 225, 'cuines33.be'),
  'The Jane|Antwerp': menue(175, 325, 'thejaneantwerp.com'),
  'L\u2019Air du Temps|\u00c9ghez\u00e9e': menue(195, 395, 'airdutemps.be'),
  'L\'Air du Temps|\u00c9ghez\u00e9e': menue(195, 395, 'airdutemps.be'),
  'Cuchara|Lommel': menue(125, 235, 'cuchara.be'),
  'Slagmolen|Oudsbergen': menue(235, 235, 'slagmolen.be'),
  'De Jonkman|Bruges': menue(125, 265, 'dejonkman.be'),
  'Le Chalet de la For\u00eat|Uccle': menue(78, 195, 'lechaletdelaforet.be'),
  'Sir Kwinten|Lennik': menue(95, 175, 'sirkwinten.be'),
  'Hof van Cleve|Kruisem': menue(180, 240, 'hofvancleve.com'),
  'Balthasar|Paderborn': menue(135, 185, 'schlemmer-atlas.de'),
  'La Société|Köln': menue(150, 200, 'schlemmer-atlas.de'),
  'Porte Neuf|Detmold': menue(105, 210, 'schlemmer-atlas.de'),
  'Restaurant Brogsitter|Bad Neuenahr-Ahrweiler': menue(149, 187, 'schlemmer-atlas.de'),
  'Shiraz|Wuppertal': menue(149, 199, 'schlemmer-atlas.de'),
  'Restaurant Kunz|Sankt Wendel': menue(85, 168, 'schlemmer-atlas.de'),
  'Zur Post|Odenthal': menue(115, 165, 'schlemmer-atlas.de'),
  'maximilian lorenz|Köln': menue(135, 165, 'schlemmer-atlas.de'),
  'NeoBiota|Neustadt/Süd': menue(140, 195, 'koeln.de'),
  '\'t Ganzenest|Rijswijk': menue(65, 195, 'ganzenest.nl'),
  'Tout à Fait|Maastricht': menue(105, 125, 'toutafait.nl'),
  'La Villa Emily|Brussels': menue(130, 130, 'lavillaemily.bonkdo.com'),
  'Gästehaus Erfort|Saarbrücken': menue(175, 244, 'schlemmer-atlas.de'),
  'Restaurant Kasteel Heemstede|Houten': menue(100, 175, 'restaurant-kasteelheemstede.nl'),
  'Wolfslaar|Breda': menue(85, 150, 'inspirerendelocaties.nl'),
  'Centpourcent|Sint-Katelijne-Waver': menue(62, 168, 'centpourcent.be'),
  'Alain Bianchin|Overijse': menue(49, 125, 'parismatch.be'),
  'Publiek|Ghent': menue(59, 109, 'publiekgent.be'),
  'Kommilfoo|Antwerp': menue(60, 125, 'restaurantkommilfoo.be'),
  'Sankt Benedikt|Aachen': menue(185, 222, 'schlemmer-atlas.de'),
  'PURS New Nordic Japanese Cuisine|Andernach': menue(165, 195, 'schlemmer-atlas.de'),
  'Hämmerle\'s Restaurant Barrique|Blieskastel': menue(98, 149, 'schlemmer-atlas.de'),
  'Theodor\'s|Bonn': menue(110, 170, 'schlemmer-atlas.de'),
  'Halbedel\'s Gasthaus|Bonn': menue(146, 165, 'schlemmer-atlas.de'),
  'OX|Darmstadt': menue(185, 225, 'schlemmer-atlas.de'),
  'Goldener Anker|Dorsten': menue(140, 215, 'schlemmer-atlas.de'),
  'mod by Sven Nöthel|Duisburg': menue(115, 159, 'speisekarte.de + schlemmer-atlas.de'),
  'Agata\'s|Düsseldorf': menue(169, 199, 'schlemmer-atlas.de'),
  'Sahila – The Restaurant|Köln': menue(185, 199, 'schlemmer-atlas.de'),
  'Ratsstuben|Haltern am See': menue(99, 179, 'schlemmer-atlas.de'),
  'Tante Anna|Sprockhövel': menue(149, 165, 'schlemmer-atlas.de'),
  'St. Laurentiushof Schockes Küche|Birkweiler': menue(139, 195, 'schlemmer-atlas.de'),
  'Schwarz Gourmet|Kirchheim an der Weinstraße': menue(172, 195, 'schlemmer-atlas.de'),
  'FAVORITE restaurant|Mainz': menue(135, 195, 'schlemmer-atlas.de'),
  'Meisenheimer Hof|Meisenheim': menue(90, 165, 'speisekarte.de'),
  'Die Brasserie|Pirmasens': menue(89, 149, 'schlemmer-atlas.de'),
  'Wein- und Tafelhaus|Trittenheim': menue(160, 223, 'schlemmer-atlas.de'),
  'Schiller\'s Manufaktur|Koblenz': menue(145, 210, 'schlemmer-atlas.de'),
  'Steins Traube|Mainz': menue(125, 205, 'schlemmer-atlas.de'),
  'Schwarzer Hahn|Deidesheim': menue(155, 198, 'schlemmer-atlas.de'),
  'Admiral|Weisenheim am Berg': menue(165, 190, 'schlemmer-atlas.de'),
  'Kaupers Restaurant im Kapellenhof|Selzen': menue(116, 154, 'schlemmer-atlas.de'),
  'Rüssel\'s Landhaus|Büdlicherbrück': menue(160, 195, 'schlemmer-atlas.de'),
  'Kucher\'s Gourmet|Darscheid': menue(124, 190, 'schlemmer-atlas.de'),
  'Verbene|Koblenz': menue(99, 159, 'schlemmer-atlas.de'),
  'Mühlenhelle|Gummersbach': menue(69, 179, 'schlemmer-atlas.de'),
  'Lars Amsterdam|Amsterdam': menue(60, 120, 'larsamsterdam.com'),
  'Anthony\'s Kitchen|Meerbusch': menue(139, 179, 'schlemmer-atlas.de'),
  'la vie by thomas bühner|Düsseldorf': menue(218, 258, 'schlemmer-atlas.de'),
  'teko by lange rodriguez|Essen': menue(110, 155, 'schlemmer-atlas.de'),
  'La Cuisine Rademacher|Dellbrück': menue(159, 185, 'schlemmer-atlas.de'),
  'Nagaya|Düsseldorf': menue(188, 228, 'schlemmer-atlas.de'),
  'Schote|Bergisch Gladbach': menue(185, 215, 'schlemmer-atlas.de'),
  'Yoshi by Nagaya|Düsseldorf': menue(178, 198, 'schlemmer-atlas.de'),
  'SchwarzGold|Huckarde': menue(159, 169, 'schlemmer-atlas.de'),
  'Haus Stemberg|Krüdenscheid': menue(125, 155, 'schlemmer-atlas.de'),
  'Spitzner|Münster': menue(132, 171, 'schlemmer-atlas.de'),
  'Yunico|Bonn': menue(119, 169, 'schlemmer-atlas.de'),
  'Hannappel|Horst': menue(138, 158, 'schlemmer-atlas.de'),
  'Gut Lärchenhof|Stommelerbusch': menue(139, 219, 'schlemmer-atlas.de'),
  'Zwanzig23 by Lukas Jakobi|Düsseldorf': menue(195, 215, 'schlemmer-atlas.de'),
  'taku|Köln': menue(121, 165, 'schlemmer-atlas.de'),
  'chefs atelier|Essen': menue(149, 199, 'schlemmer-atlas.de'),
  'Setzkasten|Stadtmitte': menue(115, 165, 'schlemmer-atlas.de'),
  'Kettner\'s Kamota|Essen': menue(127, 166, 'schlemmer-atlas.de'),
  'Erno\'s Bistro|Westend Süd': menue(159, 198, 'schlemmer-atlas.de'),
  'bidlabu|Innenstadt': menue(84, 120, 'schlemmer-atlas.de'),
  '360°|Limburg an der Lahn': menue(145, 245, 'schlemmer-atlas.de'),
  'Lohninger|Nord': menue(69, 165, 'schlemmer-atlas.de'),
  'MAIN TOWER Restaurant & Lounge|Bahnhofsviertel': menue(175, 205, 'schlemmer-atlas.de'),
  'Christian & Friends, Tastekitchen|Fulda': menue(79, 139, 'schlemmer-atlas.de'),
  'Philipp Soldan|Frankenberg (Eder)': menue(75, 159, 'schlemmer-atlas.de'),
  'Restaurant Villa Merton|Frankfurt am Main': menue(143, 188, 'schlemmer-atlas.de')
};
const PREISE_STERNE_N = Object.fromEntries(Object.entries(PREISE_STERNE).map(([k, v]) => [nurText(k), v]));
const PREISE_EXTERN = {
  'Clairefontaine': menue(62, 115, 'tables-auberges.com'),
  "Les Jardins d'Anaïs": menue(60, 158, 'gillespudlowski.com (12/2025)'),
  'Fani': menue(70, 130, 'Drittanbieter laut Websuche'),
  'Ma Langue Sourit': menue(95, 220, 'gillespudlowski.com'),
  'Lea Linster': menue(240, 240, 'gillespudlowski.com (12/2025)'),
  'La Distillerie': menue(120, 120, 'paperjam.lu'),
  ["Victor's Fine Dining by Chrisitan Bau"]: menue(275, 415, 'schlemmer-atlas.de'),
  'Waldhotel Sonnora': menue(195, 225, 'schlemmer-atlas.de'),
  'Villa René Lalique': menue(170, 285, 'lesrestos.com'),
  'Comme chez soi': menue(55, 144, 'cityzeum.com (06/2026)'),
  'Vrijmoed': menue(105, 135, 'yonder.fr (01/2026)'),
  'Epicure': menue(360, 490, 'oetkerhotels.com (Restaurant)'),
  'La Pergola': menue(290, 350, 'gamberorosso.it')
};
// Laut Presse geschlossen bzw. umgezogen: nicht mehr zeigen
const WEG = ['Cactus Inn', 'Cactus INN', 'Bateria Alta ao norte da Praia da \u00c1gua Doce', 'Alma (closed)', 'Le Château de Strainchamps', "Auberge de la Grappe d'Or", 'Am Häffchen', 'c-hive rooftop Antwerp', 'Zinda & João', 'Petit Restaurant / City Corner', "Schumann's Eck"];
const WEGORT = ['Bj\u00f6rnsOx|Dermbach', 'Het Groot Paradijs|Middelburg', 'Sonoy|Noordoostpolder', 'Boreas|Heeze-Leende', 'Bon-bon|Woluwe-Saint-Pierre', 'De Beukenhof|Oegstgeest', 'De Kieviet|Wassenaar', 'Chambre Séparée|Ghent', "Blok's Restaurant|Amersfoort", 'Niven|Rijswijk', 'Halvemaan|Amsterdam', 'Wilgenplas|Stichtse Vecht', 'Avant-Garde van Groeninge|Eindhoven', 'Het Gebaar|Antwerp','Hostellerie Le Fox|De Panne', 'La Durée|Izegem', 'Bohm & Berkel|Antwerp', 'Delicia Caribeña|Antwerp', 'Garden Of India|Antwerp', 'Au Pleysier|Brussels', 'Li Dynasty|Damme', 'Poortershuyze|Damme', 'Orange Ini|Gent', 'Le Pubstore|La Madeleine', 'Nat Thai|Ledeberg', 'Jour de Pêche|Lille', 'Les Bistronautes|Lille', 'Poggio|Lille', 'Beyranet|Saint-Josse-ten-Noode', 'Chez Chris|Saint-Josse-ten-Noode', 'New Donatello|Saint-Josse-ten-Noode', 'Culinary Plaza|Sint-Kruis', 'Rosso Divino|Torhout', 'Le Picoti|Saint-Max', 'Aux Terrasses|Tournus', 'Brenda... et ses casseroles|Lyon', 'Le Comptoir d\'Ainay|Lyon', 'Pasta e pizza|Lyon', 'Restaurant Pierre Orsi|Lyon', 'Au Pied de Fouet|Paris', 'Cucina Mutualité|Paris', 'Des Gars dans la Cuisine|Paris', 'La Cale du Cotentin|Paris', 'L\'Arbre de Sel|Paris', 'Le Louis XVI|Paris', 'Le Val de Grace|Paris', 'L\'Écume Saint-Honoré - Restaurant|Paris', 'Max y Jeremy|Paris', 'Tham\'s|Paris', 'Urfa Dürüm|Paris', 'Crêperie La Capsule|Verdun', 'Prinses Juliana|Valkenburg aan de Geul', 'Betsu Bara|Amsterdam', 'Da Giorgio|Amsterdam', 'Dolce Vita|Amsterdam', 'Garlic Queen|Amsterdam', 'Nieuw Peking|Amsterdam', 'Sous Bar Bistro|Amsterdam', 'Sushi Kings|Amsterdam', 'Stads Bar&Food|Eindhoven', 'Woods|Eindhoven', 'Maximus Steak House|Jordaan', 'Lino\'s Kitchen|Rotterdam', 'Ecco Zürich|Zurich', 'Ora|Helsinki', 'Salt|Stratford-upon-Avon', 'Inn at the Springs|Siloam Springs', 'Le Fer à Cheval|Pau', 'Restaurante El Monasterio|Talavera de la Reina', 'Skipper|Florence', 'Het Koetshuis Schuttersveld|Enschede', 'La Flamme du chef|Nancy', 'Au Tweety\'s|Montigny-lès-Metz', 'Pataterie|Forbach', 'Les Balkans|Épinal', 'Trevi|Saarlouis', 'Landhaus Roth|Homburg', 'Coco|Roermond', 'Torino Seafood Bar|Roermond', 'Velicious Burger|Mulhouse', 'Petit Marcel La Casse-croûterie|Mulhouse', 'Maison Manesse|Zurich', 'Jakobs Esszimmer|Rapperswil-Jona', 'Denis Martin|Vevey', 'The K by Tim Raue|St. Moritz', 'Glow|Davos', 'Le Chat-Botté|Geneva', 'La Curiosidad de Mauro Barreiro|Cadiz', 'Direkte|Ciutat Vella', 'Pointer Madrid|Madrid', 'T\'Scheier|', 'Bernini|Bettembourg', 'Brasserie Maxime|Noertzange', 'Beim Batty|Mersch', 'Osteria La Perla|Diekirch', 'Le Nid Gourmand|', 'Urban|Mertert', 'Kennedy|Luxembourg', 'Oggi e Domani|Alzingen', 'IKKI|Luxembourg', 'Il Pizzico|Senningen', 'Ming Dynasty|Luxembourg', 'Check Inn|', 'Check Inn|Neudorf-Weimershof', 'Wéi Doheem|Biwer', '1 and Only|', '1 and Only|Neudorf-Weimershof', 'Caravella|Luxembourg', 'Caravella|', 'Daimlers|', 'Daimlers|Neudorf-Weimershof', 'Sens Purs|', 'Sens Purs|Neudorf-Weimershof', 'Burger Goes Green|', 'Burger Goes Green|Neudorf-Weimershof', 'Le Central|Ettelbruck', 'Galileo-Galilei|Ettelbruck', 'Brasserie am Schlass|Walferdange', 'Restopolis Walferdange - Le Haras|Walferdange', 'Extrawurscht|', 'Brasserie Nationale 7|Rollingen', 'Tokyo Garden|', 'Friture Bon Accueil|Echternach', 'Gasthaus zur Burg|Bettingen', 'Rong Xin|Arlon', 'Ieselsstiffchen|Diekirch', 'Moulin de Bivels|Bivels', 'Bistrot des Nations|Clervaux', 'L\u2019Arlequin|', "L'Arlequin|", 'Koko reset|', 'Gasthaus Bei Anni|Bollendorf', 'Gulliver|Bascharage', 'Il Maestro|Bitburg','Arenberg|Leuven','Brasserie Julie|Dilbeek','De Vork van Luc Bellings|Hasselt','Hof ter Eycken|Ninove','Horseele|Ghent','Hostellerie Gilain|Dinant','La Plage d\u2019Am\u00e9e|Namur','Le Prieur\u00e9 Saint-G\u00e9ry|Beaumont','L\'imp\u00e9ratif|P\u00e9ruwelz','Marcus|Deerlijk','Michel|Dilbeek','The Glorious|Antwerp','Va Doux Vent|Uccle','Wine in the City|Jette','\'t Truffeltje|Dendermonde','\'t Overhamme|Aalst','Sea Grill|Brussels','Souvenir|Ghent','De Leest|Epe','Mirabelle|Breda','Paul van Waarden|Rijswijk'];
// Haeuser, die nur aus einer Liste verschwinden sollen (abend oder mittag); Schluessel = Name|Ort
const NICHTIN = { 'Ieselsstiffchen|Diekirch': ['abend'], 'Autrement|Bastogne': ['abend'] };
const nichtIn = (o, mittag) => (NICHTIN[o.n + '|' + o.c] || []).includes(mittag ? 'mittag' : 'abend');
const WEGPOS = ['Aux Bretons@50.6263,3.0489', 'Cipriani@51.3504,3.2827', 'De Londres@51.2055,3.2183', 'De Vuurtoren@51.1332,2.7489', 'Le Bercail@51.0858,2.6013', 'Marcels groot genoegen@51.3157,3.1258', 'Moby Dick@51.3169,3.1356', 'Monifaz Soulfood@51.2213,4.4215', 'OriGINal@51.2081,3.4496', 'Pizza Valo@51.0918,3.4468', 'Thaï Saté@50.8258,4.3554', 'Vijfwege@51.2328,3.0609', 'La Pointe du Grouin@48.8795,2.3524', 'Mamasan@45.7621,4.8375'];
const wegOrt = o => (WEGORT.includes(o.n + '|' + o.c) && (o.c || (o.p[0] > 49.4 && o.p[0] < 50.2 && o.p[1] > 5.73 && o.p[1] < 6.54))) || (!o.c && WEGPOS.some(k => { const [nm, ps] = k.split('@'); if (nm !== o.n) return false; const [la, lo] = ps.split(',').map(Number); return Math.abs(la - o.p[0]) < 0.0006 && Math.abs(lo - o.p[1]) < 0.0006; }));
const katName = k => ({ unsere: t().nurUnsere, stern: '✻ Michelin', ab100: t().kat100, bis99: t().kat50, rest: ({ de: 'Ohne Stern: unter 40 \u20ac', fr: 'Sans \u00e9toile : sous 40 \u20ac', en: 'No star: under \u20ac40', nl: 'Geen ster: onder €40' })[lang] })[k];

// Auf Wunsch: alle Restaurants im Umkreis von 6 km live aus OpenStreetMap, ohne Schnellkueche
async function weitereLaden([lat, lon]) {
  const q = `[out:json][timeout:25];nwr["amenity"="restaurant"]["name"](around:6000,${lat},${lon});out tags center;`;
  // Der freie Server ist oft kurz ueberlastet, deshalb bis zu drei Versuche
  let r;
  for (let i = 0; i < 5; i++) {
    r = await fetch('https://overpass-api.de/api/interpreter?data=' + encodeURIComponent(q), { signal: AbortSignal.timeout(30000) }).catch(() => null);
    if (r?.ok) break;
    await new Promise(w => setTimeout(w, 3000 * (i + 1)));
  }
  if (!r?.ok) throw new Error('overpass');
  const alle = alleHaeuser();
  let n = 0;
  for (const e of (await r.json()).elements) {
    const k = e.tags, p = [e.lat ?? e.center.lat, e.lon ?? e.center.lon];
    if (/pizza|burger|kebab|sandwich|chicken|fast_food/i.test(k.cuisine || '')) continue;
    if (alle.some(o => entfernung(o.p, p) < 0.3 && (nurText(o.n).includes(nurText(k.name)) || nurText(k.name).includes(nurText(o.n))))) continue;
    const web = k.website || k['contact:website'] || '';
    alle.push({ n: k.name, p, c: k['addr:city'] || '', t: k.phone || k['contact:phone'] || '', w: /^https?:/.test(web) ? web : '', r: '', s: 0, h: k.opening_hours || '', weitere: true });
    n++;
  }
  return n;
}

let fdNurUnsere = false, gefragt = false, fdAnzahl = 25, unsereHotel = false;
const UMKREISE = [10, 25, 40, 100, 200];
// Kueche: aus dem OpenStreetMap-Eintrag (window.KUECHE nach Koordinaten) oder aus dem Namen geschaetzt
const KUECHEN = {
  french: ['Französisch', 'Française', 'French', 'Frans'], italian: ['Italienisch', 'Italienne', 'Italian', 'Italiaans'], german: ['Deutsch', 'Allemande', 'German', 'Duits'],
  lux: ['Luxemburgisch', 'Luxembourgeoise', 'Luxembourgish', 'Luxemburgs'], portuguese: ['Portugiesisch', 'Portugaise', 'Portuguese', 'Portugees'], spanish: ['Spanisch & Tapas', 'Espagnole & tapas', 'Spanish & tapas', 'Spaans & tapas'],
  greek: ['Griechisch', 'Grecque', 'Greek', 'Grieks'], turkish: ['Türkisch', 'Turque', 'Turkish', 'Turks'], orient: ['Orientalisch', 'Orientale', 'Middle Eastern', 'Oosters'],
  indian: ['Indisch & Nepalesisch', 'Indienne & népalaise', 'Indian & Nepalese', 'Indiaas & Nepalees'], chinese: ['Chinesisch', 'Chinoise', 'Chinese', 'Chinees'], japanese: ['Japanisch & Sushi', 'Japonaise & sushi', 'Japanese & sushi', 'Japans & sushi'],
  thai: ['Thailändisch', 'Thaïlandaise', 'Thai', 'Thais'], vietnamese: ['Vietnamesisch', 'Vietnamienne', 'Vietnamese', 'Vietnamees'], korean: ['Koreanisch', 'Coréenne', 'Korean', 'Koreaans'],
  asian: ['Asiatisch', 'Asiatique', 'Asian', 'Aziatisch'], mexican: ['Mexikanisch & S\u00fcdamerikanisch', 'Mexicaine & sud-am\u00e9ricaine', 'Mexican & South American', 'Mexicaans & Zuid-Amerikaans'], american: ['Burger & Amerikanisch', 'Burger & américaine', 'Burger & American', 'Burger & Amerikaans'],
  steak: ['Steak & Grill', 'Grill & viande', 'Steak & grill', 'Steak & grill'], african: ['Afrikanisch', 'Africaine', 'African', 'Afrikaans'], fish: ['Fisch & Meeresfrüchte', 'Poisson & fruits de mer', 'Fish & seafood', 'Vis & zeevruchten'],
  veg: ['Vegetarisch & Vegan', 'Végétarienne & vegan', 'Vegetarian & vegan', 'Vegetarisch & vegan'], belgian: ['Belgisch & Niederländisch', 'Belge & néerlandaise', 'Belgian & Dutch', 'Belgisch & Nederlands'],
  balkan: ['Balkan', 'Balkanique', 'Balkan', 'Balkan'], medit: ['Mediterran', 'Méditerranéenne', 'Mediterranean', 'Mediterraan'], intl: ['International', 'Internationale', 'International', 'Internationaal']
};
const KUECHE_TAG = {
  french: 'french crepe creperie', italian: 'italian pizza pasta', german: 'german regional austrian swiss bavarian', lux: 'luxembourgish', portuguese: 'portuguese', spanish: 'spanish tapas basque',
  greek: 'greek', turkish: 'turkish kebab doner', orient: 'lebanese arab oriental syrian persian moroccan middle_eastern israeli iranian afghan algerian tunisian egyptian', indian: 'indian nepalese pakistani bangladeshi sri_lankan tibetan',
  chinese: 'chinese cantonese sichuan hotpot hot_pot', japanese: 'japanese sushi ramen izakaya', thai: 'thai', vietnamese: 'vietnamese', korean: 'korean', asian: 'asian asian_fusion noodle dim_sum mongolian indonesian malaysian cambodian filipino',
  mexican: 'mexican tex-mex peruvian latin_american colombian brazilian argentinian', american: 'american burger sandwich fast_food chicken wings', steak: 'steak_house steak grill bbq barbecue',
  african: 'african ethiopian eritrean senegalese cameroonian nigerian ghanaian congolese', fish: 'fish seafood fish_and_chips', veg: 'vegetarian vegan', belgian: 'belgian dutch flemish', balkan: 'croatian serbian balkan bosnian albanian kosovan yugoslavian bulgarian',
  medit: 'mediterranean', intl: 'international fusion european contemporary'
};
const KUECHE_ZU = {};
for (const [k, s] of Object.entries(KUECHE_TAG)) for (const t of s.split(' ')) KUECHE_ZU[t] = k;
const KUECHE_NAME = [
  ['japanese', /sushi|ramen|izakaya|tokyo|yakitori|sakura|tempura|maki\b|bento|teppan|udon/i], ['italian', /pizz|trattoria|ristorante|osteria|pasta|italia|napoli|toscana|nonna|ravioli|amalfi/i],
  ['vietnamese', /viet|pho\b|hanoi|saigon|banh/i], ['thai', /thai|siam|bangkok/i], ['chinese', /china|chinese|beijing|peking|dragon|\bwok\b|dim sum|lotus|panda|hotpot|hot pot|szechuan|canton/i], ['korean', /korea|seoul|bibimbap/i],
  ['indian', /india|tandoor|curry|nepal|himalaya|everest|mumbai|taj mahal|masala|sherpa|namaste|bengal|punjab/i], ['turkish', /kebab|kebap|döner|doner|istanbul|anatol|ocakbasi|turk/i], ['orient', /liban|beirut|oriental|marrakech|maroc|tajine|couscous|syri|damas|persian|falafel|shawarma|riad/i],
  ['greek', /griech|greek|hellas|athen|olymp|souvlaki|gyros|taverna yamas|mykonos|santorini/i], ['spanish', /tapas|spani|españ|espana|paella|sangria|madrid|barcelona|andalu/i], ['portuguese', /portug|lisboa|lisbon|fado|churrasc|bacalhau|madeira|algarve|alentejo/i],
  ['mexican', /mexic|taco|burrito|cantina|tequila|agave|cucaracha|peru\b|cubanita|latino|cuban/i], ['american', /burger|diner\b|smokehouse|wings|american|texas/i], ['steak', /steak|grill\b|boucherie|beef|rotisserie/i],
  ['fish', /fisch|poisson|seafood|fruits de mer|oyster|huître|austern|crevette|lobster|crabe/i], ['veg', /vegan|veggie|vegetar/i], ['african', /afric|afrika|dakar|ethiop|senegal|kinshasa|congo|nigeria|cameroun|abidjan/i],
  ['belgian', /belg|vlaams|flemish|friet|frituur|moules/i], ['german', /brauhaus|wirtshaus|gasthaus|gaststätte|weinstube|bierhaus|schnitzel|hofbräu/i],
  ['french', /bistrot|bistro\b|brasserie|crêperie|creperie|crepe|français|francaise|bouchon|comptoir/i]
];
// Von Luss genannte Kuechen, je Haus nach Lage (3 Nachkommastellen); zweiter Eintrag = zweite Kueche
const KUECHE_ORT = {
  '49.848,6.101': ['italian'], '49.768,6.115': ['italian', 'intl'], '49.830,6.096': ['italian'], '49.863,6.151': ['intl'],
  '49.809,6.091': ['italian'], '49.788,6.067': ['portuguese'], '49.898,6.204': ['french', 'lux'], '49.752,6.110': ['portuguese', 'intl'],
  '49.611,6.129': ['italian'], '49.751,6.106': ['italian']
};
const KUECHE_FIX = { 'Sauerstuff': 'balkan', 'Daiwelskichen': 'mexican', 'Patati Patata': 'belgian', 'Chez Haki Paris 8': 'chinese' };
const kuecheVon = o => {
  if (o.kueche !== undefined) return o.kueche;
  const ko = KUECHE_ORT[o.p[0].toFixed(3) + ',' + o.p[1].toFixed(3)];
  if (ko) { o.kueche2 = ko[1]; return o.kueche = ko[0]; }
  if (KUECHE_FIX[o.n]) return KUECHE_FIX[o.n];
  let k = '';
  const m = (window.KUECHE || {})[o.p[0].toFixed(4) + ',' + o.p[1].toFixed(4)];
  if (m) for (const t of String(m).toLowerCase().split(/[;,]/)) { const z = KUECHE_ZU[t.trim().replace(/\s+/g, '_')]; if (z) { k = z; break; } }
  if (!k && !o.test) { for (const [c, re] of KUECHE_NAME) if (re.test(o.n)) { k = c; break; } }
  if (!k && (o.s > 0 || KAT.ab100(o) || KAT.bis99(o))) { const [a, b] = o.p; k = a > 42.3 && b > -5.5 && ((a < 49.5 && b < 7.0) || (a < 50.2 && b > 5.7 && b < 6.55) || (a < 50.6 && b < 5.9)) ? 'french' : 'intl'; }
  return o.kueche = k;
};
const kuechenName = k => KUECHEN[k] ? KUECHEN[k][{ de: 0, fr: 1, en: 2, nl: 3 }[lang]] : '';
let fdKueche = '', fdSterne = 0;const STERNTXT = n => ({ de: n + (n > 1 ? ' Sterne' : ' Stern'), fr: n + (n > 1 ? ' étoiles' : ' étoile'), en: n + (n > 1 ? ' stars' : ' star'), nl: n + (n > 1 ? ' sterren' : ' ster') })[lang];
let fdUmkreis = 200; // Voreinstellung immer der groesste Umkreis, alle Kuechen, alle Restaurants
function welt(art = '', mittag = false) {
  const katTab = mittag ? KATM : KAT, mt = MT[lang]; fdSterne = 0;
  if (art && !katTab[art]) art = '';
  fdKueche = '';
if ((art === 'unsere') !== fdNurUnsere) { fdNurUnsere = art === 'unsere'; fdSuche = ''; fdAnzahl = 25; }
  const x = t();
  fdMitte ||= standort || STAEDTE.Luxembourg;
  $('#seite').innerHTML = `<h2>${art === 'unsere' ? x.nurUnsere : mittag ? mt.titel : x.wohin}</h2>${art === 'unsere' ? '' : ortLeiste()}
  ${art === 'unsere' ? `<p class="einleitung">${({ de: 'bonsvivants.lu testet Restaurants und Hotels. Hier stehen die Häuser, die wir selbst besucht und nach unserer Methode bewertet haben.', fr: 'bonsvivants.lu teste des restaurants et des hôtels. Vous trouvez ici les maisons que nous avons nous-mêmes visitées et notées selon notre méthode.', en: 'bonsvivants.lu tests restaurants and hotels. Here are the places we have visited ourselves and rated with our method.', nl: 'bonsvivants.lu test restaurants en hotels. Hier staan de huizen die we zelf hebben bezocht en volgens onze methode hebben beoordeeld.' })[lang]}</p><div class="chips" id="unserwahl" style="grid-template-columns:1fr 1fr">${[['restaurant', 'Restaurants'], ['hotel', lang === 'fr' ? 'Hôtels' : 'Hotels']].map(([k, n]) => `<a class="chip${(k === 'hotel') === unsereHotel ? ' an' : ''}" href="#getestet" data-wahl="${k}" aria-pressed="${(k === 'hotel') === unsereHotel}">${n} (${D.items.filter(r => r.kind === k).length})</a>`).join('')}</div>` : ''}
  <div class="chips"${mittag ? ' style="grid-template-columns:repeat(2,1fr)"' : ''}${art === 'unsere' || (!mittag && art && !location.hash.startsWith('#wohin')) ? ' hidden' : ''}>${[...(mittag ? Object.keys(katTab) : ['rest', 'bis99', 'ab100', 'stern']).filter(k => k !== 'unsere'), ''].map(k => `<a class="chip${art === k ? ' an' : ''}" href="#${mittag ? 'mittag' : 'wohin'}${k ? '/' + k : ''}">${mittag ? (k ? mt[k] : mt.alle) : k ? katName(k).replace(/\s*:\s*/, '<br>') : x.alle}</a>`).join('')}</div>${art === 'unsere' ? '' : `<div class="fein" style="font-size:11px;margin:-4px 0 6px">${mittag ? mt.fuss : ABENDFUSS[lang]}</div>`}
  <form id="suchform"><input id="fdq" type="search" placeholder="${x.wofeld}" value="${esc(fdSuche)}" enterkeyhint="search"><button class="knopf voll">${x.suchen}</button></form>
  <div class="reihe" hidden><button class="knopf voll" id="orten">📍 ${x.orten}</button></div>
  <div id="meldung"></div>${art === 'unsere' ? '' : `<div id="kuechewahl" class="umkreis"></div><div class="umkreis"><span>${({ de: 'Umkreis', fr: 'Rayon', en: 'Radius', nl: 'Straal' })[lang]}</span>${UMKREISE.map(k => `<button type="button" data-km="${k}">${k} km</button>`).join('')}</div><div id="sternwahl" class="umkreis"></div><div id="landkarte"></div><p class="leise">${x.mitte}</p>`}<div id="treffer"></div>
  <div class="box"${art === 'unsere' ? ' hidden' : ''}><p>${x.fehlt}</p><div class="reihe"><a class="knopf" id="gmaps" target="_blank" rel="noopener">${x.gmaps}</a><button class="knopf" id="melden">${x.melden}</button></div><div id="meldeform"></div></div>
  ${art === 'stern' ? `<p class="leise">${({ de: 'Kein Angebot von Michelin. Angaben ohne Gewähr.', fr: 'Pas une offre de Michelin. Informations sans garantie.', en: 'Not a Michelin service. Information without guarantee.', nl: 'Geen Michelin-dienst. Informatie zonder garantie.' })[lang]}</p>` : ''}
  <p class="leise">${x.quelle}</p>`;
  const auswahl = () => {
    const q = nurText(fdSuche);
    return alleHaeuser().filter(o => (!o.weitere || o.s > 0 || o.preis || o.mittag || o.nord) && (mittag || !o.beispiel) && (q || (!nichtIn(o, mittag) && !(o.zeit && (o.zeit === 'm') !== !!mittag))) && (!art || katTab[art](o)) && (art !== 'stern' || !fdSterne || o.s === fdSterne) && (!q || nurText(`${o.n} ${o.c || ''} ${o.c ? ort(o.c) : ''}`).includes(q)))
      .map(o => [autoKm(entfernung(art === 'unsere' ? standort || STAEDTE.Luxembourg : fdMitte, o.p)), o]).sort((a, b) => (mittag && art === 'mplus' ? (!!b[1].mittag - !!a[1].mittag) : 0) || a[0] - b[0]);
  };
  const eintrag = ([km, o]) => {
    const key = schluessel(o);
    const link = (url, s, voll) => url ? `<a class="knopf${voll ? ' voll' : ''}" href="${esc(url)}" target="_blank" rel="noopener">${s}</a>` : '';
    const kats = (o.bib ? '<em class="neu">Bib Gourmand</em> ' : '') + Object.keys(KAT).filter(k => k !== 'unsere' && k !== 'rest' && KAT[k](o)).map(k => `<em class="neu">${k === 'stern' && o.s >= 1 && o.s <= 3 ? '✻'.repeat(o.s) : KURZ[k] ? KURZ[k][lang] : katName(k)}</em>`).join(' ');
    return `<div class="box${o.test ? ' unser' : ''}"><div class="kopf">${o.test ? `<a href="#ort/${o.test.id}"><img src="img/${o.test.img}" alt="" loading="lazy"></a>` : `<div class="ohnefoto namensbild" aria-hidden="true"><span style="font-size:${Math.max(9, Math.min(15, Math.floor(128 / Math.max(...o.n.split(/[\s-]+/).map(w => w.length)))))}px">${esc(o.n)}</span></div>`}
    <div><h3>${o.test ? `<a href="#ort/${o.test.id}">${esc(o.n)}</a>` : esc(o.n)}</h3>
    <div class="leise">${km < 10 ? zahl(km.toFixed(1)) : Math.round(km)} km${o.c ? ' · ' + esc(ort(o.c)) : ''}${o.ungefaehr ? `<br><em>${x.ungefaehr}</em>` : ''}</div>${kuecheVon(o) ? `<div class="fein">${kuechenName(o.kueche)}${o.kueche2 ? ' · ' + kuechenName(o.kueche2) : ''}</div>` : ''}${schliesstHinweis(o)}${hinweisText(o)}${mittag ? '' : `<div>${kats}</div>`}${o.bib ? `<div class="fein">${BIBTXT[lang]}</div>` : ''}
    ${mittag ? (o.mittag ? `<div class="preis">${o.mittag.max ? { de: 'Mittagessen', fr: 'Déjeuner', en: 'Lunch', nl: 'Lunch' }[lang] + ' ' + (Number.isInteger(o.mittag.p) ? o.mittag.p : zahl(o.mittag.p.toFixed(2))) + ' – ' + o.mittag.max : (o.mittag.tages ? { de: 'Tagesmenü', fr: 'Menu du jour', en: 'Menu of the day', nl: 'Dagmenu' }[lang] : mt.mittag) + ' ' + (Number.isInteger(o.mittag.p) ? o.mittag.p : zahl(o.mittag.p.toFixed(2)))} €</div><div class="fein">${mt.quelle}: <a href="${esc(o.mittag.u)}" target="_blank" rel="noopener">${esc(quellenName(o))}</a></div>` : teuerM(o) ? `<div class="preis">${o.bib && !o.k50 && !o.k100 && (abPreis(o) || 0) < 40 ? '' : TEUERM[lang][o.k100 || (abPreis(o) || 0) >= 100 ? 1 : 0]}</div><div class="fein">${TEUERM[lang][2]}</div>` : richtwert(o) ? `<div class="preis">${RICHT[lang][0]}</div><div class="fein">${RICHT[lang][1]}</div>` : `<div class="fein">${o.test ? '' : x.nicht}</div><div class="leise">${mt.erfragen}</div>`) : o.test ? `<div class="note">bonsvivants.lu: ${zahl(o.test.score)} / 10</div>${preisText(o.test) || preisText(o) || `<div class="leise">${x.preisUnbekannt}</div>`}${marke(o.test)}` : `<div class="fein">${x.nicht}</div>${o.preis ? `${preisText(o)}<div class="fein">${x.pquelle}: ${esc(o.preis.quelle === 'Clubliste' ? ({ de: 'Clubliste', fr: 'liste du club', en: 'club list', nl: 'clublijst' })[lang] : o.preis.quelle)}. ${x.pgewaehr}</div>` : `${richtA(o) ? `<div class="preis">${RICHTA[lang][0]}</div><div class="fein">${RICHTA[lang][1]}</div>` : `<div class="leise">${o.weitere ? x.uneingeordnet : x.preisUnbekannt}</div>`}`}`}${glas(key)}</div></div>
    <div class="reihe">${o.t ? `<a class="knopf" href="tel:${esc(o.t.replace(/[^+0-9]/g, ''))}">📞 ${x.anrufen}</a>` : ''}${o.m ? `<a class="knopf" href="mailto:${esc(o.m)}">✉ ${MAILWORT[lang]}</a>` : ''}${link(o.r, x.res, true)}${link(o.w, o.r ? x.web : `${x.web} / ${x.res}`)}${link(`https://www.google.com/maps/dir/?api=1&destination=${o.ungefaehr ? encodeURIComponent(o.n + ', ' + o.c) : o.p[0] + ',' + o.p[1]}`, x.route)}<button type="button" class="knopf" data-teile="${esc(o.n + (o.c ? ', ' + ort(o.c) : ''))}" data-teileurl="${esc(o.w || ('https://www.google.com/maps/search/?api=1&query=' + (o.ungefaehr ? encodeURIComponent(o.n + ', ' + o.c) : o.p[0] + ',' + o.p[1])))}">↗ ${x.teilen}</button></div>${!o.t && imLuxGebiet(o) ? `<div class="fein" style="margin-top:4px">${TELMELD[lang].hinweis} <a href="mailto:${CLUBMAIL}?subject=${encodeURIComponent(TELMELD[lang].betreff + ': ' + o.n + (o.c ? ', ' + o.c : ''))}&body=${encodeURIComponent(TELMELD[lang].text)}">✉ ${TELMELD[lang].knopf}</a></div>` : ''}
    <details class="mehrinfo bewerten"><summary>★ ${({ de: 'Bewerten & kommentieren', fr: 'Noter & commenter', en: 'Rate & comment', nl: 'Beoordelen & reageren' })[lang]}</summary>${regler(key)}</details>
    ${mittag ? `<div class="reihe"><a class="knopf" href="mailto:${CLUBMAIL}?subject=${encodeURIComponent(mt.meldeBetreff + ': ' + o.n)}&body=${encodeURIComponent(mt.meldeText)}">✉ ${mt.melden}</a></div>` : `<details class="mehrinfo"><summary>${x.pmelden}</summary><form class="pform" data-ort="${esc(key)}"><label>${x.pfrage}<input type="number" min="10" max="2000" step="1" inputmode="numeric" required></label><button class="knopf voll">${x.senden}</button></form></details>`}</div>`;
  };
  const sternWahl = () => {
    const f = $('#sternwahl'); if (!f) return;
    if (art !== 'stern') { f.innerHTML = ''; return; }
    const z = {}; const keep = fdSterne; fdSterne = 0; for (const a of auswahl()) if (fdSuche || a[0] <= fdUmkreis) z[a[1].s] = (z[a[1].s] || 0) + 1; fdSterne = keep;
    f.innerHTML = '<span>✻</span>' + [0, 1, 2, 3].map(n => `<button type="button" aria-label="${n ? STERNTXT(n) : ''}" data-st="${n}"${n === fdSterne ? ' class="an"' : ''}>${n ? '✻'.repeat(n) : ({ de: 'Alle', fr: 'Tous', en: 'All', nl: 'Alle' })[lang]} (${n ? z[n] || 0 : (z[1] || 0) + (z[2] || 0) + (z[3] || 0)})</button>`).join('');
    f.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { fdSterne = Number(b.dataset.st); fdAnzahl = 25; neu(); });
  };
  const kuecheWahl = basis => {
  const feld = $('#kuechewahl');
  if (!feld) return;
  const z = {};
  let gesamtK = 0;
  for (const a of basis) if (art === 'unsere' || fdSuche || a[0] <= fdUmkreis) { const k = kuecheVon(a[1]) || '?'; z[k] = (z[k] || 0) + 1; if (a[1].kueche2) z[a[1].kueche2] = (z[a[1].kueche2] || 0) + 1; gesamtK++; }
  // Nur anbieten, wenn die Küche bei den meisten Häusern der Liste bekannt ist, sonst führt der Filter in die Irre
  if (!fdKueche && gesamtK - (z['?'] || 0) < gesamtK * 0.35) { feld.innerHTML = ''; return; }
  const namen = Object.keys(z).filter(k => k !== '?').sort((p, q) => kuechenName(p).localeCompare(kuechenName(q), lang));
  if (z['?']) namen.push('?');
  if (fdKueche && !z[fdKueche]) namen.push(fdKueche);
  feld.innerHTML = `<span>${({ de: 'Küche', fr: 'Cuisine', en: 'Cuisine', nl: 'Keuken' })[lang]}</span><select id="kuechesel"><option value="">${({ de: 'Alle Küchen', fr: 'Toutes les cuisines', en: 'All cuisines', nl: 'Alle keukens' })[lang]} (${gesamtK})</option>${namen.map(k => `<option value="${k}"${k === fdKueche ? ' selected' : ''}>${k === '?' ? ({ de: 'Küche nicht bekannt', fr: 'Cuisine inconnue', en: 'Cuisine unknown', nl: 'Keuken onbekend' })[lang] : kuechenName(k)} (${z[k] || 0})</option>`).join('')}</select>`;
  $('#kuechesel').onchange = e => { fdKueche = e.target.value; fdAnzahl = 25; neu(); };
};const neu = () => {
    if (art !== 'unsere' && naheNachladen()) return; // Regionen in der Naehe des Ortes nachladen, danach wird neu gezeichnet
    if (art === 'unsere' && unsereHotel) {
      const q = nurText(fdSuche), von = standort || STAEDTE.Luxembourg;
      const h = D.items.filter(r => r.kind === 'hotel' && (!q || nurText(`${r.name} ${r.city} ${ort(r.city)}`).includes(q)))
        .map(r => [r.pos ? autoKm(entfernung(von, r.pos)) : Infinity, r]).sort((a, b) => a[0] - b[0]);
      $('#treffer').innerHTML = `<p class="leise">${x.gesamt}: ${h.length}</p>` + (h.length ? h.map(([km, r]) => kachel(r).replace('<div class="leise">', `<div class="leise">${km === Infinity ? '' : Math.round(km) + ' km · '}`)).join('') : `<p>${x.nichts}</p>`);
      return;
    }
    const basis = auswahl(), alle = fdKueche ? basis.filter(a => (kuecheVon(a[1]) || '?') === fdKueche || a[1].kueche2 === fdKueche) : basis, drin = art === 'unsere' || fdSuche ? alle : alle.filter(a => a[0] <= fdUmkreis), l = drin;
    // Suche ohne Treffer: angehakte, noch nicht geladene Regionen nachladen und noch einmal suchen
    if (fdSuche && !l.length && art !== 'unsere') { const f = regionenAuswahl().filter(r => window.BV_DATEIEN && window.BV_DATEIEN[r] && !(window.BV_GELADEN || {})[r]); if (f.length) { regionenLaden(f); return; } }
kuecheWahl(basis);
    sternWahl();
    document.querySelectorAll('[data-km]').forEach(b => { b.classList.toggle('an', Number(b.dataset.km) === fdUmkreis); b.onclick = () => { fdUmkreis = Number(b.dataset.km); merken('bv-umkreis', fdUmkreis); fdAnzahl = 25; fdZoom = ({ 10: 12, 25: 11, 40: 10, 100: 9, 200: 8 })[fdUmkreis]; neu(); }; });
    const umkreis = l.length;
    $('#treffer').innerHTML = (art === 'unsere' || fdSuche ? `<p class="leise">${x.gesamt}: ${l.length.toLocaleString(lang)}</p>` : `<p><b>${({ de: 'Im Umkreis von', fr: 'Dans un rayon de', en: 'Within', nl: 'Binnen' })[lang]} ${fdUmkreis} km: ${l.length.toLocaleString(lang)}</b></p>`)
      + (!l.length && alle.length && !fdSuche && art !== 'unsere' ? `<div class="hinweis">${({ de: 'In diesem Umkreis kennen wir kein Haus. Das nächste liegt', fr: 'Aucune adresse dans ce rayon. La plus proche est', en: 'No address within this radius. The nearest is', nl: 'Geen adres binnen deze straal. Het dichtstbijzijnde is' })[lang]} ${Math.round(alle[0][0])} km ${({ de: 'entfernt. Wähle oben einen gröeren Umkreis.', fr: '. Choisissez un rayon plus grand.', en: 'away. Choose a larger radius above.', nl: 'verderop. Kies hierboven een grotere straal.' })[lang]}</div>` : '')
      + (art === 'unsere' ? '' : regionHinweis(fdMitte))
      + (l.length ? l.slice(0, fdAnzahl).map(eintrag).join('') : `<p>${x.nichts}</p>${fdSuche && art !== 'unsere' ? unbekanntHaus(fdSuche) : ''}`) + (l.length > fdAnzahl ? `<p><button class="knopf voll" id="mehr">${x.mehr}</button></p>` : '');
    regionenAnschliessen();
    if ($('#mehr')) $('#mehr').onclick = () => { fdAnzahl += 25; neu(); };
    reglerAn();
    preisFormulare();
    $('#gmaps').href = `https://www.google.com/maps/search/${mittag ? 'restaurant+lunch' : 'fine+dining+restaurant'}/@${fdMitte[0]},${fdMitte[1]},13z`;
    if (art !== 'unsere') landkarte($('#landkarte'), l.map(a => a[1]), neu);
  };
  const orten = automatisch => {
    const vorher = fdMitte; // nicht ueberschreiben, was inzwischen gesucht oder verschoben wurde
    const nein = () => { if ($('#meldung')) $('#meldung').innerHTML = `<div class="hinweis">${x.fehler}</div>`; };
    if (!navigator.geolocation) return nein();
    navigator.geolocation.getCurrentPosition(p => {
      standort = [p.coords.latitude, p.coords.longitude];
      if (automatisch === true && fdMitte !== vorher) return;
      fdMitte = standort; fdZoom = 12; fdSuche = ''; ortMerken(ORTTEXT[lang].mein); if ($('#fdq')) $('#fdq').value = '';
      if ($('#treffer')) { $('#meldung').innerHTML = ''; neu(); }
    }, nein, { timeout: 8000 });
  };
  $('#orten').onclick = () => orten();
  // Ein Feld fuer alles: Ein Ort verschiebt Karte und Liste dorthin, sonst wird nach dem Namen gesucht
  const meldung = s => { if ($('#meldung')) $('#meldung').innerHTML = s ? `<div class="hinweis">${s}</div>` : ''; };
  if (art === 'unsere') {
    const hinweis = () => { $('#fdq').placeholder = unsereHotel ? { de: 'Ort oder Hotel eingeben', fr: 'Lieu ou h\u00f4tel', en: 'Place or hotel', nl: 'Plaats of hotel' }[lang] : x.wofeld; };
    hinweis();
    document.querySelectorAll('#unserwahl [data-wahl]').forEach(b => b.onclick = e => {
      e.preventDefault(); unsereHotel = b.dataset.wahl === 'hotel'; fdSuche = ''; $('#fdq').value = ''; fdAnzahl = 25;
      document.querySelectorAll('#unserwahl [data-wahl]').forEach(c => { c.classList.toggle('an', c === b); c.setAttribute('aria-pressed', c === b); });
      hinweis(); neu();
    });
  }
  $('#suchform').onsubmit = async e => {
    e.preventDefault();
    const q = $('#fdq').value.trim();
    $('#fdq').blur();
    fdAnzahl = 25;
    if (!q || art === 'unsere') { fdSuche = q; meldung(''); return neu(); }
    meldung(x.laedt);
    let ziel = null, land = false, wahl = [], g0 = [];
    const arten = ['city', 'town', 'village', 'municipality', 'suburb', 'county', 'state', 'island', 'country', 'quarter', 'neighbourhood', 'city_district'];
    try {
      const g = await (await fetch('https://nominatim.openstreetmap.org/search?format=json&limit=10&addressdetails=1&accept-language=' + lang + '&q=' + encodeURIComponent(KURZORT[nurText(q)] || q), { signal: AbortSignal.timeout(10000) })).json();
      g0 = g;
      if (g.length && arten.includes(g[0].addresstype)) { ziel = [Number(g[0].lat), Number(g[0].lon)]; land = g[0].addresstype === 'country'; }
      // Gleichnamige Orte (z. B. Stegen in Luxemburg und in Deutschland): den naechsten nehmen, die anderen zur Wahl stellen
      for (const t of g) {
        if (![...arten, 'hamlet'].includes(t.addresstype) || nurText((t.name || '').replace(/\(.*\)/, '')) !== nurText(q)) continue;
        const p = [Number(t.lat), Number(t.lon)], lnd = t.address?.country || '', geg = t.address?.state || t.address?.county || '';
        // Gleiches Land und gleiche Gegend (z. B. Stadt und Bezirk Porto) sind fuer Nutzer derselbe Ort
        const da = wahl.find(w => entfernung(w.p, p) < 25 || (geg && w.land === lnd && w.gegend === geg));
        if (da) { if (t.addresstype === 'city' || t.addresstype === 'country') da.art = t.addresstype; continue; }
        wahl.push({ p, art: t.addresstype, land: t.address?.country || '', gegend: t.address?.state || t.address?.county || '' });
      }
      // Ein Weiler gleichen Namens im selben Land (z. B. Knokke bei Kortrijk) ist nicht gemeint, wenn es einen richtigen Ort gibt
      wahl = wahl.filter(w => !(w.art === 'hamlet' && wahl.some(v => v !== w && v.land === w.land && v.art !== 'hamlet')));
      if (ziel && wahl.some(w => w.art !== 'hamlet') && wahl.length > 1) {
        const hier = standort || [49.6117, 6.1319], gross = wahl.find(w => w === wahl[0] && (w.art === 'city' || w.art === 'country'));
        wahl.sort((a, b) => entfernung(hier, a.p) - entfernung(hier, b.p));
        if (gross) wahl = [gross, ...wahl.filter(w => w !== gross)];
        wahl = wahl.slice(0, 4); ziel = wahl[0].p; land = wahl[0].art === 'country';
      } else wahl = [];
    } catch {}
    // Nur fertig gepruefte Regionen: Orte ausserhalb werden nicht angesteuert
    wahl = wahl.filter(w => inRegion({ p: w.p }));
    if (ziel && !inRegion({ p: ziel }) && wahl.length) { ziel = wahl[0].p; land = false; }
    if (wahl.length < 2) wahl = [];
    // Ein Ort gleichen Namens in einer fertigen Region gewinnt (z. B. Ribeira in Porto, nicht in Brasilien)
    try { const gh = g0.find(t => arten.includes(t.addresstype) && nurText((t.name || '').replace(/\(.*\)/, '')) === nurText(q) && inRegion({ p: [Number(t.lat), Number(t.lon)] })); if (gh && (!ziel || !inRegion({ p: ziel }))) { ziel = [Number(gh.lat), Number(gh.lon)]; land = false; wahl = []; } } catch {}
    if (!ziel) { fdSuche = q; meldung(''); return neu(); }
    const zeigeWahl = i => {
      if (!wahl.length) return meldung('');
      const doppelt = w => wahl.filter(v => v.land === w.land).length > 1;
      meldung(`<span>${({ de: 'Meintest du:', fr: 'Vouliez-vous dire :', en: 'Did you mean:', nl: 'Bedoelde je:' })[lang]}</span> ${wahl.map((w, n) => `<button type="button" class="knopf${n === i ? ' voll' : ''}" data-wahl="${n}">${esc(q)} (${esc(doppelt(w) && w.gegend ? w.land + ', ' + w.gegend : w.land)})</button>`).join(' ')}`);
      document.querySelectorAll('[data-wahl]').forEach(b => b.onclick = () => { const n = Number(b.dataset.wahl); fdMitte = wahl[n].p; fdZoom = 12; fdAnzahl = 25; fdSuche = ''; ortMerken(q.charAt(0).toUpperCase() + q.slice(1) + (wahl[n].land ? ' (' + wahl[n].land + ')' : '')); neu(); zeigeWahl(n); });
    };
    const hin = () => { if (!inRegion({ p: ziel })) { if (REGFERTIG.includes(regionVonPunkt(ziel))) return regionDazuUndNeuLaden(ziel, q.charAt(0).toUpperCase() + q.slice(1)); return meldung(esc(ORTTEXT[lang].bald) + bescheidLink(q)); } fdMitte = ziel; fdZoom = land ? 8 : 12; fdSuche = ''; ortMerken(q.charAt(0).toUpperCase() + q.slice(1) + (wahl.length && wahl[0].land ? ' (' + wahl[0].land + ')' : '')); neu(); zeigeWahl(0); };
    // Heisst ein Haus so (z. B. "Amrit") und keine Stadt aus unserer Liste, zuerst das Haus zeigen; der Ort bleibt waehlbar
    const nq = nurText(q), alleH = alleHaeuser();
    const istStadt = alleH.some(o => o.c && (nurText(o.c) === nq || nurText(ort(o.c)) === nq));
    const istHaus = !land && !istStadt && nq.length >= 3 && alleH.some(o => o.n.split(/[^\p{L}\p{N}]+/u).some(w => nurText(w) === nq) || (nq.length >= 6 && nurText(o.n).includes(nq)));
    if (!istHaus) return hin();
    fdSuche = q; neu();
    const leer = !mittag && !$('#treffer h3') ? `<p>${({ de: 'In dieser Liste nicht dabei. Such bei', fr: 'Pas dans cette liste. Cherchez sous', en: 'Not in this list. Search under', nl: 'Niet in deze lijst. Zoek onder' })[lang]} <a href="#mittag">${mt.titel}</a></p>` : '';
    meldung(leer + `<button type="button" class="knopf" id="ortdoch">${({ de: 'Stattdessen den Ort auf der Karte zeigen:', fr: 'Plutôt afficher le lieu sur la carte :', en: 'Show the place on the map instead:', nl: 'Toon de plaats liever op de kaart:' })[lang]} ${esc(q)}</button>`);
    if ($('#ortdoch')) $('#ortdoch').onclick = hin;
  };
  $('#fdq').filtern = name => { fdSuche = name; neu(); };
  $('#fdq').oninput = e => { if (!e.target.value && fdSuche) { fdSuche = ''; neu(); } };  $('#melden').onclick = () => {
    $('#meldeform').innerHTML = formular(feld(x.ort) + feld(x.stadt) + `<label>${x.web}<input type="url"></label>`);
    mailSenden($('#meldeform form'));
  };
  neu();
  // Keine automatische Standortfrage mehr: der Standort wird auf der Startseite gewaehlt
}

// Kleine verschiebbare Karte mit Kacheln von OpenStreetMap (laedt erst, wenn "Karte" gewaehlt wird)
function landkarte(el, orte, geaendert) {
  window.__karte = [el, orte, geaendert]; el.dataset.bw = el.clientWidth;
  const breit = el.clientWidth || 340, hoch = 360, n = 256 * 2 ** fdZoom;
  const px = ([lat, lon]) => { const s = Math.sin(lat * Math.PI / 180); return [(lon + 180) / 360 * n, (0.5 - Math.log((1 + s) / (1 - s)) / (4 * Math.PI)) * n]; };
  const geo = (X, Y) => [Math.atan(Math.sinh(Math.PI * (1 - 2 * Y / n))) * 180 / Math.PI, X / n * 360 - 180];
  const [mx, my] = px(fdMitte), links = mx - breit / 2, oben = my - hoch / 2, max = 2 ** fdZoom;
  let h = '';
  for (let i = Math.floor(links / 256); i * 256 < links + breit; i++) for (let j = Math.floor(oben / 256); j * 256 < oben + hoch; j++)
    if (j >= 0 && j < max) h += `<img src="https://tile.openstreetmap.org/${fdZoom}/${((i % max) + max) % max}/${j}.png" alt="" draggable="false" style="left:${i * 256 - links}px;top:${j * 256 - oben}px">`;
  let anzahlPunkte = 0;
  for (const o of orte) {
    if (anzahlPunkte >= 150) break;
    // schnelle Vorpruefung im Gradmass, bevor gerechnet wird
    const [a, b] = px(o.p), l = a - links, o2 = b - oben;
    if (l > 0 && l < breit && o2 > 0 && o2 < hoch && ++anzahlPunkte) h += `<button class="punkt${o.test ? ' unser' : ''}" style="left:${l}px;top:${o2}px" title="${esc(o.n)}" data-name="${esc(o.n)}">${o.test ? 'BV' : ''}</button>`;
  }
  el.innerHTML = `<div class="kartenfeld" style="height:${hoch}px"><div class="schicht">${h}</div><div class="zoom"><button data-z="1">+</button><button data-z="-1">−</button></div><small>© OpenStreetMap</small></div>`;
  const feld = el.firstChild, schicht = feld.firstChild;
  let anfang = null;
  feld.onpointerdown = e => { if (e.target.closest('button')) return; anfang = [e.clientX, e.clientY]; feld.setPointerCapture(e.pointerId); };
  feld.onpointermove = e => { if (anfang) schicht.style.transform = `translate(${e.clientX - anfang[0]}px,${e.clientY - anfang[1]}px)`; };
  feld.onpointerup = e => { if (!anfang) return; const dx = e.clientX - anfang[0], dy = e.clientY - anfang[1]; anfang = null; if (dx || dy) { fdMitte = geo(mx - dx, my - dy); ortMerken(''); landkarte(el, orte, geaendert); clearTimeout(window.__kt); window.__kt = setTimeout(geaendert, 450); } };
  // Zoom aendert die Liste nicht: nur die Karte neu zeichnen (schnell)
  feld.querySelectorAll('[data-z]').forEach(b => b.onclick = () => { fdZoom = Math.max(2, Math.min(17, fdZoom + Number(b.dataset.z))); landkarte(el, orte, geaendert); });
  if (standort) { const [a, b] = px(standort); schicht.insertAdjacentHTML('beforeend', '<span class="ich" style="left:' + (a - links) + 'px;top:' + (b - oben) + 'px"></span>'); }
  feld.querySelectorAll('.punkt').forEach(b => b.onclick = () => { const q = $('#fdq'); q.value = b.dataset.name; q.filtern(b.dataset.name); });
}

function kopfbild(seite, wert) {
  const x = t();
  const arten = { stern: [x.michelin, 'stern', 2], ab100: [x.kat100, 'glocke', 3], bis99: [x.kat50, 'besteck', 4] };
  const k = seite === 'welt' ? arten[wert] || [x.wohin, 'glas', 1]
    : seite === 'wohin' ? [x.wohin, 'glas', 1]
    : seite === 'mittag' ? [MT[lang].titel, 'sonne', 7]
    : seite === 'getestet' ? [x.nurUnsere, 'siegel', 5]
    : seite === 'alle' ? [ERLEBT[lang], 'siegel', 5]
    : seite === 'reisen' && !wert ? [x.reisen, 'koffer', 6]
    : seite === 'liste' ? [x.merk, 'herz', 1]
    : seite === 'tipp' ? [x.vor, 'stift', 4] : null;
  if (!k) return;
  // die bisherige Ueberschrift nicht doppelt zeigen
  const h = $('#seite > h2');
  if (h && seite === 'tipp') h.classList.add('unter'); else if (h) h.remove();
  $('#seite').insertAdjacentHTML('afterbegin', `<div class="kopfbild" style="background-image:url(img/kachel${k[2]}.png)"><svg viewBox="0 0 24 24" aria-hidden="true">${BILDZEICHEN[k[1]]}</svg><h1>${k[0]}</h1></div>`);
}

// Impressum und Datenschutz der App (Entwurf; Angaben zur Person wie auf der Webseite)
const RECHT = {
  de: {
    link: 'Impressum · Datenschutz', imp: 'Impressum', ds: 'Datenschutz',
    impressum: ['bonsvivants.lu', 'Verantwortlich: Lucien Kurtisi', 'Luxemburg', 'E-Mail: info@bonsvivants.lu'],
    punkte: [
      ['Verantwortlich', 'bonsvivants.lu, info@bonsvivants.lu.'],
      ['Keine Cookies, keine Werbung', 'Die App verwendet keine Cookies und keine Werbung.'],
      ['Besuchsstatistik', 'Wir zählen die Aufrufe der App mit GoatCounter, ohne Cookies und ohne Namen. Erfasst werden Zeitpunkt, Land, Browser, Betriebssystem, Bildschirmgröße und die Herkunftsseite. Die IP-Adresse wird nicht gespeichert.'],
      ['Auf deinem Gerät', 'Sprache, Merkliste, deine Noten und Daumen, angesehene Häuser, der gewählte Umkreis und eine zufällige Gerätekennung werden nur im Speicher deines Browsers abgelegt. Du kannst sie in den Browsereinstellungen löschen.'],
      ['Standort', 'Nur wenn du es erlaubst. Er wird auf deinem Gerät für Entfernungen und Karte verwendet und von uns nicht gespeichert.'],
      ['Karte und Ortssuche', 'Kartenbilder und Ortssuche kommen von OpenStreetMap-Diensten. Diese erhalten dabei deine IP-Adresse, den angezeigten Kartenausschnitt und den gesuchten Begriff.'],
      ['Bewertungen und Preismeldungen', 'Gespeichert werden Restaurant, Daumen, Note oder gemeldeter Preis, Zeitpunkt und die zufällige Gerätekennung, kein Name. Bewertungen erscheinen sofort als Durchschnitt, Preise erst nach unserer Prüfung. Die Daten liegen bei Cloudflare. Wenn du eine Löschung wünschst, schreib uns.'],
      ['Hosting', 'App und Zähler laufen bei Cloudflare, Inc. (USA). Dabei können technische Daten wie IP-Adresse, Zeitpunkt und Browser verarbeitet werden, auch in den USA.'],
      ['E-Mail', 'Wenn du uns schreibst, verwenden wir deine Angaben nur zur Antwort und für unsere Besuchsplanung und löschen sie, wenn sie nicht mehr gebraucht werden.'],
      ['Externe Links', 'Webseiten von Restaurants und Google Maps öffnen sich nur, wenn du darauf tippst. Dort gelten deren Regeln.'],
      ['Rechtsgrundlage und deine Rechte', 'Berechtigtes Interesse (Art. 6 Abs. 1 f DSGVO) für den Betrieb, deine Einwilligung (Art. 6 Abs. 1 a) für Standort, Bewertungen und Nachrichten. Du hast das Recht auf Auskunft, Berichtigung, Löschung, Einschränkung, Widerspruch und Datenübertragbarkeit und kannst dich bei der CNPD in Luxemburg beschweren.']
    ]
  },
  fr: {
    link: 'Mentions légales · Confidentialité', imp: 'Mentions légales', ds: 'Protection des données',
    impressum: ['bonsvivants.lu', 'Responsable : Lucien Kurtisi', 'Luxembourg', 'E-mail : info@bonsvivants.lu'],
    punkte: [
      ['Responsable', 'bonsvivants.lu, info@bonsvivants.lu.'],
      ['Pas de cookies, pas de publicité', 'L’application n’utilise ni cookies, ni publicité.'],
      ['Statistiques de visite', 'Nous comptons les ouvertures de l’application avec GoatCounter, sans cookies et sans nom. Sont relevés : l’heure, le pays, le navigateur, le système, la taille d’écran et la page de provenance. L’adresse IP n’est pas enregistrée.'],
      ['Sur votre appareil', 'La langue, votre liste, vos notes et pouces, les maisons consultées, le rayon choisi et un identifiant d’appareil aléatoire sont enregistrés uniquement dans votre navigateur. Vous pouvez les effacer dans ses réglages.'],
      ['Position', 'Uniquement avec votre accord. Elle sert sur votre appareil aux distances et à la carte et n’est pas enregistrée par nous.'],
      ['Carte et recherche de lieux', 'La carte et la recherche proviennent des services OpenStreetMap, qui reçoivent votre adresse IP, la zone affichée et le terme recherché.'],
      ['Avis et prix signalés', 'Nous enregistrons le restaurant, le pouce, la note ou le prix signalé, la date et l’identifiant aléatoire, sans nom. Les notes apparaissent aussitôt en moyenne, les prix après notre vérification. Les données sont chez Cloudflare. Pour une suppression, écrivez-nous.'],
      ['Hébergement', 'L’application et le compteur sont hébergés par Cloudflare, Inc. (États-Unis). Des données techniques (adresse IP, heure, navigateur) peuvent y être traitées, aussi aux États-Unis.'],
      ['E-mail', 'Si vous nous écrivez, nous utilisons vos données seulement pour répondre et préparer nos visites, puis les supprimons.'],
      ['Liens externes', 'Les sites des restaurants et Google Maps ne s’ouvrent que si vous les touchez. Leurs règles s’y appliquent.'],
      ['Base légale et vos droits', 'Intérêt légitime (art. 6, par. 1, f RGPD) pour le fonctionnement, votre consentement (art. 6, par. 1, a) pour la position, les avis et les messages. Vous avez un droit d’accès, de rectification, d’effacement, de limitation, d’opposition et de portabilité, et pouvez saisir la CNPD au Luxembourg.']
    ]
  },
  en: {
    link: 'Imprint · Privacy', imp: 'Imprint', ds: 'Privacy',
    impressum: ['bonsvivants.lu', 'Responsible: Lucien Kurtisi', 'Luxembourg', 'Email: info@bonsvivants.lu'],
    punkte: [
      ['Controller', 'bonsvivants.lu, info@bonsvivants.lu.'],
      ['No cookies, no advertising', 'The app uses no cookies and no advertising.'],
      ['Visitor statistics', 'We count how often the app is opened with GoatCounter, without cookies or names. It records time, country, browser, operating system, screen size and referring page. The IP address is not stored.'],
      ['On your device', 'Language, your list, your scores and thumbs, viewed places, the chosen radius and a random device ID are stored only in your browser. You can delete them in its settings.'],
      ['Location', 'Only if you allow it. It is used on your device for distances and the map and is not stored by us.'],
      ['Map and place search', 'Map images and place search come from OpenStreetMap services, which receive your IP address, the area shown and the search term.'],
      ['Ratings and price reports', 'We store the restaurant, thumb, score or reported price, time and the random device ID, no name. Ratings appear at once as an average, prices after our check. The data is held at Cloudflare. Write to us to have it deleted.'],
      ['Hosting', 'App and counter run on Cloudflare, Inc. (USA). Technical data such as IP address, time and browser may be processed, also in the USA.'],
      ['Email', 'If you write to us, we use your details only to reply and plan our visits, and delete them when no longer needed.'],
      ['External links', 'Restaurant websites and Google Maps open only when you tap them. Their rules apply there.'],
      ['Legal basis and your rights', 'Legitimate interest (Art. 6(1)(f) GDPR) for operation, your consent (Art. 6(1)(a)) for location, ratings and messages. You have the right of access, rectification, erasure, restriction, objection and portability, and may complain to the CNPD in Luxembourg.']
    ]
  }, nl: {
    link: 'Colofon · Privacy', imp: 'Colofon', ds: 'Privacy',
    impressum: ['bonsvivants.lu', 'Verantwoordelijk: Lucien Kurtisi', 'Luxemburg', 'E-mail: info@bonsvivants.lu'],
    punkte: [
      ['Verantwoordelijke', 'bonsvivants.lu, info@bonsvivants.lu.'],
      ['Geen cookies, geen reclame', 'De app gebruikt geen cookies en geen reclame.'],
      ['Bezoekersstatistieken', 'We tellen met GoatCounter hoe vaak de app wordt geopend, zonder cookies of namen. Daarbij worden tijd, land, browser, besturingssysteem, schermgrootte en verwijzende pagina vastgelegd. Het IP-adres wordt niet opgeslagen.'],
      ['Op je apparaat', 'Taal, je lijst, je scores en duimen, bekeken plaatsen, de gekozen straal en een willekeurig apparaat-ID worden alleen in je browser opgeslagen. Je kunt ze in de instellingen verwijderen.'],
      ['Locatie', 'Alleen als je dat toestaat. Ze wordt op je apparaat gebruikt voor afstanden en de kaart en door ons niet opgeslagen.'],
      ['Kaart en plaatszoeker', 'Kaartbeelden en plaatszoeker komen van OpenStreetMap-diensten, die je IP-adres, het getoonde gebied en de zoekterm ontvangen.'],
      ['Beoordelingen en prijsmeldingen', 'We slaan het restaurant, de duim, de score of gemelde prijs, het tijdstip en het willekeurige apparaat-ID op, geen naam. Beoordelingen verschijnen direct als gemiddelde, prijzen na onze controle. De gegevens worden bij Cloudflare bewaard. Schrijf ons om ze te laten verwijderen.'],
      ['Hosting', 'App en teller draaien bij Cloudflare, Inc. (VS). Technische gegevens zoals IP-adres, tijd en browser kunnen worden verwerkt, ook in de VS.'],
      ['E-mail', 'Als je ons schrijft, gebruiken we je gegevens alleen om te antwoorden en onze bezoeken te plannen, en verwijderen we ze zodra ze niet meer nodig zijn.'],
      ['Externe links', 'Websites van restaurants en Google Maps openen alleen als je erop tikt. Daar gelden hun regels.'],
      ['Rechtsgrond en je rechten', 'Gerechtvaardigd belang (art. 6, lid 1, onder f AVG) voor de werking, je toestemming (art. 6, lid 1, onder a) voor locatie, beoordelingen en berichten. Je hebt recht op inzage, rectificatie, verwijdering, beperking, bezwaar en overdraagbaarheid, en kunt een klacht indienen bij de CNPD in Luxemburg.']
    ]
  }
};
function recht() {
  const r = RECHT[lang];
  $('#seite').innerHTML = `<h2>${r.imp}</h2><div class="box"><p>${r.impressum.join('<br>')}</p><p class="leise">${({ de: 'Michelin ist eine Marke der Michelin-Gruppe. Diese App ist kein Angebot von Michelin und nicht mit Michelin verbunden.', fr: 'Michelin est une marque du groupe Michelin. Cette application n&rsquo;est pas une offre de Michelin et n&rsquo;est pas liée à Michelin.', en: 'Michelin is a trademark of the Michelin Group. This app is not a Michelin service and is not affiliated with Michelin.', nl: 'Michelin is een handelsmerk van de Michelin Group. Deze app is geen Michelin-dienst en is niet aan Michelin gelieerd.' })[lang]}</p></div><h2>${r.ds}</h2>${r.punkte.map(p => `<h3>${p[0]}</h3><p>${p[1]}</p>`).join('')}`;
  scrollTo(0, 0);
}

let letzteListe = '';
function zeige() {
  if (location.hash === '#getestet') history.replaceState(null, '', '#alle');
  const [seite = '', wert] = location.hash.slice(1).split('/');
  document.documentElement.lang = lang;
  $('#sprachen').innerHTML = ['de', 'fr', 'en', 'nl'].map(l => `<button class="${l === lang ? 'an' : ''}" data-l="${l}">${l.toUpperCase()}</button>`).join('');
  document.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { lang = b.dataset.l; merken('bv-lang', lang); zeige(); });
  $('#leiste').innerHTML = [['', 'haus', 'home'], ['alle', 'siegel', 'erlebt'], ['reisen', 'koffer', 'reisen'], ['liste', 'herz', 'merk'], ['tipp', 'stift', 'vor']]
    .map(([h, i, k]) => `<a href="#${h}" class="${h === seite ? 'an' : ''}"><span><svg viewBox="0 0 24 24" aria-hidden="true">${BILDZEICHEN[i]}</svg></span>${k === 'erlebt' ? ERLEBT[lang] : t()[k]}</a>`).join('');
  if (seite === 'mittag') welt(wert, true); else if (seite === 'wohin') welt(wert); else if (seite === 'getestet') welt('unsere'); else if (seite === 'reisen') reisen(wert); else if (seite === 'ort') detail(wert); else if (seite === 'liste') merkliste(); else if (seite === 'tipp') vorschlag(); else if (seite === 'recht') recht(); else if (seite === 'alle') start(); else if (seite === 'welt') welt(wert); else startseite();
  kopfbild(seite, wert);

  // Zurueck zur Auswahl, oben immer sichtbar (nicht auf der Startseite)
  $('#zurueck').hidden = !seite;
  // Bei einem getesteten Restaurant zurueck zur Liste, aus der man kam (sonst "Von uns getestet")
  const haus = seite === 'ort' && D.items.some(r => r.id === wert);
  if (seite !== 'ort') letzteListe = seite ? location.hash : '';
  $('#zurueck').href = haus ? letzteListe || '#alle' : seite === 'reisen' && wert ? '#reisen' : '#';
  $('#zurueck').textContent = '← ' + (seite === 'reisen' && wert ? { de: 'Zurück zu den Reisen', fr: 'Retour aux voyages', en: 'Back to journeys', nl: 'Terug naar de reizen' } : haus && letzteListe.startsWith('#reisen/') ? { de: 'Zurück zur Reise', fr: 'Retour au voyage', en: 'Back to the journey', nl: 'Terug naar de reis' } : haus ? { de: 'Zurück zur Liste', fr: 'Retour à la liste', en: 'Back to list', nl: 'Terug naar de lijst' } : { de: 'Zurück zur Auswahl', fr: 'Retour au choix', en: 'Back to start', nl: 'Terug naar het begin' })[lang];
  scrollTo(0, 0);
}
addEventListener('hashchange', zeige);
zeige();
standLaden();
kommentareLaden();
preiseLaden();

// Eingebettet in die Webseite (iframe): breiteres Layout, Hoehe an den Inhalt anpassen
if (self !== top) {
  document.documentElement.classList.add('eingebettet');
  const melden = () => { try { parent.postMessage({ bvHoehe: document.body.offsetHeight + 24 }, '*'); } catch (e) { } };
  let tm; new ResizeObserver(() => { melden(); clearTimeout(tm); tm = setTimeout(() => { const k = window.__karte; if (k && k[0].isConnected && Math.abs(k[0].clientWidth - Number(k[0].dataset.bw)) > 8) landkarte(...k); }, 250); }).observe(document.body);
  addEventListener('load', melden); addEventListener('hashchange', () => setTimeout(melden, 300));
}

// Startkacheln in drei Gruppen mit Zwischenueberschriften (Webseite und App)
{
  const TIT = { de: ['Heute essen gehen', 'Besondere Küche: Sterne und Menüs', 'Von uns erlebt'], fr: ['Sortir manger aujourd’hui', 'Grande cuisine : étoiles et menus', 'Vécu par nous'], en: ['Eating out today', 'Fine dining: stars and menus', 'Experienced by us'], nl: ['Vandaag uit eten', 'Fine dining: sterren en menu\u2019s', 'Door ons ervaren'] };
  const gruppen = () => {
    const gs = document.querySelectorAll('.auswahl.kacheln');
    if (!gs.length) return;
    // Startseite: zwei Raster (Mittag/Abend, dann Von uns erlebt); sonst ein Raster mit drei Gruppen
    const plan = gs.length >= 2 ? [[[0, 0]], [[0, 2]]] : [[[0, 0], [2, 2]]];
    gs.forEach((g, n) => {
      if (!plan[n] || g.dataset.gruppen === lang) return;
      g.querySelectorAll('.gruppe').forEach(e => e.remove());
      const a = g.querySelectorAll('a');
      plan[n].forEach(([i, t]) => { if (!a[i]) return; const d = document.createElement('div'); d.className = 'gruppe'; d.textContent = TIT[lang][t]; g.insertBefore(d, a[i]); });
      g.dataset.gruppen = lang;
    });
  };  new MutationObserver(gruppen).observe(document.documentElement, { childList: true, subtree: true });
  gruppen();
}

// Besuchszaehler (GoatCounter, ohne Cookies): nur auf der veroeffentlichten App, getrennt nach direkt und in der Webseite
if (location.hostname.endsWith('.workers.dev') || location.hostname === 'app.bonsvivants.lu') {
  window.goatcounter = { path: window.self !== window.top ? '/app-in-webseite' : '/app', title: 'App', allow_frame: true };
  const z = document.createElement('script'); z.async = true; z.src = 'https://gc.zgo.at/count.js'; z.dataset.goatcounter = 'https://bonsvivants.goatcounter.com/count'; document.body.appendChild(z);
}

// Restaurantliste schon jetzt vorbereiten, damit das erste Antippen schnell geht
haeuserImHintergrund();
