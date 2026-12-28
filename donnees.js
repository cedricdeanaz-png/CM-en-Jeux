/* =====================================================================
   DONNÉES DE L'APPLICATION « Les CM' en Jeux 2027 »
   Tout ce qui se change facilement se trouve ici.
   Les saisies faites dans l'application (délégations, voyages, programme)
   sont enregistrées à part et passent devant ces valeurs de départ.
   ===================================================================== */
const DEBUT = '2027-05-17', FIN = '2027-05-21';

/* Adresse du programme Google (elle finit par /exec). Vide : pas de saisie par les écoles. */
const SERVICE = 'https://script.google.com/macros/s/AKfycbxuPde0l8_YINv_AI5qNOReCKaoMfR80Tfy48dLtDAgQdk7HCAytoaQkX45UwtJd0bO/exec';

/* Effectifs : tableau récapitulatif du 11 décembre 2026.
   attente:true = classe annoncée mais pas encore confirmée. */
const DELEGATIONS = [
  { id: 'naples', ville: 'Naples', pays: 'Italie', etab: 'École française de Naples Alexandre Dumas', acc: 6, classes: [
    { id: 'nap1', nom: 'CM1', n: 17 }, { id: 'nap2', nom: 'CM2', n: 26 }] },
  { id: 'rome', ville: 'Rome', pays: 'Italie', etab: '', acc: 9, classes: [
    { id: 'rom1', nom: 'CM2 A', n: 24 }, { id: 'rom2', nom: 'CM2 B', n: 25 }, { id: 'rom3', nom: 'CM2 C', n: 25 }] },
  { id: 'athenes', ville: 'Athènes', pays: 'Grèce', etab: 'Lycée franco-hellénique Eugène Delacroix', acc: 9, classes: [
    { id: 'ath1', nom: 'CM1', n: 18 }, { id: 'ath2', nom: 'CM2 A', n: 20 }, { id: 'ath3', nom: 'CM2 B', n: 18 }] },
  { id: 'chypre', ville: 'Chypre', pays: 'Chypre', etab: '', acc: 9, note: 'Répartition des 44 élèves entre les 3 classes supposée : 15, 15 et 14.', classes: [
    { id: 'chy1', nom: 'CM1/CM2 A', n: 15 }, { id: 'chy2', nom: 'CM1/CM2 B', n: 15 }, { id: 'chy3', nom: 'CM1/CM2 C', n: 14 }] },
  { id: 'podgorica', ville: 'Podgorica', pays: 'Monténégro', etab: '', acc: 3, classes: [
    { id: 'pod1', nom: 'CM1/CM2', n: 23 }] },
  { id: 'belgrade', ville: 'Belgrade', pays: 'Serbie', etab: '', acc: 6, note: 'Répartition supposée : 42 CM1 en 21 + 21, et 35 CM2 en attente en 18 + 17.', classes: [
    { id: 'bel1', nom: 'CM1 A', n: 21 }, { id: 'bel2', nom: 'CM1 B', n: 21 },
    { id: 'bel3', nom: 'CM2 A', n: 18, attente: true }, { id: 'bel4', nom: 'CM2 B', n: 17, attente: true }] },
  { id: 'istanbul', ville: 'Istanbul', pays: 'Turquie', etab: '', acc: 0, note: 'Participation en attente de réponse.', classes: [] }
];

/* Les 8 ateliers des rotations, faits en classes entières. L'ultimate et le Pri-Pri n'en font pas partie :
   ce sont des temps forts, joués en équipes mélangées (voir TOURNOIS). Deux ateliers de même « duo » s'enchaînent sur une demi-journée. */
const ATELIERS = [
  { id: 'volley', nom: 'Volley avec blocage', court: 'Volley', duo: 0, ic: 'volley', coul: '#0b6fb8', lieu: 'Terrain de beach-volley', d: 'On bloque le ballon dans ses mains, puis on le renvoie par-dessus le filet.' },
  { id: 'dessin', nom: 'Dessiner les Jeux', court: 'Dessin', duo: 0, ic: 'crayon', coul: '#b0408a', lieu: 'Salle de musique et d’arts', d: 'Atelier arts : garder une trace des Jeux, comme les peintres des vases grecs.' },
  { id: 'poule', nom: 'Poule, renard, vipère', court: 'Poule-renard', duo: 1, ic: 'renard', coul: '#c4431c', lieu: 'Espace enherbé', d: 'Trois familles, chacune chasse et chacune est chassée. Le grand jeu collectif de la rencontre.' },
  { id: 'flashmob', nom: 'Flashmob', court: 'Flashmob', duo: 1, ic: 'danse', coul: '#8a5a00', lieu: 'Parvis de l’amphithéâtre', d: 'Apprendre la chorégraphie que tout le monde dansera ensemble le jeudi.' },
  { id: 'handball', nom: 'Touché handball', court: 'Handball', duo: 2, ic: 'ballon', coul: '#9c2f4f', lieu: 'Terrain de foot à 5', d: 'Du handball sans dribble : on progresse seulement grâce aux passes.' },
  { id: 'saut', nom: 'Défi de saut en longueur', court: 'Saut', duo: 2, ic: 'saut', coul: '#5a7327', lieu: 'Carrière', d: 'Penta-bond dans le sable : cinq bonds enchaînés, comme aux Jeux antiques.' },
  { id: 'orientation', nom: 'Orientation : le jeu du damier', court: 'Orientation', duo: 3, ic: 'boussole', coul: '#0a7a78', lieu: 'Espaces verts du site', d: 'Lire le damier, retrouver les postes, reconstituer des mots en équipe.' },
  { id: 'basket', nom: 'Lancer franc et basket 3×3', court: 'Basket', duo: 3, ic: 'panier', coul: '#6a4fb0', lieu: 'Terrains de basket', d: 'Concours de lancers et petits matchs à trois contre trois.' }
];

