// État de l'appli, gardé dans le stockage local du navigateur.
import { programmeDemo, COULEURS_SPLITS } from './demo.js';
import { nouvelleSeance, aujourdhui, uid, bilan, definirPoids } from './calc.js';

const CLE = 'sport-etat';
let etat = charger();
// Ancienne version : une modification occupait la place de la séance en cours.
if (etat.encours && etat.seances?.find((x) => x.id === etat.encours)?.edition) { etat.edition = etat.encours; etat.encours = null; }

function vierge() {
  return { version: 1, programmes: [programmeDemo()], seances: [], activites: [], encours: null, reglages: { antiVeille: false, couleur: 'C1' } };
}

function charger() {
  try {
    const brut = localStorage.getItem(CLE);
    if (brut) return JSON.parse(brut);
  } catch { /* stockage indisponible ou illisible */ }
  return vierge();
}

export function enregistrer() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* plein ou bloqué */ }
}

export const get = () => etat;
export const programme = (id) => etat.programmes.find((p) => p.id === id);
export const programmeEnCours = () => etat.programmes.find((p) => p.statut === 'en-cours') || null;
export const seance = (id) => etat.seances.find((s) => s.id === id);
export const seanceEnCours = () => (etat.encours ? seance(etat.encours) : null);

export function seancesDe(programmeId) {
  return etat.seances
    .filter((s) => s.programmeId === programmeId && s.fin && s.id !== etat.encours)
    .sort((a, b) => (a.date + a.debut).localeCompare(b.date + b.debut));
}

export function derniereDuSplit(programmeId, splitId) {
  const l = seancesDe(programmeId).filter((s) => s.splitId === splitId);
  return l[l.length - 1] || null;
}

/** Séance terminée du même split juste avant s (pour comparer le tonnage). */
export function precedente(s) {
  const cle = (x) => x.date + (x.debut || '');
  const l = seancesDe(s.programmeId).filter((x) => x.splitId === s.splitId && x.id !== s.id && cle(x) < cle(s));
  return l[l.length - 1] || null;
}

/**
 * Séance hors timing : sa durée et celles de ses exercices n'entrent ni dans les moyennes
 * ni dans les estimations. Charges et tonnage comptent toujours.
 * Par défaut : hors timing si saisie après coup, sinon comptée.
 */
export const horsTiming = (s) => s.horsTiming ?? !!s.passee;

export function definirTiming(s, compte) {
  s.horsTiming = !compte;
  enregistrer();
}

/** Saisie sans minutage (séance du jour ou d'un autre jour) : pas de chrono, hors timing. */
export function saisieSansMinutage(s, date) {
  s.date = date;
  s.passee = true;
  s.horsTiming = true;
  s.debut = iso(date);
  s.fin = null;
  const p = programme(s.programmeId);
  if (p && (!p.debut || date < p.debut)) p.debut = date;
  enregistrer();
}

// --- Santé : tension et suivis de blessures ---------------------------------------------
// tension : [{ id, date, heure, sys, dia, pouls, irregulier, bras, contexte: [], note, serie }]
// blessures : [{ id, nom, debut, fin, note, points: [{ id, date, heure?, intensite, note }] }]
//   plusieurs points par jour possibles ; heure « HH:MM » (absente sur les points d'avant le 6 décembre 2026)

export function sante() {
  if (!etat.sante) etat.sante = { tension: [], blessures: [] };
  etat.sante.tension ||= []; etat.sante.blessures ||= [];
  return etat.sante;
}
const cleTension = (m) => m.date + m.heure;
export function tensions() { return sante().tension.slice().sort((a, b) => cleTension(a).localeCompare(cleTension(b))); }
export function enregistrerTension(m) {
  const l = sante().tension;
  const i = l.findIndex((x) => x.id === m.id);
  if (i >= 0) l[i] = m; else l.push(m);
  enregistrer();
}
export function supprimerTension(id) { const sa = sante(); sa.tension = sa.tension.filter((x) => x.id !== id); enregistrer(); }

/** Moment de la mesure : matin avant midi, soir à partir de 17 h, sinon journée. */
export const momentTension = (m) => (m.heure < '12:00' ? 'matin' : m.heure >= '17:00' ? 'soir' : 'journee');

/** Moyenne d'une liste de mesures (null si vide). */
export function moyenneTension(l) {
  if (!l.length) return null;
  const moy = (k) => { const v = l.map((x) => x[k]).filter((x) => x != null); return v.length ? Math.round(v.reduce((a, b) => a + b, 0) / v.length) : null; };
  return { sys: moy('sys'), dia: moy('dia'), pouls: moy('pouls'), n: l.length };
}

// --- Relevés 3/3/3 (règle des 3, HAS) -----------------------------------------------------
// Un relevé = 3 matins (avant petit-déjeuner et médicaments) + 3 soirs (avant le coucher), 3 mesures par bloc,
// sur des jours consécutifs : 18 mesures. Il peut commencer un soir (soirs J1–J3, matins J2–J4).
// Bloc manqué : on peut prolonger une fois d'un jour pour le remplacer (au plus un matin et un soir),
// sinon le relevé est terminé « incomplet » avec la moyenne des mesures faites.
// releves : [{ id, debut, parSoir, blocs: [{ date, moment, remplace? }], prolonge, statut: en-cours | complet | incomplet, fin }]
// Mesure de relevé : m.releve = id, m.bloc = 'AAAA-MM-JJ|matin' (date du bloc ; m.date reste la vraie date).
// Mesure isolée : sans m.releve ; m.symptomes = [] ; m.ancienne = true pour celles d'avant les relevés.

export const releves = () => (sante().releves ||= []);
export const releve = (id) => releves().find((r) => r.id === id);
export const releveEnCours = () => releves().find((r) => r.statut === 'en-cours') || null;
export const cleBloc = (b) => `${b.date}|${b.moment}`;
const plusJours = (iso, j) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + j); return aujourdhui(d); };
const ordreBloc = (a, b) => cleBloc(a).localeCompare(cleBloc(b)); // « matin » < « soir »

