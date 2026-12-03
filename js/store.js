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
// blessures : [{ id, nom, debut, fin, note, points: [{ id, date, intensite, note }] }]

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
  b.points = b.points.filter((x) => x.id !== point.id && x.date !== point.date);
  b.points.push(point);
  b.points.sort((x, y) => x.date.localeCompare(y.date));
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