/* Noms des 8 groupes de rotation et des 8 poules des tournois. */
const GROUPES = ['Zeus', 'Héra', 'Athéna', 'Apollon', 'Artémis', 'Hermès', 'Poséidon', 'Déméter'];
const POULES = ['Olympie', 'Delphes', 'Corinthe', 'Némée', 'Sparte', 'Thèbes', 'Mycènes', 'Marathon'];

const TOURNOIS = {
  pripri: { nom: 'Tournoi de Pri-Pri', quand: 'Mardi 18 mai', minutes: 80, jeu: 6, regles: 'regles-pri-pri.pdf', d: 'Six joueurs par équipe sur le terrain, remplacements illimités. Terrains de 10 m sur 15 m.' },
  ultimate: { nom: 'Tournoi d’ultimate', quand: 'Mercredi 19 mai', minutes: 120, d: 'À préparer en classe avant le séjour : lancer, attraper et les règles de base. Une poule par terrain. Pendant qu’une rencontre se joue, une équipe arbitre et compte les points, les autres soufflent et encouragent.' }
};

/* rot = numéro de rotation (0 à 3) : deux ateliers de 50 min séparés par 10 min.
   type : sport, atelier, fete, vie */
const PROGRAMME = [
  { date: '2027-05-17', nom: 'Lundi', titre: 'Arrivée des classes', items: [
    { h: '10:00', f: '17:00', t: 'Accueil des délégations', l: 'Accueil du village', d: 'Installation dans les maisons au fil des arrivées.', type: 'vie' },
    { h: '14:00', f: '17:00', t: 'Premiers jeux et découverte du site', l: 'Terrains extérieurs', d: 'Activités selon les heures d’arrivée.', type: 'sport' },
    { h: '17:30', f: '18:00', t: 'Réunion des accompagnateurs', l: 'Amphithéâtre', d: 'Consignes, groupes, sécurité.', type: 'vie' },
    { h: '18:00', f: '19:00', t: 'Baignade facultative', l: 'Piscine', d: 'Selon la météo, avec les surveillants de baignade.', type: 'vie' },
    { h: '19:30', f: '20:30', t: 'Dîner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '20:45', f: '21:30', t: 'Veillée calme par classe', l: 'Maisons', d: '', type: 'vie' }] },
  { date: '2027-05-18', nom: 'Mardi', titre: 'Que les Jeux commencent !', items: [
    { h: '07:30', f: '08:30', t: 'Petit-déjeuner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '09:00', f: '09:50', t: 'Cérémonie d’ouverture', l: 'Amphithéâtre', d: 'Défilé en tenue et lecture de la charte du bon comportement.', type: 'fete' },
    { h: '10:10', f: '12:00', t: 'Ateliers, 1re rotation', l: '', d: '', type: 'atelier', rot: 0 },
    { h: '12:30', f: '14:00', t: 'Déjeuner et temps calme', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '14:15', f: '16:05', t: 'Ateliers, 2e rotation', l: '', d: '', type: 'atelier', rot: 1 },
    { h: '16:05', f: '16:30', t: 'Goûter', l: '', d: '', type: 'vie' },
    { h: '16:30', f: '17:50', t: 'Tournoi de Pri-Pri', l: 'Terrains extérieurs', d: 'Équipes mélangées : des élèves de deux villes dans chaque équipe.', type: 'sport', tournoi: 'pripri' },
    { h: '18:00', f: '19:00', t: 'Baignade facultative', l: 'Piscine', d: 'Selon la météo.', type: 'vie' },
    { h: '19:30', f: '20:30', t: 'Dîner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '20:30', f: '22:00', t: 'Soirée culturelle', l: 'Amphithéâtre', d: 'Exposés sur les villes, dégustations et défilé en costume traditionnel.', type: 'fete' }] },
  { date: '2027-05-19', nom: 'Mercredi', titre: 'La journée de l’ultimate', items: [
    { h: '07:30', f: '08:30', t: 'Petit-déjeuner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '09:00', f: '09:30', t: 'Échauffement par équipe', l: 'Grand terrain en herbe', d: 'Chacun retrouve son équipe, s’échauffe et revoit les règles apprises en classe.', type: 'sport' },
    { h: '09:45', f: '11:45', t: 'Tournoi d’ultimate', l: 'Grand terrain en herbe', d: 'Équipes mélangées : des élèves de deux villes dans chaque équipe.', type: 'sport', tournoi: 'ultimate' },
    { h: '12:30', f: '14:00', t: 'Déjeuner et temps calme', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '14:15', f: '16:05', t: 'Ateliers, 3e rotation', l: '', d: '', type: 'atelier', rot: 2 },
    { h: '16:05', f: '16:30', t: 'Goûter', l: '', d: '', type: 'vie' },
    { h: '16:30', f: '17:45', t: 'Land art : défi collectif', l: 'Espaces verts du site', d: 'Une œuvre éphémère avec ce que la nature offre.', type: 'atelier' },
    { h: '18:00', f: '19:00', t: 'Baignade facultative', l: 'Piscine', d: 'Selon la météo.', type: 'vie' },
    { h: '19:30', f: '20:30', t: 'Dîner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '20:30', f: '21:45', t: 'Soirée jeux coopératifs', l: 'Parvis de l’amphithéâtre', d: 'On garde les poules de l’ultimate : les élèves se connaissent déjà.', type: 'fete' }] },
  { date: '2027-05-20', nom: 'Jeudi', titre: 'Tous ensemble', items: [
    { h: '07:30', f: '08:30', t: 'Petit-déjeuner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '09:00', f: '10:50', t: 'Ateliers, 4e rotation', l: '', d: '', type: 'atelier', rot: 3 },
    { h: '11:15', f: '12:00', t: 'Répétition générale de la flashmob', l: 'Parvis de l’amphithéâtre', d: '', type: 'fete' },
    { h: '12:30', f: '14:00', t: 'Déjeuner et temps calme', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '14:30', f: '16:00', t: 'Cross tous ensemble', l: 'Chemins du site', d: 'Parcours adapté aux 9-10 ans, avec points d’eau.', type: 'sport' },
    { h: '16:00', f: '16:30', t: 'Goûter', l: '', d: '', type: 'vie' },
    { h: '16:30', f: '17:45', t: 'Flashmob, remise des prix et clôture', l: 'Amphithéâtre', d: '', type: 'fete' },
    { h: '18:00', f: '19:00', t: 'Baignade facultative', l: 'Piscine', d: 'Selon la météo.', type: 'vie' },
    { h: '19:30', f: '20:30', t: 'Dîner', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '20:30', f: '22:00', t: 'Soirée Just Dance', l: 'Amphithéâtre', d: '', type: 'fete' }] },
  { date: '2027-05-21', nom: 'Vendredi', titre: 'Départ des classes', items: [
    { h: '07:30', f: '08:30', t: 'Petit-déjeuner et valises', l: 'Salles à manger', d: '', type: 'vie' },
    { h: '08:30', f: '12:00', t: 'Départs des délégations', l: 'Accueil du village', d: 'Selon les horaires de voyage.', type: 'vie' }] }
];

const MOYENS = ['Avion', 'Car', 'Ferry', 'Train', 'Minibus ou voiture'];
const LIEUX = ['Aéroport d’Athènes (ATH)', 'Port du Pirée', 'Port de Rafina', 'Gare d’Athènes', 'Directement au Sports Village', 'Autre lieu'];

const MOTS_GRECS = [
  ['Καλημέρα', 'kaliméra', 'bonjour'], ['Ευχαριστώ', 'efkharistó', 'merci'], ['Πάμε', 'páme', 'on y va'],
  ['Παιχνίδι', 'pekhnídi', 'jeu'], ['Φίλος', 'fílos', 'ami'], ['Νερό', 'neró', 'eau'], ['Ήλιος', 'ílios', 'soleil'], ['Μπράβο', 'brávo', 'bravo']
];


/* Brassages de départ, calculés par brassage.js : 14 classes confirmées, puis 16 avec les CM2 de Belgrade. */
const PLAN_BASE = {"nap1":[7,0,3,5],"nap2":[2,6,5,0],"rom1":[6,3,1,5],"rom2":[5,7,2,1],"rom3":[1,5,6,2],"ath1":[5,2,1,7],"ath2":[3,0,7,4],"ath3":[7,1,4,2],"chy1":[3,4,6,0],"chy2":[0,7,5,3],"chy3":[1,6,2,4],"pod1":[0,2,4,6],"bel1":[4,1,3,7],"bel2":[6,4,0,3]};
const PLAN_ATTENTE = {"nap1":[4,3,6,1],"nap2":[7,0,4,3],"rom1":[3,1,6,4],"rom2":[2,7,1,5],"rom3":[4,6,0,2],"ath1":[0,7,4,2],"ath2":[6,2,5,0],"ath3":[5,1,3,7],"chy1":[2,5,7,0],"chy2":[6,0,2,5],"chy3":[1,6,5,3],"pod1":[1,4,3,6],"bel1":[0,5,2,6],"bel2":[5,2,7,1],"bel3":[3,4,0,7],"bel4":[7,3,1,4]};