export function blocsInitiaux(debut, parSoir) {
  const l = [];
  for (let i = 0; i < 3; i++) {
    l.push({ date: plusJours(debut, i), moment: 'soir' });
    l.push({ date: plusJours(debut, parSoir ? i + 1 : i), moment: 'matin' });
  }
  return l.sort(ordreBloc);
}

export function commencerReleve(debut, parSoir) {
  const r = { id: uid('rv'), debut, parSoir: !!parSoir, blocs: blocsInitiaux(debut, parSoir), prolonge: false, statut: 'en-cours', fin: null };
  releves().push(r);
  enregistrer();
  return r;
}

export const mesuresReleve = (r) => tensions().filter((m) => m.releve === r.id);
export const mesuresBloc = (r, b) => mesuresReleve(r).filter((m) => m.bloc === cleBloc(b));
/** Mesures qui comptent : sans celles d'un bloc manqué puis remplacé. */
export function mesuresComptees(r) {
  const rempl = new Set(r.blocs.filter((b) => b.remplace).map(cleBloc));
  return mesuresReleve(r).filter((m) => !rempl.has(m.bloc));
}
export const mesuresIsolees = () => tensions().filter((m) => !m.releve);

/** Jour auquel se rattache un bloc maintenant : un soir mesuré avant 5 h compte pour la veille. */
export function jourDuBloc(moment, maintenant = new Date()) {
  const d = new Date(maintenant);
  if (moment === 'soir' && d.getHours() < 5) d.setDate(d.getDate() - 1);
  return aujourdhui(d);
}

/** État d'un bloc : fait, en-cours (entamé, encore ouvert), a-faire (ouvert), a-venir, manque. */
export function etatBloc(r, b, maintenant = new Date()) {
  const n = mesuresBloc(r, b).length;
  if (n >= 3) return { n, statut: 'fait' };
  if (b.remplace) return { n, statut: 'manque' };
  // Créneaux : le matin de 4 h à 14 h, le soir de 14 h à 5 h le lendemain (rattaché à la veille).
  const h = new Date(maintenant).getHours();
  const jour = jourDuBloc(b.moment, maintenant);
  if (b.date < jour) return { n, statut: 'manque' };
  if (b.date > jour) return { n, statut: 'a-venir' };
  if (b.moment === 'matin' && h >= 14) return { n, statut: 'manque' };
  if (b.moment === 'matin' && h < 4) return { n, statut: 'a-venir' };
  if (b.moment === 'soir' && h >= 5 && h < 14) return { n, statut: 'a-venir' };
  return { n, statut: n ? 'en-cours' : 'a-faire' };
}

/** Blocs qu'on peut mesurer maintenant (ouverts et pas finis). */
export const blocsOuverts = (r, maintenant = new Date()) => r.blocs.filter((b) => ['a-faire', 'en-cours'].includes(etatBloc(r, b, maintenant).statut));
export const blocsManques = (r, maintenant = new Date()) => r.blocs.filter((b) => !b.remplace && etatBloc(r, b, maintenant).statut === 'manque');

/** Prolonger d'un jour : possible une fois, si au plus un matin et un soir manqués. */
export function peutProlonger(r, maintenant = new Date()) {
  const m = blocsManques(r, maintenant);
  return !r.prolonge && m.length > 0 && m.filter((b) => b.moment === 'matin').length <= 1 && m.filter((b) => b.moment === 'soir').length <= 1;
}
export function prolongerReleve(r, maintenant = new Date()) {
  if (!peutProlonger(r, maintenant)) return false;
  for (const b of blocsManques(r, maintenant)) {
    b.remplace = true;
    // Le bloc de remplacement vient le lendemain du dernier bloc du même moment (un jour de plus au total).
    const dernier = r.blocs.filter((x) => x.moment === b.moment).reduce((a, x) => (x.date > a ? x.date : a), '');
    r.blocs.push({ date: plusJours(dernier, 1), moment: b.moment });
  }
  r.blocs.sort(ordreBloc);
  r.prolonge = true;
  enregistrer();
  return true;
}

/** Met le statut à jour : complet dès que tous les blocs à faire sont faits. */
export function majReleve(r) {
  if (r.statut !== 'en-cours') return r;
  if (r.blocs.filter((b) => !b.remplace).every((b) => mesuresBloc(r, b).length >= 3)) {
    r.statut = 'complet';
    r.fin = r.blocs.filter((b) => !b.remplace).reduce((a, b) => (b.date > a ? b.date : a), r.debut);
    enregistrer();
  }
  return r;
}
export function terminerReleve(r) {
  r.statut = 'incomplet';
  const ms = mesuresReleve(r);
  r.fin = ms.length ? ms.map((m) => m.bloc.split('|')[0]).sort().pop() : r.debut;
  enregistrer();
}
/** Supprime un relevé et ses mesures. */
export function supprimerReleve(id) {
  const sa = sante();
  sa.tension = sa.tension.filter((m) => m.releve !== id);
  sa.releves = releves().filter((r) => r.id !== id);
  enregistrer();
}

/** Mesures saisies avant les relevés : les séries qui forment 3 jours complets deviennent des relevés, le reste des mesures isolées. */
export function migrerReleves() {
  const sa = sante();
  if (sa.relevesMigres) return 0;
  const libres = sa.tension.filter((m) => !m.releve);
  const blocDe = (m) => {
    if (m.heure < '05:00') return { date: plusJours(m.date, -1), moment: 'soir' };
    if (m.heure < '12:00') return { date: m.date, moment: 'matin' };
    if (m.heure >= '17:00') return { date: m.date, moment: 'soir' };
    return null;
  };
  const parBloc = new Map();
  for (const m of libres.slice().sort((a, b) => (a.date + a.heure).localeCompare(b.date + b.heure))) {
    const b = blocDe(m);
    if (!b) continue;
    const k = cleBloc(b);
    parBloc.set(k, [...(parBloc.get(k) || []), m]);
  }
  const plein = (b) => (parBloc.get(cleBloc(b)) || []).length >= 3;
  const dates = [...new Set([...parBloc.keys()].map((k) => k.split('|')[0]))].sort();
  const pris = new Set();
  let n = 0;
  for (const d of dates) {
    for (const parSoir of [false, true]) {
      const blocs = blocsInitiaux(d, parSoir);
      if (blocs.some((b) => pris.has(cleBloc(b)) || !plein(b))) continue;
      const r = { id: uid('rv'), debut: d, parSoir, blocs, prolonge: false, statut: 'complet', fin: blocs[blocs.length - 1].date, migre: true };
      for (const b of blocs) {
        pris.add(cleBloc(b));
        for (const m of parBloc.get(cleBloc(b)).slice(0, 3)) { m.releve = r.id; m.bloc = cleBloc(b); }
      }
      releves().push(r);
      n++;
      break;
    }
  }
  for (const m of sa.tension) if (!m.releve) m.ancienne = true;
  sa.relevesMigres = true;
  enregistrer();
  return n;
}

