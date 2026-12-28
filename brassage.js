/* Calcul des groupes. Aucune dépendance à la page : ces fonctions se testent seules.
   Une classe = { id, deleg, n }. */

function hasard(graine) { // suite pseudo-aléatoire reproductible
  let a = graine >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/* ---------- Rotations ----------
   4 rotations d'une demi-journée, 4 duos d'ateliers, 2 groupes par duo qui échangent à mi-temps.
   Parcours d'une classe : 4 valeurs, une par rotation, de 0 à 7 = duo × 2 + groupe.
   Chaque classe passe une fois dans chaque duo, donc une fois dans chacun des 8 ateliers. */
function coutRotations(cl, par, cap) {
  const n = cl.length, moy = cl.reduce((s, c) => s + c.n, 0) / 8, vus = {}, seul = new Array(n).fill(0);
  let cout = 0;
  for (let b = 0; b < 4; b++) {
    const g = [[], [], [], [], [], [], [], []];
    for (let i = 0; i < n; i++) g[par[i][b]].push(i);
    for (const m of g) {
      const t = m.reduce((s, i) => s + cl[i].n, 0);
      if (!m.length) cout += 60;
      if (m.length === 1) seul[m[0]]++;
      if (t > cap) cout += 300 + 40 * (t - cap);
      cout += (t - moy) * (t - moy) * .03;
      for (let x = 0; x < m.length; x++) for (let y = x + 1; y < m.length; y++) {
        if (cl[m[x]].deleg === cl[m[y]].deleg) cout += 400;
        const k = m[x] * 100 + m[y]; vus[k] = (vus[k] || 0) + 1; if (vus[k] > 1) cout += 60;
        const v = 'v' + [cl[m[x]].deleg, cl[m[y]].deleg].sort(); vus[v] = (vus[v] || 0) + 1; cout += vus[v] * .5;
      }
    }
  }
  for (const s of seul) if (s > 1) cout += 50 * (s - 1);
  return cout;
}
function composerRotations(cl, cap, graine) {
  const r = hasard(graine), n = cl.length; if (!n) return {};
  const melange = () => { const a = [0, 1, 2, 3]; for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a.map(d => d * 2 + (r() < .5 ? 0 : 1)); };
  let par = cl.map(melange), c = coutRotations(cl, par, cap), best = par.map(p => p.slice()), bc = c;
  const N = 45000;
  for (let k = 0; k < N; k++) {
    const T = 60 * Math.pow(.004, k / N), i = Math.floor(r() * n), old = par[i].slice(), x = r(); let j = -1, oldj;
    if (x < .45) par[i][Math.floor(r() * 4)] ^= 1;
    else if (x < .8) { const a = Math.floor(r() * 4), b = (a + 1 + Math.floor(r() * 3)) % 4; [par[i][a], par[i][b]] = [par[i][b], par[i][a]]; }
    else { j = Math.floor(r() * n); oldj = par[j]; par[j] = old.slice(); par[i] = oldj.slice(); }
    const d = coutRotations(cl, par, cap);
    if (d <= c || r() < Math.exp((c - d) / T)) { c = d; if (c < bc) { bc = c; best = par.map(p => p.slice()); } }
    else { par[i] = old; if (j >= 0 && j !== i) par[j] = oldj; }
  }
  return Object.fromEntries(cl.map((x, i) => [x.id, best[i]]));
}

/* ---------- Tournois ----------
   Chaque classe est découpée en petits noyaux de 3 ou 4 élèves ; une équipe réunit deux noyaux de villes différentes.
   « eviter » : paires de classes déjà réunies dans un autre tournoi. */
const EQUIPE_MAX = 8; // six joueurs et deux remplaçants
function composerTournoi(cl, nbPoules, parPoule, graine, eviter) {
  const r = hasard(graine), T = nbPoules * parPoule, N = cl.reduce((s, c) => s + c.n, 0), K = 2 * T;
  if (N < K) return [];
  const q = cl.map(c => ({ c, x: c.n * K / N })); q.forEach(o => o.k = Math.max(1, Math.floor(o.x)));
  let reste = K - q.reduce((s, o) => s + o.k, 0);
  while (reste !== 0) { const s = Math.sign(reste), o = q.filter(o => o.k + s >= 1).sort((a, b) => s * ((b.x - b.k) - (a.x - a.k)))[0]; o.k += s; reste -= s; }
  const parDeleg = {}; q.forEach(o => (parDeleg[o.c.deleg] = parDeleg[o.c.deleg] || []).push(o));
  const noyaux = Object.values(parDeleg).sort((a, b) => b.reduce((s, o) => s + o.k, 0) - a.reduce((s, o) => s + o.k, 0))
    .flat().flatMap(o => Array.from({ length: o.k }, (_, i) => ({ id: o.c.id, deleg: o.c.deleg, n: Math.floor(o.c.n / o.k) + (i < o.c.n % o.k ? 1 : 0) })));
  const v = []; for (let i = 0; i < T; i++) v.push(noyaux[i], noyaux[i + T]);
  const moy = N / T, evite = eviter || new Set();
  const coutPoule = p => {
    let c = 0; const vus = {}, s = p * parPoule * 2, e = s + parPoule * 2;
    for (let i = s; i < e; i += 2) {
      const a = v[i], b = v[i + 1], t = a.n + b.n;
      if (a.deleg === b.deleg) c += 500;
      if (evite.has([a.id, b.id].sort().join())) c += 4;
      c += 6 * Math.max(0, Math.abs(t - moy) - .99) + 60 * Math.max(0, t - EQUIPE_MAX);
    }
    for (let i = s; i < e; i++) { vus[v[i].id] = (vus[v[i].id] || 0) + 1; vus['d' + v[i].deleg] = (vus['d' + v[i].deleg] || 0) + 1; }
    for (const k in vus) c += k[0] === 'd' ? Math.max(0, vus[k] - 3) * 3 : (vus[k] - 1) * 8;
    return c;
  };
  const P = i => Math.floor(i / (2 * parPoule)), M = 40000;
  for (let k = 0; k < M; k++) {
    const i = Math.floor(r() * K), j = Math.floor(r() * K), a = P(i), b = P(j), Te = 30 * Math.pow(.01, k / M);
    const av = coutPoule(a) + (a === b ? 0 : coutPoule(b)); [v[i], v[j]] = [v[j], v[i]];
    const ap = coutPoule(a) + (a === b ? 0 : coutPoule(b));
    if (ap > av && r() >= Math.exp((av - ap) / Te)) [v[i], v[j]] = [v[j], v[i]];
  }
  return Array.from({ length: nbPoules }, (_, p) => Array.from({ length: parPoule }, (_, e) => { const i = 2 * (p * parPoule + e); return [v[i], v[i + 1]].map(x => ({ id: x.id, n: x.n })); }));
}
function pairesDuTournoi(t) { return new Set(t.flat().map(e => e.map(x => x.id).sort().join())); }

/* Toutes les rencontres d'une poule, dans un ordre qui répartit les temps de repos. */
function rencontres(m) {
  const l = []; for (let i = 1; i <= m; i++) for (let j = i + 1; j <= m; j++) l.push([i, j]);
  const ordre = [], dernier = {};
  while (l.length) {
    l.sort((a, b) => ((dernier[a[0]] || 0) + (dernier[a[1]] || 0)) - ((dernier[b[0]] || 0) + (dernier[b[1]] || 0)) || Math.max(dernier[a[0]] || 0, dernier[a[1]] || 0) - Math.max(dernier[b[0]] || 0, dernier[b[1]] || 0) || a[0] - b[0]);
    const x = l.shift(); ordre.push(x); dernier[x[0]] = dernier[x[1]] = ordre.length;
  }
  return ordre;
}
