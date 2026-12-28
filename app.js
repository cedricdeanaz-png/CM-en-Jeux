/* Les CM' en Jeux 2027 : affichage, saisies et enregistrement. */
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pl = (n, m) => `${n} ${m}${n > 1 ? 's' : ''}`;
const DESSINS = {
  cle: 'M8 11a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM11 12l9-9M16 7l3 3',
  maison: 'M3 11 12 4l9 7M5 10v10h14V10M10 20v-6h4v6', cal: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4', groupes: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6M2 20c0-4 3-6 6-6s6 2 6 6M16 14c3 0 6 2 6 6',
  avion: 'M10 21l2-2v-5l9 3v-2l-9-6V4c0-2-3-2-3 0v5L1 15v2l8-3v5l-2 2z', plus: 'M5 12h.01M12 12h.01M19 12h.01', drapeau: 'M5 21V4M5 4c5-3 8 3 14 0v9c-6 3-9-3-14 0', info: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 7.5v.01',
  liste: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', oui: 'M4 13l5 5L20 6', non: 'M12 4v10M12 19v.01',
  disque: 'M12 5c6 0 10 3 10 7s-4 7-10 7S2 16 2 12s4-7 10-7zM12 9c3 0 5 1 5 3s-2 3-5 3-5-1-5-3 2-3 5-3z', crayon: 'M4 20l1-5L16 4l4 4L9 19zM13 7l4 4', renard: 'M3 4l5 4h8l5-4-1 9-8 8-8-8zM9 12v.01M15 12v.01M12 17v.01',
  volley: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 12c0-4 2-7 5-7.500M12 12c3.500 2 7 2 9-.5M12 12c-3.500 2-5 5-4 8M12 12c-3-2-6.500-2-8.500 0M12 12c1 3.500 0 6.500-2 8.800', danse: 'M14 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM4 5l6 4h5l5-4M12 9l-1 6-5 6M11 15l6 2-1 5', ballon: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8l4 3-1.5 5h-5L8 11zM12 3v5M20 9l-4 2M17 19l-2.500-3M7 19l2.500-3M4 9l4 2',
  saut: 'M16 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM5 6l6 2 4 1 5-2M11 8l-1 5 5 1 5 3M10 13l-6 2M2 21h20', boussole: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM16 8l-2.500 5.500L8 16l2.500-5.500z', panier: 'M4 3h16v9H4zM8 12h8l-1.500 9h-5zM9 16h6M9 8h6v4H9z'
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${DESSINS[n]}"/></svg>`;
const PAGES = { accueil: ['Accueil', 'maison'], programme: ['Programme', 'cal'], groupes: ['Groupes', 'groupes'], ateliers: ['Ateliers', 'ballon'], delegations: ['Délégations', 'drapeau'], voyages: ['Voyages', 'avion'], infos: ['Infos', 'info'], ecole: ['Mon école', 'cle'], organisation: ['Organisation', 'liste'] };
/* Pages visibles selon l'accès : tout le monde, une école, l'organisation. */
const visibles = () => Object.keys(PAGES).filter(k => role() === 'orga' ? k !== 'ecole' : k !== 'voyages' && k !== 'organisation');
const onglets = () => ['accueil', 'programme', 'groupes', role() === 'orga' ? 'voyages' : 'ecole'];

/* ---------- Enregistrement ----------
   Trois collections : delegations, trajets, reglages. Base partagée si la page en a une, sinon ce navigateur. */
const S = { delegations: {}, trajets: {}, reglages: {}, mode: 'charge' };
const E = { page: 'accueil', jour: 0, bloc: 0, onglet: 'rotations', moi: '', b: null, apercu: '' };
/* Accès : public, ecole (une seule délégation) ou orga. E.apercu permet à l'organisation de voir l'écran des autres. */
const X = { role: 'public', id: '', nom: '', code: '', codes: [], envoi: false };
const role = () => X.role === 'orga' && E.apercu ? (E.apercu === 'public' ? 'public' : 'ecole') : X.role;
const monId = () => role() !== 'ecole' ? '' : X.role === 'orga' ? E.apercu : X.id;
const peut = (col, id) => role() === 'orga' || role() === 'ecole' && id === monId() && (col === 'delegations' || col === 'trajets');
const loc = { get(k, d) { try { return JSON.parse(localStorage.getItem('cmj27.' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('cmj27.' + k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
let base = null;
async function connecter() {
  if (!window.claude?.use) {
    if (SERVICE) return service();
    if (location.protocol === 'file:' || /^(localhost|127\.0\.0\.1)$/.test(location.hostname)) return local();
    S.mode = 'ferme'; etat(); return rendre();
  }
  X.role = 'orga'; menus();
  const lent = setTimeout(() => { if (S.mode === 'charge') { S.mode = 'lent'; etat(); } }, 10000);
  try { base = await window.claude.use('db'); } catch (e) { base = null; }
  if (!base) { clearTimeout(lent); return local(); }
  const recu = new Set();
  for (const col of ['delegations', 'trajets', 'reglages']) base.collection(col).onSnapshot(q => {
    S[col] = Object.fromEntries(q.docs.map(d => [d.id, d.data()]));
    if (!q.metadata?.fromCache) recu.add(col);
    if (recu.size === 3) { clearTimeout(lent); S.mode = 'partage'; }
    etat(); rendre();
  }, () => { S.mode = 'erreur'; etat(); });
}
/* Service Google : la partie publique pour tous, le reste avec un code. */
async function appel(q) {
  const r = await fetch(SERVICE, { method: 'POST', body: JSON.stringify(q) }), j = await r.json();
  if (!j.ok) { const e = new Error(j.erreur || 'Erreur'); e.dit = true; throw e; } return j;
}
function recevoir(j, code) {
  for (const c of ['delegations', 'trajets', 'reglages']) S[c] = j[c] || {};
  Object.assign(X, { role: j.role, id: j.id, nom: j.nom, code: code || '', codes: j.codes || [] }); S.mode = 'service';
  if (j.role === 'public') loc.set('copie', { delegations: j.delegations, reglages: j.reglages });
  if (j.role === 'ecole' && !classes().some(c => c.id === E.moi)) { E.moi = classes().find(c => c.deleg === j.id)?.id || ''; loc.set('moi', E.moi); }
  menus(); etat(); rendre();
}
async function service() {
  const c = loc.get('copie', null), code = loc.get('code', ''); if (c) { Object.assign(S, c); rendre(); }
  try { recevoir(await appel(code ? { action: 'entrer', code } : { action: 'public' }), code); }
  catch (e) { if (code && e.dit && /reconnu/.test(e.message)) { loc.set('code', ''); return service(); } S.mode = 'erreur'; etat(); }
}
async function rafraichir() { if (S.mode !== 'service' && S.mode !== 'erreur' || E.b || X.envoi || !SERVICE || window.claude?.use) return; try { const code = X.code; const j = await appel(code ? { action: 'entrer', code } : { action: 'public' }); if (!E.b && !X.envoi && code === X.code) recevoir(j, code); } catch (e) { /* on garde l'affichage actuel */ } }
async function entrer() {
  const code = ($('#code')?.value || '').replace(/\s/g, '').toUpperCase(); if (!code || X.envoi) return;
  if (!SERVICE) return toast('Les codes ne sont pas encore ouverts');
  X.envoi = true; toast('Vérification du code…');
  try { const j = await appel({ action: 'entrer', code }); recevoir(j, code); if (j.role === 'ecole') loc.set('code', code); toast(`Bienvenue, ${j.nom}`); location.hash = j.role === 'orga' ? 'organisation' : 'ecole'; }
  catch (e) { toast(e.dit ? e.message : 'Pas de connexion : réessayez'); }
  X.envoi = false;
}
async function sortie() { loc.set('code', ''); Object.assign(X, { role: 'public', id: '', nom: '', code: '', codes: [] }); S.trajets = {}; E.apercu = ''; menus(); location.hash = 'accueil'; await service(); }
function local() { X.role = 'orga'; menus(); for (const c of ['delegations', 'trajets', 'reglages']) S[c] = loc.get(c, {}); S.mode = 'local'; etat(); rendre(); }
function etat() { $('#etat').textContent = { charge: 'Chargement…', lent: 'Données lentes à répondre', erreur: 'Données non joignables', local: 'Saisies sur cet appareil', partage: '', ferme: '', service: X.role === 'public' ? '' : X.nom }[S.mode]; }
async function garder(col, id, val, msg) {
  if (!peut(col, id)) { toast('Votre accès ne permet pas cette modification'); return false; }
  if (!['partage', 'local', 'service'].includes(S.mode)) { toast('Les données ne sont pas encore chargées, réessayez dans un instant'); return false; }
  val = JSON.parse(JSON.stringify(val));
  if (S.mode === 'service') {
    if (X.envoi) return false; X.envoi = true; toast('Enregistrement…');
    try { recevoir(await appel({ action: 'garder', code: X.code, col, id, val }), X.code); toast(msg || 'Enregistré'); return true; }
    catch (e) { toast(e.dit ? e.message : 'Rien n’a été enregistré : réessayez'); return false; } finally { X.envoi = false; }
  }
  try {
    if (S.mode === 'partage') await base.doc(`${col}/${id}`).set(val);
    else if (!loc.set(col, { ...S[col], [id]: val })) throw 0;
    S[col] = { ...S[col], [id]: val }; toast(msg || 'Enregistré'); rendre(); return true;
  } catch (e) { toast('Rien n’a été enregistré : réessayez'); return false; }
}

/* ---------- Données calculées ---------- */
const delegs = () => { const o = {}; DELEGATIONS.forEach(d => o[d.id] = d); for (const k in S.delegations) o[k] = { classes: [], ...o[k], ...S.delegations[k], id: k }; return Object.values(o).filter(d => !d.supprime); };
const plan = () => { const p = S.reglages.plan || {}; return { cap: 50, attente: false, graine: 4, parPoule: 5, gp: 7, gu: 8, par: p.attente ? PLAN_ATTENTE : PLAN_BASE, ...p }; };
const programme = () => S.reglages.programme?.jours || PROGRAMME;
const num = v => Math.max(0, Math.round(Number(v) || 0));
const classes = (att = plan().attente) => delegs().flatMap(d => d.classes.filter(c => att || !c.attente).map(c => ({ ...c, n: num(c.n), deleg: d.id, ville: d.ville }))).filter(c => c.n);
const nomC = c => c ? `${c.ville} ${c.nom}` : 'Classe retirée';
const eleves = (d, att) => d.classes.filter(c => att || !c.attente).reduce((s, c) => s + num(c.n), 0);
const total = att => { const l = delegs(); const e = l.reduce((s, d) => s + eleves(d, att), 0), extra = att ? 3 * l.flatMap(d => d.classes).filter(c => c.attente).length : 0; const a = l.reduce((s, d) => s + num(d.acc), 0) + extra; return { e, a, t: e + a, c: l.flatMap(d => d.classes).filter(c => att || !c.attente).length }; };
const min = h => { const [a, b] = String(h || '0:0').split(':').map(Number); return a * 60 + b; };
const hm = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
const fr = h => String(h || '').replace(':', '\u00a0h\u00a0');
const dateFr = d => { const [y, m, j] = d.split('-').map(Number); return y && m && j ? new Date(y, m - 1, j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Date à préciser'; };
const debutRot = b => { for (const j of programme()) for (const i of j.items) if (i.rot === b) return { jour: j, h: min(i.h) }; return null; };
const quandRot = b => { const r = debutRot(b); return r ? `${r.jour.nom} ${r.h < 720 ? 'matin' : 'après-midi'}` : 'À placer'; };
const atelier = (code, k) => ATELIERS.filter(a => a.duo === (code >> 1))[((code & 1) + k) % 2];
const groupesRot = b => { const p = plan().par, g = GROUPES.map(() => []); classes().forEach(c => { if (p[c.id]) g[p[c.id][b]].push(c); }); return g; };
const somme = g => g.reduce((s, c) => s + c.n, 0);
let memo = {};
function tournoi(k) {
  const p = plan(), cl = classes(), cle = JSON.stringify([cl.map(c => [c.id, c.n]), p.parPoule, p.gp, p.gu]);
  if (memo.cle !== cle) { const a = composerTournoi(cl, 8, p.parPoule, p.gp); memo = { cle, pripri: a, ultimate: composerTournoi(cl, 8, p.parPoule, p.gu, pairesDuTournoi(a)) }; }
  return memo[k];
}
const trajets = () => { const ids = new Set(delegs().map(d => d.id)); return Object.entries(S.trajets).filter(([k]) => ids.has(k) && peut('trajets', k)).flatMap(([k, v]) => (v.list || []).map(t => ({ ...t, deleg: k }))); };
const ville = id => delegs().find(d => d.id === id)?.ville || '';

/* ---------- Pages ---------- */
const titre = (t, s, actions = '') => `<div class="rg entre"><div class="pile" style="gap:8px"><h1>${t}</h1>${s ? `<p class="doux" style="max-width:68ch">${s}</p>` : ''}</div><div class="rg">${actions}</div></div>`;
const choixClasse = () => `<label>Ma classe<select id="ma-classe" data-ch="moi"><option value="">Toutes les classes</option>${classes().map(c => `<option value="${esc(c.id)}" ${c.id === E.moi ? 'selected' : ''}>${esc(nomC(c))}</option>`).join('')}</select></label>`;
const V = {};

V.accueil = () => {
  const [y, m, j] = DEBUT.split('-').map(Number), n = new Date(), J = Math.round((new Date(y, m - 1, j) - new Date(n.getFullYear(), n.getMonth(), n.getDate())) / 864e5), t = total(false), moi = classes().find(c => c.id === E.moi), par = moi && plan().par[moi.id];
  const defis = par ? programme().flatMap(j => j.items.filter(i => i.rot !== undefined).flatMap(i => [0, 1].map(k => ({ a: atelier(par[i.rot], k), q: `${j.nom}, ${fr(hm(min(i.h) + k * 60))}` })))) : ATELIERS.map(a => ({ a, q: a.lieu }));
  const villes = delegs().filter(d => eleves(d)).map(d => `<span>${esc(d.ville)}</span>`).join('');
  const sans = delegs().filter(d => d.classes.length && !['arrivee', 'depart'].every(s => trajets().some(x => x.deleg === d.id && x.sens === s)));
  return `<section class="hero">${scene()}<img class="rond" src="logo.png" alt="Logo des CM en Jeux : sport, art, inclusion, compétition"><div class="txt">
    <h1>Les CM' en Jeux</h1><p class="lead">${moi ? `Salut les ${esc(moi.nom)} ${/^[AEIOUYÉÈÎ]/i.test(ville(moi.deleg)) ? 'd’' : 'de '}${esc(ville(moi.deleg))} ! Prêts pour la Grèce ?` : 'Cinq jours de sport et de défis, au pays où les Jeux sont nés.'}<br>17 au 21 mai 2027, Grammatiko</p>
    <div class="jours">${J > 0 ? `<div id="rebours" role="timer" aria-label="Temps avant l’ouverture du village">${rebours()}</div>` : J > -5 ? '<span class="gros">C’est parti !</span>' : '<span class="gros">Merci à tous</span>'}</div>
    <div class="rg"><a class="bt" href="#programme">Voir le programme</a>${role() === 'orga' ? '<a class="bt clair" href="#delegations">Inscrire une délégation</a>' : '<a class="bt clair" href="#ecole">Espace de mon école</a>'}</div></div></section>
  <div class="defile"><div>${villes}${villes.replace(/<span>/g, '<span aria-hidden="true">').repeat(3)}</div></div>
  <section class="bande pile"><div class="chiffres"><div><span class="gros">${t.c}</span>classes confirmées</div><div><span class="gros">${delegs().filter(d => eleves(d)).length}</span>délégations</div><div><span class="gros">${t.e}</span>élèves</div><div><span class="gros">${t.a}</span>accompagnateurs</div></div>
    <div class="g3">
      <div class="carte"><h2>Le parcours de ma classe</h2><p>Choisissez votre classe : le programme et les groupes affichent alors ses ateliers et ses partenaires.</p>${choixClasse()}${E.moi ? '<a class="bt" href="#programme">Voir ma semaine</a>' : ''}</div>
      ${role() !== 'orga' ? `<div class="carte"><h2>${role() === 'ecole' ? esc(ville(monId())) : 'Écoles inscrites'}</h2><p>${role() === 'ecole' ? 'Vérifiez vos classes et indiquez votre voyage.' : 'Avec le code reçu de l’organisation, complétez votre fiche et votre voyage.'}</p><a class="bt" href="#ecole">Espace de mon école</a></div>` : `<div class="carte"><h2>Voyages à renseigner</h2><p>${sans.length ? `${pl(sans.length, 'délégation')} : ${esc(sans.map(d => d.ville).join(', '))}.` : 'Toutes les arrivées et tous les départs sont renseignés.'}</p><a class="bt" href="#voyages">Arrivées et départs</a></div>`}
      <div class="carte"><h2>Le mot de la chouette</h2><p id="mot" aria-live="polite">${mot()}</p><button class="bt or" data-act="mot">Un autre mot grec</button></div>
    </div>
  </section>
  <section class="bande pile nuit"><h2 class="geant">${par ? 'Vos 8 défis, dans l’ordre' : '8 ateliers, 2 grands tournois'}</h2>
    <div class="defis">${defis.map(x => `<a class="defi" href="#ateliers" style="background:${x.a.coul}">${ic(x.a.ic)}<b>${esc(x.a.nom)}</b><span>${esc(x.q)}</span></a>`).join('')}</div>
    <div class="g2">${[['pripri', 'ballon'], ['ultimate', 'disque']].map(([k, i]) => `<button class="fort" data-act="voir-tournoi" data-i="${k}">${ic(i)}<span><b>${TOURNOIS[k].nom}</b>${TOURNOIS[k].quand}, en équipes mélangées</span></button>`).join('')}</div></section>
  <section class="bande pile"><div class="carte"><h2>L’esprit des Jeux</h2><p style="max-width:75ch">Respect, coopération, partage, plaisir de jouer, inclusion, rencontre. Les groupes changent à chaque rotation : au fil de la semaine, chaque classe joue avec des enfants d’autres villes.</p></div></section>`;
};
/* Compte à rebours jusqu'à l'ouverture du village : lundi 17 mai, 10 h en Grèce. */
function rebours() {
  const s = Math.max(0, Math.floor((Date.parse(DEBUT + 'T10:00:00+03:00') - Date.now()) / 1000));
  return [[Math.floor(s / 86400), 'jours'], [Math.floor(s / 3600) % 24, 'heures'], [Math.floor(s / 60) % 60, 'min'], [s % 60, 's']].map(([n, u]) => `<span><b class="gros">${n}</b>${u}</span>`).join('');
}
setInterval(() => { const e = $('#rebours'); if (e && !document.hidden) e.innerHTML = rebours(); }, 1000);
let iMot = 0;
const mot = () => { const [g, p, f] = MOTS_GRECS[iMot % MOTS_GRECS.length]; return `<b lang="el" class="gros" style="font-size:30px">${g}</b><br>se dit « ${p} » et veut dire « ${f} »`; };

V.programme = () => {
  const js = programme(), j = js[E.jour] || js[0], moi = classes().find(c => c.id === E.moi), par = moi && plan().par[moi.id];
  const bloc = i => {
    if (i.rot !== undefined) {
      if (!par) return `<p class="doux">Huit ateliers en même temps, deux par groupe.</p><div><button class="bt clair" data-act="voir-rot" data-i="${i.rot}">Voir les groupes</button></div>`;
      const av = groupesRot(i.rot)[par[i.rot]].filter(c => c.id !== moi.id);
      return [0, 1].map(k => { const a = atelier(par[i.rot], k); return `<div class="sonatelier" style="background:${a.coul}">${ic(a.ic)}<span><b>${fr(hm(min(i.h) + k * 60))} ${a.nom}</b><br>${a.lieu}</span></div>`; }).join('') + `<p>Groupe ${GROUPES[par[i.rot]]}, ${av.length ? 'avec ' + esc(av.map(nomC).join(' et ')) : 'en classe entière'}</p>`;
    }
    if (i.tournoi) {
      const eq = moi && tournoi(i.tournoi).flatMap((p, a) => p.flatMap((e, b) => e.filter(x => x.id === moi.id).map(x => `${POULES[a]} ${b + 1} (${x.n})`)));
      return `${eq?.length ? `<p>Vos élèves par équipe : ${eq.join(', ')}.</p>` : ''}<div><button class="bt clair" data-act="voir-tournoi" data-i="${i.tournoi}">Voir les équipes</button></div>`;
    }
    return '';
  };
  return `<section class="bande pile">${titre('Programme', 'Programme prévisionnel : les heures peuvent encore changer.', role() === 'orga' ? '<button class="bt clair" data-act="prog-modif">Modifier cette journée</button>' : '')}
    <div class="g2">${choixClasse()}</div>
    <div class="choix" role="group" aria-label="Journées">${js.map((x, i) => `<button data-act="jour" data-i="${i}" aria-pressed="${i === E.jour}">${esc(x.nom)}<small>${+x.date.slice(8)} mai</small></button>`).join('')}</div>
    <div class="carte jour j${js.indexOf(j)}"><h2 class="geant">${esc(j.titre)}</h2><ul class="fil">${j.items.map(i => `<li class="${esc(i.type)}"><time>${esc(fr(i.h))}<small>${esc(fr(i.f))}</small></time><div>${i.tournoi ? ic(i.tournoi === 'ultimate' ? 'disque' : 'ballon') : ''}<h3>${esc(i.t)}</h3>${i.l ? `<p class="doux">${esc(i.l)}</p>` : ''}${i.d ? `<p>${esc(i.d)}</p>` : ''}${bloc(i)}</div></li>`).join('')}</ul></div></section>`;
};

function controles() {
  const cl = classes(), p = plan(), r = []; let max = 0, meme = 0, rep = 0, seul = 0; const vus = {}, amis = {};
  for (let b = 0; b < 4; b++) groupesRot(b).forEach(g => { max = Math.max(max, somme(g)); if (g.length === 1) seul++; g.forEach((a, i) => g.slice(i + 1).forEach(c => { if (a.deleg === c.deleg) meme++; const k = [a.id, c.id].sort().join(); if (vus[k]) rep++; vus[k] = 1; (amis[a.id] = amis[a.id] || new Set()).add(c.id); (amis[c.id] = amis[c.id] || new Set()).add(a.id); })); });
  const sans = cl.filter(c => !p.par[c.id]), nb = cl.filter(c => p.par[c.id]).map(c => amis[c.id]?.size || 0);
  if (sans.length) r.push([0, `${pl(sans.length, 'classe')} sans groupe : ${sans.map(nomC).join(', ')}. Lancez un nouveau brassage.`]);
  r.push([max <= p.cap, `Le plus grand groupe compte ${max} élèves (limite : ${p.cap}).`]);
  r.push([!meme, meme ? `${pl(meme, 'fois')} deux classes de la même école sont ensemble.`.replace('foiss', 'fois') : 'Jamais deux classes de la même école dans un groupe.']);
  r.push([!rep, rep ? `${rep} rencontre${rep > 1 ? 's' : ''} entre classes en double.` : `Aucune rencontre en double : chaque classe est associée à ${Math.min(...nb)}${Math.max(...nb) > Math.min(...nb) ? ` à ${Math.max(...nb)}` : ''} autres classes en quatre rotations.`]);
  const duos = cl.every(c => !p.par[c.id] || new Set(p.par[c.id].map(x => x >> 1)).size === 4);
  r.push([duos, duos ? 'Chaque classe fait les huit ateliers, une seule fois chacun.' : 'Une classe ne fait pas tous les ateliers.']);
  const eqs = ['pripri', 'ultimate'].flatMap(k => tournoi(k).flat().map(e => somme(e))), grande = Math.max(0, ...eqs), places = 8 * p.parPoule * EQUIPE_MAX;
  if (eqs.length) r.push([grande <= EQUIPE_MAX, grande <= EQUIPE_MAX ? `Tournois : ${grande} élèves au plus par équipe (limite : ${EQUIPE_MAX}, jusqu’à ${places} élèves).` : `Tournois : une équipe compte ${grande} élèves (limite : ${EQUIPE_MAX}). À 8 terrains et ${p.parPoule} équipes par terrain, il y a ${places} places.`]);
  if (seul) r.push([1, `${pl(seul, 'passage')} en classe entière sur l’ensemble des rotations.`]);
  return r;
}
V.groupes = () => {
  const p = plan(), t = total(p.attente), o = E.onglet;
  let c = '';
  if (o === 'rotations') {
    const g = groupesRot(E.bloc), d = debutRot(E.bloc);
    c = `<div class="choix" role="group" aria-label="Rotations">${[0, 1, 2, 3].map(b => `<button data-act="bloc" data-i="${b}" aria-pressed="${b === E.bloc}">Rotation ${b + 1}<small>${quandRot(b)}</small></button>`).join('')}</div>
    <p class="doux">Les classes restent entières. Les deux groupes d’un même duo d’ateliers échangent au bout de 50 minutes. Le Pri-Pri et l’ultimate sont des temps forts à part, en équipes mélangées.${role() === 'orga' ? ' Touchez une classe pour changer son parcours.' : ''}</p>
    <div class="g2">${[0, 1, 2, 3].map(q => { const a = atelier(q * 2, 0), b = atelier(q * 2, 1); return `<article class="duo"><header><span style="background:${a.coul}">${ic(a.ic)}${a.court}</span><span style="background:${b.coul}">${ic(b.ic)}${b.court}</span></header><div class="deux">${[0, 1].map(h => { const m = g[q * 2 + h]; return `<div><div class="rg entre"><h3>${GROUPES[q * 2 + h]}</h3><span class="puce ${somme(m) > p.cap ? 'non' : ''}">${pl(somme(m), 'élève')}</span></div><p class="ordre">${[0, 1].map(k => `${d ? fr(hm(d.h + k * 60)) + ' ' : ''}${atelier(q * 2 + h, k).court}`).join('<br>')}</p>${m.map(x => `<${role() === 'orga' ? `button data-act="classe" data-id="${esc(x.id)}"` : 'div'} class="classe ${x.id === E.moi ? 'moi' : ''}"><b>${esc(nomC(x))}</b><span>${x.n}</span></${role() === 'orga' ? 'button' : 'div'}>`).join('')}</div>`; }).join('')}</div></article>`; }).join('')}</div>`;
  } else if (o === 'classes') {
    c = `<div class="carte"><div class="scroll"><table class="parc"><thead><tr><th class="name">Classe</th>${[0, 1, 2, 3].map(b => `<th colspan="2">${quandRot(b)}</th>`).join('')}</tr></thead><tbody>${classes().map(x => `<tr class="${x.id === E.moi ? 'moi' : ''}"><th class="name">${esc(nomC(x))}</th>${p.par[x.id] ? p.par[x.id].map(v => [0, 1].map(k => { const a = atelier(v, k); return `<td><span style="background:${a.coul}">${a.court}</span></td>`; }).join('')).join('') : '<td colspan="8">À placer</td>'}</tr>`).join('')}</tbody></table></div></div>`;
  } else {
    const T = TOURNOIS[o], eq = tournoi(o), par = Object.fromEntries(classes().map(x => [x.id, x])), r = rencontres(p.parPoule), tailles = eq.flat().map(e => e.reduce((s, x) => s + x.n, 0));
    c = eq.length ? `<div class="g2"><div class="carte"><h2>${T.nom}</h2><p>Temps fort du ${T.quand.toLowerCase()} : tout le monde joue en même temps. ${eq.flat().length} équipes de ${Math.min(...tailles)} à ${Math.max(...tailles)} élèves, réparties en 8 poules. Chaque équipe réunit deux petits noyaux de copains venus de <b>deux villes différentes</b>.</p><p>${T.d}</p>${T.regles ? `<div><a class="bt" href="${T.regles}" target="_blank" rel="noopener">Voir les règles</a></div>` : ''}</div>
      <div class="carte"><h2>Ordre des rencontres</h2><p>Le même sur les 8 terrains : ${r.length} rencontres d’environ ${Math.floor(T.minutes / r.length)} min, rotation comprise${T.jeu && p.parPoule === 5 ? `, dont ${T.jeu} min de jeu` : ''}.</p><p class="num">${r.map(x => x.join('–')).join(' · ')}</p>${role() === 'orga' ? `<label>Équipes par poule<select id="par-poule" data-ch="parPoule">${[4, 5, 6].map(n => `<option ${n === p.parPoule ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}</div></div>
      <div class="g4">${eq.map((q, i) => `<article class="carte"><div class="rg entre"><h3>${POULES[i]}</h3><span class="petit doux">Terrain ${i + 1}</span></div><ul class="poule">${q.map((e, k) => `<li class="${e.some(x => x.id === E.moi) ? 'moi' : ''}"><span class="num">${k + 1}</span><span>${e.map(x => `${x.n} de ${esc(nomC(par[x.id]))}`).join('<br>')}</span><b>${e.reduce((s, x) => s + x.n, 0)}</b></li>`).join('')}</ul></article>`).join('')}</div>` : '<div class="carte"><p>Pas assez d’élèves inscrits pour former les équipes.</p></div>';
  }
  return `<section class="bande pile">${titre('Groupes', `${t.e} élèves et ${t.c} classes dans 8 groupes, recomposés à chaque rotation.`, role() === 'orga' ? '<button class="bt or" data-act="brasser">Proposer un autre brassage</button>' : '')}
    <div class="choix" role="group" aria-label="Affichage">${[['rotations', 'Rotations'], ['classes', 'Parcours par classe'], ['pripri', 'Pri-Pri'], ['ultimate', 'Ultimate']].map(([k, n]) => `<button data-act="onglet" data-i="${k}" aria-pressed="${o === k}">${n}</button>`).join('')}</div>
    ${c}
    ${role() !== 'orga' ? `<div class="g2">${choixClasse()}</div>` : `<div class="g2"><div class="carte"><h2>Équilibre du brassage</h2><ul class="verif">${controles().map(([ok, x]) => `<li class="${ok ? '' : 'mal'}">${ic(ok ? 'oui' : 'non')}<span>${esc(x)}</span></li>`).join('')}</ul></div>
    <div class="carte"><h2>Réglages</h2>${choixClasse()}<label class="case"><input type="checkbox" id="avec-attente" data-ch="attente" ${p.attente ? 'checked' : ''}>Compter aussi les classes en attente</label><label>Élèves maximum par groupe<input type="number" id="cap" data-ch="cap" min="20" max="80" value="${p.cap}"></label></div></div>`}</section>`;
};

V.ateliers = () => `<section class="bande pile">${titre('Ateliers', 'Huit ateliers de 50 minutes, organisés en quatre duos : un temps qui bouge et un temps plus posé dès que possible.')}
  <div class="g4">${ATELIERS.map(a => `<article class="carte" style="padding:0;overflow:hidden"><div style="background:${a.coul};color:#fff;padding:18px">${ic(a.ic).replace('class="ic"', 'class="ic" style="width:56px;height:56px"')}<h3>${a.nom}</h3></div><div style="padding:4px 18px 18px" class="pile"><p>${a.d}</p><p class="doux">${a.lieu}</p></div></article>`).join('')}</div>
  <h2>Les temps forts</h2><div class="g3">${programme().flatMap(j => j.items.filter(i => i.type === 'fete' || i.type === 'sport' && i.h >= '09:45' && j.nom !== 'Lundi').map(i => `<article class="carte"><h3>${esc(i.t)}</h3><p><b>${esc(j.nom)}, ${esc(fr(i.h))}</b></p>${i.d ? `<p>${esc(i.d)}</p>` : ''}</article>`)).join('')}</div></section>`;

V.delegations = () => { const t = total(false), a = total(true); return `<section class="bande pile">${titre('Délégations', `${t.t} participants confirmés : ${t.e} élèves et ${t.a} accompagnateurs.${a.e > t.e ? ` Avec les classes en attente : ${a.e} élèves.` : ''}`, role() === 'orga' ? '<button class="bt or" data-act="deleg-ajout">Inscrire une délégation</button>' : '')}
  <div class="g3">${delegs().map(d => { const ok = eleves(d), att = d.classes.some(c => c.attente), tr = ['arrivee', 'depart'].filter(s => trajets().some(x => x.deleg === d.id && x.sens === s)).length; return `<article class="carte"><div class="rg entre"><div><h2>${esc(d.ville)}</h2>${d.pays !== d.ville ? `<p class="doux">${esc(d.pays)}</p>` : ''}</div><span class="puce ${ok ? att ? 'att' : 'ok' : 'att'}">${ok ? att ? 'En partie confirmée' : 'Confirmée' : 'En attente'}</span></div>
    ${d.etab ? `<p>${esc(d.etab)}</p>` : '<p class="doux">Établissement à compléter</p>'}
    ${d.classes.length ? `<ul class="poule">${d.classes.map(c => `<li style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(c.nom)}${c.attente ? ' <span class="puce att">en attente</span>' : ''}</span><b>${num(c.n)} élèves</b></li>`).join('')}</ul>` : ''}
    <p>${pl(num(d.acc), 'accompagnateur')}${d.resp && peut('delegations', d.id) ? `. Responsable : ${esc(d.resp)}` : ''}</p>${d.note && peut('delegations', d.id) ? `<p class="petit doux">${esc(d.note)}</p>` : ''}
    ${peut('delegations', d.id) ? `<div class="rg"><button class="bt" data-act="deleg" data-id="${esc(d.id)}">Compléter la fiche</button><button class="bt clair" data-act="trajet" data-id="${esc(d.id)}">Voyage${tr === 2 ? ' renseigné' : ''}</button></div>` : ''}</article>`; }).join('')}</div></section>`; };

const alerte = t => {
  if (!t.date || !t.heure) return 'Date et heure à compléter';
  if (t.sens === 'arrivee' && (t.date > DEBUT || t.date === DEBUT && t.heure > '16:30')) return 'Arrivée tardive pour la réunion de 17 h 30';
  if (t.sens === 'arrivee' && t.date < DEBUT) return 'Arrivée avant l’ouverture du village';
  if (t.sens === 'depart' && (t.date < FIN || t.date === FIN && t.heure < '10:00')) return 'Départ très tôt : transfert à vérifier';
  return '';
};
V.voyages = () => {
  const l = trajets(), tab = (sens, nom) => {
    const x = l.filter(t => t.sens === sens).sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)), n = x.reduce((s, t) => s + num(t.personnes), 0), sans = delegs().filter(d => d.classes.length && !x.some(t => t.deleg === d.id));
    const td = (l, v) => `<td data-l="${l}"><span>${v}</span></td>`;
    return `<div class="carte"><div class="rg entre"><h2>${nom}</h2><span class="puce">${n} personne${n > 1 ? 's' : ''} sur ${total(false).t}</span></div>
      ${x.length ? `<table class="stack"><thead><tr><th>Quand</th><th>Délégation</th><th>Transport</th><th>${sens === 'arrivee' ? 'Lieu d’arrivée' : 'Lieu de départ'}</th><th>Personnes</th><th>Navette</th></tr></thead><tbody>${x.map(t => { const a = alerte(t); return `<tr>${td('Quand', `<b>${esc(fr(t.heure))}</b> ${esc(dateFr(t.date))}${a ? `<br><span class="puce non">${a}</span>` : ''}`)}${td('Délégation', `<a href="#voyages" data-act="trajet" data-id="${esc(t.deleg)}">${esc(ville(t.deleg))}</a>`)}${td('Transport', esc([t.moyen, t.numero].filter(Boolean).join(' ')))}${td('Lieu', esc(t.lieu) + (t.ville ? `<br><span class="doux">${sens === 'arrivee' ? 'de' : 'vers'} ${esc(t.ville)}</span>` : ''))}${td('Personnes', num(t.personnes))}${td('Navette', t.navette ? 'Demandée' : 'Non')}</tr>`; }).join('')}</tbody></table>` : ''}
      ${sans.length ? `<p class="doux">À renseigner</p><div class="rg">${sans.map(d => `<button class="bt clair" data-act="trajet" data-id="${esc(d.id)}">${esc(d.ville)}</button>`).join('')}</div>` : '<p>Toutes les délégations ont répondu.</p>'}</div>`;
  };
  return `<section class="bande pile">${titre('Voyages', 'Heures et lieux d’arrivée et de départ, transport choisi et besoin de navette. Une délégation qui voyage en plusieurs groupes ajoute un trajet par groupe.')}${tab('arrivee', 'Arrivées')}${tab('depart', 'Départs')}</section>`;
};

V.infos = () => `<section class="bande pile">${titre('Infos pratiques')}<img class="photo" src="amphitheatre.jpg" alt="L’amphithéâtre blanc du village, sa piscine et ses terrains de basket, entourés de collines">
  <div class="g3"><div class="carte"><h2>Le village</h2><dl><dt>Site</dt><dd>Sports Village Athitaki</dd><dt>Lieu</dt><dd>Grammatiko, Attique, Grèce</dd><dt>Téléphone</dt><dd><a href="tel:+302107001308">+30 210 700 1308</a></dd><dt>Site web</dt><dd><a href="https://www.sportsvillage.gr/en">sportsvillage.gr</a></dd></dl></div>
  <div class="carte"><h2>En cas d’urgence</h2><p class="gros" style="font-size:56px;color:var(--corail)">112</p><p>Numéro d’urgence européen, valable en Grèce. Prévenez ensuite l’organisation. Le site annonce une infirmerie, avec médecin et infirmières.</p></div>
  <div class="carte"><h2>Venir en car</h2><p>Depuis l’autoroute Athènes-Lamia, le site indique : sortie Agios Stefanos, direction barrage de Marathon, puis à gauche à Kalentzi vers Grammatiko. Il propose un autre itinéraire aux cars, par Marathon et Kato Souli.</p><a href="https://www.sportsvillage.gr/en/plhrofories/odhgies-prosbashs">Itinéraires détaillés</a></div></div>
  <div class="g2"><div class="carte"><h2>Sur place</h2><ul class="points"><li>Terrain en herbe de 50 × 90 m et terrain de foot à 5</li><li>Terrains de basket, beach-volley et tennis, mur d’escalade, gymnase</li><li>Piscine chauffée de 25 × 33 m et petit bassin de 8 × 16 m</li><li>Deux salles à manger de 455 m² chacune</li><li>Petites maisons avec douche et toilettes</li></ul></div>
  <div class="carte"><h2>À préparer avec la classe</h2><ul class="points"><li>Un exposé sur sa ville, pour la soirée culturelle</li><li>Un costume traditionnel pour le défilé</li><li>L’ultimate : lancer, attraper et les règles de base, avant le tournoi du mercredi</li><li>Tenue de sport, chapeau, gourde, crème solaire et maillot de bain</li><li>Une assurance pour tous, élèves et accompagnateurs</li><li>Un enseignant et deux accompagnateurs par classe, selon l’effectif</li></ul></div></div>
  <div class="carte"><h2>Contacts</h2><div class="g4"><p><b>Nathalie Carpentier</b><br>Directrice du premier degré, Lycée franco-hellénique Eugène Delacroix<br>dirprim@lfh.gr</p><p><b>Poli Dora Spyriounis</b><br>Assistante de direction, Lycée franco-hellénique Eugène Delacroix<br>p.spyriounis@lfh.gr</p><p><b>Cédric Deanaz</b><br>Coordonnateur de la ligue sportive ZESE<br>cedric.deanaz@aefe.fr</p><p><b>Lisenn Maret</b><br>Référente sport scolaire de la ZESE<br>lisenn.maret@aefe.fr</p></div></div></section>`;

const manque = d => { const r = []; if (!d.etab) r.push('établissement'); if (!d.resp) r.push('responsable'); if (!d.tel && !d.mail) r.push('contact'); for (const [s, n] of [['arrivee', 'arrivée'], ['depart', 'départ']]) if (!trajets().some(x => x.deleg === d.id && x.sens === s)) r.push(n); return r; };
V.ecole = () => {
  const d = delegs().find(x => x.id === monId());
  if (!d) return `<section class="bande pile">${titre('Mon école')}<div class="g2"><form class="carte" id="form-code"><h2>Entrer avec un code</h2><p>Chaque école reçoit son code de l’organisation. Il ouvre votre fiche d’inscription et votre voyage.</p><label>Code<input id="code" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20" required style="text-transform:uppercase;font-size:22px;font-weight:800"></label><div><button class="bt" type="submit">Ouvrir mon espace</button></div>${S.mode === 'ferme' ? '<p class="doux">Les saisies ouvriront bientôt.</p>' : ''}</form>
    <div class="carte"><h2>Qui voit quoi ?</h2><ul class="points"><li><b>Tout le monde</b> : le programme, les groupes, les villes et les effectifs des classes.</li><li><b>Votre école</b> : vos contacts et vos horaires de voyage, que vous pouvez modifier.</li><li><b>L’organisation</b> : toutes les fiches et tous les voyages.</li></ul></div></div></section>`;
  const m = manque(d), t = trajets().filter(x => x.deleg === d.id), kv = l => `<dl>${l.map(([k, v]) => `<dt>${k}</dt><dd>${v ? esc(v) : '<span class="doux">À compléter</span>'}</dd>`).join('')}</dl>`;
  return `<section class="bande pile">${titre(esc(d.ville), m.length ? `Il reste à compléter : ${m.join(', ')}.` : 'Votre dossier est complet. Merci !', X.role === 'ecole' ? '<button class="bt clair" data-act="sortie">Fermer cet espace</button>' : '')}
    <div class="g2"><div class="carte"><h2>Notre fiche</h2>${kv([['École', d.etab], ['Direction', d.direction], ['Responsable', d.resp], ['Courriel', d.mail], ['Téléphone', d.tel], ['Adultes', d.acc], ['Repas adaptés', d.regimes || 'Aucun signalé']])}
      <ul class="poule">${d.classes.map(c => `<li style="grid-template-columns:minmax(0,1fr) auto"><span>${esc(c.nom)}${c.attente ? ' <span class="puce att">en attente</span>' : ''}</span><b>${num(c.n)} élèves</b></li>`).join('')}</ul><div><button class="bt" data-act="deleg" data-id="${esc(d.id)}">Modifier la fiche</button></div></div>
    <div class="carte"><h2>Notre voyage</h2>${[['arrivee', 'Arrivée'], ['depart', 'Départ']].map(([s, n]) => { const l = t.filter(x => x.sens === s); return `<h3>${n}</h3>${l.length ? l.map(x => `<p><b>${esc(dateFr(x.date))}, ${esc(fr(x.heure))}</b><br>${esc([x.moyen, x.numero].filter(Boolean).join(' '))}, ${esc(x.lieu)}<br>${pl(num(x.personnes), 'personne')}${x.navette ? ', navette demandée' : ''}${alerte(x) ? `<br><span class="puce non">${alerte(x)}</span>` : ''}</p>`).join('') : '<p class="doux">À renseigner</p>'}`; }).join('')}<div><button class="bt" data-act="trajet" data-id="${esc(d.id)}">${t.length ? 'Modifier' : 'Renseigner'} le voyage</button></div></div></div>
    <div class="carte"><h2>Nos ateliers</h2>${classes().filter(c => c.deleg === d.id).map(c => `<div class="rg entre"><b>${esc(c.nom)}</b><button class="bt clair" data-act="ma-semaine" data-id="${esc(c.id)}">Voir la semaine de cette classe</button></div>`).join('') || '<p>Les groupes apparaîtront quand une classe sera confirmée.</p>'}</div></section>`;
};
V.organisation = () => {
  const o = S.reglages.orga || {}, conv = num(o.convention), trancher = Array.isArray(o.trancher) ? o.trancher : [];
  const t = total(false), a = total(true), l = delegs();
  const barre = (n, nom, coul) => `<div class="rg entre"><span>${nom}</span><b>${n}</b></div><div style="background:var(--pale);border-radius:9px;height:18px;overflow:hidden"><div style="width:${Math.min(100, n / Math.max(a.t, conv) * 100)}%;height:100%;background:${coul}"></div></div>`;
  const codes = X.codes.length ? `<ul class="points">${l.map(d => { const c = X.codes.find(x => x.id === d.id); return c ? `<li class="rg entre"><span><b>${esc(d.ville)}</b><br>${c.actif ? `<span class="num">${esc(c.code)}</span>` : 'Code bloqué'}</span>${c.actif ? `<button class="bt clair" data-act="invitation" data-id="${esc(d.id)}">Copier le message</button>` : ''}</li>` : ''; }).join('')}</ul>` : '<p>Les codes seront créés à l’installation du programme Google, puis affichés ici avec un message prêt à envoyer à chaque école.</p>';
  return `<section class="bande pile">${titre('Organisation', 'Ce qui manque, ce qui reste à décider et les listes à emporter.', X.code ? '<button class="bt clair" data-act="sortie">Fermer cet espace</button>' : '')}
  <div class="g2"><div class="carte"><h2>Codes des écoles</h2>${codes}</div><div class="carte"><h2>Voir comme une école</h2><p>Affiche l’application telle que l’école la verra avec son code. Ce que vous y enregistrez est réel.</p><label>Afficher pour<select id="apercu"><option value="public">Un visiteur sans code</option>${l.map(d => `<option value="${esc(d.id)}">${esc(d.ville)}</option>`).join('')}</select></label><div><button class="bt" data-act="apercu">Voir cet écran</button></div></div></div>
  <div class="g2"><div class="carte"><h2>Participants et convention</h2>${barre(t.t, 'Confirmés', '#6d8b3c')}${conv ? barre(conv, 'Base proposée pour la convention', '#0b5fa5') : ''}${a.t > t.t ? barre(a.t, 'Avec les classes en attente', '#d23c17') : ''}<p>${!conv ? '' : a.t > conv ? `Si les classes en attente confirment, on dépasse la base de ${a.t - conv} personnes, en comptant 3 accompagnateurs par classe. Istanbul n’est pas compté tant que son effectif est inconnu.` : 'La base de la convention couvre toutes les classes.'}</p></div>
  <div class="carte"><h2>Listes à emporter</h2><p>Fichiers lisibles dans Excel ou Google Sheets.</p>${[['delegations', 'Délégations et classes'], ['voyages', 'Arrivées et départs'], ['groupes', 'Rotations par classe'], ['equipes', 'Équipes des deux tournois']].map(([k, n]) => `<div class="rg entre"><span>${n}</span><span class="rg"><button class="bt" data-act="csv" data-i="${k}">Télécharger</button><button class="bt clair" data-act="copie" data-i="${k}">Copier</button></span></div>`).join('')}</div></div>
  <div class="g2"><div class="carte"><h2>Dossiers à compléter</h2><ul class="points">${l.map(d => { const m = manque(d); return `<li class="rg entre"><span style="flex:1 1 200px"><b>${esc(d.ville)}</b><br>${m.length ? `<span class="doux">Manque : ${m.join(', ')}</span>` : 'Complet'}</span>${m.length ? `<button class="bt clair" data-act="deleg" data-id="${esc(d.id)}">Ouvrir</button>` : '<span class="puce ok">Complet</span>'}</li>`; }).join('')}</ul></div>
  <div class="carte"><h2>À trancher ensemble</h2><ul class="points">${trancher.map(x => `<li><b>${esc(x.titre)}</b><br>${esc(x.texte)}</li>`).join('') || '<li>Rien en attente.</li>'}</ul></div></div></section>`;
};

/* ---------- Fenêtres de saisie : E.b = brouillon en cours ---------- */
const lire = (o, p) => p.split('.').reduce((x, k) => x?.[k], o);
const ecrire = (o, p, v) => { const k = p.split('.'), z = k.pop(); k.reduce((x, y) => x[y], o)[z] = v; };
const ch = (p, nom, attr = '', cl = '') => `<label class="${cl}">${nom}<input id="b-${p}" data-b="${p}" value="${esc(lire(E.b.v, p))}" ${attr}></label>`;
const sel = (p, nom, l) => { const v = lire(E.b.v, p); return `<label>${nom}<select id="b-${p}" data-b="${p}">${(v && !l.includes(v) ? [v, ...l] : l).map(x => `<option ${x === v ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>`; };
const coche = (p, nom) => `<label class="case"><input type="checkbox" id="b-${p}" data-b="${p}" ${lire(E.b.v, p) ? 'checked' : ''}>${nom}</label>`;
const pied = (x = '') => `<div class="rg pied"><button class="bt" type="submit">Enregistrer</button><button class="bt clair" type="button" data-act="fermer">Annuler</button>${x}</div>`;
const F = {
  deleg: v => `<h2 id="f-titre">${v.ville ? esc(v.ville) : 'Inscrire une délégation'}</h2><div class="champs">${role() === 'orga' ? ch('ville', 'Ville', 'required maxlength="60"') + ch('pays', 'Pays', 'required maxlength="60"') : ''}${ch('etab', 'École ou établissement', 'maxlength="120"', 'large')}${ch('direction', 'Direction', 'maxlength="80"')}${ch('resp', 'Enseignant responsable', 'maxlength="80"')}${ch('mail', 'Courriel', 'type="email" maxlength="120"')}${ch('tel', 'Téléphone', 'type="tel" maxlength="40"')}${ch('acc', 'Nombre d’accompagnateurs', 'type="number" min="0" max="60" required')}${ch('regimes', 'Repas adaptés (nombre et type)', 'maxlength="160"')}</div>
    <fieldset><legend>Classes</legend>${v.classes.map((c, i) => `<div class="ligne">${ch(`classes.${i}.nom`, 'Classe', 'required maxlength="40" placeholder="CM2 A"')}${ch(`classes.${i}.n`, 'Élèves', 'type="number" min="1" max="50" required')}${coche(`classes.${i}.attente`, 'En attente de confirmation')}<button class="bt clair" type="button" data-act="cl-moins" data-i="${i}">Retirer</button></div>`).join('')}<div><button class="bt clair" type="button" data-act="cl-plus">Ajouter une classe</button></div></fieldset>
    ${ch('note', 'Remarque', 'maxlength="300"')}<p class="petit doux">N’indiquez ni nom d’élève ni information de santé.</p>${pied(E.b.neuf || role() !== 'orga' ? '' : `<button class="bt ${E.b.sur ? 'rouge' : 'clair'}" type="button" data-act="deleg-suppr">${E.b.sur ? 'Confirmer le retrait' : 'Retirer la délégation'}</button>`)}`,
  trajet: v => `<h2 id="f-titre">Voyage de ${esc(ville(E.b.id))}</h2>${[['arrivee', 'Arrivée en Grèce'], ['depart', 'Départ de Grèce']].map(([s, n]) => `<fieldset><legend>${n}</legend>${v.list.map((t, i) => t.sens !== s ? '' : `<div class="pile" style="gap:12px"><div class="champs">${ch(`list.${i}.date`, 'Date', 'type="date" min="2027-05-13" max="2027-05-26" required')}${ch(`list.${i}.heure`, s === 'arrivee' ? 'Heure d’arrivée (heure grecque)' : 'Heure de départ (heure grecque)', 'type="time" required')}${sel(`list.${i}.moyen`, 'Mode de transport', MOYENS)}${ch(`list.${i}.numero`, 'N° de vol, de ferry ou compagnie', 'maxlength="60"')}${sel(`list.${i}.lieu`, s === 'arrivee' ? 'Lieu d’arrivée' : 'Lieu de départ', LIEUX)}${ch(`list.${i}.ville`, s === 'arrivee' ? 'En provenance de' : 'À destination de', 'maxlength="60"')}${ch(`list.${i}.personnes`, 'Nombre de personnes', 'type="number" min="1" max="200" required')}${ch(`list.${i}.contact`, 'Contact pendant le trajet (nom et téléphone)', 'maxlength="100"')}${ch(`list.${i}.remarque`, 'Remarque', 'maxlength="200"', 'large')}</div><div class="rg entre">${coche(`list.${i}.navette`, 'Navette souhaitée')}<button class="bt clair" type="button" data-act="tr-moins" data-i="${i}">Retirer ce trajet</button></div></div>`).join('')}<div><button class="bt clair" type="button" data-act="tr-plus" data-i="${s}">Ajouter un trajet</button></div></fieldset>`).join('')}${pied()}`,
  jour: v => `<h2 id="f-titre">${esc(v.nom)} : modifier la journée</h2>${ch('titre', 'Titre de la journée', 'maxlength="80"')}${v.items.map((t, i) => `<fieldset><div class="champs">${ch(`items.${i}.h`, 'Début', 'type="time" required')}${ch(`items.${i}.f`, 'Fin', 'type="time" required')}${ch(`items.${i}.t`, 'Activité', 'required maxlength="90"')}${ch(`items.${i}.l`, 'Lieu', 'maxlength="80"')}${ch(`items.${i}.d`, 'Précision', 'maxlength="240"', 'large')}</div>${t.rot === undefined ? `<div><button class="bt clair" type="button" data-act="it-moins" data-i="${i}">Retirer</button></div>` : '<p class="petit doux">Deux ateliers de 50 minutes, avec 10 minutes entre les deux.</p>'}</fieldset>`).join('')}<div><button class="bt clair" type="button" data-act="it-plus">Ajouter un moment</button></div>${pied()}`,
  classe: v => { const c = classes().find(x => x.id === E.b.id), p = plan(), code = p.par[c.id][E.bloc], autres = classes().filter(x => x.id !== c.id && p.par[x.id]); return `<h2 id="f-titre">${esc(nomC(c))}, ${pl(c.n, 'élève')}</h2><p>Rotation ${E.bloc + 1} : groupe ${GROUPES[code]}. Ces deux changements gardent les huit ateliers pour tout le monde.</p>
    <fieldset><legend>Changer de groupe</legend><p>Mêmes ateliers, dans l’ordre inverse, avec le groupe ${GROUPES[code ^ 1]}, qui compte ${pl(somme(groupesRot(E.bloc)[code ^ 1]), 'élève')}.</p><div><button class="bt" type="button" data-act="cl-bascule">Passer dans le groupe ${GROUPES[code ^ 1]}</button></div></fieldset>
    <fieldset><legend>Échanger toute la semaine</legend>${autres.length ? `<label>Avec<select id="b-avec" data-b="avec">${autres.map(x => `<option value="${esc(x.id)}" ${x.id === v.avec ? 'selected' : ''}>${esc(nomC(x))}, ${x.n} élèves</option>`).join('')}</select></label><div><button class="bt" type="button" data-act="cl-echange">Échanger les parcours</button></div>` : ''}</fieldset><div><button class="bt clair" type="button" data-act="fermer">Fermer</button></div>`; }
};
function ouvrir(type, id, v, plus) { E.b = { type, id, v: JSON.parse(JSON.stringify(v)), ...plus }; dessiner(); photo(); }
function dessiner() { const f = $('#fenetre'), y = f.scrollTop; f.innerHTML = `<form id="f">${F[E.b.type](E.b.v)}</form>`; if (!f.open) f.showModal(); f.scrollTop = y; }
function fermer() { E.b = null; $('#fenetre').close(); photo(); }
const trajetVide = (sens, id) => { const d = delegs().find(x => x.id === id), grec = d?.pays === 'Grèce'; return { sens, date: sens === 'arrivee' ? DEBUT : FIN, heure: '', moyen: grec ? 'Car' : 'Avion', numero: '', lieu: grec ? LIEUX[4] : LIEUX[0], ville: d?.ville === 'Chypre' ? '' : d?.ville || '', personnes: eleves(d) + num(d.acc) || '', contact: '', remarque: '', navette: !grec }; };

/* ---------- Actions ---------- */
let tt; function toast(m) { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 3200); }
const majPlan = (x, m) => garder('reglages', 'plan', { ...plan(), ...x }, m);
function brasser(extra = {}) { // garde le meilleur de quatre essais
  const p = { ...plan(), ...extra }, cl = classes(p.attente), g0 = (Date.now() % 1e6) * 10; let m = null;
  if (cl.length < 2) return toast('Il faut au moins deux classes');
  toast('La chouette compose les groupes…');
  setTimeout(() => { for (let i = 0; i < 4; i++) { const par = composerRotations(cl, p.cap, g0 + i), c = coutRotations(cl, cl.map(x => par[x.id]), p.cap); if (!m || c < m.c) m = { c, par, g: g0 + i }; } majPlan({ ...extra, par: m.par, graine: m.g, gp: g0 + 5, gu: g0 + 6 }, 'Nouveau brassage enregistré'); }, 60);
}
const A = {
  mot() { iMot++; $('#mot').innerHTML = mot(); const c = $('#chouette'); c?.classList.remove('saut'); void c?.getBoundingClientRect(); c?.classList.add('saut'); },
  jour(d) { E.jour = +d.i; rendre(); }, bloc(d) { E.bloc = +d.i; rendre(); }, onglet(d) { E.onglet = d.i; rendre(); },
  'voir-rot'(d) { E.onglet = 'rotations'; E.bloc = +d.i; location.hash = 'groupes'; }, 'voir-tournoi'(d) { E.onglet = d.i; location.hash = 'groupes'; },
  brasser() { brasser(); }, plus() { E.b = null; const f = $('#fenetre'); f.innerHTML = `<form><h2 id="f-titre">Menu</h2>${Object.entries(PAGES).filter(([k]) => visibles().includes(k) && !onglets().includes(k)).map(([k, [n, i]]) => `<a class="bt clair" style="justify-content:flex-start" href="#${k}" data-act="fermer-lien">${ic(i)}${n}</a>`).join('')}<button class="bt" type="button" data-act="fermer">Fermer</button></form>`; f.showModal(); },
  fermer, 'fermer-lien': fermer,
  deleg(d) { const x = delegs().find(y => y.id === d.id); ouvrir('deleg', d.id, x); },
  'deleg-ajout'() { ouvrir('deleg', 'd' + Date.now().toString(36), { ville: '', pays: '', etab: '', acc: 3, classes: [{ id: 'c' + Date.now().toString(36), nom: '', n: '', attente: false }] }, { neuf: true }); },
  'cl-plus'() { E.b.v.classes.push({ id: 'c' + Date.now().toString(36), nom: '', n: '', attente: false }); dessiner(); }, 'cl-moins'(d) { E.b.v.classes.splice(+d.i, 1); dessiner(); },
  async 'deleg-suppr'() { if (!E.b.sur) { E.b.sur = true; return dessiner(); } if (await garder('delegations', E.b.id, { ...E.b.v, supprime: true }, 'Délégation retirée')) fermer(); },
  trajet(d) { const l = S.trajets[d.id]?.list; ouvrir('trajet', d.id, { list: l?.length ? l : [trajetVide('arrivee', d.id), trajetVide('depart', d.id)] }); },
  'tr-plus'(d) { E.b.v.list.push(trajetVide(d.i, E.b.id)); dessiner(); }, 'tr-moins'(d) { E.b.v.list.splice(+d.i, 1); dessiner(); },
  'prog-modif'() { ouvrir('jour', E.jour, programme()[E.jour]); }, 'it-plus'() { E.b.v.items.push({ h: '', f: '', t: '', l: '', d: '', type: 'vie' }); dessiner(); }, 'it-moins'(d) { E.b.v.items.splice(+d.i, 1); dessiner(); },
  classe(d) { const a = classes().find(x => x.id !== d.id && plan().par[x.id]); ouvrir('classe', d.id, { avec: a?.id }); },
  async 'cl-bascule'() { const p = JSON.parse(JSON.stringify(plan().par)); p[E.b.id][E.bloc] ^= 1; if (await majPlan({ par: p }, 'Groupe changé')) fermer(); },
  async 'cl-echange'() { const p = { ...plan().par }, a = E.b.id, b = E.b.v.avec; [p[a], p[b]] = [p[b], p[a]]; if (await majPlan({ par: p }, 'Parcours échangés')) fermer(); },
  apercu() { E.apercu = $('#apercu').value; menus(); location.hash = E.apercu === 'public' ? 'accueil' : 'ecole'; }, 'apercu-fin'() { E.apercu = ''; menus(); location.hash = 'organisation'; aller(); }, sortie,
  'ma-semaine'(d) { E.moi = d.id; loc.set('moi', d.id); location.hash = 'programme'; },
  async invitation(d) { const c = X.codes.find(x => x.id === d.id), t = `Bonjour,\n\nVoici l'accès de votre école à l'application des CM' en Jeux 2027 : ${location.href.split('#')[0]}#ecole\n\nVotre code : ${c.code}\n\nMerci de vérifier vos classes et vos effectifs, puis d'indiquer vos horaires et lieux d'arrivée et de départ, le transport choisi et votre besoin de navette. Vous pourrez modifier ces informations à tout moment avec le même code. Merci de ne le transmettre qu'aux personnes qui préparent le voyage.\n\nBien cordialement,\nL'organisation des CM' en Jeux`; try { await navigator.clipboard.writeText(t); toast('Message copié'); } catch (e) { toast('Copie refusée par le navigateur'); } },
  csv: d => sortir(d.i, false), copie: d => sortir(d.i, true)
};
async function envoyer() {
  const { type, id, v } = E.b; let ok;
  if (type === 'deleg') { v.acc = num(v.acc); v.classes.forEach(c => c.n = num(c.n)); delete v.id; ok = await garder('delegations', id, v, 'Délégation enregistrée'); }
  if (type === 'trajet') { v.list.forEach(t => t.personnes = num(t.personnes)); ok = await garder('trajets', id, v, 'Voyage enregistré'); }
  if (type === 'jour') { v.items.sort((a, b) => a.h.localeCompare(b.h)); ok = await garder('reglages', 'programme', { jours: programme().map((j, i) => i === +id ? v : j) }, 'Journée enregistrée'); }
  if (ok) fermer();
}
function tableau(k) {
  const L = [];
  if (k === 'delegations') { L.push(['Ville', 'Pays', 'Établissement', 'Classe', 'Élèves', 'Statut', 'Accompagnateurs (délégation)', 'Responsable', 'Courriel', 'Téléphone', 'Repas adaptés', 'Remarque']); delegs().forEach(d => (d.classes.length ? d.classes : [{ nom: '', n: '', attente: true }]).forEach(c => L.push([d.ville, d.pays, d.etab, c.nom, c.n, c.attente ? 'En attente' : 'Confirmée', d.acc, d.resp, d.mail, d.tel, d.regimes, d.note]))); }
  if (k === 'voyages') { L.push(['Sens', 'Délégation', 'Date', 'Heure', 'Transport', 'Numéro', 'Lieu', 'Provenance ou destination', 'Personnes', 'Navette', 'Contact', 'Remarque']); trajets().sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure)).forEach(t => L.push([t.sens === 'arrivee' ? 'Arrivée' : 'Départ', ville(t.deleg), t.date, t.heure, t.moyen, t.numero, t.lieu, t.ville, t.personnes, t.navette ? 'Oui' : 'Non', t.contact, t.remarque])); }
  if (k === 'groupes') { L.push(['Classe', 'Élèves', ...[0, 1, 2, 3].flatMap(b => [`Groupe ${quandRot(b)}`, 'Atelier 1', 'Atelier 2', 'Avec'])]); const g = [0, 1, 2, 3].map(groupesRot); classes().forEach(c => { const p = plan().par[c.id]; L.push([nomC(c), c.n, ...(p ? p.flatMap((v, b) => [GROUPES[v], atelier(v, 0).nom, atelier(v, 1).nom, g[b][v].filter(x => x.id !== c.id).map(nomC).join(' + ')]) : [])]); }); }
  if (k === 'equipes') { const par = Object.fromEntries(classes().map(x => [x.id, x])); L.push(['Tournoi', 'Poule', 'Équipe', 'Élèves', 'Noyau 1', 'Noyau 2']); for (const t in TOURNOIS) tournoi(t).forEach((p, i) => p.forEach((e, j) => L.push([TOURNOIS[t].nom, POULES[i], j + 1, e[0].n + e[1].n, ...e.map(x => `${x.n} de ${nomC(par[x.id])}`)]))); }
  return L.map(l => l.map(v => { v = String(v ?? '').replace(/[\t\r\n]+/g, ' '); return /^[=@]|^[+-](?![\d\s().-]*$)/.test(v) ? "'" + v : v; }));
}
async function sortir(k, copie) {
  const l = tableau(k), nom = `CM-en-Jeux-2027_${k}.csv`, csv = '\ufeff' + l.map(x => x.map(v => `"${v.replace(/"/g, '""')}"`).join(';')).join('\r\n');
  try {
    if (copie) { await navigator.clipboard.writeText(l.map(x => x.join('\t')).join('\n')); return toast('Liste copiée, à coller dans un tableur'); }
    if (window.claude?.use) { const dl = await window.claude.use('downloads'); if (!dl) return toast('Téléchargement indisponible ici : utilisez Copier'); await dl.save({ filename: nom, data: new Blob([csv], { type: 'text/csv' }) }); }
    else { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = nom; a.click(); }
  } catch (e) { toast(copie ? 'Copie refusée par le navigateur' : 'Téléchargement annulé'); }
}

document.addEventListener('click', e => { const t = e.target.closest('[data-act]'); if (!t) return; if (t.dataset.act === 'trajet') e.preventDefault(); A[t.dataset.act]?.(t.dataset); photo(); });
document.addEventListener('keydown', e => { if (e.target.id === 'chouette' && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); A.mot(); } });
document.addEventListener('submit', e => { e.preventDefault(); if (e.target.id === 'form-code') entrer(); else if (E.b) envoyer(); });
document.addEventListener('input', e => { const p = e.target.dataset?.b; if (p && E.b) { ecrire(E.b.v, p, e.target.type === 'checkbox' ? e.target.checked : e.target.value); photo(); } });
document.addEventListener('change', e => {
  const k = e.target.dataset?.ch, v = e.target.value; if (!k) return;
  if (k === 'moi') { E.moi = v; loc.set('moi', v); rendre(); toast(v ? 'Classe choisie' : 'Toutes les classes'); }
  if (k === 'parPoule') majPlan({ parPoule: +v }, 'Poules recomposées');
  if (k === 'cap') { const n = Math.min(80, Math.max(20, num(v) || 50)); brasser({ cap: n }); }
  if (k === 'attente') brasser({ attente: e.target.checked });
});
$('#fenetre').addEventListener('cancel', e => { e.preventDefault(); fermer(); });

/* ---------- Le décor ---------- */
function scene() {
  const maison = (x, y, l, h) => `<path fill="var(--mur)" d="M${x} ${y}h${l}v${h}h-${l}z"/><path fill="var(--ombre)" d="M${x + l * .72} ${y}h${l * .28}v${h}h-${l * .28}z"/><path fill="var(--eau2)" d="M${x + l * .2} ${y + h * .35}h${l * .2}v${h * .3}h-${l * .2}z"/>`;
  const dome = (x, y, r) => `<path fill="#0b6fb8" d="M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0z"/><path fill="#0a4f8a" d="M${x + r * .3} ${y - r * .95}a${r} ${r} 0 0 1 ${r * .7} ${r * .95}h-${r * .5}z"/><path stroke="var(--mur)" stroke-width="3" d="M${x} ${y - r}v-14M${x - 5} ${y - r - 9}h10"/>`;
  const olivier = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="#6b4a2b" d="M-6 0C-2-20-12-30-4-48l8 2c-4 16 8 28 6 46z"/><path fill="var(--olive2)" d="M-44-54c-4-24 18-34 30-30 8-18 38-16 42 2 20 0 26 26 8 36-20 12-68 12-80-8z"/><path fill="var(--olive)" d="M-40-60c0-20 18-26 28-22 8-14 30-12 32 2-20-4-30 8-34 16-10-4-20-2-26 4z"/></g>`;
  const rayons = Array.from({ length: 16 }, (_, i) => `<path d="M0-104l9 -0 -9-38-9 38z" transform="rotate(${i * 22.5})"/>`).join('');
  const colonnes = Array.from({ length: 7 }, (_, i) => `<path fill="var(--mur)" d="M${i * 25} 0h13v62h-13z"/><path fill="var(--ombre)" d="M${i * 25 + 9} 0h4v62h-4z"/>`).join('');
  /* Athlètes dessinés comme des pictogrammes : une tête et des membres en traits épais, pieds en (0, 0). */
  const athlete = (x, y, s, c, tete, traits, plus = '') => `<g transform="translate(${x} ${y}) scale(${s})"><g class="athlete"><circle cx="${tete[0]}" cy="${tete[1]}" r="14" fill="${c}"/><path d="${traits}" fill="none" stroke="${c}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>${plus}</g></g>`;
  const course = 'M6-96L-4-58M6-94L30-78 46-98M4-94L-20-86-32-62M-4-58L26-48 20-12M-4-58L-16-28-48-24';
  return `<svg viewBox="0 0 1200 430" preserveAspectRatio="xMidYMax slice" aria-label="Un temple sur une colline, un village blanc et la mer">
  <g transform="translate(600 205) scale(.92)" fill="var(--astre)"><circle r="92"/>${rayons}</g>
  <path fill="var(--mont)" opacity=".6" d="M0 260C90 190 170 200 250 235 330 180 420 200 520 262H0zM700 262c70-60 150-50 210-20 90-60 190-40 290 10v10z"/>
  <path fill="var(--eau1)" d="M0 255h1200v175H0z"/><g class="vague" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"><path d="M430 285q14-9 28 0t28 0M560 305q14-9 28 0t28 0 28 0M700 280q14-9 28 0t28 0M480 335q14-9 28 0t28 0M650 345q14-9 28 0t28 0"/></g>
  <g transform="translate(545 264) scale(.7)"><path fill="#fff" d="M0-44v40h-30zM5-50v46h30z"/><path fill="#d23c17" d="M-36 0h76l-12 14h-50z"/></g>
  <path fill="var(--olive)" d="M0 430V300C60 230 150 205 240 208c90 2 150 60 230 222z"/><path fill="var(--olive2)" d="M300 220c70 30 120 100 170 210H380c-10-90-40-160-80-210z"/>
  <g transform="translate(130 138)"><path fill="var(--mur)" d="M-14-6h192l-96-42z"/><path fill="var(--ombre)" d="M10-10h144L82-40zM-14-6h192v8h-192z"/>${colonnes}<path fill="var(--mur)" d="M-16 62h196v8H-16zM-24 70h212v9H-24z"/><path fill="var(--ombre)" d="M-24 77h212v5H-24z"/></g>
  <path fill="var(--mont)" d="M720 430c20-110 110-190 230-200 110-10 190 20 250 60v140z"/>
  ${maison(800, 318, 74, 70)}${maison(868, 270, 84, 84)}${maison(946, 226, 78, 90)}${maison(1018, 262, 90, 92)}${maison(1100, 236, 110, 110)}${maison(910, 340, 100, 90)}${maison(1040, 346, 120, 84)}${dome(910, 270, 34)}${dome(985, 226, 28)}${dome(1100, 346, 40)}
  <path fill="#d8347a" d="M806 392c10-26 40-34 58-18 20-18 50-4 48 20zM1006 392c8-20 30-26 44-12 16-10 36 2 34 18z"/>
  ${olivier(66, 372, 1.15)}${olivier(330, 352, .9)}${olivier(850, 398, .95)}
  <g transform="translate(455 292)"><path fill="var(--mur)" d="M-30 58h60v110h-60zM-42 40h84v18h-84z"/><path fill="var(--ombre)" d="M14 58h16v110H14zM-42 52h84v6h-84z"/><path stroke="var(--ombre)" stroke-width="3" d="M-16 62v110M0 62v110"/>
  <g id="chouette" role="button" tabindex="0" aria-label="Demander un mot grec à la chouette" data-act="mot"><path fill="#8a5a2b" d="M-38-24c-4-34 6-46 4-60 12 8 22 8 34 8s22 0 34-8c-2 14 8 26 4 60 0 44-14 66-38 66s-38-22-38-66z"/><path fill="#f3dcae" d="M-20 0c0-14 40-14 40 0 0 24-8 36-20 36S-20 24-20 0z"/><path fill="#6b431d" d="M-38-24c-2 40 4 56 14 62-2-24-6-40-14-62zM38-24c2 40-4 56-14 62 2-24 6-40 14-62z"/><circle cx="-16" cy="-34" r="17" fill="#fff"/><circle cx="16" cy="-34" r="17" fill="#fff"/><circle cx="-14" cy="-33" r="8" fill="#12305a"/><circle cx="14" cy="-33" r="8" fill="#12305a"/><path fill="#ffb300" d="M-6-24H6L0-12zM-18 38h12v6h-12zM6 38h12v6H6z"/><g fill="#7fa03f"><path d="M-36-62q4-14 18-14-2 14-18 14zM-20-70q8-12 20-8-6 12-20 8zM36-62q-4-14-18-14 2 14 18 14zM20-70q-8-12-20-8 6 12 20 8z"/></g></g></g>
  <path fill="#d8330c" d="M0 392q300-34 600-14t600-8v60H0z"/><path fill="none" stroke="#fff" stroke-opacity=".85" stroke-width="3" d="M0 407q300-34 600-14t600-8M0 424q300-34 600-14t600-8"/>
  ${athlete(618, 398, .96, '#0b1f4d', [16, -120], course)}${athlete(745, 372, 1.02, '#fff', [0, -132], 'M0-110L-6-68M0-106L22-128 40-154M0-106L-24-94-38-112M-6-68L16-48 2-22M-6-68L-32-54-54-68', '<ellipse cx="50" cy="-166" rx="26" ry="8" fill="#ffc21f" transform="rotate(-14 50 -166)"/>')}${athlete(1010, 400, 1.02, '#ffc21f', [16, -120], course, '<circle cx="54" cy="-104" r="13" fill="#fff"/>')}${athlete(225, 402, 1, '#fff', [16, -120], course)}</svg>`;
}

/* ---------- Navigation ---------- */
function rendre() {
  if (!visibles().includes(E.page)) E.page = 'accueil';
  const f = document.activeElement?.id, code = $('#code')?.value, x = window.scrollX, y = window.scrollY, s = [...document.querySelectorAll('.choix')].map(e => e.scrollLeft);
  $('#vue').innerHTML = (X.role === 'orga' && E.apercu ? `<div class="apercu"><span>Aperçu : ${E.apercu === 'public' ? 'visiteur sans code' : esc(ville(E.apercu))}</span><button class="bt or" data-act="apercu-fin">Revenir à l’organisation</button></div>` : '') + V[E.page]();
  if (code && $('#code')) $('#code').value = code;
  document.querySelectorAll('.choix').forEach((e, i) => e.scrollLeft = s[i] || 0);
  document.querySelectorAll('#menu a,#onglets a').forEach(a => a.hash.slice(1) === E.page ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  if (f && !$('#fenetre').open) document.getElementById(f)?.focus({ preventScroll: true }); window.scrollTo(x, y); photo();
}
function aller() { const p = location.hash.slice(1); E.page = PAGES[p] ? p : 'accueil'; rendre(); window.scrollTo(0, 0); const v = $('#vue'); v.classList.remove('entree'); void v.offsetWidth; v.classList.add('entree'); clearTimeout(aller.t); aller.t = setTimeout(() => v.classList.remove('entree'), 500); }
function photo() { window.claude?.hot?.snapshot?.(() => ({ E })); }
function menus() {
  $('#menu').innerHTML = visibles().filter(k => k !== 'accueil').map(k => `<a href="#${k}">${PAGES[k][0]}</a>`).join('');
  $('#onglets').innerHTML = onglets().map(k => `<a href="#${k}">${ic(PAGES[k][1])}${PAGES[k][0]}</a>`).join('') + `<button data-act="plus">${ic('plus')}Plus</button>`;
}
function demarrer(d) {
  if (window.claude?.use) X.role = 'orga';
  menus();
  E.moi = loc.get('moi', ''); const n = new Date(), iso = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}-${String(n.getDate()).padStart(2, '0')}`; E.jour = Math.max(0, PROGRAMME.findIndex(j => j.date === iso));
  if (d?.E) Object.assign(E, d.E);
  window.addEventListener('hashchange', aller); etat(); aller(); if (E.b) dessiner(); connecter();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) rafraichir(); }); setInterval(() => { if (!document.hidden) rafraichir(); }, 3e5);
  if (!window.claude?.use && location.protocol === 'https:') { // site public : installable et consultable hors ligne
    const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.append(l); navigator.serviceWorker?.register('sw.js').catch(() => {});
  }
}
if (window.claude?.hot?.ready) window.claude.hot.ready(demarrer); else demarrer(window.claude?.hot?.data);