/** Bilan des 3 derniers jours mesurés (règle des 3) : global, matin, soir. */
export function bilanTension(nbJours = 3) {
  const l = tensions();
  const jours = [...new Set(l.map((m) => m.date))].slice(-nbJours);
  const dans = l.filter((m) => jours.includes(m.date));
  return {
    jours,
    global: moyenneTension(dans),
    matin: moyenneTension(dans.filter((m) => momentTension(m) === 'matin')),
    soir: moyenneTension(dans.filter((m) => momentTension(m) === 'soir')),
  };
}

export const blessures = () => sante().blessures;
export const blessure = (id) => blessures().find((b) => b.id === id);
export const blessuresActives = () => blessures().filter((b) => !b.fin);
export function ajouterBlessure(b) { blessures().push(b); enregistrer(); }
export function supprimerBlessure(id) { const sa = sante(); sa.blessures = sa.blessures.filter((b) => b.id !== id); enregistrer(); }
/** Point d'un jour : remplace celui du même jour s'il existe. */
export function pointBlessure(b, point) {
  b.points = b.points.filter((x) => x.id !== point.id);
  b.points.push(point);
  b.points.sort((x, y) => `${x.date} ${x.heure || '12:00'}`.localeCompare(`${y.date} ${y.heure || '12:00'}`));
  if (point.date < b.debut) b.debut = point.date;
  enregistrer();
}

/** Toutes les séances terminées et activités libres entre deux dates, tous programmes confondus. */
export function activiteEntre(de, a) {
  const seances = etat.programmes.flatMap((p) => seancesDe(p.id).map((s) => ({ ...s, programmeNom: p.nom })))
    .filter((s) => s.date >= de && s.date <= a);
  const libres = activitesListe().filter((x) => x.date >= de && x.date <= a);
  return { seances, libres };
}

// --- Muscles : liste centrale ---------------------------------------------------------------
// Les exercices ne gardent que des identifiants : renommer un muscle le change partout.

const MUSCLES_DEFAUT = ['Pectoraux', 'Dorsaux', 'Haut du dos', 'Trapèzes', 'Deltoïdes avant', 'Deltoïdes latéraux', 'Deltoïdes arrière',
  'Biceps', 'Triceps', 'Avant-bras', 'Abdominaux', 'Obliques', 'Lombaires', 'Fessiers', 'Quadriceps', 'Ischio-jambiers',
  'Adducteurs', 'Abducteurs', 'Mollets', 'Tibial', 'Coiffe des rotateurs'];

export function muscles() {
  if (!etat.muscles) { etat.muscles = MUSCLES_DEFAUT.map((nom) => ({ id: uid('m'), nom })); enregistrer(); }
  return etat.muscles;
}
export const muscle = (id) => muscles().find((m) => m.id === id);
export function ajouterMuscle(nom) {
  const l = muscles();
  const ex = l.find((m) => m.nom.toLowerCase() === nom.toLowerCase());
  if (ex) return ex;
  const m = { id: uid('m'), nom };
  l.push(m); enregistrer();
  return m;
}

/** Tous les exercices de l'état : modèles des splits, séances (en cours comprise), base d'exos. */
export function tousLesExos() {
  const l = [];
  for (const p of etat.programmes) for (const sp of p.splits) for (const b of sp.blocs) l.push(...b.exos);
  for (const s of [...etat.seances, etat.encours, etat.edition].filter(Boolean)) for (const b of s.blocs) l.push(...b.exos);
  for (const i of idees().liste) l.push(...i.exos);
  return l;
}

export function supprimerMuscle(id) {
  etat.muscles = muscles().filter((m) => m.id !== id);
  for (const e of tousLesExos()) if (e.muscles) {
    e.muscles.p = (e.muscles.p || []).filter((x) => x !== id);
    e.muscles.s = (e.muscles.s || []).filter((x) => x !== id);
    if (!e.muscles.p.length && !e.muscles.s.length) delete e.muscles;
  }
  enregistrer();
}

/** Exercices de modèle (splits, base d'exos) portant le même nom, sauf celui-ci. */
export function homonymes(exo) {
  const cle = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const l = [];
  for (const p of etat.programmes) for (const sp of p.splits) for (const b of sp.blocs) l.push(...b.exos);
  for (const i of idees().liste) l.push(...i.exos);
  return l.filter((e) => e !== exo && e.id !== exo.id && cle(e.nom) === cle(exo.nom));
}

// --- Base d'idées d'exercices ---------------------------------------------------------

export function idees() {
  if (!etat.idees) etat.idees = { categories: [], liste: [] };
  etat.idees.notes ||= [];
  return etat.idees;
}
export const noteExo = (id) => idees().notes.find((n) => n.id === id);
export function enregistrerNote(n) {
  const l = idees().notes;
  const i = l.findIndex((x) => x.id === n.id);
  if (i >= 0) l[i] = n; else l.unshift(n);
  enregistrer();
}
export function supprimerNote(id) { const b = idees(); b.notes = b.notes.filter((n) => n.id !== id); enregistrer(); }
export const idee = (id) => idees().liste.find((i) => i.id === id);
export function ajouterIdee(i) { idees().liste.push(i); enregistrer(); }
export function supprimerIdee(id) { const b = idees(); b.liste = b.liste.filter((i) => i.id !== id); enregistrer(); }
/** Catégorie existante (même nom, sans tenir compte des majuscules) ou nouvelle. */
export function categorieIdee(nom) {
  const b = idees();
  const c = b.categories.find((x) => x.nom.toLowerCase() === nom.toLowerCase());
  if (c) return c;
  const n = { id: uid('c'), nom };
  b.categories.push(n);
  enregistrer();
  return n;
}
export function supprimerCategorie(id) {
  const b = idees();
  b.categories = b.categories.filter((c) => c.id !== id);
  b.liste.forEach((i) => { if (i.categorie === id) i.categorie = null; });
  enregistrer();
}

// Ouvre une séance sans lancer le temps : on peut l'ajuster avant de commencer.
export function ouvrir(programmeId, splitId) {
  const p = programme(programmeId);
  const split = p.splits.find((s) => s.id === splitId);
  const s = nouvelleSeance(p, split, derniereDuSplit(programmeId, splitId));
  s.debut = null;
  etat.seances.push(s);
  etat.encours = s.id;
  enregistrer();
  return s;
}

export function lancer(s) {
  if (s.debut) return;
  s.debut = new Date().toISOString();
  s.date = aujourdhui();
  const p = programme(s.programmeId);
  if (p && !p.debut) p.debut = s.date;
  enregistrer();
}

export function ordonnerSplits(programmeId, ids) {
  const p = programme(programmeId);
  p.splits.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  enregistrer();
}

export function terminer(s, { ressenti, note }) {
  if (s.edition) {
    // Modification d'une séance déjà terminée : les dates restent.
    delete s.edition;
    s.ressenti = ressenti; s.note = note || ''; s.chrono = null;
    etat.edition = null; delete etat.copieEdition;
    enregistrer();
    return;
  }
  if (!s.debut) lancer(s);
  // Séance saisie à une autre date : on garde les heures saisies.
  const pause = s.pauses?.[s.pauses.length - 1];
  if (pause && pause.a == null) pause.a = Date.now();
  if (!s.passee) s.fin = new Date().toISOString();
  else if (!s.fin) s.fin = s.debut;
  s.ressenti = ressenti;
  s.note = note || '';
  // La date prévue de ce split est consommée : la séance est faite.
  const p = programme(s.programmeId);
  const sp = p?.splits.find((x) => x.id === s.splitId);
  if (sp?.prevu) { sp.prevu = null; if (p.plan?.splits) delete p.plan.splits[sp.id]; }
  s.chrono = null;
  etat.encours = null;
  enregistrer();
}

export function abandonner(s) {
  etat.seances = etat.seances.filter((x) => x.id !== s.id);
  etat.encours = null;
  enregistrer();
}

export function supprimerSeance(id) {
  etat.seances = etat.seances.filter((x) => x.id !== id);
  if (etat.encours === id) etat.encours = null;
  enregistrer();
}

export function reinitialiser() {
  etat = vierge();
  enregistrer();
}

// --- Sauvegarde -----------------------------------------------------------------

export function contenuSauvegarde() {
  return JSON.stringify({ appli: 'Sport', exporte: new Date().toISOString(), ...etat }, null, 2);
}

// --- Configuration --------------------------------------------------------------------

export function creerProgramme(nom) {
  const p = { id: uid('p'), nom, statut: etat.programmes.some((x) => x.statut === 'en-cours') ? 'preparation' : 'preparation', debut: null, fin: null, splits: [] };
  etat.programmes.push(p);
  enregistrer();
  return p;
}

export function supprimerProgramme(id) {
  etat.programmes = etat.programmes.filter((p) => p.id !== id);
  etat.seances = etat.seances.filter((x) => x.programmeId !== id);
  if (etat.encours && !seance(etat.encours)) etat.encours = null;
  enregistrer();
}

export function couleurLibre(p) {
  const prises = new Set(p.splits.map((s) => s.couleur));
  return COULEURS_SPLITS.find((c) => !prises.has(c)) || COULEURS_SPLITS[p.splits.length % COULEURS_SPLITS.length];
}

export function creerSplit(p, nom, couleur) {
  const sp = { id: uid('s'), nom, couleur: couleur || couleurLibre(p), blocs: [] };
  p.splits.push(sp);
  enregistrer();
  return sp;
}

export function supprimerSplit(p, splitId) {
  p.splits = p.splits.filter((s) => s.id !== splitId);
  enregistrer();
}

/** Bilan d'un programme : séances, jours, rythme, tonnage moyen, progression par split, repos, ressenti. */
export function bilanProgramme(p, jusqua = p.fin || aujourdhui()) {
  const l = seancesDe(p.id);
  const jours = p.debut ? Math.round((new Date(`${jusqua}T12:00:00`) - new Date(`${p.debut}T12:00:00`)) / 864e5) + 1 : 0;
  const bilans = l.map((x) => bilan(x));
  const tonnage = bilans.reduce((a, b) => a + b.tonnage, 0);
  const repos = bilans.filter((b) => b.nbRepos);
  const ressentis = l.filter((x) => x.ressenti).map((x) => x.ressenti);
  const parSplit = p.splits.map((sp) => {
    const ls = l.filter((x) => x.splitId === sp.id);
    if (!ls.length) return { split: sp, nb: 0 };
    const debut = bilan(ls[0]).tonnage, fin = bilan(ls[ls.length - 1]).tonnage;
    return { split: sp, nb: ls.length, debut, fin, evolution: debut ? (fin - debut) / debut : null };
  });
  return {
    seances: l.length, jours, tonnage, activites: activitesDe(p).length,
    parSemaine: jours ? ((l.length + activitesDe(p).length) / jours) * 7 : 0,
    moyenne: l.length ? tonnage / l.length : 0,
    dureeMoyenne: (() => { const t = l.map((x, i) => (horsTiming(x) ? null : bilans[i].dureeSec)).filter((x) => x != null); return t.length ? t.reduce((a, b) => a + b, 0) / t.length : 0; })(),
    reposMoyen: repos.length ? repos.reduce((a, b) => a + b.reposMoyen, 0) / repos.length : 0,
    reposPrevu: repos.length ? repos.reduce((a, b) => a + b.reposPrevuMoyen, 0) / repos.length : 0,
    ressenti: ressentis.length ? ressentis.reduce((a, b) => a + b, 0) / ressentis.length : null,
    parSplit,
  };
}

export function remplacerTout(donnees) {
  if (!donnees || !Array.isArray(donnees.programmes) || !Array.isArray(donnees.seances)) throw new Error('format');
  const { appli, exporte, ...reste } = donnees;
  const dernierExport = etat.reglages?.dernierExport;
  etat = { version: 1, encours: null, reglages: { antiVeille: false }, ...reste };
  // La date du dernier export concerne cet appareil : on la garde.
  if (dernierExport) (etat.reglages ||= {}).dernierExport = dernierExport;
  if (etat.encours && !seance(etat.encours)) etat.encours = null;
  enregistrer();
}

/** Bascule : clôture le programme en cours (s'il y en a un) et démarre p à la date donnée. */
export function basculer(p, date) {
  const ancien = programmeEnCours();
  if (ancien && ancien !== p) { ancien.statut = 'termine'; ancien.fin = date; }
  p.statut = 'en-cours';
  p.debut = date;
  p.fin = null;
  enregistrer();
  return ancien;
}

export function rouvrir(p) {
  const actuel = programmeEnCours();
  if (actuel && actuel !== p) { actuel.statut = 'preparation'; }
  p.statut = 'en-cours';
  p.fin = null;
  enregistrer();
}

// --- Dates, activités libres, chronologie ----------------------------------------------

const iso = (date, heure) => (heure ? new Date(`${date}T${heure}:00`) : new Date(`${date}T12:00:00`)).toISOString();
export const heure = (isoTexte) => {
  if (!isoTexte) return '';
  const d = new Date(isoTexte);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
};

/** Place une séance à une date (et des heures) choisies. */
export function dater(s, date, heureDebut, heureFin) {
  const terminee = !!s.fin;
  s.date = date;
  if (!terminee && date === aujourdhui() && !heureDebut) { s.passee = false; enregistrer(); return; }
  const dureeAvant = terminee && s.debut ? new Date(s.fin) - new Date(s.debut) : 0;
  s.passee = true;
  s.debut = iso(date, heureDebut);
  // Une séance antérieure au début du programme recule ce début.
  const p = programme(s.programmeId);
  if (p && (!p.debut || date < p.debut)) p.debut = date;
  if (heureFin) s.fin = new Date(Math.max(new Date(iso(date, heureFin)), new Date(s.debut))).toISOString();
  else if (terminee) s.fin = new Date(new Date(s.debut).getTime() + dureeAvant).toISOString();
  else s.fin = null;
  enregistrer();
}

const activitesListe = () => (etat.activites ||= []);
export const activite = (id) => activitesListe().find((a) => a.id === id);

export function enregistrerActivite(a) {
  const l = activitesListe();
  if (!a.id) { a.id = uid('a'); l.push(a); }
  enregistrer();
  return a;
}

export function supprimerActivite(id) {
  etat.activites = activitesListe().filter((a) => a.id !== id);
  enregistrer();
}

/** Activités libres faites pendant un programme (entre son début et sa fin). */
export function activitesDe(p) {
  if (!p.debut) return [];
  return activitesListe()
    .filter((a) => a.date >= p.debut && (!p.fin || a.date <= p.fin))
    .sort((x, y) => (x.date + (x.heureDebut || '12:00')).localeCompare(y.date + (y.heureDebut || '12:00')));
}

/** Chronologie d'un programme : séances terminées et activités libres, de la plus ancienne à la plus récente. */
export function chronologie(p) {
  const cle = (x) => x.type === 'seance' ? x.item.date + heure(x.item.debut) : x.item.date + (x.item.heureDebut || '12:00');
  return [
    ...seancesDe(p.id).map((item) => ({ type: 'seance', item })),
    ...activitesDe(p).map((item) => ({ type: 'activite', item })),
  ].sort((a, b) => cle(a).localeCompare(cle(b)));
}

// --- Calendrier --------------------------------------------------------------------------

export function plan(p) {
  p.plan ||= { splits: {}, libres: [], bloques: [] };
  return p.plan;
}

/** À l'ouverture du calendrier : le plan repart des dates appliquées. */
export function synchroniserPlan(p) {
  const pl = plan(p);
  pl.splits = {};
  for (const sp of p.splits) if (sp.prevu) pl.splits[sp.id] = sp.prevu;
  enregistrer();
}

export function appliquerPlan(p) {
  const pl = plan(p);
  for (const sp of p.splits) sp.prevu = pl.splits[sp.id] || null;
  enregistrer();
}

// --- Modifier une séance terminée -------------------------------------------------------

export const seanceEdition = () => (etat.edition ? seance(etat.edition) : null);

/** Ouvre une séance terminée en modification, à part de la séance en cours (temps arrêté). */
export function rouvrirSeance(s) {
  const autre = seanceEdition();
  if (autre && autre !== s) annulerEdition(autre);
  if (!s.edition) {
    etat.copieEdition = JSON.stringify(s);
    s.edition = true;
    s.blocs.forEach((b) => { b.replie = true; });
  }
  etat.edition = s.id;
  enregistrer();
  return true;
}

export function annulerEdition(s) {
  const i = etat.seances.findIndex((x) => x.id === s.id);
  if (i >= 0 && etat.copieEdition) etat.seances[i] = JSON.parse(etat.copieEdition);
  delete etat.copieEdition;
  etat.edition = null;
  enregistrer();
}

// --- Corps : points de mesure et mesures ---------------------------------------------------

const POINTS_DEFAUT = [
  ['Poids', 'kg', 'Général'], ['Masse grasse', '%', 'Général'], ['Tour de taille', 'cm', 'Tronc'],
  ['Cou', 'cm', 'Tronc'], ['Épaules', 'cm', 'Tronc'], ['Poitrine', 'cm', 'Tronc'], ['Hanches', 'cm', 'Tronc'],
  ['Bras droit, haut', 'cm', 'Bras'], ['Bras droit, milieu', 'cm', 'Bras'], ['Bras droit, bas', 'cm', 'Bras'],
  ['Bras gauche, milieu', 'cm', 'Bras'], ['Avant-bras', 'cm', 'Bras'],
  ['Cuisse droite, haut', 'cm', 'Jambes'], ['Cuisse droite, milieu', 'cm', 'Jambes'], ['Mollet', 'cm', 'Jambes'],
];

export function corps() {
  etat.corps ||= { points: POINTS_DEFAUT.map(([nom, unite, groupe], i) => ({ id: `m${i + 1}`, nom, unite, groupe, actif: true })), mesures: [] };
  return etat.corps;
}

export function enregistrerMesure(m) {
  const c = corps();
  if (!m.id) { m.id = uid('mes'); c.mesures.push(m); }
  c.mesures.sort((a, b) => a.date.localeCompare(b.date));
  enregistrer();
}

export function supprimerMesure(id) {
  const c = corps();
  c.mesures = c.mesures.filter((m) => m.id !== id);
  enregistrer();
}

/** Valeurs d'un point dans le temps : [{ date, valeur, mesureId }]. */
export function serieCorps(pointId) {
  return corps().mesures.filter((m) => m.valeurs[pointId] != null).map((m) => ({ date: m.date, valeur: m.valeurs[pointId], mesureId: m.id }));
}

/**
 * Évolution d'un point pendant un programme : dernière mesure au plus tard au début
 * (ou première pendant), comparée à la dernière mesure jusqu'à la fin.
 */
export function evolutionPendant(p, pointId) {
  if (!p.debut) return null;
  const fin = p.fin || aujourdhui();
  const serie = serieCorps(pointId);
  const avant = serie.filter((x) => x.date <= p.debut);
  const pendant = serie.filter((x) => x.date > p.debut && x.date <= fin);
  const depart = avant[avant.length - 1] || pendant[0];
  const arrivee = pendant[pendant.length - 1];
  if (!depart || !arrivee || depart === arrivee) return null;
  return { depart, arrivee, ecart: arrivee.valeur - depart.valeur };
}

/** Point de mesure du poids : celui nommé « Poids » (ou le premier en kg). */
export function pointPoids() {
  const pts = corps().points;
  return pts.find((x) => x.nom.trim().toLowerCase() === 'poids') || pts.find((x) => x.unite === 'kg') || null;
}

/** Dernière pesée au plus tard à cette date (sinon null : pas de calcul). */
export function poidsAu(date) {
  const pt = etat.corps ? pointPoids() : null;
  if (!pt) return null;
  const l = etat.corps.mesures.filter((m) => m.valeurs[pt.id] != null && (!date || m.date <= date));
  return l.length ? l[l.length - 1].valeurs[pt.id] : null;
}
definirPoids(poidsAu);

/** Applique le pourcentage d'un exercice du modèle à ses séances passées qui n'en ont pas. */
export function propagerPct(exoModeleId, pct) {
  let n = 0;
  for (const s of etat.seances) for (const b of s.blocs) for (const e of b.exos) {
    if (e.src === exoModeleId && e.mesure === 'pdc') { e.pct = pct; n++; }
  }
  enregistrer();
  return n;
}

// --- Durée des exercices -------------------------------------------------------------------

/** Durée moyenne (s) de chaque bloc du modèle, sur les séances terminées de ce split. */
export function dureesMoyennes(programmeId, splitId) {
  const sommes = new Map();
  for (const s of seancesDe(programmeId)) {
    if (s.splitId !== splitId || horsTiming(s)) continue;
    for (const b of s.blocs) {
      if (!b.src || !b.duree) continue;
      const m = sommes.get(b.src) || { t: 0, n: 0 };
      m.t += b.duree; m.n += 1;
      sommes.set(b.src, m);
    }
  }
  return new Map([...sommes].map(([k, m]) => [k, m.t / m.n]));
}

/** Exercice du modèle d'un split (pour y reporter une note prise en séance). */
export function exoModele(programmeId, splitId, exoId) {
  const sp = programme(programmeId)?.splits.find((x) => x.id === splitId);
  return sp?.blocs.flatMap((b) => b.exos).find((e) => e.id === exoId) || null;
}

// --- Taille et repères corporels -------------------------------------------------------
// Taille (cm) saisie une fois. Repères recalculés à chaque tour de taille, avec le poids du même
// jour ou le plus proche. Pas d'IMC : il classe à tort les sportifs musclés.
//  • Tour de taille / taille (NICE 2022) : 0,4–0,49 rien de particulier, 0,5–0,59 vigilance, ≥ 0,6 agir.
//  • Graisse estimée RFM (Woolcott & Bergman 2018, homme) : 64 − 20 × taille / tour de taille. Sans catégorie.
//  • FFMI = masse maigre / taille² (m) ; normalisé = FFMI + 6,3 × (1,8 − taille). Repère ~25 (Kouri 1995).

export const taille = () => etat.reglages?.taille || null;
export function definirTaille(cm) { if (cm) etat.reglages.taille = cm; else delete etat.reglages.taille; enregistrer(); }

const minuscule = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
/** Point du tour de taille : celui choisi, sinon celui dont le nom contient « taille » (en cm). */
export function pointTourTaille() {
  const pts = corps().points;
  const choisi = etat.reglages?.pointTaille && pts.find((p) => p.id === etat.reglages.pointTaille);
  return choisi || pts.find((p) => p.unite === 'cm' && /taille/.test(minuscule(p.nom))) || null;
}
export function choisirPointTaille(id) { if (id) etat.reglages.pointTaille = id; else delete etat.reglages.pointTaille; enregistrer(); }

/** Pesée du même jour ou la plus proche : { poids, date, ecart (jours) } ou null. */
export function poidsProche(date) {
  const pt = pointPoids();
  if (!pt) return null;
  let best = null, ecart = Infinity;
  for (const m of corps().mesures) {
    if (m.valeurs[pt.id] == null) continue;
    const e = Math.abs(new Date(`${m.date}T12:00:00`) - new Date(`${date}T12:00:00`));
    if (e < ecart || (e === ecart && m.date <= date)) { ecart = e; best = m; }
  }
  return best ? { poids: best.valeurs[pt.id], date: best.date, ecart: Math.round(ecart / 864e5) } : null;
}

/** Repères à chaque mesure du tour de taille : [{ date, tour, whtr, rfm, poids?, maigre?, ffmi?, ffmiN? }]. */
export function reperesCorps() {
  const h = taille(), pt = pointTourTaille();
  if (!h || !pt) return [];
  const m = h / 100;
  return serieCorps(pt.id).filter((x) => x.valeur > 0).map(({ date, valeur: tour }) => {
    const r = { date, tour, whtr: tour / h, rfm: 64 - 20 * (h / tour) };
    const pp = poidsProche(date);
    if (pp) {
      r.poids = pp.poids; r.datePoids = pp.date;
      r.maigre = pp.poids * (1 - r.rfm / 100);
      r.ffmi = r.maigre / (m * m);
      r.ffmiN = r.ffmi + 6.3 * (1.8 - m);
    }
    return r;
  });
}

export const ZONES_WHTR = [
  { de: 0.4, a: 0.5, t: 'Rien de particulier', cle: 'ok' },
  { de: 0.5, a: 0.6, t: 'Vigilance', cle: 'vigilance' },
  { de: 0.6, a: 0.75, t: 'Agir', cle: 'agir' },
];
export const zoneWhtr = (v) => (v < 0.4 ? { t: 'Sous les repères', cle: 'bas' } : ZONES_WHTR.find((z) => v < z.a) || ZONES_WHTR[2]);

// --- Fréquentation de la salle ---------------------------------------------------------
// Deux points par séance, à l'heure exacte : en arrivant et en partant. On compte les gens dans
// SA zone, par tranches. Entre les deux points, l'affluence est interpolée. Une carte par salle
// (le lien Maps sert de clé) ; un réaménagement de la zone repart de zéro.
// s.affluence = { arrivee: { n, t, salle }, depart: { n, t, salle } } ; n : rang de la tranche (0 à 4).

const BORNES_DEFAUT = [2, 5, 8];
export const bornesAffluence = () => etat.reglages.bornesAffluence || BORNES_DEFAUT;
export function definirBornes(b) { etat.reglages.bornesAffluence = b; enregistrer(); }
export function tranches() {
  const [a, b, c] = bornesAffluence();
  return ['Personne', a === 1 ? '1' : `1–${a}`, `${a + 1}–${b}`, `${b + 1}–${c}`, `${c + 1} et plus`];
}
export const cleSalle = () => etat.reglages.salle || 'salle';
export const zoneDepuis = () => etat.reglages.zoneDepuis?.[cleSalle()] || null;
export function reamenager() { (etat.reglages.zoneDepuis ||= {})[cleSalle()] = aujourdhui(); enregistrer(); }

/** Première note : tranche + heure exacte. Une correction ne change que la tranche, jamais l'heure. */
export function noterAffluence(s, moment, n) {
  const a = s.affluence?.[moment];
  if (a) a.n = n;
  else (s.affluence ||= {})[moment] = { n, t: Date.now(), salle: cleSalle() };
  enregistrer();
}
/** Heure corrigée à la main (« HH:MM », même jour que la note). */
export function heureAffluence(s, moment, hm) {
  const a = s.affluence?.[moment];
  if (!a) return;
  const d = new Date(a.t);
  const [h, m] = hm.split(':').map(Number);
  d.setHours(h, m, 0, 0);
  a.t = d.getTime();
  enregistrer();
}
/** Points facultatifs pendant la séance : s.affluence.points = [{ id, n, t, salle }]. */
export function noterPointAffluence(s, n) {
  const p = { id: uid('af'), n, t: Date.now(), salle: cleSalle() };
  ((s.affluence ||= {}).points ||= []).push(p);
  enregistrer();
  return p;
}
export function modifierPointAffluence(s, id, { n, hm } = {}) {
  const p = s.affluence?.points?.find((x) => x.id === id);
  if (!p) return;
  if (n != null) p.n = n;
  if (hm) { const d = new Date(p.t); const [h, m] = hm.split(':').map(Number); d.setHours(h, m, 0, 0); p.t = d.getTime(); }
  s.affluence.points.sort((a, b) => a.t - b.t);
  enregistrer();
}
export function effacerPointAffluence(s, id) {
  if (!s.affluence?.points) return;
  s.affluence.points = s.affluence.points.filter((x) => x.id !== id);
  if (!s.affluence.points.length) delete s.affluence.points;
  if (!Object.keys(s.affluence).length) delete s.affluence;
  enregistrer();
}

export function effacerAffluence(s, moment) {
  if (!s.affluence) return;
  delete s.affluence[moment];
  if (!Object.keys(s.affluence).length) delete s.affluence;
  enregistrer();
}

export const DEBUT_FRISE = 6 * 60, FIN_FRISE = 22 * 60, PAS_FRISE = 10;
const NB_CASES = (FIN_FRISE - DEBUT_FRISE) / PAS_FRISE;

/**
 * Frise par jour de la semaine (lundi d'abord), cases de 10 min de 6 h à 22 h :
 * [{ n (séances qui couvrent la case), moy (rang moyen de tranche) }]. Calcul sur les 6 derniers mois.
 */
export function frequentation(jour = aujourdhui()) {
  const cle = cleSalle(), depuis = zoneDepuis();
  const limite = new Date(`${jour}T12:00:00`); limite.setDate(limite.getDate() - 182);
  const jours = Array.from({ length: 7 }, () => Array.from({ length: NB_CASES }, () => ({ n: 0, somme: 0 })));
  const seances = [];
  const minute = (t) => { const d = new Date(t); return d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; };
  for (const s of etat.seances) {
    const a = s.affluence;
    if (!a) continue;
    const pts = [a.arrivee, ...(a.points || []), a.depart].filter((p) => p && p.salle === cle).sort((x, y) => x.t - y.t);
    if (!pts.length || new Date(pts[0].t) < limite || (depuis && aujourdhui(new Date(pts[0].t)) < depuis)) continue;
    seances.push(s);
    const j = (new Date(pts[0].t).getDay() + 6) % 7;
    // Interpolation par morceaux entre les points successifs (arrivée, points du milieu, départ).
    const ms = pts.map((p) => ({ m: minute(p.t), n: p.n }));
    const premier = ms[0], dernier = ms[ms.length - 1];
    for (let k = 0; k < NB_CASES; k++) {
      const c = DEBUT_FRISE + (k + 0.5) * PAS_FRISE;
      let v = null;
      if (dernier.m > premier.m && c >= premier.m && c <= dernier.m) {
        const i = ms.findIndex((q, idx) => idx < ms.length - 1 && c >= q.m && c <= ms[idx + 1].m);
        const a = ms[i], b = ms[i + 1];
        v = b.m > a.m ? a.n + ((b.n - a.n) * (c - a.m)) / (b.m - a.m) : a.n;
      } else if (Math.abs(c - premier.m) <= PAS_FRISE) v = premier.n; // point seul : la case et ses voisines
      else if (Math.abs(c - dernier.m) <= PAS_FRISE) v = dernier.n;
      if (v == null) continue;
      jours[j][k].n += 1; jours[j][k].somme += v;
    }
  }
  return { seances: seances.length, depuis, jours: jours.map((l) => l.map((x) => ({ n: x.n, moy: x.n ? x.somme / x.n : null }))) };
}

// --- Routine alimentaire ------------------------------------------------------------------
// nutrition = { routine: [{ id, type: aliment | assemblage | complement, ref, g, prises, frequence: { n, par: semaine | mois } }],
//   perso: [{ id, nom, valeurs }] (pour 100 g), modifs: { code Ciqual: { clé: valeur | null } },
//   assemblages: [{ id, nom, ingredients: [{ type, ref, g }] }], complements: [{ id, nom, valeurs }] (par prise),
//   idees: [{ type, ref, note, g, frequence }], versions: [{ date, routine }] }
export function nutrition() {
  const n = (etat.nutrition ||= {});
  for (const k of ['routine', 'perso', 'assemblages', 'complements', 'idees', 'versions']) n[k] ||= [];
  n.modifs ||= {};
  return n;
}
/** Garde une version datée de la routine (une par jour, la dernière du jour l'emporte). */
function versionRoutine() {
  const n = nutrition(), d = aujourdhui();
  const copie = JSON.parse(JSON.stringify(n.routine));
  const v = n.versions.find((x) => x.date === d);
  if (v) v.routine = copie; else n.versions.push({ date: d, routine: copie });
  if (n.versions.length > 60) n.versions.splice(0, n.versions.length - 60);
}
export function enregistrerElement(el) {
  const n = nutrition();
  const i = n.routine.findIndex((x) => x.id === el.id);
  if (i >= 0) n.routine[i] = el; else n.routine.push({ ...el, id: el.id || uid('ra') });
  versionRoutine();
  enregistrer();
}
export function retirerElement(id) {
  const n = nutrition();
  n.routine = n.routine.filter((x) => x.id !== id);
  versionRoutine();
  enregistrer();
}
export function enregistrerPerso(p) {
  const n = nutrition();
  const i = n.perso.findIndex((x) => x.id === p.id);
  if (i >= 0) n.perso[i] = p; else n.perso.push({ ...p, id: p.id || uid('ap') });
  enregistrer();
}
export function supprimerPerso(id) {
  const n = nutrition();
  n.perso = n.perso.filter((x) => x.id !== id);
  n.routine = n.routine.filter((x) => x.ref !== id);
  for (const a of n.assemblages) a.ingredients = a.ingredients.filter((x) => x.ref !== id);
  enregistrer();
}
/** Corrige (ou complète) une valeur d'un aliment de la base ; null = valeur d'origine. */
export function modifierAliment(code, valeurs) {
  const n = nutrition();
  const m = Object.fromEntries(Object.entries(valeurs).filter(([, v]) => v !== undefined));
  if (Object.keys(m).length) n.modifs[code] = m; else delete n.modifs[code];
  enregistrer();
}
export function enregistrerAssemblage(a) {
  const n = nutrition();
  const i = n.assemblages.findIndex((x) => x.id === a.id);
  if (i >= 0) n.assemblages[i] = a; else n.assemblages.push({ ...a, id: a.id || uid('as') });
  enregistrer();
}
export function supprimerAssemblage(id) {
  const n = nutrition();
  n.assemblages = n.assemblages.filter((x) => x.id !== id);
  n.routine = n.routine.filter((x) => !(x.type === 'assemblage' && x.ref === id));
  versionRoutine();
  enregistrer();
}
export function enregistrerComplement(c) {
  const n = nutrition();
  const i = n.complements.findIndex((x) => x.id === c.id);
  if (i >= 0) n.complements[i] = c; else n.complements.push({ ...c, id: c.id || uid('cp') });
  enregistrer();
}
export function supprimerComplement(id) {
  const n = nutrition();
  n.complements = n.complements.filter((x) => x.id !== id);
  n.routine = n.routine.filter((x) => !(x.type === 'complement' && x.ref === id));
  versionRoutine();
  enregistrer();
}
export function garderIdee(idee) {
  const n = nutrition();
  n.idees = n.idees.filter((x) => !(x.type === idee.type && x.ref === idee.ref));
  n.idees.unshift({ ...idee, date: aujourdhui() });
  enregistrer();
}
export function retirerIdee(type, ref) {
  const n = nutrition();
  n.idees = n.idees.filter((x) => !(x.type === type && x.ref === ref));
  enregistrer();
}
