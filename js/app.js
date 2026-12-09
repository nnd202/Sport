// Interface de Sport : accueil, séance, récap, chrono, fenêtres de saisie.
import * as S from './store.js';
import { uid, duree, dureeSeance, dateCourte, dateNum, kg, texteSerie, bilan, MESURES, aujourdhui, enKg, volumeSerie, accepteDegressif, enPause, pauseEntre, signeLest, seriesExo, seriesParMuscle, copieMuscles } from './calc.js';
import { COULEURS_SPLITS } from './demo.js';
import * as X from './export.js';
import * as ST from './stats.js';
import * as G from './graph.js';
import * as N from './nutriments.js';
import * as D from './documents.js';
import * as TA from './tension.js';
import * as R from './routine.js';
import * as C from './contaminants.js';

const majuscule = (t) => { t = String(t || '').trim(); return t.charAt(0).toUpperCase() + t.slice(1); };

const app = document.getElementById('app');
const flottant = document.getElementById('flottant');
const couche = document.getElementById('couche');
const toastEl = document.getElementById('toast');

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const I = {
  retour: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
  plus: '<svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg>',
  moins: '<svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  croix: '<svg viewBox="0 0 24 24"><path d="M7 7l10 10M17 7L7 17"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M9 6v12M15 6v12"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="3.5" y="6" width="17" height="12" rx="3"/><path d="M10.5 9.5v5l4-2.5z" class="plein"/></svg>',
  article: '<svg viewBox="0 0 24 24"><path d="M7 3.5h7l4 4v13H7z"/><path d="M10 12h5M10 15.5h5"/></svg>',
  maillon: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
  ampoule: '<svg viewBox="0 0 24 24"><path d="M9 17.5h6M10 21h4"/><path d="M8.5 14.5a6 6 0 1 1 7 0c-.8.6-1 1.3-1 2.5h-5c0-1.2-.2-1.9-1-2.5z"/></svg>',
  haut: '<svg viewBox="0 0 24 24"><path d="M6 14l6-6 6 6"/></svg>',
  bas: '<svg viewBox="0 0 24 24"><path d="M6 10l6 6 6-6"/></svg>',
  coeur: '<svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.3 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/></svg>',
  pansement: '<svg viewBox="0 0 24 24"><path d="M9.5 4h5v5.5H20v5h-5.5V20h-5v-5.5H4v-5h5.5z" stroke-linejoin="round"/></svg>',
  feuille: '<svg viewBox="0 0 24 24"><path d="M5 19c0-8 5-13 15-14-1 10-6 15-14 15"/><path d="M5 19c3-4 6-7 10-9"/></svg>',
  alerte: '<svg viewBox="0 0 24 24"><path d="M12 4l9 16H3z" stroke-linejoin="round"/><path d="M12 10v4M12 17h.01"/></svg>',
  passer: '<svg viewBox="0 0 24 24"><path d="M5 16c1-5 5-8 10-7l3 .5"/><path d="M15 6l3 3.5-3.5 3"/><path d="M5 19h6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z" class="plein"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><rect x="6.5" y="5.5" width="4" height="13" rx="1.2" class="plein"/><rect x="13.5" y="5.5" width="4" height="13" rx="1.2" class="plein"/></svg>',
  reset: '<svg viewBox="0 0 24 24"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v4h4"/></svg>',
  stop: '<svg viewBox="0 0 24 24"><rect x="7" y="7" width="10" height="10" rx="2" class="plein"/></svg>',
  haut: '<svg viewBox="0 0 24 24"><path d="M6 15l6-6 6 6"/></svg>',
  bas: '<svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" class="plein"/><circle cx="12" cy="12" r="1.6" class="plein"/><circle cx="19" cy="12" r="1.6" class="plein"/></svg>',
  ecran: '<svg viewBox="0 0 24 24"><rect x="7" y="3" width="10" height="18" rx="2.5"/><path d="M11 18h2"/></svg>',
  partage: '<svg viewBox="0 0 24 24"><path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/></svg>',
  chrono: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="7.5"/><path d="M12 13V9.5M10 3h4"/></svg>',
  loupe: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>',
  droite: '<svg viewBox="0 0 24 24"><path d="M9 6l6 6-6 6"/></svg>',
  crayon: '<svg viewBox="0 0 24 24"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/></svg>',
  liste: '<svg viewBox="0 0 24 24"><path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2" class="plein"/><circle cx="4.5" cy="12" r="1.2" class="plein"/><circle cx="4.5" cy="18" r="1.2" class="plein"/></svg>',
  reglages: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  calendrier: '<svg viewBox="0 0 24 24"><rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>',
  stats: '<svg viewBox="0 0 24 24"><path d="M5 20V11M12 20V5M19 20v-6"/></svg>',
  lieu: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  groupe: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.5-3.2 2.7-5 5.5-5s5 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.5 14.3c2.6-.4 4.6 1.2 5 4.2"/></svg>',
  bol: '<svg viewBox="0 0 24 24"><path d="M3.5 11h17a8.5 8.5 0 0 1-17 0z"/><path d="M9 20.5h6"/><path d="M8.5 8c0-1.5 1-2 1-3.5M12.5 8c0-1.5 1-2 1-3.5"/></svg>',
  gelule: '<svg viewBox="0 0 24 24"><rect x="3.5" y="8.5" width="17" height="7" rx="3.5" transform="rotate(-35 12 12)"/><path d="M9.3 8.3l5.4 7.4"/></svg>',
  pdf: '<svg viewBox="0 0 24 24"><path d="M6.5 3.5h7.5l4 4v13h-11.5z"/><path d="M14 3.5v4h4"/><path d="M9.5 12.5h5M9.5 16h5"/></svg>',
  regle: '<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="2"/><path d="M7 8v3M11 8v4M15 8v3M19 8v2"/></svg>',
  poignee: '<svg viewBox="0 0 24 24"><circle cx="9" cy="6" r="1.5" class="plein"/><circle cx="15" cy="6" r="1.5" class="plein"/><circle cx="9" cy="12" r="1.5" class="plein"/><circle cx="15" cy="12" r="1.5" class="plein"/><circle cx="9" cy="18" r="1.5" class="plein"/><circle cx="15" cy="18" r="1.5" class="plein"/></svg>',
};

// Palettes à l'essai : toujours en nuances (dégradé), jamais en aplat.
const COULEURS = {
  C1: { nom: 'Lagon', a: '#62d2c4', b: '#2b97b3' },
  C6: { nom: 'Pétrole', a: '#5cbcb0', b: '#226b7a' },
};

let recapAOuvrir = null;
// Séance affichée : la modification d'une séance passée (#/edition) ou la séance en cours.
const active = () => (location.hash.startsWith('#/edition') ? S.seanceEdition() : S.seanceEnCours());
let retourConfig = 'programme';
const couleur = () => 'C1';
const appliquerCouleur = () => { document.documentElement.dataset.couleur = couleur(); };

// --- Zone visible : les fenêtres suivent le clavier et les barres du navigateur ----

function suivreZoneVisible() {
  const vv = window.visualViewport;
  const maj = () => {
    const h = vv ? vv.height : window.innerHeight;
    const top = vv ? vv.offsetTop : 0;
    const r = document.documentElement.style;
    r.setProperty('--vv-h', `${h}px`);
    r.setProperty('--vv-top', `${top}px`);
    // Clavier ouvert : la zone visible est nettement plus petite que la fenêtre.
    document.body.classList.toggle('clavier', !!vv && window.innerHeight - h > 150);
  };
  maj();
  vv?.addEventListener('resize', maj);
  vv?.addEventListener('scroll', maj);
  window.addEventListener('resize', maj);
}

// --- Navigation ---------------------------------------------------------------------

function route() {
  fermer();
  const h = location.hash || '#/';
  if (h.startsWith('#/seance') && S.seanceEnCours()) return vueSeance();
  if (h.startsWith('#/edition') && S.seanceEdition()) return vueSeance();
  const m = h.match(/^#\/recap\/(.+)$/);
  if (m && S.seance(m[1])) return vueRecap(S.seance(m[1]));
  if (h === '#/programmes') return vueProgrammes();
  if (h === '#/corps') return vueCorps();
  if (h === '#/salle') return vueSalle();
  if (h === '#/sante/tension') return vueTension();
  if (h === '#/sante/blessures') return vueBlessures();
  const mr = h.match(/^#\/sante\/releve\/([^/]+)$/);
  if (mr) { const r = S.releve(mr[1]); return r ? vueReleve(r) : aller('#/sante/tension'); }
  const mb = h.match(/^#\/blessure\/([^/]+)$/);
  if (mb && S.blessure(mb[1])) return vueBlessure(S.blessure(mb[1]));
  if (h === '#/idees') return vueIdees();
  if (h === '#/nutrition') return vueNutrition();
  if (h === '#/nutrition/routine') return vueRoutine();
  const ma = h.match(/^#\/nutrition\/assemblage\/([^/]+)$/);
  if (ma) return vueAssemblage(ma[1]);
  const mn = h.match(/^#\/nutriment\/([^/]+)$/);
  if (mn && N.nutriment(mn[1])) return vueNutriment(N.nutriment(mn[1]));
  const mi = h.match(/^#\/idee\/([^/]+)$/);
  if (mi && S.idee(mi[1])) return vueIdee(S.idee(mi[1]));
  const mq = h.match(/^#\/p\/([^/]+)$/);
  if (mq && S.programme(mq[1])) return vuePrincipale(S.programme(mq[1]));
  const mc = h.match(/^#\/calendrier\/([^/]+)$/);
  if (mc && S.programme(mc[1])) return vueCalendrier(S.programme(mc[1]));
  const mt = h.match(/^#\/stats\/([^/]+)$/);
  if (mt && S.programme(mt[1])) return vueStats(S.programme(mt[1]));
  const mp = h.match(/^#\/programme\/([^/]+)$/);
  if (mp && S.programme(mp[1])) return vueProgramme(S.programme(mp[1]));
  const ms = h.match(/^#\/split\/([^/]+)\/([^/]+)$/);
  if (ms && S.programme(ms[1])) {
    const sp = S.programme(ms[1]).splits.find((x) => x.id === ms[2]);
    if (sp) return vueSplit(S.programme(ms[1]), sp);
  }
  return vueAccueil();
}

function aller(h) {
  if (hist.attendu) { hist.aller = h; return; } // le retour qui retire l'entrée du panneau passe d'abord
  if (location.hash === h) route(); else location.hash = h;
}

// --- Accueil ------------------------------------------------------------------------

function joursDepuis(iso) {
  return Math.round((new Date().setHours(12, 0, 0, 0) - new Date(`${iso}T12:00:00`)) / 864e5);
}

function ligneChronologie({ type, item }) {
  if (type === 'seance') {
    const b = bilan(item);
    return `<li><button class="ligne-histo" data-action="recap" data-id="${item.id}" style="--c:${item.couleur}">
      <span class="histo-texte"><strong>${esc(item.nom)}</strong><small>${dateCourte(item.date)}${b.dureeSec >= 60 ? ` · ${dureeSeance(b.dureeSec)}` : ''}${item.ressenti ? ` · ressenti ${item.ressenti}/10` : ''}</small></span>
      <span class="histo-tonnage">${kg(Math.round(b.tonnage))} kg</span>
    </button></li>`;
  }
  const a = item;
  const infos = [a.distance && `${kg(a.distance)} km`, a.deplus && `${kg(a.deplus)} m D+`].filter(Boolean).join(' · ');
  return `<li><button class="ligne-histo activite" data-action="activite" data-id="${a.id}">
    <span class="histo-texte"><strong>${esc(a.nom)}</strong><small>${dateCourte(a.date)}${a.heureDebut && a.heureFin ? ` · ${dureeHeures(a.heureDebut, a.heureFin)}` : ''}${a.lieu ? ` · ${esc(a.lieu)}` : ''}${a.ressenti ? ` · ressenti ${a.ressenti}/10` : ''}</small></span>
    <span class="histo-tonnage activite-infos">${infos || 'activité'}</span>
  </button></li>`;
}

function dureeHeures(h1, h2) {
  const [a, b] = [h1, h2].map((h) => { const [x, y] = h.split(':').map(Number); return x * 60 + y; });
  return dureeSeance(Math.max(0, b - a) * 60);
}

// Boutons d'action nommés, posés dans le bandeau.
function actions(liste) {
  return `<nav class="actions-tete" style="grid-template-columns: repeat(${liste.length}, minmax(0, 1fr))">${liste.map(([action, icone, libelle, extra = '']) =>
    `<button class="action-tete" data-action="${action}" ${extra}>${I[icone]}<span>${libelle}</span></button>`).join('')}</nav>`;
}

/** Date et heure du dernier export complet, en petit sous « Exporter » (comme Géo quiz). */
function texteDernierExport() {
  const d = S.get().reglages.dernierExport;
  if (!d) return '<small class="date-export">jamais</small>';
  const t = new Date(d);
  return `<small class="date-export">${t.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' })} · ${t.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</small>`;
}

/** « 23 séances dont 4 libres » : séances de split et activités libres du programme. */
function texteNbSeances(p) {
  const n = S.seancesDe(p.id).length, l = S.activitesDe(p).length, t = n + l;
  if (!t) return '';
  return `${t} séance${t > 1 ? 's' : ''}${l ? ` dont ${l} libre${l > 1 ? 's' : ''}` : ''}`;
}

function carteProgramme(p, enAvant = false) {
  const b = S.bilanProgramme(p);
  const se = S.seanceEnCours();
  const seIci = se && se.programmeId === p.id;
  const dates = p.debut ? `${dateCourte(p.debut)}${p.fin ? ` → ${dateCourte(p.fin)}` : ''}` : 'Pas encore commencé';
  return `<li><button class="carte-programme ${enAvant ? 'en-avant' : ''}" data-action="ouvrir-programme" data-id="${p.id}">
    <span class="cp-texte">
      <strong>${esc(p.nom)}</strong>
      <small>${dates}${texteNbSeances(p) ? ` · ${texteNbSeances(p)}` : ''}${!texteNbSeances(p) && p.splits.length ? ` · ${p.splits.length} split${p.splits.length > 1 ? 's' : ''}` : ''}</small>
      ${seIci ? `<span class="cp-encours"><i style="--c:${se.couleur}"></i>${esc(se.nom)} en cours${se.debut && !se.passee ? ` · <span data-temps-seance>${duree((Date.now() - new Date(se.debut)) / 1000)}</span>` : ''}</span>` : ''}
    </span>
    <span class="chevron-droit">${I.droite}</span>
  </button></li>`;
}

function vueAccueil() {
  gererVeille();
  flottant.innerHTML = '';
  const tous = S.get().programmes;
  const enCours = tous.filter((p) => p.statut === 'en-cours');
  const prep = tous.filter((p) => p.statut === 'preparation');
  const finis = tous.filter((p) => p.statut === 'termine').sort((a, b) => (b.fin || '').localeCompare(a.fin || ''));
  const jour = new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne"><div class="bandeau-titre"><small>${jour}</small><h1>Mes programmes</h1></div></div>
      ${actions([['programmes', 'reglages', 'Gérer'], ['mensurations', 'coeur', 'Santé'], ['salle', 'lieu', 'Salle'], ['sauvegarder', 'partage', `Exporter${texteDernierExport()}`]])}
    </header>

    <div class="cartes-accueil">${carteNutrition()}${carteIdees()}</div>
    ${enCours.length ? `<h3 class="titre-section">En cours</h3><ul class="liste-programmes">${enCours.map((p) => carteProgramme(p, true)).join('')}</ul>`
      : `<p class="vide">Aucun programme en cours.</p>`}
    ${prep.length ? `<h3 class="titre-section">En préparation</h3><ul class="liste-programmes">${prep.map((p) => carteProgramme(p)).join('')}</ul>` : ''}
    ${finis.length ? `<h3 class="titre-section">Terminés</h3><ul class="liste-programmes">${finis.map((p) => carteProgramme(p)).join('')}</ul>` : ''}
    ${tous.length ? '' : '<button class="btn btn-principal btn-large" data-action="programmes">Créer un programme</button>'}`;
}

// Écran d'un programme : sa vie au quotidien (séance en cours, splits, chronologie).
function vuePrincipale(p) {
  gererVeille();
  flottant.innerHTML = '';
  const enCours = S.seanceEnCours();
  const seIci = enCours && enCours.programmeId === p.id;
  const actif = p.statut === 'en-cours';
  const faites = S.seancesDe(p.id);
  const chrono = S.chronologie(p);

  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="accueil" aria-label="Mes programmes">${I.retour}</button>
        <div class="bandeau-titre"><small>${STATUTS[p.statut]}</small><h1>${esc(p.nom)}</h1></div>
      </div>
      <div class="bandeau-chiffres">
        <span>${texteNbSeances(p) || '0 séance'}</span>
        <span>${p.debut ? `${p.fin ? `du ${dateCourte(p.debut)} au ${dateCourte(p.fin)}` : `depuis le ${dateCourte(p.debut)}`}` : 'pas encore commencé'}</span>
      </div>
      ${actions([['configurer', 'reglages', 'Configurer', `data-id="${p.id}"`], ['calendrier', 'calendrier', 'Calendrier', `data-id="${p.id}"`], ['stats', 'stats', 'Stats', `data-id="${p.id}"`]])}
    </header>

    ${p.statut !== 'termine' ? rappelsBlessures() : ''}
    ${p.statut === 'preparation' ? `
      <p class="aide centre">Ce programme est en préparation : construis ses splits, puis démarre-le le jour J.</p>
      <button class="btn btn-principal btn-large" data-action="basculer" data-id="${p.id}">${I.play} Démarrer ce programme</button>` : ''}

    ${seIci ? `
      <h3 class="titre-section">Séance en cours</h3>
      <button class="split encours" data-action="reprendre" style="--c:${enCours.couleur}">
        <span class="split-texte"><strong>${esc(enCours.nom)}</strong><small>${enCours.debut ? `${bilan(enCours).faites}/${bilan(enCours).series} séries · ${kg(Math.round(bilan(enCours).tonnage))} kg` : 'Ouverte, pas commencée'}</small></span>
        <span class="encours-temps" ${enCours.passee ? '' : 'data-temps-seance'}>${enCours.passee ? dateCourte(enCours.date) : enCours.debut ? duree(bilan(enCours).dureeSec) : 'Reprendre'}</span>
      </button>` : ''}

    ${p.statut !== 'termine' ? `
      <h3 class="titre-section">Splits</h3>
      ${p.splits.length ? '' : `<p class="vide">Ce programme n'a pas encore de split.</p><button class="btn btn-large" data-action="configurer" data-id="${p.id}">Configurer le programme</button>`}
      <ul class="pool" data-liste="splits" data-programme="${p.id}">
        ${p.splits.map((sp) => {
          const der = S.derniereDuSplit(p.id, sp.id);
          const j = der ? joursDepuis(der.date) : null;
          return `
          <li class="split" data-id="${sp.id}" style="--c:${sp.couleur}">
            <span class="poignee" data-glisser aria-label="Déplacer">${I.poignee}</span>
            <span class="split-texte">
              <strong>${esc(sp.nom)}</strong>
              <small>${der ? `${dateCourte(der.date)} · ${j === 0 ? "aujourd'hui" : `il y a ${j} j`}` : 'Pas encore fait'}${(() => { const n = sp.blocs.flatMap((b) => b.exos).reduce((t, e) => t + seriesExo(e), 0); return n ? ` · ${n} séries` : ''; })()}</small>
              ${sp.prevu ? `<small class="prevu-split">${I.calendrier}prévu ${dateCourte(sp.prevu)}${(() => { const e = -joursDepuis(sp.prevu); return e === 0 ? ", aujourd'hui" : e === 1 ? ', demain' : e > 1 ? `, dans ${e} j` : `, il y a ${-e} j`; })()}</small>` : ''}
            </span>
            ${actif ? `<button class="btn btn-petit" data-action="ouvrir" data-split="${sp.id}">Ouvrir</button>` : ''}
          </li>`;
        }).join('')}
      </ul>` : ''}

    ${p.splits.some((sp) => sp.blocs.length) ? `<details class="tour-splits"><summary>Séries par muscle <small>un tour de tes ${p.splits.length} splits</small><span class="chevron-droit">${I.bas}</span></summary>
      ${blocVolume(p.splits.flatMap((sp) => sp.blocs.flatMap((b) => b.exos)))}</details>` : ''}
    ${p.debut ? `
      <div class="titre-ligne"><h3 class="titre-section">Séances et activités</h3>
        ${actif ? `<button class="lien petit" data-action="activite">${I.plus} Activité libre</button>` : ''}</div>
      ${chrono.length ? `<ul class="historique">${chrono.slice().reverse().map(ligneChronologie).join('')}</ul>`
        : '<p class="vide">Tes séances terminées et tes activités libres (rando, vélo…) apparaîtront ici, par date.</p>'}` : ''}`;

  if (recapAOuvrir) {
    const id = recapAOuvrir;
    recapAOuvrir = null;
    setTimeout(() => aller(`#/recap/${id}`), 0);
  }
}

function fmtVolume(v, unite) {
  if (unite === 's' || unite === 'temps') return duree(v);
  if (unite === 'min' || unite === 'cardio') return `${kg(Math.round(v * 10) / 10)} min`;
  if (unite === 'reps' || unite === 'pdc') return `${Math.round(v)} reps`;
  return `${kg(Math.round(v))} kg`;
}
const fmtCourt = (v) => kg(Math.round(v));
const pctTexte = (x) => `${x > 0 ? '+' : ''}${Math.round(x * 100)} %`;

function vueStats(p) {
  flottant.innerHTML = '';
  const b = S.bilanProgramme(p);
  const seances = S.seancesDe(p.id);
  if (!p.debut || !seances.length) {
    app.innerHTML = `${teteStats(p)}<p class="vide">Les stats apparaîtront dès la première séance terminée.</p>`;
    return;
  }
  const { couloirs, ponctuels } = ST.couloirs(p, seances);
  const tonnages = ST.tonnageParSplit(p, seances).filter((x) => x.points.length);
  const rp = ST.ressentiPerformance(seances);
  derniersCouloirs = couloirs;

  const carteTonnage = ({ split, points }) => `
    <div class="carte-graphe">
      <p class="graphe-titre"><i style="--c:${split.couleur}"></i>${esc(split.nom)} <small>tonnage par séance</small></p>
      ${G.courbe({ points: points.map((x) => ({ etiquette: dateCourte(x.date), y: x.valeur, tip: `${kg(Math.round(x.valeur))} kg\n${dateCourte(x.date)}` })), format: fmtCourt })}
    </div>`;

  const ligneCouloir = (c) => {
    const pts = c.points;
    const evo = c.evolution;
    return `<li><button class="ligne-couloir" data-action="couloir" data-id="${c.id}">
      <span class="lc-nom"><strong>${esc(c.nom)}</strong><small>${pts.length ? `${pts.length} séance${pts.length > 1 ? 's' : ''}` : 'pas encore fait'}${c.retire ? ' · retiré du modèle' : ''}</small></span>
      ${pts.length ? G.mini(pts.map((x) => x.volume), pts.map((x, i) => (x.remplace ? i : -1)).filter((i) => i >= 0)) : ''}
      <span class="lc-val">${pts.length ? `<b>${fmtVolume(pts[pts.length - 1].volume, pts[pts.length - 1].unite)}</b><small class="${evo > 0 ? 'hausse' : evo < 0 ? 'baisse' : ''}">${evo != null ? pctTexte(evo) : '–'}</small>` : ''}</span>
    </button></li>`;
  };


  app.innerHTML = `
    ${teteStats(p)}
    <h3 class="titre-section">Bilan${p.statut === 'en-cours' ? ' à ce jour' : ''}</h3>
    ${blocBilan(b)}
    <button class="btn btn-large" data-action="export-donnees" data-id="${p.id}">${I.partage} Exporter les données</button>

    <h3 class="titre-section">Tonnage des séances</h3>
    ${tonnages.map(carteTonnage).join('')}

    <h3 class="titre-section">Exercices</h3>
    <p class="aide stats-aide">Volume de chaque exercice par séance : tonnage, ou reps et durée selon la mesure. Un rond vide marque une séance où il a été remplacé. Touche un exercice pour le détail.</p>
    ${p.splits.map((sp) => {
      const l = couloirs.filter((c) => c.splitId === sp.id);
      return l.length ? `<p class="sous-titre"><i style="--c:${sp.couleur}"></i>${esc(sp.nom)}</p><ul class="couloirs">${l.map(ligneCouloir).join('')}</ul>` : '';
    }).join('')}
    ${couloirs.some((c) => !p.splits.some((sp) => sp.id === c.splitId)) ? `<ul class="couloirs">${couloirs.filter((c) => !p.splits.some((sp) => sp.id === c.splitId)).map(ligneCouloir).join('')}</ul>` : ''}
    ${ponctuels.length ? `<p class="sous-titre">Ponctuels <small>ajoutés « en plus » en séance</small></p>
      <ul class="couloirs">${ponctuels.map((x) => `<li class="ligne-couloir statique"><span class="lc-nom"><strong>${esc(x.nom)}</strong><small>${dateCourte(x.date)} · ${esc(x.texte)}</small></span><span class="lc-val"><b>${fmtVolume(x.volume, x.unite)}</b></span></li>`).join('')}</ul>` : ''}

    ${statsMuscles(p, seances)}

    <h3 class="titre-section">Ressenti</h3>
    ${(() => {
      const items = [...seances.filter((x) => x.ressenti).map((x) => ({ cle: x.date + (x.debut || ''), y: x.ressenti, tip: `${x.ressenti}/10 · ${x.nom}\n${dateCourte(x.date)}`, etiquette: dateCourte(x.date) })),
        ...S.activitesDe(p).filter((a) => a.ressenti).map((a) => ({ cle: a.date + (a.heureDebut || '12:00'), y: a.ressenti, libre: true, tip: `${a.ressenti}/10 · ${a.nom} (activité libre)\n${dateCourte(a.date)}`, etiquette: dateCourte(a.date) }))]
        .sort((a, b) => a.cle.localeCompare(b.cle));
      return items.length >= 2 ? `<div class="carte-graphe">
        <p class="graphe-titre">Au fil des séances <small>trait épais : tendance sur 5 séances · gris : activités libres</small></p>
        ${G.ressenti(items)}
      </div>` : '<p class="vide">La courbe apparaîtra dès deux séances notées.</p>';
    })()}`;
  window.scrollTo(0, 0);
}

/** Séries faites par muscle, en moyenne par semaine depuis le début du programme. */
function statsMuscles(p, seances) {
  const exos = [];
  const par = new Map();
  for (const x of seances) for (const bl of x.blocs) for (const e of actifs(bl)) { exos.push(e); par.set(e, x); }
  const v = seriesParMuscle(exos, { faites: true, musclesDe: (e) => musclesDe(par.get(e), e) });
  if (!v.total) return '';
  const fin = p.fin && p.fin < aujourdhui() ? p.fin : aujourdhui();
  const semaines = Math.max(1, (ecartJours(p.debut, fin) + 1) / 7);
  const l = S.muscles().filter((m) => v.parMuscle.has(m.id)).map((m) => ({ m, ...v.parMuscle.get(m.id) })).sort((a, b) => b.p - a.p || b.s - a.s);
  const max = Math.max(...l.map((x) => (x.p + x.s) / semaines), 1);
  const f = (n) => (n / semaines).toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  return `<h3 class="titre-section">Séries par muscle</h3>
    <div class="carte-graphe">
      <p class="graphe-titre">Par semaine, en moyenne <small>séries faites · clair : en soutien (secondaire)</small></p>
      ${l.length ? `<ul class="barres-muscles">${l.map((x) => `<li><span class="bm-nom">${esc(x.m.nom)}</span>
        <span class="bm-barre"><i style="width:${(x.p / semaines / max) * 100}%"></i><i class="sec" style="width:${(x.s / semaines / max) * 100}%"></i></span>
        <span class="bm-val"><b>${x.p ? f(x.p) : ''}</b>${x.s ? `<small>+${f(x.s)}</small>` : ''}</span></li>`).join('')}</ul>` : ''}
      ${v.sansMuscle ? `<p class="volume-sans">${f(v.sansMuscle)} série${v.sansMuscle / semaines >= 2 ? 's' : ''} par semaine sans muscle indiqué : ajoute-les dans la config de tes splits.</p>` : ''}
    </div>`;
}

function teteStats(p) {
  return `<header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="ouvrir-programme" data-id="${p.id}" aria-label="Retour au programme">${I.retour}</button>
        <div class="bandeau-titre"><small>${esc(p.nom)}</small><h1>Stats</h1></div>
      </div>
      ${p.debut && S.seancesDe(p.id).length ? actions([['pdf-bilan', 'pdf', 'Bilan PDF', `data-id="${p.id}"`]]) : ''}
    </header>`;
}

function phraseRessenti(rp) {
  const f = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const morceaux = [];
  if (rp.nbBonnes && rp.nbMoins) {
    const ecart = rp.ressentiBonnes - rp.ressentiMoins;
    morceaux.push(Math.abs(ecart) < 0.5
      ? `Ton ressenti ne prédit pas ta performance : ${f(rp.ressentiBonnes)}/10 en moyenne sur tes meilleures séances, ${f(rp.ressentiMoins)}/10 sur les moins bonnes.`
      : ecart < 0
        ? `Tes meilleures séances ont un ressenti <b>plus bas</b> (${f(rp.ressentiBonnes)}/10) que les moins bonnes (${f(rp.ressentiMoins)}/10).`
        : `Tes meilleures séances ont un ressenti plus haut (${f(rp.ressentiBonnes)}/10) que les moins bonnes (${f(rp.ressentiMoins)}/10).`);
  }
  return morceaux.join(' ') || 'Pas encore assez de séances contrastées pour en tirer une tendance.';
}

let derniersCouloirs = [];

function fenetreCouloir(c) {
  const pts = c.points;
  ouvrirFenetre(`
    <h2>${esc(c.nom)}</h2>
    <p class="aide">${c.unite === 'min' ? 'Minutes de cardio' : c.unite === 'kg' ? `Tonnage${c.mesure === 'pdc' ? ' (poids du corps × pourcentage + lest)' : ''}` : c.unite === 'reps' ? 'Répétitions totales' : 'Durée totale'} par séance${c.evolution != null ? ` · <b>${pctTexte(c.evolution)}</b> entre la première et la dernière` : ''}.</p>
    ${pts.length ? G.courbe({ points: pts.map((x) => ({ etiquette: dateCourte(x.date), y: x.volume, creux: !!x.remplace, tip: `${fmtVolume(x.volume, x.unite)}\n${dateCourte(x.date)}${x.remplace ? ` · remplacé par ${x.remplace}` : ''}` })), format: c.unite === 's' ? (v) => duree(v) : fmtCourt, temps: c.unite === 's' }) : ''}
    <table class="table-couloir">
      <thead><tr><th>Date</th><th>Séries faites</th><th>Volume</th></tr></thead>
      <tbody>${pts.slice().reverse().map((x) => `<tr>
        <td>${dateCourte(x.date)}</td>
        <td>${esc(x.texte)}${x.nbSeries < x.nbPrevues ? ` <em>(${x.nbSeries}/${x.nbPrevues})</em>` : ''}${x.remplace ? `<br><em>remplacé par ${esc(x.remplace)}</em>` : ''}${x.changement ? `<br><em>forme modifiée${x.uni ? ' : unilatéral' : ''}</em>` : ''}</td>
        <td>${fmtVolume(x.volume, x.unite)}${x.chargeMax ? `<br><em>max ${kg(x.chargeMax)} kg</em>` : ''}</td></tr>`).join('')}</tbody>
    </table>
    <button class="btn btn-large" data-f="ok">Fermer</button>`);
  couche.querySelector('[data-f="ok"]').onclick = fermer;
}

// Glisser-déposer aimanté (splits de l'accueil et blocs de la séance).
// Les écouteurs sont sur la fenêtre : déplacer l'élément dans la page ne coupe pas le geste.
function activerGlisser(ev) {
  const poignee = ev.target.closest('[data-glisser]');
  if (!poignee) return;
  const item = poignee.closest('[data-id]');
  const liste = item?.parentElement;
  if (!liste?.dataset.liste) return;
  ev.preventDefault();
  item.classList.add('glisse');
  document.body.classList.add('en-glisse');
  let ty = 0;
  const centre = () => { const r = item.getBoundingClientRect(); return r.top - ty + r.height / 2; };
  const ecart = ev.clientY - centre();
  let derniereY = ev.clientY;
  let defile = 0;

  const placer = (y) => {
    const doigt = y - ecart;
    const voisins = [...liste.children];
    const i = voisins.indexOf(item);
    const prec = voisins[i - 1], suiv = voisins[i + 1];
    const animer = (fn) => {
      const avant = new Map(voisins.filter((x) => x !== item).map((x) => [x, x.getBoundingClientRect().top]));
      fn();
      for (const [x, t] of avant) {
        const d = t - x.getBoundingClientRect().top;
        if (!d) continue;
        x.style.transition = 'none';
        x.style.transform = `translateY(${d}px)`;
        x.getBoundingClientRect();
        x.style.transition = 'transform .18s ease';
        x.style.transform = '';
      }
    };
    if (prec && doigt < prec.getBoundingClientRect().top + prec.offsetHeight / 2) animer(() => liste.insertBefore(item, prec));
    else if (suiv && doigt > suiv.getBoundingClientRect().top + suiv.offsetHeight / 2) animer(() => liste.insertBefore(item, suiv.nextSibling));
    item.style.transition = 'none';
    item.style.transform = '';
    ty = 0;
    ty = doigt - centre();
    item.style.transform = `translateY(${ty}px)`;
  };
  // Défilement automatique près des bords de l'écran.
  const boucle = () => {
    if (!defile) return;
    window.scrollBy(0, defile);
    placer(derniereY);
    requestAnimationFrame(boucle);
  };
  const suivre = (e) => {
    derniereY = e.clientY;
    placer(e.clientY);
    const h = window.innerHeight;
    const avant = defile;
    defile = e.clientY < 70 ? -8 : e.clientY > h - 110 ? 8 : 0;
    if (defile && !avant) requestAnimationFrame(boucle);
  };
  const lacher = () => {
    defile = 0;
    window.removeEventListener('pointermove', suivre);
    window.removeEventListener('pointerup', lacher);
    window.removeEventListener('pointercancel', lacher);
    item.style.transition = 'transform .16s ease';
    item.style.transform = '';
    setTimeout(() => {
      item.classList.remove('glisse');
      item.style.transition = '';
      document.body.classList.remove('en-glisse');
    }, 170);
    const ids = [...liste.children].map((x) => x.dataset.id);
    const trier = (arr) => arr.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    if (liste.dataset.liste === 'splits') S.ordonnerSplits(liste.dataset.programme, ids);
    else if (liste.dataset.liste === 'modele') {
      trier(S.programme(liste.dataset.programme).splits.find((x) => x.id === liste.dataset.split).blocs);
      S.enregistrer();
    } else {
      const s = active();
      s.blocs.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
      S.enregistrer();
    }
  };
  window.addEventListener('pointermove', suivre, { passive: true });
  window.addEventListener('pointerup', lacher);
  window.addEventListener('pointercancel', lacher);
}

// --- Activités libres et dates --------------------------------------------------------

const SUGGESTIONS = ['Rando', 'Vélo', 'Course', 'Balade', 'Natation', 'Cardio'];

function choixRessenti(valeur) {
  return `<div class="choix ressenti" data-groupe>
    <input type="hidden" name="ressenti" value="${valeur || ''}">
    ${Array.from({ length: 10 }, (_, i) => `<button type="button" class="puce ${valeur === i + 1 ? 'choisi' : ''}" data-choix="${i + 1}">${i + 1}</button>`).join('')}
  </div>
  <div class="ressenti-legende"><span>KO</span><span>En forme</span></div>`;
}

function fenetreActivite(a) {
  const nouvelle = !a;
  a = a || { nom: '', date: aujourdhui() };
  ouvrirFenetre(`
    <form>
      <h2>${nouvelle ? 'Activité libre' : esc(a.nom)}</h2>
      <label class="champ"><span>Activité</span><input name="nom" value="${esc(a.nom)}" required autocomplete="off" autocapitalize="sentences" placeholder="Rando"></label>
      <div class="choix suggestions">${SUGGESTIONS.map((x) => `<button type="button" class="puce" data-suggestion="${x}">${x}</button>`).join('')}</div>
      <label class="champ"><span>Date</span><input type="date" name="date" value="${a.date}" required></label>
      <div class="deux">
        <label class="champ"><span>Départ</span><input type="time" name="heureDebut" value="${a.heureDebut || ''}"></label>
        <label class="champ"><span>Arrivée</span><input type="time" name="heureFin" value="${a.heureFin || ''}"></label>
      </div>
      <div class="deux">
        <label class="champ"><span>Distance (km)</span><input name="distance" inputmode="decimal" value="${a.distance != null ? String(a.distance).replace('.', ',') : ''}"></label>
        <label class="champ"><span>Dénivelé + (m)</span><input name="deplus" inputmode="numeric" value="${a.deplus ?? ''}"></label>
      </div>
      <label class="champ"><span>Lieu</span><input name="lieu" value="${esc(a.lieu || '')}" autocapitalize="sentences"></label>
      <label class="champ"><span>Lien vers la trace</span><input type="url" name="lien" value="${esc(a.lien || '')}" placeholder="https://"></label>
      ${a.lien ? `<a class="lien petit" href="${esc(a.lien)}" target="_blank" rel="noopener">Ouvrir la trace</a>` : ''}
      <p class="titre-choix">Ressenti</p>
      ${choixRessenti(a.ressenti)}
      <label class="champ"><span>Note</span><textarea name="note" rows="2">${esc(a.note || '')}</textarea></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouvelle ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cette activité</button></div>'}
    </form>`, (fd) => {
    const n = (k) => { const v = String(fd.get(k) || '').trim(); return v ? num(v) : null; };
    Object.assign(a, {
      nom: majuscule(fd.get('nom')), date: fd.get('date'),
      heureDebut: fd.get('heureDebut') || null, heureFin: fd.get('heureFin') || null,
      distance: n('distance'), deplus: n('deplus') != null ? Math.round(n('deplus')) : null,
      lieu: fd.get('lieu').trim(), lien: fd.get('lien').trim(),
      ressenti: parseInt(fd.get('ressenti'), 10) || null, note: fd.get('note').trim(),
    });
    S.enregistrerActivite(a);
    fermer(); route();
    const pc = S.programmeEnCours();
    toast(pc?.debut && a.date < pc.debut ? `Enregistrée, avant le début de ${pc.nom} : visible dans le programme précédent` : nouvelle ? 'Activité ajoutée' : 'Activité enregistrée');
  });
  const form = couche.querySelector('form');
  form.querySelectorAll('[data-suggestion]').forEach((b) => { b.onclick = () => { form.elements.nom.value = b.dataset.suggestion; }; });
  const sup = form.querySelector('[data-f="supprimer"]');
  if (sup) sup.onclick = () => { if (confirmerDeux(sup)) { S.supprimerActivite(a.id); fermer(); route(); toast('Activité supprimée'); } };
}

function fenetreDate(s, apres) {
  const terminee = !!s.fin && S.get().encours !== s.id;
  ouvrirFenetre(`
    <form>
      <h2>Date de la séance</h2>
      <p class="aide">${terminee ? 'La séance se range à cette date dans la chronologie.' : 'Pour saisir une séance faite un autre jour : choisis sa date, et ses heures si tu les connais.'}</p>
      <label class="champ"><span>Date</span><input type="date" name="date" value="${s.date}" max="${aujourdhui()}" required></label>
      <div class="deux">
        <label class="champ"><span>Début</span><input type="time" name="debut" value="${s.passee || terminee ? S.heure(s.debut) : ''}"></label>
        <label class="champ"><span>Fin</span><input type="time" name="fin" value="${(s.passee || terminee) && s.fin ? S.heure(s.fin) : ''}"></label>
      </div>
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => {
    S.dater(s, fd.get('date'), fd.get('debut') || null, fd.get('fin') || null);
    fermer(); apres();
  });
}

// --- Calendrier de planification -------------------------------------------------------

let calMois = null;   // « AAAA-MM » affiché
let calMode = null;   // id de split, 'libre', 'bloquer' ou null

const ajouterJours = (iso, n) => { const d = new Date(`${iso}T12:00:00`); d.setDate(d.getDate() + n); return aujourdhui(d); };
const ecartJours = (a, b) => Math.round((new Date(`${b}T12:00:00`) - new Date(`${a}T12:00:00`)) / 864e5);

function vueCalendrier(p) {
  flottant.innerHTML = '';
  const pl = S.plan(p);
  const auj = aujourdhui();
  calMois ||= auj.slice(0, 7);
  const [an, mo] = calMois.split('-').map(Number);
  const premier = `${calMois}-01`;
  const decalage = (new Date(`${premier}T12:00:00`).getDay() + 6) % 7; // lundi = 0
  const nbJours = new Date(an, mo, 0).getDate();
  const debutGrille = ajouterJours(premier, -decalage);
  const nbCases = Math.ceil((decalage + nbJours) / 7) * 7;

  // Contenu par jour
  const parJour = {};
  const ajouter = (date, html) => { (parJour[date] ||= []).push(html); };
  for (const s of S.seancesDe(p.id)) ajouter(s.date, `<span class="cal-item fait" style="--c:${s.couleur}">${esc(s.nom)}</span>`);
  for (const a of S.activitesDe(p)) ajouter(a.date, `<span class="cal-item activite">${esc(a.nom)}</span>`);
  for (const sp of p.splits) {
    const date = pl.splits[sp.id];
    if (!date) continue;
    const der = S.derniereDuSplit(p.id, sp.id);
    const j = der ? ecartJours(der.date, date) : null;
    ajouter(date, `<span class="cal-item prevu" style="--c:${sp.couleur}">${esc(sp.nom)}${j != null ? `<em>${j} j</em>` : ''}</span>`);
  }
  for (const l of pl.libres) ajouter(l.date, `<span class="cal-item prevu libre">${esc(l.nom)}</span>`);

  const cases = Array.from({ length: nbCases }, (_, i) => {
    const date = ajouterJours(debutGrille, i);
    const horsMois = date.slice(0, 7) !== calMois;
    const cls = [horsMois && 'hors', date === auj && 'auj', date < auj && 'passe', pl.bloques.includes(date) && 'bloque'].filter(Boolean).join(' ');
    return `<button class="cal-jour ${cls}" data-action="cal-jour" data-date="${date}">
      <span class="cal-num">${Number(date.slice(8))}</span>${(parJour[date] || []).join('')}</button>`;
  }).join('');

  const nomMois = new Date(an, mo - 1, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  const modeNom = calMode === 'libre' ? 'une séance libre' : calMode === 'bloquer' ? 'un jour bloqué' : esc(p.splits.find((x) => x.id === calMode)?.nom || '');
  const modifie = p.splits.some((sp) => (pl.splits[sp.id] || null) !== (sp.prevu || null));

  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="ouvrir-programme" data-id="${p.id}" aria-label="Retour au programme">${I.retour}</button>
        <div class="bandeau-titre"><small>${esc(p.nom)}</small><h1>Calendrier</h1></div>
      </div>
    </header>

    <p class="titre-choix">Placer</p>
    <div class="cal-outils">
      ${p.splits.map((sp) => `<button class="cal-outil ${calMode === sp.id ? 'actif' : ''}" data-action="cal-mode" data-mode="${sp.id}" style="--c:${sp.couleur}">
        <i class="${pl.splits[sp.id] ? 'place' : ''}"></i>${esc(sp.nom)}</button>`).join('')}
      <button class="cal-outil autre ${calMode === 'libre' ? 'actif' : ''}" data-action="cal-mode" data-mode="libre"><i class="pointille"></i>Séance libre</button>
      <button class="cal-outil autre ${calMode === 'bloquer' ? 'actif' : ''}" data-action="cal-mode" data-mode="bloquer"><i class="hachure"></i>Bloquer un jour</button>
    </div>
    <p class="aide cal-aide">${calMode ? `Touche un jour pour placer ${modeNom}. Retouche-le pour l'enlever.` : 'Choisis ce que tu veux placer, puis touche un jour. Carré plein : split déjà placé.'}</p>

    <div class="cal">
      <div class="cal-tete">
        <button class="btn-icone" data-action="cal-mois" data-pas="-1" aria-label="Mois précédent">${I.retour}</button>
        <strong>${nomMois}</strong>
        <button class="btn-icone" data-action="cal-mois" data-pas="1" aria-label="Mois suivant">${I.droite}</button>
      </div>
      <div class="cal-semaine">${['lun', 'mar', 'mer', 'jeu', 'ven', 'sam', 'dim'].map((j) => `<span>${j}</span>`).join('')}</div>
      <div class="cal-grille">${cases}</div>
    </div>

    <button class="btn btn-principal btn-large" data-action="cal-appliquer" data-id="${p.id}">Appliquer les dates aux splits à venir</button>
    <p class="aide centre">${modifie ? 'Des changements ne sont pas encore appliqués. ' : ''}Un split sans date placée perd sa date prévue. Les dates restent indicatives : tu ouvres le split que tu veux, quand tu veux.</p>`;
}

function calToucherJour(p, date) {
  const pl = S.plan(p);
  const auj = aujourdhui();
  if (!calMode) {
    const libre = pl.libres.find((l) => l.date === date);
    if (libre) return fenetreLibre(p, libre);
    return toast('Choisis d\'abord quoi placer');
  }
  if (date < auj) return toast('On ne planifie que les jours à venir');
  if (calMode === 'bloquer') {
    if (pl.bloques.includes(date)) pl.bloques = pl.bloques.filter((d) => d !== date);
    else {
      pl.bloques = [...pl.bloques, date];
      // Un jour bloqué libère ce qui y était placé.
      const retires = p.splits.filter((sp) => pl.splits[sp.id] === date);
      retires.forEach((sp) => { delete pl.splits[sp.id]; });
      const libres = pl.libres.filter((l) => l.date === date);
      pl.libres = pl.libres.filter((l) => l.date !== date);
      const noms = [...retires.map((sp) => sp.nom), ...libres.map((l) => l.nom)];
      if (noms.length) toast(`Retiré : ${noms.join(', ')}`);
    }
  } else if (calMode === 'libre') {
    const deja = pl.libres.find((l) => l.date === date);
    if (deja) pl.libres = pl.libres.filter((l) => l !== deja);
    else pl.libres.push({ id: uid('l'), date, nom: 'Séance libre' });
  } else {
    if (pl.bloques.includes(date)) return toast('Ce jour est bloqué');
    pl.splits[calMode] = pl.splits[calMode] === date ? null : date;
    if (!pl.splits[calMode]) delete pl.splits[calMode];
  }
  S.enregistrer();
  vueCalendrier(p);
}

function fenetreLibre(p, libre) {
  fenetreNom('Séance libre', libre.nom, `Prévue le ${dateCourte(libre.date)}. Donne-lui son vrai nom (Rando, Vélo…).`, (n) => {
    libre.nom = majuscule(n); S.enregistrer(); fermer(); vueCalendrier(p);
  });
  const f = couche.querySelector('form');
  f.insertAdjacentHTML('beforeend', '<div class="actions-sec"><button type="button" class="lien danger" data-f="retirer">Retirer du calendrier</button></div>');
  f.querySelector('[data-f="retirer"]').onclick = () => {
    const pl = S.plan(p);
    pl.libres = pl.libres.filter((l) => l !== libre);
    S.enregistrer(); fermer(); vueCalendrier(p);
  };
}

// --- Corps : poids et mensurations -----------------------------------------------------

const signe = (x, unite) => `${x > 0 ? '+' : x < 0 ? '−' : '±'}${kg(Math.abs(Math.round(x * 10) / 10))} ${unite}`;

function corpsPendant(p) {
  return S.corps().points.map((pt) => ({ pt, ev: S.evolutionPendant(p, pt.id) })).filter((x) => x.ev)
    .map(({ pt, ev }) => `${pt.nom} : ${kg(ev.depart.valeur)} → ${kg(ev.arrivee.valeur)} ${pt.unite} (${signe(ev.ecart, pt.unite)}) · ${dateCourte(ev.depart.date)} → ${dateCourte(ev.arrivee.date)}`);
}

function vueCorps() {
  flottant.innerHTML = '';
  const c = S.corps();
  const actifs = c.points.filter((pt) => pt.actif);
  const groupes = [...new Set(actifs.map((pt) => pt.groupe || 'Autres'))];
  const programmes = S.get().programmes.filter((p) => p.debut).sort((a, b) => b.debut.localeCompare(a.debut));

  const lignePoint = (pt) => {
    const serie = S.serieCorps(pt.id);
    const der = serie[serie.length - 1];
    const ecart = serie.length > 1 ? der.valeur - serie[0].valeur : null;
    return `<li><button class="ligne-couloir" data-action="point-corps" data-id="${pt.id}">
      <span class="lc-nom"><strong>${esc(pt.nom)}</strong><small>${der ? (serie.length > 1 ? `depuis le ${dateNum(serie[0].date)}` : dateCourte(der.date, true)) : 'pas encore mesuré'}</small></span>
      ${serie.length > 1 ? G.mini(serie.map((x) => x.valeur)) : ''}
      <span class="lc-val">${der ? `<b>${kg(der.valeur)} ${pt.unite}</b><small>${ecart != null ? signe(ecart, pt.unite) : ''}</small>` : ''}</span>
    </button></li>`;
  };

  const carteProgramme = (p) => {
    const lignes = actifs.map((pt) => ({ pt, ev: S.evolutionPendant(p, pt.id) })).filter((x) => x.ev);
    return `<div class="carte-graphe">
      <p class="graphe-titre">${esc(p.nom)} <small>${dateCourte(p.debut)}${p.fin ? ` → ${dateCourte(p.fin)}` : ' → aujourd\'hui'}</small></p>
      ${lignes.length ? `<ul class="evolutions">${lignes.map(({ pt, ev }) => `<li><span>${esc(pt.nom)}</span><span class="ev-val">${kg(ev.depart.valeur)} → ${kg(ev.arrivee.valeur)} ${pt.unite}</span><b>${signe(ev.ecart, pt.unite)}</b></li>`).join('')}</ul>`
        : '<p class="phrase">Pas assez de mesures : il en faut une au début (ou juste avant) et une autre pendant le programme.</p>'}
    </div>`;
  };

  app.innerHTML = `
    ${enteteSante('mesures', [['nouvelle-mesure', 'plus', 'Mesure'], ['points-corps', 'regle', 'Points'], ...(c.mesures.length ? [['pdf-mesures', 'pdf', 'PDF']] : [])])}

    ${c.mesures.length ? `
      ${carteReperes()}
      ${groupes.map((g) => {
        const l = actifs.filter((pt) => (pt.groupe || 'Autres') === g);
        return `<p class="sous-titre">${esc(g)}</p><ul class="couloirs">${l.map(lignePoint).join('')}</ul>`;
      }).join('')}

      ${programmes.length ? `<h3 class="titre-section">Pendant les programmes</h3>${programmes.map(carteProgramme).join('')}` : ''}

      <h3 class="titre-section">Mesures</h3>
      <ul class="historique">${c.mesures.slice().reverse().map((m) => {
        const n = Object.keys(m.valeurs).length;
        return `<li><button class="ligne-histo mesure" data-action="mesure" data-id="${m.id}">
          <span class="histo-texte"><strong>${dateCourte(m.date, true)}</strong><small>${n} valeur${n > 1 ? 's' : ''}${m.note ? ` · ${esc(m.note)}` : ''}</small></span>
          <span class="chevron-droit">${I.droite}</span></button></li>`;
      }).join('')}</ul>`
    : `<p class="vide">Note ton poids et tes mensurations quand tu veux : l'appli trace leur évolution et la croise avec tes programmes.</p>
       <button class="btn btn-principal btn-large" data-action="nouvelle-mesure">${I.plus} Première mesure</button>`}`;
  window.scrollTo(0, 0);
}

// --- Repères selon la taille (pas d'IMC) ---------------------------------------------

const COULEURS_WHTR = { ok: '#d3ebe3', vigilance: '#f4e4c3', agir: '#f0d2cc' };
const fmtRepere = (v, d = 1) => v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d });
const TEXTE_WHTR = { bas: 'Sous 0,4 : en dessous des repères', ok: 'Sous la moitié de ta taille : rien de particulier', vigilance: 'Au-dessus de la moitié de ta taille : vigilance', agir: 'Agir : parles-en à ton médecin' };
const RAPPEL_TOUR = 'À mi-chemin entre le bas des côtes et le haut des hanches, en expirant normalement';

function carteReperes() {
  const h = S.taille(), pt = S.pointTourTaille();
  if (!h || !pt) {
    return `<button class="carte-invite" data-action="taille">${I.regle}<span><strong>${h ? 'Choisis ton point « tour de taille »' : 'Ajoute ta taille'}</strong>
      <small>Une seule fois : l'appli en tire des repères liés au tour de taille, plus parlants que l'IMC pour un sportif musclé.</small></span><span class="chevron-droit">${I.droite}</span></button>`;
  }
  const l = S.reperesCorps();
  const tete = `<p class="graphe-titre">Repères<button class="lien" data-action="taille">Modifier</button></p><small class="rp-sous">taille ${kg(h)} cm${l.length ? ` · tour de taille du ${dateCourte(l[l.length - 1].date, true)}` : ''}</small>`;
  if (!l.length) return `<div class="carte-graphe reperes">${tete}<p class="phrase">Mesure ton ${esc(pt.nom.toLowerCase())} (${RAPPEL_TOUR.toLowerCase()}) : les repères apparaîtront.</p></div>`;
  const der = l[l.length - 1], z = S.zoneWhtr(der.whtr), prem = l[0];
  const mg = l.filter((x) => x.ffmiN != null), derMg = mg[mg.length - 1];
  const depuis = (a, b, unite, d = 1) => (l.length > 1 && a !== b ? `${b - a > 0 ? '+' : '−'}${fmtRepere(Math.abs(b - a), d)}${unite} depuis le ${dateNum(prem.date)}` : '');
  return `<div class="carte-graphe reperes">${tete}
    <button class="repere" data-action="repere" data-r="whtr">
      <span class="rp-tete"><span>Tour de taille / taille</span><b>${fmtRepere(der.whtr, 2)}</b></span>
      ${G.jauge({ valeur: der.whtr, zones: S.ZONES_WHTR.map((x) => ({ ...x, couleur: COULEURS_WHTR[x.cle] })), format: (v) => fmtRepere(v) })}
      <small class="rp-texte zone-${z.cle}">${TEXTE_WHTR[z.cle]}</small>
    </button>
    <button class="repere" data-action="repere" data-r="rfm">
      <span class="rp-tete"><span>Graisse estimée <i>RFM</i></span>${l.length > 1 ? G.mini(l.map((x) => x.rfm)) : ''}<b>${fmtRepere(der.rfm)} %</b></span>
      <small class="rp-texte">${depuis(prem.rfm, der.rfm, ' pt') || 'Une estimation à suivre dans le temps'}</small>
    </button>
    ${derMg ? `<button class="repere" data-action="repere" data-r="ffmi">
      <span class="rp-tete"><span>Masse maigre <i>FFMI normalisé</i></span>${mg.length > 1 ? G.mini(mg.map((x) => x.ffmiN)) : ''}<b>${fmtRepere(derMg.ffmiN)}</b></span>
      <small class="rp-texte">${kg(Math.round(derMg.maigre * 10) / 10)} kg de masse maigre estimée · repère : vers 25, limite haute naturelle décrite</small>
    </button>` : '<p class="phrase">Une pesée ajoutera la masse maigre (FFMI).</p>'}
    <p class="aide">Calculés à chaque tour de taille, avec le poids du même jour ou le plus proche. Des estimations : regarde surtout la tendance.</p>
  </div>`;
}

const INFOS_REPERES = {
  whtr: { titre: 'Tour de taille / taille', unite: '', d: 2, aide: "Repère NICE (2022) : garder son tour de taille sous la moitié de sa taille. De 0,4 à 0,49 : rien de particulier ; de 0,5 à 0,59 : vigilance ; 0,6 et plus : agir. Il reflète la graisse autour des organes, mieux que l'IMC.", source: 'NICE, guideline NG246, 2022' },
  rfm: { titre: 'Graisse estimée (RFM)', unite: ' %', d: 1, aide: "Relative fat mass, pour un homme : 64 − 20 × taille / tour de taille. Validée contre la DXA, elle colle mieux à la masse grasse réelle que l'IMC. Pas encore de seuils issus d'études de suivi : regarde la tendance plutôt que la valeur.", source: 'Woolcott et Bergman, Scientific Reports, 2018' },
  ffmi: { titre: 'Masse maigre (FFMI)', unite: '', d: 1, aide: 'Masse maigre = poids × (1 − graisse estimée). FFMI = masse maigre / taille² ; normalisé à 1,80 m en ajoutant 6,3 × (1,8 − taille). Repère : vers 25, la limite haute décrite chez des pratiquants sans produits dopants. Il enchaîne deux estimations : suis la tendance.', source: 'Kouri et coll., Clinical Journal of Sport Medicine, 1995' },
};

function fenetreRepere(cle) {
  const info = INFOS_REPERES[cle];
  const val = (x) => (cle === 'ffmi' ? x.ffmiN : x[cle]);
  const l = S.reperesCorps().filter((x) => val(x) != null);
  const f = (v) => fmtRepere(v, info.d);
  ouvrirFenetre(`
    <h2>${info.titre}</h2>
    ${l.length > 1 ? G.courbe({ points: l.map((x) => ({ etiquette: dateNum(x.date), y: val(x), tip: `${f(val(x))}${info.unite}\n${dateCourte(x.date, true)} · tour ${kg(x.tour)} cm${x.poids ? ` · ${kg(x.poids)} kg` : ''}` })), format: (v) => f(v), seuils: cle === 'whtr' ? [0.5, 0.6] : cle === 'ffmi' ? [25] : [] }) : '<p class="aide">Une deuxième mesure du tour de taille tracera la courbe.</p>'}
    <p class="aide">${info.aide}</p>
    <table class="table-couloir">
      <thead><tr><th>Date</th><th>Tour</th><th>${cle === 'whtr' ? 'Rapport' : cle === 'rfm' ? 'Graisse' : 'FFMI'}</th></tr></thead>
      <tbody>${l.slice().reverse().map((x) => `<tr><td>${dateCourte(x.date, true)}</td><td>${kg(x.tour)} cm</td><td>${f(val(x))}${info.unite}${cle === 'ffmi' ? ` <small>(brut ${f(x.ffmi)})</small>` : ''}</td></tr>`).join('')}</tbody>
    </table>
    <p class="source">Source : ${info.source}</p>
    <button class="btn btn-large" data-f="ok">Fermer</button>`);
  couche.querySelector('[data-f="ok"]').onclick = fermer;
}

function fenetreTaille() {
  const pts = S.corps().points.filter((x) => x.unite === 'cm');
  const auto = S.pointTourTaille();
  ouvrirFenetre(`
    <form>
      <h2>Ta taille</h2>
      <p class="aide">Saisie une seule fois. Elle sert aux repères liés au tour de taille ; l'IMC n'est utilisé nulle part.</p>
      <label class="champ"><span>Taille en cm</span><input name="taille" inputmode="decimal" value="${S.taille() ? String(S.taille()).replace('.', ',') : ''}" autocomplete="off"></label>
      <label class="champ"><span>Point du tour de taille</span><select name="point">${pts.map((x) => `<option value="${x.id}" ${auto?.id === x.id ? 'selected' : ''}>${esc(x.nom)}</option>`).join('')}</select></label>
      <p class="aide">${RAPPEL_TOUR}.</p>
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => {
    const t = num(fd.get('taille'));
    if (!(t >= 120 && t <= 230)) return toast('Indique ta taille en centimètres (ex. 178)');
    S.definirTaille(Math.round(t * 10) / 10);
    S.choisirPointTaille(fd.get('point') || null);
    fermer(); vueCorps(); toast('Taille enregistrée');
  });
}

function fenetreMesure(m) {
  const c = S.corps();
  const nouvelle = !m;
  m = m || { date: aujourdhui(), valeurs: {}, note: '' };
  const actifs = c.points.filter((pt) => pt.actif || m.valeurs[pt.id] != null);
  const groupes = [...new Set(actifs.map((pt) => pt.groupe || 'Autres'))];
  const derniere = (pt) => { const s = S.serieCorps(pt.id).filter((x) => x.mesureId !== m.id); return s[s.length - 1]?.valeur; };
  ouvrirFenetre(`
    <form>
      <h2>${nouvelle ? 'Nouvelle mesure' : `Mesure du ${dateCourte(m.date, true)}`}</h2>
      <label class="champ"><span>Date</span><input type="date" name="date" value="${m.date}" max="${aujourdhui()}" required></label>
      <p class="aide">Remplis seulement ce que tu as mesuré. En gris : ta dernière valeur.</p>
      ${groupes.map((g) => `<p class="titre-choix">${esc(g)}</p>
        ${actifs.filter((pt) => (pt.groupe || 'Autres') === g).map((pt) => `
          <label class="ligne-mesure"><span>${esc(pt.nom)}${pt.id === S.pointTourTaille()?.id ? `<small class="rappel-mesure">${RAPPEL_TOUR}</small>` : ''}</span>
            <span class="mini-champ"><input name="v-${pt.id}" inputmode="decimal" value="${m.valeurs[pt.id] != null ? String(m.valeurs[pt.id]).replace('.', ',') : ''}" placeholder="${derniere(pt) != null ? String(derniere(pt)).replace('.', ',') : ''}"><span>${pt.unite}</span></span></label>`).join('')}`).join('')}
      <label class="champ"><span>Note</span><textarea name="note" rows="2" placeholder="Le matin à jeun, après la séance…">${esc(m.note || '')}</textarea></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouvelle ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cette mesure</button></div>'}
    </form>`, (fd) => {
    const valeurs = {};
    for (const pt of actifs) {
      const v = String(fd.get(`v-${pt.id}`) || '').trim();
      if (v) valeurs[pt.id] = Math.round(num(v) * 100) / 100;
    }
    if (!Object.keys(valeurs).length) return toast('Saisis au moins une valeur');
    Object.assign(m, { date: fd.get('date'), valeurs, note: fd.get('note').trim() });
    S.enregistrerMesure(m);
    fermer(); vueCorps();
    toast(nouvelle ? 'Mesure enregistrée' : 'Mesure modifiée');
  });
  const sup = couche.querySelector('[data-f="supprimer"]');
  if (sup) sup.onclick = () => { if (confirmerDeux(sup)) { S.supprimerMesure(m.id); fermer(); vueCorps(); toast('Mesure supprimée'); } };
}

function fenetrePoints() {
  const c = S.corps();
  const ligne = (pt) => `
    <div class="ligne-point" data-point="${pt.id}">
      <label class="interrupteur" aria-label="Utiliser ce point"><input type="checkbox" name="actif" ${pt.actif ? 'checked' : ''}><span></span></label>
      <input class="nom-point" name="nom" value="${esc(pt.nom)}" autocapitalize="sentences">
      <select name="unite">${['cm', 'kg', '%'].map((u) => `<option ${u === pt.unite ? 'selected' : ''}>${u}</option>`).join('')}</select>
    </div>`;
  ouvrirFenetre(`
    <form>
      <h2>Points de mesure</h2>
      <p class="aide">Décoche un point pour ne plus le proposer : ses anciennes valeurs restent. Ajoute autant de hauteurs que tu veux (bras haut, milieu, bas…).</p>
      <div data-points>${c.points.map(ligne).join('')}</div>
      <div class="deux"><label class="champ"><span>Nouveau point</span><input name="nouveau" placeholder="Bras gauche, haut" autocapitalize="sentences"></label>
        <label class="champ"><span>Groupe</span><input name="groupe" placeholder="Bras" autocapitalize="sentences"></label></div>
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd, form) => {
    form.querySelectorAll('[data-point]').forEach((l) => {
      const pt = c.points.find((x) => x.id === l.dataset.point);
      pt.actif = l.querySelector('[name=actif]').checked;
      pt.nom = majuscule(l.querySelector('[name=nom]').value) || pt.nom;
      pt.unite = l.querySelector('[name=unite]').value;
    });
    const n = majuscule(fd.get('nouveau'));
    if (n) {
      const groupe = majuscule(fd.get('groupe')) || 'Autres';
      const pt = { id: uid('m'), nom: n, unite: n.toLowerCase().includes('poids') ? 'kg' : 'cm', groupe, actif: true };
      // Rangé à la fin de son groupe.
      const i = c.points.map((x) => x.groupe).lastIndexOf(groupe);
      c.points.splice(i >= 0 ? i + 1 : c.points.length, 0, pt);
    }
    S.enregistrer(); fermer(); vueCorps();
    toast('Points enregistrés');
  });
}

function fenetrePointCorps(pt) {
  const serie = S.serieCorps(pt.id);
  const programmes = S.get().programmes.filter((p) => p.debut).sort((a, b) => b.debut.localeCompare(a.debut));
  const evos = programmes.map((p) => ({ p, ev: S.evolutionPendant(p, pt.id) })).filter((x) => x.ev);
  ouvrirFenetre(`
    <h2>${esc(pt.nom)}</h2>
    ${serie.length > 1 ? G.courbe({ points: serie.map((x) => ({ etiquette: dateNum(x.date), y: x.valeur, tip: `${kg(x.valeur)} ${pt.unite}\n${dateCourte(x.date, true)}` })), format: (v) => kg(v) }) : '<p class="aide">Une deuxième mesure tracera la courbe.</p>'}
    ${evos.length ? `<p class="titre-choix">Pendant les programmes</p><ul class="evolutions">${evos.map(({ p, ev }) => `<li><span>${esc(p.nom)}</span><span class="ev-val">${kg(ev.depart.valeur)} → ${kg(ev.arrivee.valeur)}</span><b>${signe(ev.ecart, pt.unite)}</b></li>`).join('')}</ul>` : ''}
    <table class="table-couloir">
      <thead><tr><th>Date</th><th>Valeur</th><th>Écart</th></tr></thead>
      <tbody>${serie.slice().reverse().map((x, i, l) => `<tr><td>${dateCourte(x.date, true)}</td><td>${kg(x.valeur)} ${pt.unite}</td><td>${l[i + 1] ? signe(x.valeur - l[i + 1].valeur, pt.unite) : ''}</td></tr>`).join('')}</tbody>
    </table>
    <button class="btn btn-large" data-f="ok">Fermer</button>`);
  couche.querySelector('[data-f="ok"]').onclick = fermer;
}

// --- Configuration : programmes ---------------------------------------------------

const STATUTS = { 'en-cours': 'En cours', preparation: 'En préparation', termine: 'Terminé' };

function vueProgrammes() {
  flottant.innerHTML = '';
  const tous = S.get().programmes;
  const groupe = (statut) => tous.filter((p) => p.statut === statut);
  const carte = (p) => {
    const b = S.bilanProgramme(p);
    const dates = p.debut ? `${dateCourte(p.debut)}${p.fin ? ` → ${dateCourte(p.fin)}` : ''}` : 'Pas encore commencé';
    return `<li><button class="split ligne-prog" data-action="programme" data-id="${p.id}" data-depuis="gestion" style="--c:var(--b)">
      <span class="split-texte"><strong>${esc(p.nom)}</strong><small>${dates} · ${p.splits.length} split${p.splits.length > 1 ? 's' : ''}${texteNbSeances(p) ? ` · ${texteNbSeances(p)}` : ''}</small></span>
      <span class="chevron-droit">${I.droite}</span>
    </button></li>`;
  };
  const section = (statut) => (groupe(statut).length ? `<h3 class="titre-section">${STATUTS[statut]}</h3><ul class="pool">${groupe(statut).map(carte).join('')}</ul>` : '');
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="accueil" aria-label="Accueil">${I.retour}</button>
        <div class="bandeau-titre"><small>Configuration</small><h1>Gérer les programmes</h1></div>
      </div>
    </header>
    ${section('en-cours')}${section('preparation')}${section('termine')}
    <button class="ajout" data-action="nouveau-programme">${I.plus} Nouveau programme</button>
    <h3 class="titre-section">Muscles</h3>
    <ul class="pool"><li><button class="split ligne-prog" data-action="gerer-muscles" style="--c:var(--b)">
      <span class="split-texte"><strong>Liste des muscles</strong><small>${S.muscles().length} muscles · ajouter, renommer, réordonner, supprimer</small></span>
      <span class="chevron-droit">${I.droite}</span>
    </button></li></ul>
    <h3 class="titre-section">Ma salle</h3>
    <ul class="pool"><li><button class="split ligne-prog" data-action="frequentation" style="--c:var(--b)">
      <span class="split-texte"><strong>Fréquentation</strong><small>${(() => { const f = S.frequentation(); return f.seances ? `Ta frise d'affluence · ${f.seances} séance${f.seances > 1 ? 's' : ''} notée${f.seances > 1 ? 's' : ''}` : 'Note l\'affluence en arrivant et en partant : ta frise se construit'; })()}</small></span>
      <span class="chevron-droit">${I.droite}</span>
    </button></li><li><button class="split ligne-prog" data-action="regler-salle" style="--c:var(--b)">
      <span class="split-texte"><strong>Lien Google Maps</strong><small>${S.get().reglages.salle ? esc(S.get().reglages.salle.replace(/^https?:\/\//, '')) : 'Pas encore renseigné : le bouton Salle de l\'accueil l\'ouvrira'}</small></span>
      <span class="chevron-droit">${I.droite}</span>
    </button></li></ul>`;
  window.scrollTo(0, 0);
}

function vueProgramme(p) {
  flottant.innerHTML = '';
  const b = S.bilanProgramme(p);
  void b;
  const actuel = S.programmeEnCours();
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="${retourConfig === 'gestion' ? 'programmes' : 'ouvrir-programme'}" data-id="${p.id}" aria-label="Retour">${I.retour}</button>
        <button class="bandeau-titre titre-modifiable" data-action="renommer-programme" data-id="${p.id}"><small>Configuration · ${STATUTS[p.statut].toLowerCase()}</small><h1>${esc(p.nom)} <span class="crayon">${I.crayon}</span></h1></button>
      </div>
      <div class="bandeau-chiffres">
        <span>${p.debut ? `${dateCourte(p.debut)}${p.fin ? ` → ${dateCourte(p.fin)}` : ''}` : 'Pas encore commencé'}</span>
        ${p.debut ? `<span><b>${b.seances}</b> séance${b.seances > 1 ? 's' : ''} en <b>${b.jours}</b> j</span>` : ''}
      </div>
      ${p.statut === 'preparation' ? `<button class="btn-demarrer" data-action="basculer" data-id="${p.id}">${I.play} Démarrer ce programme</button>` : ''}
    </header>

    <div class="titre-ligne"><h3 class="titre-section">Splits</h3>
      ${p.splits.length ? `<span class="liens-export"><button class="lien petit" data-action="export-structure" data-id="${p.id}">${I.partage} Structure</button><button class="lien petit" data-action="pdf-structure" data-id="${p.id}">${I.pdf} Structure PDF</button></span>` : ''}</div>
    ${p.splits.length ? `<ul class="pool" data-liste="splits" data-programme="${p.id}">
      ${p.splits.map((sp) => `
        <li class="split" data-id="${sp.id}" style="--c:${sp.couleur}">
          <span class="poignee" data-glisser aria-label="Déplacer">${I.poignee}</span>
          <button class="split-texte" data-action="split" data-programme="${p.id}" data-split="${sp.id}">
            <strong>${esc(sp.nom)}</strong>
            <small>${(() => { const n = sp.blocs.reduce((a, bl) => a + bl.exos.length, 0); return n ? `${n} exercice${n > 1 ? 's' : ''}` : 'Vide : à remplir'; })()}</small>
          </button>
          <span class="chevron-droit">${I.droite}</span>
        </li>`).join('')}
    </ul>` : '<p class="vide">Ajoute les splits de ce programme : Legs, Push, Pull…</p>'}
    <button class="ajout" data-action="nouveau-split" data-programme="${p.id}">${I.plus} Ajouter un split</button>

    <div class="pied">
      ${p.statut === 'termine' && !actuel ? `<button class="lien" data-action="rouvrir" data-id="${p.id}">Rouvrir ce programme</button><br>` : ''}
      <button class="lien danger" data-action="supprimer-programme" data-id="${p.id}">Supprimer ce programme</button>
    </div>`;
  window.scrollTo(0, 0);
}

function blocBilan(b) {
  if (!b.seances) return '<p class="vide">Aucune séance terminée pour l\'instant.</p>';
  const f = (x) => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  return `
    <div class="tuiles">
      <div class="tuile"><small>Séances</small><strong>${b.seances + b.activites} <em>${b.activites ? `dont ${b.activites} libre${b.activites > 1 ? 's' : ''} · ` : ''}en ${b.jours} j</em></strong></div>
      <div class="tuile"><small>Rythme</small><strong>${f(b.parSemaine)} <em>par semaine</em></strong></div>
      <div class="tuile"><small>Tonnage moyen</small><strong>${kg(Math.round(b.moyenne))} kg <em>/ séance</em></strong></div>
      <div class="tuile"><small>Ressenti moyen</small><strong>${b.ressenti ? `${f(b.ressenti)}/10` : '–'}</strong></div>
    </div>
    <div class="progressions">
      <p class="titre-choix">Progression du tonnage par split</p>
      ${b.parSplit.map((x) => `
        <div class="progression-split" style="--c:${x.split.couleur}">
          <span class="nom">${esc(x.split.nom)}</span>
          ${x.nb ? `<span class="valeurs">${kg(Math.round(x.debut))} → ${kg(Math.round(x.fin))} kg</span>
            <span class="evolution ${x.evolution > 0 ? 'hausse' : x.evolution < 0 ? 'baisse' : ''}">${x.nb > 1 && x.evolution != null ? `${x.evolution > 0 ? '+' : ''}${Math.round(x.evolution * 100)} %` : '–'}</span>` : '<span class="valeurs">pas encore fait</span>'}
        </div>`).join('')}
      <p class="anecdote">Total soulevé : ${kg(Math.round(b.tonnage / 100) / 10)} t</p>
    </div>`;
}

function fenetreNom(titre, valeur, aide, onOk, extra = '') {
  ouvrirFenetre(`
    <form>
      <h2>${titre}</h2>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(valeur)}" required autocomplete="off" autocapitalize="sentences"></label>
      ${extra}
      ${aide ? `<p class="aide">${aide}</p>` : ''}
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => { const n = fd.get('nom').trim(); if (n) onOk(n, fd); });
  setTimeout(() => couche.querySelector('[name=nom]')?.select(), 60);
}

function choixCouleurSplit(actuelle) {
  return `<p class="titre-choix">Couleur</p>
    <div class="choix couleurs-split" data-groupe>
      <input type="hidden" name="couleur" value="${actuelle}">
      ${COULEURS_SPLITS.map((c) => `<button type="button" class="pastille-couleur ${c === actuelle ? 'choisi' : ''}" data-choix="${c}" style="--c:${c}" aria-label="Couleur"></button>`).join('')}
    </div>`;
}

function fenetreBascule(p) {
  if (S.seanceEnCours()) return toast("Termine d'abord la séance en cours");
  const ancien = S.programmeEnCours();
  const date = aujourdhui();
  const bil = ancien ? S.bilanProgramme(ancien, date) : null;
  ouvrirFenetre(`
    <form>
      <h2>Démarrer ${esc(p.nom)}</h2>
      <label class="champ"><span>Date de début</span><input type="date" name="date" value="${date}" required></label>
      ${ancien ? `
        <p class="aide">${esc(ancien.nom)} sera clôturé à cette date :</p>
        <div class="tuiles">
          <div class="tuile"><small>Séances</small><strong>${bil.seances}</strong></div>
          <div class="tuile"><small>Durée</small><strong data-jours>${bil.jours} j</strong></div>
        </div>
        <button type="button" class="btn btn-large" data-f="export">${I.partage} Exporter les données de ${esc(ancien.nom)}</button>` : ''}
      ${p.splits.length ? '' : '<p class="aide">Ce programme n\'a pas encore de split.</p>'}
      <button class="btn btn-principal btn-large">Démarrer le programme</button>
    </form>`, (fd) => {
    S.basculer(p, fd.get('date'));
    fermer();
    toast(`${p.nom} démarré`);
    aller(`#/p/${p.id}`);
  });
  const champ = couche.querySelector('[name=date]');
  const ex = couche.querySelector('[data-f="export"]');
  if (ex) ex.onclick = () => {
    const fin = { ...ancien, fin: champ.value };
    partagerFichier(X.nomDonnees(ancien), X.texteDonnees(fin, S.seancesDe(ancien.id), S.bilanProgramme(ancien, champ.value), S.activitesDe(fin), corpsPendant(fin)));
  };
  if (ancien) champ.addEventListener('change', () => {
    couche.querySelector('[data-jours]').textContent = `${S.bilanProgramme(ancien, champ.value).jours} j`;
  });
}

// --- Configuration : éditeur de split -----------------------------------------------

function texteModele(e) {
  if (e.mesure === 'echauffement') return 'à cocher';
  if (!e.series.length) return 'aucune série';
  const t = e.series.map((x) => texteSerie(e, x));
  const pareil = t.every((x) => x === t[0]);
  return (pareil ? `${e.series.length} × ${t[0]}` : t.join(' · ')) + (e.mesure === 'pdc' && e.pct ? ` · ${kg(e.pct)} % du poids` : '') + (e.mesure === 'pdc' && e.assiste ? ' · assisté' : '');
}

function vueSplit(p, sp) {
  flottant.innerHTML = '';
  app.innerHTML = `
    <header class="bandeau-tete seance" style="--c:${sp.couleur}">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="programme" data-id="${p.id}" aria-label="Retour">${I.retour}</button>
        <button class="bandeau-titre titre-modifiable" data-action="renommer-split" data-programme="${p.id}" data-split="${sp.id}">
          <small><span class="pastille-mini" style="--c:${sp.couleur}"></span>${esc(p.nom)} · modèle du split</small>
          <h1>${esc(sp.nom)} <span class="crayon">${I.crayon}</span></h1></button>
      </div>
    </header>
    <p class="aide centre">Les changements valent pour les prochaines séances, jamais pour les séances passées.</p>
    ${blocVolume(sp.blocs.flatMap((b) => b.exos))}

    <div class="blocs" data-liste="modele" data-programme="${p.id}" data-split="${sp.id}">
      ${sp.blocs.map((b) => `
        <article class="bloc" data-id="${b.id}">
          <div class="bloc-tete">
            <span class="poignee" data-glisser aria-label="Déplacer">${I.poignee}</span>
            <div class="bloc-titres">
              ${b.exos.map((e) => `
                <button class="modele-exo" data-action="modele-exo" data-programme="${p.id}" data-split="${sp.id}" data-bloc="${b.id}" data-exo="${e.id}">
                  <span class="exo-titre"><span class="exo-nom">${esc(e.nom)}</span>${pastilleLiens(e)}${e.uni ? '<span class="etiquette">Unilatéral</span>' : ''}</span>
                  <small>${texteModele(e)}${e.mesure !== 'charge' ? ` · ${MESURES[e.mesure].toLowerCase()}` : ''}</small>
                  ${e.note ? `<small class="exo-note">${esc(e.note)}</small>` : ''}
                </button>`).join('')}
            </div>
          </div>
          <div class="bloc-pied">
            <button data-action="modele-repos" data-programme="${p.id}" data-split="${sp.id}" data-bloc="${b.id}">${I.chrono} repos ${duree(b.repos)}</button>
            <button data-action="modele-enchainer" data-programme="${p.id}" data-split="${sp.id}" data-bloc="${b.id}" ${b.exos.length >= 4 ? 'disabled' : ''}>${I.plus} enchaîner</button>
            <button data-action="vers-idee" data-programme="${p.id}" data-split="${sp.id}" data-bloc="${b.id}">${I.ampoule} mes exos</button>
          </div>
        </article>`).join('')}
    </div>
    ${sp.blocs.length ? '' : '<p class="vide">Ajoute les exercices de ce split, dans l\'ordre où tu les fais.</p>'}
    <button class="ajout" data-action="modele-ajouter" data-programme="${p.id}" data-split="${sp.id}">${I.plus} Ajouter un exercice</button>
    <p class="aide centre">« Enchaîner » ajoute un exercice au même bloc (biset, superset, circuit).</p>

    <div class="pied"><button class="lien danger" data-action="supprimer-split" data-programme="${p.id}" data-split="${sp.id}">Supprimer ce split</button></div>`;
}

// Nouvelle série du modèle : vide par défaut (valeur facultative, à saisir en séance).
function valeursParDefaut() {
  return {};
}

const valChamp = (v) => (v == null || v === '' ? '' : String(v).replace('.', ','));
const lireFacultatif = (t, entier = false) => {
  const x = String(t ?? '').trim();
  if (!x) return null;
  const n = Math.max(0, num(x));
  return entier ? Math.round(n) : n;
};

/** Pourcentage du poids du corps soulevé : valeurs de départ courantes, à ajuster. */
function pctSuggere(nom) {
  const n = String(nom || '').toLowerCase();
  if (/pomp|push/.test(n)) return 70;
  if (/dip/.test(n)) return 92;
  if (/traction|pull.?up|chin/.test(n)) return 95;
  if (/lombaire|hyperext|extension du dos/.test(n)) return 50;
  return null;
}

// --- Liens d'un exercice (vidéo, article, autre) ----------------------------------

const TYPES_LIEN = { video: ['Vidéo', 'video'], article: ['Article', 'article'], autre: ['Autre', 'maillon'] };
const ORDRE_TYPES = ['video', 'article', 'autre'];
const typeDeLien = (url) => (/youtu\.?be|instagram\.com|tiktok\.com|vimeo\.com|dailymotion|fb\.watch|facebook\.com\/(watch|reel)/i.test(url) ? 'video' : 'article');
const iconeLien = (t) => I[(TYPES_LIEN[t] || TYPES_LIEN.autre)[1]];

function ligneLienEdit(l = {}) {
  const type = l.type || 'video';
  return `<div class="ligne-lien" data-lien data-type="${type}" ${l.url ? '' : 'data-auto="1"'}>
    <button type="button" class="type-lien" data-f="type-lien" aria-label="Type de lien : ${TYPES_LIEN[type][0]}">${iconeLien(type)}</button>
    <input name="l-url" inputmode="url" autocomplete="off" value="${esc(l.url || '')}" placeholder="Coller un lien">
    <button type="button" class="btn-icone petit" data-f="retirer-lien" aria-label="Retirer ce lien">${I.croix}</button>
  </div>`;
}

function champLiens(liens = []) {
  return `<div class="liens-edit" data-liens-edit>
    <p class="titre-choix">Liens <small>touche l'icône pour changer le type</small></p>
    <div data-liens>${liens.map(ligneLienEdit).join('')}</div>
    <button type="button" class="lien" data-f="ajouter-lien">${I.plus} lien</button>
  </div>`;
}

function brancherLiens(form) {
  const z = form.querySelector('[data-liens-edit]');
  if (!z) return;
  const majType = (ligne, t) => {
    ligne.dataset.type = t;
    const b = ligne.querySelector('.type-lien');
    b.innerHTML = iconeLien(t); b.setAttribute('aria-label', `Type de lien : ${TYPES_LIEN[t][0]}`);
  };
  z.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-f="ajouter-lien"]')) {
      z.querySelector('[data-liens]').insertAdjacentHTML('beforeend', ligneLienEdit());
      z.querySelector('[data-lien]:last-child input').focus();
      return;
    }
    const r = ev.target.closest('[data-f="retirer-lien"]');
    if (r) return r.closest('[data-lien]').remove();
    const t = ev.target.closest('[data-f="type-lien"]');
    if (t) {
      const ligne = t.closest('[data-lien]');
      delete ligne.dataset.auto;
      majType(ligne, ORDRE_TYPES[(ORDRE_TYPES.indexOf(ligne.dataset.type) + 1) % ORDRE_TYPES.length]);
    }
  });
  z.addEventListener('input', (ev) => {
    const ligne = ev.target.closest('[data-lien]');
    if (ligne?.dataset.auto && ev.target.value.trim()) majType(ligne, typeDeLien(ev.target.value));
  });
}

function lireLiens(form) {
  return [...form.querySelectorAll('[data-lien]')].map((l) => {
    let url = l.querySelector('input').value.trim();
    const m = url.match(/https?:\/\/\S+/);
    if (m) url = m[0]; else if (url && !/^https?:/i.test(url)) url = `https://${url}`;
    return url ? { url, type: l.dataset.type || typeDeLien(url) } : null;
  }).filter(Boolean);
}

/** Une seule pastille par exercice : icône du premier lien + nombre. */
function pastilleLiens(e, attributs = '') {
  const l = e.liens || [];
  if (!l.length) return '';
  const contenu = `${iconeLien(l[0].type)}${l.length > 1 ? `<span>${l.length}</span>` : ''}`;
  return attributs
    ? `<button type="button" class="pastille-liens" ${attributs} aria-label="${l.length > 1 ? `${l.length} liens` : 'Ouvrir le lien'}">${contenu}</button>`
    : `<span class="pastille-liens inerte">${contenu}</span>`;
}

function ouvrirLiens(e) {
  const l = e.liens || [];
  if (l.length === 1) return window.open(l[0].url, '_blank', 'noopener');
  ouvrirFenetre(`
    <h2>${esc(e.nom)}</h2>
    <div class="liste-liens">${l.map((x, i) => `<a class="ligne-lien-ouvrir" href="${esc(x.url)}" target="_blank" rel="noopener">${iconeLien(x.type)}<span>Lien ${i + 1}</span><small>${TYPES_LIEN[x.type]?.[0] || 'Autre'}</small></a>`).join('')}</div>`);
}

const copieLiens = (l) => (l || []).map((x) => ({ ...x }));

// --- Muscles d'un exercice : principal (plein) puis secondaire (contour), au toucher ------------

function champMuscles(m) {
  const etat = (id) => (m?.p?.includes(id) ? 'p' : m?.s?.includes(id) ? 's' : '');
  const resume = () => {
    const nom = (id) => S.muscle(id)?.nom;
    const p = (m?.p || []).map(nom).filter(Boolean), sec = (m?.s || []).map(nom).filter(Boolean);
    return p.length || sec.length ? `${p.join(', ')}${sec.length ? `${p.length ? ' · ' : ''}<span class="m-sec">${sec.join(', ')}</span>` : ''}` : 'Aucun';
  };
  return `<div class="champ-muscles" data-muscles>
    <button type="button" class="ligne-muscles" data-f="ouvrir-muscles">
      <span><span class="titre-choix">Muscles</span><small data-resume-muscles>${resume()}</small></span>
      <span class="chevron-droit">${I.bas}</span>
    </button>
    <div class="grille-muscles" hidden>
      <p class="aide">Une touche : principal. Deux : secondaire (il travaille en soutien). Trois : retiré. La liste se gère dans Gérer → Muscles.</p>
      <div class="choix">${S.muscles().map((x) => `<button type="button" class="puce muscle ${etat(x.id)}" data-m="${x.id}">${esc(x.nom)}</button>`).join('')}</div>
    </div>
  </div>`;
}

function brancherMuscles(form) {
  const z = form.querySelector('[data-muscles]');
  if (!z) return;
  const maj = () => {
    const l = lireMuscles(form);
    const nom = (id) => S.muscle(id)?.nom;
    z.querySelector('[data-resume-muscles]').innerHTML = l ? `${l.p.map(nom).join(', ')}${l.s.length ? `${l.p.length ? ' · ' : ''}<span class="m-sec">${l.s.map(nom).join(', ')}</span>` : ''}` : 'Aucun';
  };
  z.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-f="ouvrir-muscles"]')) { const g = z.querySelector('.grille-muscles'); g.hidden = !g.hidden; z.classList.toggle('ouvert', !g.hidden); return; }
    const b = ev.target.closest('[data-m]');
    if (!b) return;
    if (b.classList.contains('p')) { b.classList.remove('p'); b.classList.add('s'); } else if (b.classList.contains('s')) b.classList.remove('s'); else b.classList.add('p');
    maj();
  });
}

function lireMuscles(form) {
  const z = form.querySelector('[data-muscles]');
  if (!z) return undefined;
  const p = [...z.querySelectorAll('[data-m].p')].map((b) => b.dataset.m), sec = [...z.querySelectorAll('[data-m].s')].map((b) => b.dataset.m);
  return p.length || sec.length ? { p, s: sec } : undefined;
}

const memesMuscles = (a, b) => JSON.stringify([...(a?.p || [])].sort()) + JSON.stringify([...(a?.s || [])].sort()) === JSON.stringify([...(b?.p || [])].sort()) + JSON.stringify([...(b?.s || [])].sort());

/** Après avoir étiqueté un exercice : proposer les mêmes muscles aux exercices du même nom. */
function proposerHomonymes(exo, apres) {
  const l = S.homonymes(exo).filter((x) => !memesMuscles(x.muscles, exo.muscles));
  if (!exo.muscles || !l.length) return apres();
  ouvrirFenetre(`
    <form>
      <h2>Même nom ailleurs</h2>
      <p>${l.length} autre${l.length > 1 ? 's' : ''} « ${esc(exo.nom)} » (dans tes splits ou tes exos) ${l.length > 1 ? "n'ont" : "n'a"} pas ces muscles.</p>
      <button class="btn btn-principal btn-large">Leur appliquer les mêmes muscles</button>
      <div class="actions-sec"><button type="button" class="lien" data-f="non">Non, seulement celui-ci</button></div>
    </form>`, () => {
    l.forEach((x) => { x.muscles = copieMuscles(exo.muscles); });
    S.enregistrer(); fermer(); toast(`Muscles appliqués à ${l.length} autre${l.length > 1 ? 's' : ''} exercice${l.length > 1 ? 's' : ''}`); apres();
  });
  couche.querySelector('[data-f="non"]').onclick = () => { fermer(); apres(); };
}

/** Décompte : « 24 séries » + puces par muscle (principal, + secondaire) + non étiquetées. */
function blocVolume(exos, { titre = '', faites = null, musclesDe } = {}) {
  const v = seriesParMuscle(exos, { musclesDe });
  if (!v.total) return '';
  const f = faites ? seriesParMuscle(exos, { faites: true, musclesDe }) : null;
  const ordre = S.muscles().filter((m) => v.parMuscle.has(m.id)).map((m) => ({ m, ...v.parMuscle.get(m.id) }))
    .sort((a, b) => b.p - a.p || b.s - a.s);
  const val = (id, k) => (f ? `${f.parMuscle.get(id)?.[k] || 0}/` : '');
  return `<div class="volume">
    <p class="volume-total">${titre ? `<small>${titre}</small>` : ''}<b>${f ? `${f.total}/` : ''}${v.total}</b> série${v.total > 1 ? 's' : ''}${f ? ' faites' : ' au total'}</p>
    ${ordre.length ? `<div class="volume-muscles">${ordre.map((x) => `<span class="vm ${x.p ? '' : 'seul-sec'}"><span>${esc(x.m.nom)}</span><b>${x.p ? `${val(x.m.id, 'p')}${x.p}` : ''}</b>${x.s ? `<small>+${val(x.m.id, 's')}${x.s}</small>` : ''}</span>`).join('')}</div>` : ''}
    ${v.sansMuscle ? `<p class="volume-sans">${v.sansMuscle} série${v.sansMuscle > 1 ? 's' : ''} sans muscle indiqué</p>` : ''}
  </div>`;
}

function champPct(e) {
  const poids = S.poidsAu(aujourdhui());
  return `<label class="ligne-mesure"><span>Part du poids du corps soulevée<small class="aide-pct">${poids ? `ta dernière pesée : ${kg(poids)} kg` : 'aucune pesée : ajoute ton poids dans Mensurations'}</small></span>
    <span class="mini-champ"><input name="pct" inputmode="decimal" value="${e.pct ?? pctSuggere(e.nom) ?? ''}" placeholder="—"><span>%</span></span></label>
    <p class="aide">Ex. pompes ≈ 70 %, dips ≈ 92 %, tractions ≈ 95 %. Vide = compté en répétitions. Le lest (+ kg) se règle par série.</p>
    <label class="interrupteur"><input type="checkbox" name="assiste" ${e.assiste ? 'checked' : ''}><span></span>Avec assistance</label>
    <p class="aide">Machine à contrepoids, élastique d'aide : la charge réglée se retranche (poids × % − assistance). Plus d'assistance = plus facile, une dégressive monte l'assistance.</p>`;
}

// --- Dégressives : paliers d'une série (charge, ou lest pour le poids du corps) ---------

function lignePalier(mesure, p = {}, boutons = false) {
  if (boutons) return lignePalierBoutons(mesure, p);
  return `<div class="ligne-palier" data-palier>
    <span class="fleche">↘</span>
    ${mesure === 'pdc'
      ? `<label class="mini-champ"><input name="p-reps" inputmode="numeric" value="${valChamp(p.reps)}" placeholder="–"><span>reps</span></label>
         <label class="mini-champ lest"><span class="signe-lest"></span><input name="p-lest" inputmode="decimal" value="${p.lest ? valChamp(p.lest) : ''}" placeholder="0"><span>kg</span></label>`
      : `<label class="mini-champ"><input name="p-kg" inputmode="decimal" value="${valChamp(p.kg)}" placeholder="–"><span>kg</span></label>
         <label class="mini-champ"><input name="p-reps" inputmode="numeric" value="${valChamp(p.reps)}" placeholder="–"><span>reps</span></label>`}
    <button type="button" class="btn-icone petit" data-f="retirer-palier" aria-label="Retirer cette dégressive">${I.croix}</button>
  </div>`;
}

/** En séance : chaque palier a ses boutons − / + (charge ±2,5, reps ±1), le clavier reste possible. */
function lignePalierBoutons(mesure, p = {}) {
  const mini = (nom, val, pas, unite, signe = '') => `<span class="mini-stepper">
      <button type="button" class="btn-icone petit" data-pas="-${pas}" data-champ="${nom}" aria-label="Moins">${I.moins}</button>
      <label>${signe}<input name="${nom}" inputmode="decimal" value="${val == null ? '' : valChamp(val)}" placeholder="–" autocomplete="off"><span>${unite}</span></label>
      <button type="button" class="btn-icone petit" data-pas="${pas}" data-champ="${nom}" aria-label="Plus">${I.plus}</button>
    </span>`;
  return `<div class="ligne-palier boutons" data-palier>
    <span class="fleche">↘</span>
    ${mesure === 'pdc'
      ? `${mini('p-reps', p.reps, 1, 'reps')}${mini('p-lest', p.lest || 0, 2.5, 'kg', '<span class="signe-lest"></span>')}`
      : `${mini('p-kg', p.kg, 2.5, 'kg')}${mini('p-reps', p.reps, 1, 'reps')}`}
    <button type="button" class="btn-icone petit" data-f="retirer-palier" aria-label="Retirer cette dégressive">${I.croix}</button>
  </div>`;
}

function lirePaliers(conteneur, mesure) {
  if (!conteneur) return [];
  return [...conteneur.querySelectorAll('[data-palier]')].map((l) => {
    const v = (n) => l.querySelector(`[name="${n}"]`)?.value;
    return mesure === 'pdc'
      ? { reps: lireFacultatif(v('p-reps'), true), lest: Math.max(0, num(v('p-lest') || 0)) }
      : { kg: lireFacultatif(v('p-kg')), reps: lireFacultatif(v('p-reps'), true) };
  }).filter((x) => x.kg != null || x.reps != null || x.lest);
}

/** Ajoute un palier : charge proposée = celle du palier précédent, sinon celle de la série. */
function ajouterPalier(conteneur, mesure, chargeSerie) {
  const derniers = lirePaliers(conteneur, mesure);
  const prec = derniers[derniers.length - 1];
  const p = mesure === 'pdc' ? { lest: prec?.lest ?? 0 } : { kg: prec?.kg ?? chargeSerie ?? null };
  conteneur.insertAdjacentHTML('beforeend', lignePalier(mesure, p, conteneur.dataset.boutons === '1'));
  conteneur.querySelector('[data-palier]:last-child input')?.focus();
}

function lignesSeries(mesure, series) {
  if (mesure === 'echauffement') return '';
  const deg = mesure === 'charge' || mesure === 'pdc';
  return series.map((x, i) => `
    <div class="groupe-serie" data-ligne>
    <div class="ligne-modele">
      <span class="serie-num">${i + 1}</span>
      ${mesure === 'charge' ? `<label class="mini-champ"><input name="kg" inputmode="decimal" value="${valChamp(x.kg)}" placeholder="–"><span>kg</span></label>` : ''}
      ${mesure === 'cardio' ? `<label class="mini-champ"><input name="min" inputmode="decimal" value="${valChamp(x.min)}" placeholder="–"><span>min</span></label>`
        : mesure === 'temps' ? `<label class="mini-champ"><input name="sec" inputmode="numeric" value="${valChamp(x.sec)}" placeholder="–"><span>s</span></label>`
        : `<label class="mini-champ"><input name="reps" inputmode="numeric" value="${valChamp(x.reps)}" placeholder="–"><span>reps</span></label>`}
      ${mesure === 'pdc' ? `<label class="mini-champ lest"><span class="signe-lest"></span><input name="lest" inputmode="decimal" value="${x.lest ? String(x.lest).replace('.', ',') : ''}" placeholder="0"><span>kg</span></label>` : ''}
      ${deg ? '<button type="button" class="btn-icone petit degr" data-f="ajouter-palier" aria-label="Ajouter une dégressive">↘</button>' : ''}
      <button type="button" class="btn-icone petit" data-f="retirer-ligne" aria-label="Retirer la série">${I.croix}</button>
    </div>
    <div data-paliers>${deg ? (x.paliers || []).map((p) => lignePalier(mesure, p)).join('') : ''}</div>
    </div>`).join('');
}

function lireLignes(form, mesure) {
  if (mesure === 'echauffement') return [{}];
  return [...form.querySelectorAll('[data-ligne]')].map((l) => {
    const v = (n) => l.querySelector(`.ligne-modele [name="${n}"]`)?.value;
    const paliers = lirePaliers(l.querySelector('[data-paliers]'), mesure);
    const avecPaliers = (o) => (paliers.length ? { ...o, paliers } : o);
    if (mesure === 'temps') return { sec: lireFacultatif(v('sec'), true) };
    if (mesure === 'cardio') return { min: lireFacultatif(v('min')) };
    if (mesure === 'pdc') return avecPaliers({ reps: lireFacultatif(v('reps'), true), lest: Math.max(0, num(v('lest') || 0)) });
    return avecPaliers({ kg: lireFacultatif(v('kg')), reps: lireFacultatif(v('reps'), true) });
  });
}

/** Fenêtre d'un exercice du modèle. bloc null = nouvel exercice dans un nouveau bloc. */
/** Contexte d'édition d'un modèle : un split, ou une idée de la base. */
const cxSplit = (p, sp) => ({ porteur: sp, rafraichir: () => vueSplit(p, sp), propager: true });

function fenetreModeleExo(cx, bloc, exo) {
  const nouveau = !exo;
  const e = exo || { nom: '', mesure: 'charge', uni: false, note: '', series: [valeursParDefaut('charge'), valeursParDefaut('charge'), valeursParDefaut('charge')] };
  ouvrirFenetre(`
    <form>
      <h2>${nouveau ? (cx.titreNouveau || (bloc ? 'Enchaîner un exercice' : 'Nouvel exercice')) : (cx.titre || 'Exercice du modèle')}</h2>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(e.nom)}" required autocomplete="off" autocapitalize="sentences" placeholder="Squat"></label>
      ${choixMesure(e.mesure)}
      <label class="interrupteur"><input type="checkbox" name="uni" ${e.uni ? 'checked' : ''}><span></span>Unilatéral (valeurs par côté)</label>
      <div data-pct ${e.mesure === 'pdc' ? '' : 'hidden'}>${champPct(e)}</div>
      <div data-series ${e.mesure === 'echauffement' ? 'hidden' : ''}>
        <p class="titre-choix">${e.mesure === 'cardio' ? 'Durée prévue (plusieurs lignes pour un fractionné)' : 'Séries prévues'} <small>valeurs facultatives</small></p>
        <div data-lignes>${lignesSeries(e.mesure, e.series)}</div>
        <button type="button" class="lien" data-f="ajouter-ligne">${I.plus} ${e.mesure === 'cardio' ? 'segment' : 'série'}</button>
      </div>
      <p class="aide" data-aide-echauffement ${e.mesure === 'echauffement' ? '' : 'hidden'}>Un échauffement se coche simplement en séance : pas de séries, pas de repos, pas de stats.</p>
      ${champMuscles(e.muscles)}
      <label class="champ"><span>Note</span><textarea name="note" rows="2" placeholder="Tempo 3-1-1, bras opposé en tension, demi-reps en fin de série…">${esc(e.note)}</textarea></label>
      ${champLiens(e.liens)}
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouveau ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cet exercice</button></div>'}
    </form>`, (fd, form) => {
    const mesure = fd.get('mesure');
    const pctTxt = String(fd.get('pct') || '').trim();
    const pct = mesure === 'pdc' && pctTxt ? Math.min(200, Math.max(1, num(pctTxt))) : null;
    const donnees = { nom: majuscule(fd.get('nom')), mesure, uni: fd.get('uni') === 'on', note: fd.get('note').trim(), series: lireLignes(form, mesure), pct, assiste: mesure === 'pdc' && fd.get('assiste') === 'on', liens: lireLiens(form), muscles: lireMuscles(form) };
    if (cx.propager && !nouveau && pct !== (exo.pct ?? null) && mesure === 'pdc') {
      const n = S.propagerPct(exo.id, pct);
      if (n) setTimeout(() => toast(`Pourcentage appliqué aussi à ${n} séance${n > 1 ? 's' : ''} déjà faite${n > 1 ? 's' : ''}`), 50);
    }
    let cible = exo;
    const avant = exo?.muscles;
    if (nouveau) {
      cible = { id: uid('e'), ...donnees };
      if (bloc) bloc.exos.push(cible);
      else cx.porteur.blocs.push({ id: uid('b'), repos: reposDefaut(cible), exos: [cible] });
    } else { Object.assign(exo, donnees); if (!donnees.muscles) delete exo.muscles; }
    S.enregistrer(); fermer();
    if (cible.muscles && !memesMuscles(avant, cible.muscles)) return proposerHomonymes(cible, cx.rafraichir);
    cx.rafraichir();
  });
  const form = couche.querySelector('form');
  brancherLiens(form);
  brancherMuscles(form);
  const zone = form.querySelector('[data-lignes]');
  const renumeroter = () => zone.querySelectorAll('[data-ligne] .serie-num').forEach((n, i) => { n.textContent = i + 1; });
  form.querySelector('[data-f="ajouter-ligne"]').onclick = () => {
    const mesure = form.elements.mesure.value;
    const actuelles = lireLignes(form, mesure);
    const derniere = actuelles[actuelles.length - 1] || valeursParDefaut(mesure);
    zone.insertAdjacentHTML('beforeend', lignesSeries(mesure, [derniere]));
    renumeroter();
  };
  zone.addEventListener('click', (ev) => {
    const r = ev.target.closest('[data-f="retirer-ligne"]');
    if (r) { r.closest('[data-ligne]').remove(); renumeroter(); return; }
    const ap = ev.target.closest('[data-f="ajouter-palier"]');
    if (ap) {
      const g = ap.closest('[data-ligne]');
      ajouterPalier(g.querySelector('[data-paliers]'), form.elements.mesure.value, lireFacultatif(g.querySelector('.ligne-modele [name="kg"]')?.value));
      return;
    }
    const rp = ev.target.closest('[data-f="retirer-palier"]');
    if (rp) rp.closest('[data-palier]').remove();
  });
  form.elements.mesure.addEventListener('change', () => {
    const mesure = form.elements.mesure.value;
    form.querySelector('[data-pct]').hidden = mesure !== 'pdc';
    form.querySelector('[data-series]').hidden = mesure === 'echauffement';
    form.querySelector('[data-aide-echauffement]').hidden = mesure !== 'echauffement';
    form.querySelector('[data-series] .titre-choix').textContent = mesure === 'cardio' ? 'Durée prévue (plusieurs lignes pour un fractionné)' : 'Séries prévues';
    if (mesure === 'pdc' && !form.elements.pct.value) form.elements.pct.value = pctSuggere(form.elements.nom.value) ?? '';
    const n = zone.querySelectorAll('[data-ligne]').length || 3;
    zone.innerHTML = lignesSeries(mesure, Array.from({ length: mesure === 'cardio' ? 1 : n }, () => valeursParDefaut(mesure)));
  });
  const sup = form.querySelector('[data-f="supprimer"]');
  if (sup) sup.onclick = () => {
    if (!confirmerDeux(sup)) return;
    bloc.exos = bloc.exos.filter((x) => x.id !== exo.id);
    if (!bloc.exos.length) cx.porteur.blocs = cx.porteur.blocs.filter((x) => x.id !== bloc.id);
    S.enregistrer(); fermer(); cx.rafraichir();
  };
  if (nouveau) setTimeout(() => form.elements.nom.focus(), 60);
}

function fenetreModeleRepos(cx, bloc) {
  ouvrirFenetre(`
    <form>
      <h2>Repos prévu</h2>
      <p class="aide">Entre deux séries${bloc.exos.length > 1 ? ' (ou deux tours)' : ''} de ce bloc.</p>
      ${stepper('repos', 'Secondes', bloc.repos, 10, 's')}
      <p class="aide centre" data-lisible>${duree(bloc.repos)}</p>
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => {
    bloc.repos = Math.max(0, Math.round(num(fd.get('repos'))));
    S.enregistrer(); fermer(); cx.rafraichir();
  });
  const champ = couche.querySelector('[name=repos]');
  const lisible = couche.querySelector('[data-lisible]');
  const maj = () => { lisible.textContent = duree(num(champ.value)); };
  champ.addEventListener('input', maj);
  couche.querySelector('form').addEventListener('click', () => setTimeout(maj, 0));
}

// --- Santé : en-tête à onglets, tension, blessures ---------------------------------

const ONGLETS_SANTE = [['mesures', 'Mesures'], ['tension', 'Tension'], ['blessures', 'Blessures']];

function enteteSante(onglet, acts) {
  const sous = { mesures: 'Poids et mensurations', tension: 'Automesure tensionnelle', blessures: 'Douleurs et blessures' }[onglet];
  return `<header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="accueil" aria-label="Mes programmes">${I.retour}</button>
        <div class="bandeau-titre"><small>${sous}</small><h1>Santé</h1></div>
      </div>
      <div class="onglets" role="tablist">${ONGLETS_SANTE.map(([id, n]) => `<button role="tab" aria-selected="${id === onglet}" class="${id === onglet ? 'actif' : ''}" data-action="onglet-sante" data-o="${id}">${n}${id === 'blessures' && S.blessuresActives().length ? `<i class="pastille-onglet">${S.blessuresActives().length}</i>` : ''}</button>`).join('')}</div>
      ${acts.length ? actions(acts) : ''}
    </header>`;
}

const aaaammjj = () => aujourdhui().replace(/-/g, '');
const maintenantHM = () => new Date().toTimeString().slice(0, 5);
const texteTA = (m) => (m ? `${m.sys}/${m.dia}` : '–');
const CONTEXTES_TENSION = ['Après café', 'Après séance', 'Bien dormi', 'Mal dormi', 'Stressé', 'Au calme'];
const SYMPTOMES_TA = ['Maux de tête', 'Vertiges', 'Palpitations', 'Oppression', 'Douleur dans la poitrine', 'Vue troublée', 'Malaise', 'Fatigue inhabituelle'];
const URGENTS_TA = ['Douleur dans la poitrine', 'Vue troublée', 'Oppression'];
const NOM_MOMENT = { matin: 'du matin', soir: 'du soir' };

/** Séances et activités par date (pour la bande sous la courbe et les comparaisons) : date → [{ nom, couleur }]. */
function seancesParDate() {
  const m = new Map();
  const add = (date, x) => m.set(date, [...(m.get(date) || []), x]);
  for (const se of S.get().seances) if (se.fin || se.id === S.get().encours) add(se.date, { nom: se.nom, couleur: se.couleur });
  for (const a of S.get().activites || []) add(a.date, { nom: a.nom || 'Activité', couleur: '#a3aab3' });
  return m;
}

/** Chiffre de tension coloré discrètement selon sa zone. */
const chiffreTA = (cle, v) => (v == null ? '–' : `<span class="ta-z z-${TA.zone(cle, v).cle}">${v}</span>`);

// Avant de mesurer : consignes cochées par défaut ; une consigne décochée part dans le contexte.
const CONSIGNES_TA = [
  ['cafe', 'Pas de café ni de thé', 'Après café'], ['alcool', "Pas d'alcool", 'Après alcool'], ['tabac', 'Pas de tabac', 'Après tabac'],
  ['repas', 'Pas de repas', 'Après repas'], ['sport', 'Pas de sport', 'Après séance'], ['douche', 'Pas de douche ou de bain chaud', 'Après douche'],
  ['vessie', 'Vessie vide', 'Vessie pleine'],
];
const POSTURE_TA = 'Assis, dos appuyé, pieds au sol, bras posé à hauteur du cœur, brassard sur la peau nue, sans parler';

/** Consignes avant de mesurer, puis apres(contexte). titre : « Bloc du matin », « Mesure isolée »… */
function fenetreAvantMesure(titre, apres) {
  ouvrirFenetre(`
    <form class="form-avant">
      <h2>Avant de mesurer</h2>
      <p class="aide">${titre}</p>
      <p class="titre-choix">Dans les 30 dernières minutes</p>
      <div class="consignes">${CONSIGNES_TA.map(([k, t]) => `<label class="consigne"><input type="checkbox" name="${k}" checked><span>${I.check}</span>${t}</label>`).join('')}</div>
      <p class="titre-choix">Posture</p>
      <div class="consignes"><label class="consigne"><input type="checkbox" name="posture" checked><span>${I.check}</span>${POSTURE_TA}</label></div>
      <p class="aide">Décoche ce qui n'est pas le cas : ce sera noté avec la mesure.</p>
      <button class="btn btn-principal btn-large">C'est bon, je mesure</button>
      <button type="button" class="btn btn-large" data-f="plus-tard">Pas maintenant</button>
    </form>`, (fd) => {
    const contexte = CONSIGNES_TA.filter(([k]) => fd.get(k) !== 'on').map(([, , c]) => c);
    if (fd.get('posture') !== 'on') contexte.push('Posture approximative');
    fenetreCalme(() => apres(contexte));
  });
  couche.querySelector('[data-f="plus-tard"]').onclick = () => fermer();
}

/** Cinq minutes de calme avant la mesure, qu'on peut passer. */
function fenetreCalme(apres) {
  const debut = Date.now(), DUREE = 300;
  ouvrirFenetre(`
    <div class="calme">
      <h2>Cinq minutes au calme</h2>
      <p class="aide">Assis, le dos appuyé, sans parler ni regarder ton téléphone. Respire normalement.</p>
      <p class="calme-temps" data-reste>5:00</p>
      <div class="progression calme-barre"><span data-barre></span></div>
      <button class="btn btn-principal btn-large" data-f="mesurer" hidden>${I.check} Mesurer maintenant</button>
      <button class="btn btn-large" data-f="passer">Passer, je suis déjà au calme</button>
    </div>`);
  const el = couche.querySelector('.calme');
  const maj = () => {
    if (!el.isConnected) return clearInterval(t);
    const reste = Math.max(0, DUREE - Math.floor((Date.now() - debut) / 1000));
    el.querySelector('[data-reste]').textContent = reste ? duree(reste) : 'C\'est le moment';
    el.querySelector('[data-barre]').style.width = `${((DUREE - reste) / DUREE) * 100}%`;
    if (!reste) {
      clearInterval(t);
      el.querySelector('[data-f="mesurer"]').hidden = false;
      el.querySelector('[data-f="passer"]').hidden = true;
      navigator.vibrate?.(200);
    }
  };
  const t = setInterval(maj, 500);
  maj();
  el.querySelector('[data-f="passer"]').onclick = () => { clearInterval(t); apres(); };
  el.querySelector('[data-f="mesurer"]').onclick = apres;
}

const COULEURS_TA = { bas: '#d6e4f0', ok: '#d3ebe3', sport: '#dbe9e4', eleve: '#f4e4c3', haut: '#f0d2cc' };
const periodeReleve = (r) => `${dateCourte(r.debut)} → ${r.fin ? dateCourte(r.fin) : 'en cours'}`;
const STATUT_RELEVE = { 'en-cours': 'en cours', complet: 'complet', incomplet: 'incomplet' };

/** Carte « Ta lecture » d'un relevé : jauges, pistes, contextes (relevé seul, jamais les mesures isolées). */
function carteLecture(r) {
  const l = S.mesuresComptees(r);
  if (l.length < 3) return '';
  const par = seancesParDate();
  const lec = TA.lectureListe(l, { toutes: S.tensions().filter((m) => m.releve), aujourdhui: aujourdhui(), joursSeance: new Set(par.keys()) });
  const ligne = (cle, nom, v, unite = 'mmHg') => {
    const z = TA.zone(cle, v), Z = TA.ZONES[cle];
    return `<div class="ta-jauge"><span class="tj-tete"><span>${nom}</span><b class="z-${z.cle}">${v}<small> ${unite}</small></b></span>
      ${G.jauge({ valeur: v, min: Z.min, max: Z.max, zones: Z.z.map((x) => ({ ...x, couleur: COULEURS_TA[x.cle] })) })}<small class="tj-zone">${z.t}</small></div>`;
  };
  return `<div class="carte-graphe lecture">
    <p class="graphe-titre">Ta lecture <small>relevé ${periodeReleve(r)} · ${lec.n} mesures${r.statut === 'en-cours' ? ' pour l\'instant' : ''}</small></p>
    ${lec.alertes.map((a) => `<p class="alerte-ta ${a.grave ? 'grave' : ''}">${I.alerte}<span>${a.t}</span></p>`).join('')}
    <p class="ta-categorie">${texteTA(lec.moy)} mmHg · <b class="z-${lec.categorie.cle}">${lec.categorie.t}</b></p>
    ${ligne('sys', 'Systolique', lec.moy.sys)}
    ${ligne('dia', 'Diastolique', lec.moy.dia)}
    ${ligne('pp', 'Pression pulsée', lec.pp)}
    ${ligne('pam', 'Pression moyenne', lec.pam)}
    ${lec.moy.pouls ? ligne('pouls', 'Pouls', lec.moy.pouls, '/min') : ''}
    <ul class="pistes">${lec.pistes.map((t) => `<li>${t}</li>`).join('')}${lec.variabilite ? `<li>${lec.variabilite}</li>` : ''}</ul>
    ${lec.contextes.length ? `<p class="titre-choix">Selon le contexte</p><ul class="pistes contextes">${lec.contextes.map((c) => `<li><b>${c.nom}</b> : ${c.t}<small>${c.detail}</small></li>`).join('')}</ul>` : ''}
    <p class="aide">Des hypothèses à confronter à ton contexte, pas un diagnostic. Repères à domicile (ESC 2024) : non élevée sous 120/70, hypertension à partir de 135/85.</p>
  </div>`;
}

/** Ligne d'une mesure (relevé ou isolée). */
function ligneMesure(m, { date = false } = {}) {
  return `<li><button class="ligne-histo tension" data-action="tension" data-id="${m.id}">
      <span class="ta-heure${date ? ' avec-date' : ''}">${date ? `${m.date.slice(8, 10)}/${m.date.slice(5, 7)}<br>` : ''}${m.heure}</span>
      <span class="histo-texte"><strong>${chiffreTA('sys', m.sys)}/${chiffreTA('dia', m.dia)} <small class="unite">mmHg</small>${m.irregulier ? `<span class="etiquette alerte">${I.coeur} irrégulier</span>` : ''}</strong>
        <small class="ta-calculs">pulsée ${chiffreTA('pp', TA.pp(m))} · moyenne ${chiffreTA('pam', TA.pam(m))}${m.pouls ? ` · pouls ${chiffreTA('pouls', m.pouls)}` : ''}</small>
        ${m.symptomes?.length ? `<small class="ta-symptomes">${m.symptomes.map(esc).join(' · ')}</small>` : ''}
        <small>${[m.bras ? `bras ${m.bras === 'G' ? 'gauche' : 'droit'}` : '', ...(m.contexte || [])].filter(Boolean).map(esc).join(' · ')}${m.note ? ` · <em>${esc(m.note)}</em>` : ''}</small></span>
      <span class="chevron-droit">${I.droite}</span></button></li>`;
}

/** Grille du relevé : une colonne par jour, une ligne matin et une ligne soir, 3 pastilles (ou 3 valeurs) par bloc. */
function grilleReleve(r, { valeurs = false } = {}) {
  const dates = [...new Set(r.blocs.map((b) => b.date))].sort();
  const auj = aujourdhui();
  const cellule = (date, moment) => {
    const bs = r.blocs.filter((b) => b.date === date && b.moment === moment);
    if (!bs.length) return '<td class="vide"></td>';
    return `<td>${bs.map((b) => {
      const e = S.etatBloc(r, b);
      const ms = S.mesuresBloc(r, b);
      const dedans = valeurs
        ? `<span class="gr-valeurs">${[0, 1, 2].map((k) => `<i>${ms[k] ? texteTA(ms[k]) : '·'}</i>`).join('')}</span>`
        : `<span class="gr-points">${[0, 1, 2].map((k) => `<i class="${k < e.n ? 'plein' : ''}"></i>`).join('')}</span>`;
      return `<span class="gr-bloc st-${e.statut}${b.remplace ? ' remplace' : ''}">${dedans}${b.remplace ? '<small>remplacé</small>' : e.statut === 'manque' ? '<small>manqué</small>' : ''}</span>`;
    }).join('')}</td>`;
  };
  return `<table class="grille-releve${valeurs ? ' avec-valeurs' : ''}">
    <thead><tr><th></th>${dates.map((d, i) => `<th class="${d === auj ? 'auj' : ''}">J${i + 1}<small>${dateCourte(d)}</small></th>`).join('')}</tr></thead>
    <tbody>${['matin', 'soir'].map((mo) => `<tr><th>${mo === 'matin' ? 'Matin' : 'Soir'}</th>${dates.map((d) => cellule(d, mo)).join('')}</tr>`).join('')}</tbody>
  </table>`;
}

/** Carte du relevé en cours (ou pour en commencer un). */
function carteReleve(r) {
  if (!r) {
    const soir = new Date().getHours() >= 14;
    const dernier = S.releves().filter((x) => x.statut !== 'en-cours').sort((a, b) => (b.fin || '').localeCompare(a.fin || ''))[0];
    const md = dernier && S.moyenneTension(S.mesuresComptees(dernier));
    return `<div class="carte-releve">
      <p class="cr-titre">Relevé 3/3/3</p>
      <p class="aide">Trois mesures le matin, avant le petit-déjeuner et les médicaments, trois le soir avant le coucher, trois jours de suite. C'est ce relevé que ton médecin attend.</p>
      ${md ? `<button class="cr-dernier" data-action="releve" data-id="${dernier.id}"><span>Dernier relevé · ${periodeReleve(dernier)}</span><b>${texteTA(md)}</b>${I.droite}</button>` : ''}
      <button class="btn btn-principal btn-large" data-action="commencer-releve" data-quand="${soir ? 'soir' : 'matin'}">${I.chrono} Commencer ${soir ? 'ce soir' : 'ce matin'}</button>
      <button class="btn btn-large" data-action="commencer-releve" data-quand="demain">Commencer demain matin</button>
    </div>`;
  }
  const ouverts = S.blocsOuverts(r);
  const manques = S.blocsManques(r);
  const comptees = S.mesuresComptees(r);
  const total = r.blocs.filter((b) => !b.remplace).length * 3;
  const faites = r.blocs.filter((b) => !b.remplace).reduce((a, b) => a + Math.min(3, S.mesuresBloc(r, b).length), 0);
  const moy = comptees.length ? S.moyenneTension(comptees) : null;
  // Bloc à mettre en avant : le soir à partir de 14 h, sinon le matin.
  const prefere = ouverts.slice().sort((a, b) => (new Date().getHours() >= 14 ? (a.moment === 'soir' ? -1 : 1) : (a.moment === 'matin' ? -1 : 1)))[0];
  const prochain = r.blocs.find((b) => S.etatBloc(r, b).statut === 'a-venir');
  return `<div class="carte-releve en-cours">
    <p class="cr-titre">Relevé 3/3/3 <small>${faites}/${total} mesures${r.prolonge ? ' · prolongé d\'un jour' : ''}</small><button class="lien" data-action="releve" data-id="${r.id}">Détail</button></p>
    ${grilleReleve(r)}
    ${manques.length ? `<div class="alerte-ta">${I.alerte}<span>${manques.map((b) => `Bloc ${NOM_MOMENT[b.moment]} du ${dateCourte(b.date)} manqué`).join(' · ')}.
      ${S.peutProlonger(r) ? 'Tu peux prolonger le relevé d\'un jour pour le rattraper.' : 'Le relevé ne peut plus être rattrapé : termine-le, sa moyenne portera sur les mesures faites.'}</span></div>
      <div class="cr-actions">${S.peutProlonger(r) ? `<button class="btn btn-principal" data-action="prolonger-releve" data-id="${r.id}">Prolonger d'un jour</button>` : ''}<button class="btn" data-action="terminer-releve" data-id="${r.id}">Terminer incomplet</button></div>` : ''}
    ${prefere ? `<button class="btn btn-principal btn-large" data-action="mesurer-bloc" data-date="${prefere.date}" data-moment="${prefere.moment}">${I.chrono} Mesurer le bloc ${NOM_MOMENT[prefere.moment]}${S.mesuresBloc(r, prefere).length ? ` (${S.mesuresBloc(r, prefere).length}/3 faites)` : ''}</button>` : ''}
    ${ouverts.filter((b) => b !== prefere).map((b) => `<button class="btn btn-large" data-action="mesurer-bloc" data-date="${b.date}" data-moment="${b.moment}">Mesurer le bloc ${NOM_MOMENT[b.moment]}</button>`).join('')}
    ${!ouverts.length && !manques.length && prochain ? `<p class="aide centre">Prochain bloc : ${NOM_MOMENT[prochain.moment].replace('du ', '')} du ${dateCourte(prochain.date)}.</p>` : ''}
    ${moy ? `<p class="cr-moyenne">Moyenne pour l'instant <b>${texteTA(moy)}</b> mmHg${moy.pouls ? ` · pouls ${moy.pouls}` : ''}</p>` : ''}
  </div>`;
}

let isoleesToutes = false;
function vueTension() {
  flottant.innerHTML = '';
  const enCours = S.releveEnCours();
  if (enCours) S.majReleve(enCours);
  const r = S.releveEnCours();
  const finis = S.releves().filter((x) => x.statut !== 'en-cours').sort((a, b) => (b.fin || b.debut).localeCompare(a.fin || a.debut));
  const iso = S.mesuresIsolees().slice().reverse();
  const derIso = iso[0], hauteIso = iso.reduce((a, m) => (!a || m.sys > a.sys ? m : a), null);
  const pourLecture = r && S.mesuresComptees(r).length >= 3 ? r : finis[0];
  const evolution = finis.filter((x) => S.mesuresComptees(x).length).slice().reverse();
  app.innerHTML = `
    ${enteteSante('tension', S.releves().length || iso.length ? [['pdf-releves', 'pdf', 'PDF']] : [])}
    ${carteReleve(r)}
    ${pourLecture ? carteLecture(pourLecture) : ''}
    ${evolution.length > 1 ? `<div class="carte-graphe">
      <p class="graphe-titre">Moyenne de chaque relevé <small>systolique en bleu, diastolique en gris · pointillés 135 et 85</small></p>
      ${G.courbe({ points: evolution.map((x) => { const m = S.moyenneTension(S.mesuresComptees(x)); return { etiquette: dateCourte(x.debut), y: m.sys, tip: `${texteTA(m)}${m.pouls ? ` · pouls ${m.pouls}` : ''}\n${periodeReleve(x)} · ${m.n} mesures` }; }), reference: evolution.map((x) => S.moyenneTension(S.mesuresComptees(x)).dia), seuils: [135, 85], hauteur: 160 })}
    </div>` : ''}
    ${finis.length ? `<h3 class="titre-section">Mes relevés</h3>
      <ul class="historique">${finis.map((x) => { const m = S.moyenneTension(S.mesuresComptees(x)); return `<li><button class="ligne-histo" data-action="releve" data-id="${x.id}">
        <span class="histo-texte"><strong>${m ? `${texteTA(m)} <small class="unite">mmHg</small>` : 'Aucune mesure'}</strong><small>${periodeReleve(x)} · ${m?.n || 0} mesures${m?.pouls ? ` · pouls ${m.pouls}` : ''}</small></span>
        <span class="etiquette statut-${x.statut}">${STATUT_RELEVE[x.statut]}</span><span class="chevron-droit">${I.droite}</span></button></li>`; }).join('')}</ul>` : ''}
    <section class="encart-isolees">
      <p class="ei-titre">Mesures isolées</p>
      <p class="aide">Hors protocole, par exemple quand tu ne te sens pas bien. Elles ne comptent jamais dans les moyennes des relevés.</p>
      ${iso.length ? `<div class="ei-stats">
        <span><small>Mesures</small><b>${iso.length}</b></span>
        <span><small>Dernière · ${dateCourte(derIso.date)}</small><b>${texteTA(derIso)}</b></span>
        <span><small>Plus haute · ${dateCourte(hauteIso.date)}</small><b>${texteTA(hauteIso)}</b></span>
      </div>
      <ul class="historique">${(isoleesToutes ? iso : iso.slice(0, 5)).map((m) => ligneMesure(m, { date: true })).join('')}</ul>
      ${iso.length > 5 ? `<button class="lien" data-action="isolees-toutes">${isoleesToutes ? 'Voir moins' : `Voir les ${iso.length - 5} autres`}</button>` : ''}` : ''}
      <button class="btn btn-large" data-action="mesure-isolee">${I.plus} Mesure isolée</button>
    </section>`;
  window.scrollTo(0, 0);
}

function vueReleve(r) {
  flottant.innerHTML = '';
  if (r.statut === 'en-cours') S.majReleve(r);
  const l = S.mesuresComptees(r);
  const tout = S.mesuresReleve(r);
  const moy = S.moyenneTension(l);
  const parMoment = (mo) => S.moyenneTension(l.filter((m) => m.bloc.endsWith(mo)));
  const matin = parMoment('matin'), soir = parMoment('soir');
  const blocs = r.blocs.filter((b) => S.mesuresBloc(r, b).length);
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="onglet-sante" data-o="tension" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>${periodeReleve(r)} · ${STATUT_RELEVE[r.statut]}${r.prolonge ? ' · prolongé' : ''}</small><h1>Relevé 3/3/3</h1></div>
      </div>
      ${tout.length ? actions([['pdf-releve', 'pdf', 'PDF', `data-id="${r.id}"`], ['texte-releve', 'partage', 'Texte', `data-id="${r.id}"`]]) : ''}
    </header>
    ${moy ? `<div class="carte-graphe bilan-ta">
      <p class="graphe-titre">Moyenne <small>${moy.n} mesure${moy.n > 1 ? 's' : ''}</small></p>
      <p class="ta-grand"><b>${texteTA(moy)}</b> mmHg${moy.pouls ? `<span>pouls ${moy.pouls}</span>` : ''}</p>
      <div class="ta-moments">
        <span><small>Matin</small><b>${texteTA(matin)}</b>${matin ? `<small>${matin.n} mesures</small>` : ''}</span>
        <span><small>Soir</small><b>${texteTA(soir)}</b>${soir ? `<small>${soir.n} mesures</small>` : ''}</span>
      </div>
      <p class="aide">Pression pulsée ${chiffreTA('pp', moy.sys - moy.dia)} · pression moyenne ${chiffreTA('pam', TA.pam(moy))} · repère en automesure : moins de 135/85.</p>
    </div>` : ''}
    <div class="carte-graphe">${grilleReleve(r, { valeurs: true })}</div>
    ${carteLecture(r)}
    ${l.length > 2 ? `<div class="carte-graphe">
      <p class="graphe-titre">Chaque mesure <small>systolique en bleu, diastolique en gris</small></p>
      ${G.courbe({ points: l.map((m) => ({ etiquette: `${dateCourte(m.bloc.split('|')[0])} ${m.bloc.endsWith('matin') ? 'matin' : 'soir'}`, y: m.sys, tip: `${texteTA(m)}${m.pouls ? ` · pouls ${m.pouls}` : ''}\n${dateCourte(m.date)} · ${m.heure}` })), reference: l.map((m) => m.dia), seuils: [135, 85], hauteur: 160 })}
    </div>` : ''}
    ${blocs.map((b) => `<p class="sous-titre">${b.moment === 'matin' ? 'Matin' : 'Soir'} · ${dateCourte(b.date, true)}${b.remplace ? ' · remplacé, hors moyenne' : ''}</p><ul class="historique">${S.mesuresBloc(r, b).map((m) => ligneMesure(m)).join('')}</ul>`).join('')}
    <div class="pied">
      ${r.statut === 'en-cours' ? `<button class="lien" data-action="terminer-releve" data-id="${r.id}">Terminer ce relevé incomplet</button>` : ''}
      <button class="lien danger" data-action="supprimer-releve" data-id="${r.id}">Supprimer ce relevé et ses mesures</button>
    </div>`;
  window.scrollTo(0, 0);
}

/** Démarre la saisie d'un bloc : consignes, calme, puis les mesures qui manquent (jusqu'à 3). */
function mesurerBloc(r, bloc) {
  const n = S.mesuresBloc(r, bloc).length;
  if (n >= 3) return toast('Ce bloc est déjà complet');
  fenetreAvantMesure(`Bloc ${NOM_MOMENT[bloc.moment]} · ${3 - n} mesure${3 - n > 1 ? 's' : ''} à faire, à une minute d'écart.`,
    (contexte) => fenetreTension(null, { releve: r.id, bloc: S.cleBloc(bloc), moment: bloc.moment, k: n + 1, contexte }));
}

/**
 * Saisie d'une mesure.
 * serie = { releve, bloc, moment, k, contexte, bras, depuis } : bloc d'un relevé, 3 mesures enchaînées avec une minute d'attente.
 * isolee : mesure hors protocole, avec les symptômes.
 */
function fenetreTension(m, serie = null, { contexte: contexteDepart = null, isolee = false } = {}) {
  const nouveau = !m;
  const enReleve = !!(serie || m?.releve);
  isolee = isolee || (m && !m.releve);
  const derniere = S.tensions().slice(-1)[0];
  // Séance du jour : ajoutée d'elle-même au contexte d'une nouvelle mesure.
  const duJour = nouveau ? (seancesParDate().get(aujourdhui()) || []).filter((x) => x.couleur !== '#a3aab3') : [];
  const ctxSeance = duJour.length ? `Séance aujourd'hui (${duJour.map((x) => x.nom).join(', ')})` : null;
  const depart = [...(serie?.contexte || contexteDepart || [])];
  if (ctxSeance && !depart.includes(ctxSeance)) depart.push(ctxSeance);
  const v = m || { date: aujourdhui(), heure: maintenantHM(), contexte: depart, symptomes: [], bras: serie?.bras ?? derniere?.bras ?? '', irregulier: false };
  const puces = [...CONTEXTES_TENSION, ...(v.contexte || []).filter((c) => !CONTEXTES_TENSION.includes(c))];
  const titre = serie ? `Bloc ${NOM_MOMENT[serie.moment]} · mesure ${serie.k} sur 3` : nouveau ? 'Mesure isolée' : `Mesure du ${dateCourte(v.date)}`;
  ouvrirFenetre(`
    <form class="form-tension">
      <h2>${titre}</h2>
      ${serie?.depuis ? '<p class="attente" data-attente></p>' : serie ? '<p class="aide">Assis, dos appuyé, brassard au niveau du cœur, sans parler.</p>' : ''}
      <div class="ta-champs">
        <label class="champ"><span>Systolique</span><input name="sys" inputmode="numeric" value="${v.sys ?? ''}" autocomplete="off"></label>
        <label class="champ"><span>Diastolique</span><input name="dia" inputmode="numeric" value="${v.dia ?? ''}" autocomplete="off"></label>
        <label class="champ"><span>Pouls</span><input name="pouls" inputmode="numeric" value="${v.pouls ?? ''}" autocomplete="off"></label>
      </div>
      <p class="ta-calculs" data-calculs></p>
      <label class="interrupteur"><input type="checkbox" name="irregulier" ${v.irregulier ? 'checked' : ''}><span></span>Battement irrégulier signalé</label>
      ${isolee ? `<p class="titre-choix">Ce que tu ressens</p>
        <div class="choix" data-symptomes>${[...SYMPTOMES_TA, ...(v.symptomes || []).filter((x) => !SYMPTOMES_TA.includes(x))].map((c) => `<button type="button" class="puce ${v.symptomes?.includes(c) ? 'choisi' : ''}" data-sym="${c}">${c}</button>`).join('')}</div>
        <p class="alerte-ta grave" data-urgence hidden>${I.alerte}<span>Douleur dans la poitrine, gêne pour respirer, vue troublée, paralysie ou trouble de la parole : appelle le 15 (ou le 112) sans attendre.</span></p>` : ''}
      <p class="titre-choix">Contexte</p>
      <div class="choix" data-contexte>${puces.map((c) => `<button type="button" class="puce ${v.contexte?.includes(c) ? 'choisi' : ''}" data-ctx="${c}">${c}</button>`).join('')}</div>
      <p class="titre-choix">Bras</p>
      <div class="choix" data-groupe>
        <input type="hidden" name="bras" value="${v.bras || ''}">
        ${[['', 'Non précisé'], ['G', 'Gauche'], ['D', 'Droit']].map(([k, n]) => `<button type="button" class="puce ${(v.bras || '') === k ? 'choisi' : ''}" data-choix="${k}">${n}</button>`).join('')}
      </div>
      <label class="champ"><span>Note</span><input name="note" autocomplete="off" autocapitalize="sentences" value="${esc(v.note || '')}" placeholder="${isolee ? 'Ce que tu faisais, depuis quand…' : 'Mal dormi, après 2 cafés…'}"></label>
      ${enReleve ? `<p class="aide">${nouveau ? 'Date et heure notées automatiquement.' : `Mesurée le ${dateCourte(v.date)} à ${v.heure}.`}</p>` : `<div class="deux-champs">
        <label class="champ"><span>Date</span><input type="date" name="date" value="${v.date}" max="${aujourdhui()}"></label>
        <label class="champ"><span>Heure</span><input type="time" name="heure" value="${v.heure}"></label>
      </div>`}
      <button class="btn btn-principal btn-large">${serie && serie.k < 3 ? 'Enregistrer et passer à la suivante' : 'Enregistrer'}</button>
      ${nouveau ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cette mesure</button></div>'}
    </form>`, (fd, form) => {
    const sys = Math.round(num(fd.get('sys'))), dia = Math.round(num(fd.get('dia'))), pouls = Math.round(num(fd.get('pouls')));
    if (!(sys >= 60 && sys <= 260) || !(dia >= 30 && dia <= 160) || sys <= dia) return toast('Vérifie les valeurs : systolique puis diastolique, en mmHg');
    const contexte = [...form.querySelectorAll('[data-ctx].choisi')].map((b) => b.dataset.ctx);
    const symptomes = [...form.querySelectorAll('[data-sym].choisi')].map((b) => b.dataset.sym);
    const mesure = {
      ...(m || {}),
      id: m?.id || uid('t'),
      // En relevé : vraie date et heure de l'enregistrement ; sinon celles du formulaire (heure non touchée = maintenant).
      date: enReleve ? (m?.date || aujourdhui()) : fd.get('date') || aujourdhui(),
      heure: enReleve ? (m?.heure || maintenantHM()) : (nouveau && fd.get('heure') === v.heure ? maintenantHM() : fd.get('heure')) || maintenantHM(),
      sys, dia, pouls: pouls >= 25 && pouls <= 240 ? pouls : null, irregulier: fd.get('irregulier') === 'on',
      bras: fd.get('bras') || null, contexte, note: String(fd.get('note') || '').trim(),
      ...(serie ? { releve: serie.releve, bloc: serie.bloc } : {}),
      ...(isolee ? { symptomes } : {}),
    };
    S.enregistrerTension(mesure);
    if (sys >= 180 || dia >= 110) { fermer(); return fenetreTresHaute(mesure, serie); }
    if (serie && serie.k < 3) return fenetreTension(null, { ...serie, k: serie.k + 1, contexte, bras: mesure.bras || '', depuis: Date.now() });
    fermer();
    if (serie) {
      const r = S.releve(serie.releve);
      const moyBloc = S.moyenneTension(S.tensions().filter((x) => x.releve === serie.releve && x.bloc === serie.bloc));
      S.majReleve(r);
      toast(r.statut === 'complet' ? `Relevé terminé · moyenne ${texteTA(S.moyenneTension(S.mesuresComptees(r)))}` : `Bloc ${NOM_MOMENT[serie.moment]} fait · ${texteTA(moyBloc)}`);
    } else toast('Mesure enregistrée');
    if (location.hash.startsWith('#/sante/releve/') && m?.releve) return vueReleve(S.releve(m.releve));
    if (location.hash === '#/sante/tension') vueTension(); else aller('#/sante/tension');
  });
  const form = couche.querySelector('form');
  form.querySelector('[data-contexte]').addEventListener('click', (ev) => { const b = ev.target.closest('[data-ctx]'); if (b) b.classList.toggle('choisi'); });
  const sy = form.querySelector('[data-symptomes]');
  if (sy) {
    const urg = form.querySelector('[data-urgence]');
    const majUrg = () => { urg.hidden = ![...sy.querySelectorAll('.choisi')].some((b) => URGENTS_TA.includes(b.dataset.sym)); };
    sy.addEventListener('click', (ev) => { const b = ev.target.closest('[data-sym]'); if (b) { b.classList.toggle('choisi'); majUrg(); } });
    majUrg();
  }
  const sp = form.querySelector('[data-f="supprimer"]');
  if (sp) sp.onclick = () => {
    if (!confirmerDeux(sp)) return;
    S.supprimerTension(m.id); fermer(); toast('Mesure supprimée');
    if (m.releve && location.hash.startsWith('#/sante/releve/')) vueReleve(S.releve(m.releve)); else vueTension();
  };
  const calc = form.querySelector('[data-calculs]');
  const majCalculs = () => {
    const sys = Math.round(num(form.elements.sys.value)), dia = Math.round(num(form.elements.dia.value));
    calc.innerHTML = sys > dia && dia >= 30 ? `Pression pulsée ${chiffreTA('pp', sys - dia)} · moyenne ${chiffreTA('pam', TA.pam({ sys, dia }))}` : '';
  };
  form.elements.sys.addEventListener('input', majCalculs);
  form.elements.dia.addEventListener('input', majCalculs);
  majCalculs();
  const att = form.querySelector('[data-attente]');
  if (att) {
    const maj = () => {
      if (!att.isConnected) return clearInterval(t);
      const reste = 60 - Math.floor((Date.now() - serie.depuis) / 1000);
      att.classList.toggle('prete', reste <= 0);
      att.innerHTML = reste > 0 ? `${I.chrono}<span>Patiente encore <b>${duree(reste)}</b>, bras au repos</span>` : `${I.check}<span>Tu peux mesurer</span>`;
      if (reste <= 0) clearInterval(t);
    };
    const t = setInterval(maj, 500);
    maj();
  }
}

/** Mesure à 180/110 ou plus : la refaire au calme, puis consulter si elle se confirme. */
function fenetreTresHaute(m, serie) {
  ouvrirFenetre(`
    <div>
      <h2>Mesure très haute : ${texteTA(m)}</h2>
      <p class="alerte-ta grave">${I.alerte}<span>Refais une mesure après quelques minutes de repos, assis et au calme. Si elle se confirme, consulte rapidement un médecin. En cas de maux de tête violents, de douleur dans la poitrine ou de troubles de la vue : appelle le 15 (ou le 112).</span></p>
      <button class="btn btn-principal btn-large" data-f="refaire">${I.chrono} ${serie && serie.k < 3 ? 'Continuer le bloc après 5 minutes' : 'Refaire après 5 minutes'}</button>
      <button class="btn btn-large" data-f="ok">Fermer</button>
    </div>`);
  couche.querySelector('[data-f="refaire"]').onclick = () => fenetreCalme(() => (serie && serie.k < 3
    ? fenetreTension(null, { ...serie, k: serie.k + 1, depuis: null })
    : fenetreTension(null, null, { contexte: m.contexte, isolee: true })));
  couche.querySelector('[data-f="ok"]').onclick = () => { fermer(); if (serie) S.majReleve(S.releve(serie.releve)); if (location.hash === '#/sante/tension') vueTension(); else aller('#/sante/tension'); };
}

/** Export texte d'un relevé. */
function texteReleveTension(r) {
  const l = S.mesuresComptees(r);
  const moy = S.moyenneTension(l);
  const ligne = (x) => (x ? `${texteTA(x)} mmHg${x.pouls ? ` · pouls ${x.pouls}` : ''} (${x.n} mesure${x.n > 1 ? 's' : ''})` : '–');
  let t = `Relevé d'automesure tensionnelle (règle des 3)\nDu ${dateNum(r.debut)} au ${dateNum(r.fin || aujourdhui())} · ${STATUT_RELEVE[r.statut]}${r.prolonge ? ', prolongé d\'un jour' : ''}\nGénéré le ${dateNum(aujourdhui())}\n\n`;
  t += `Moyenne : ${ligne(moy)}\n  Matin : ${ligne(S.moyenneTension(l.filter((m) => m.bloc.endsWith('matin'))))}\n  Soir : ${ligne(S.moyenneTension(l.filter((m) => m.bloc.endsWith('soir'))))}\n\n`;
  t += 'Repère en automesure : moins de 135/85 mmHg.\n';
  for (const b of r.blocs) {
    const ms = S.mesuresBloc(r, b);
    if (!ms.length) continue;
    t += `\n${b.moment === 'matin' ? 'Matin' : 'Soir'} · ${dateCourte(b.date, true)}${b.remplace ? ' (remplacé, hors moyenne)' : ''}\n`;
    for (const m of ms) t += `  ${m.heure}  ${texteTA(m)}${m.pouls ? `  pouls ${m.pouls}` : ''}${m.bras ? `  bras ${m.bras === 'G' ? 'gauche' : 'droit'}` : ''}${m.irregulier ? '  [battement irrégulier]' : ''}${m.contexte?.length ? `  ${m.contexte.join(', ')}` : ''}${m.note ? `  « ${m.note} »` : ''}\n`;
  }
  return t;
}

/** Démarrer un relevé : ce matin, ce soir ou demain matin. */
function commencerReleve(quand) {
  if (S.releveEnCours()) return toast('Un relevé est déjà en cours');
  const demain = (() => { const d = new Date(); d.setDate(d.getDate() + 1); return aujourdhui(d); })();
  const r = quand === 'demain' ? S.commencerReleve(demain, false) : S.commencerReleve(S.jourDuBloc(quand), quand === 'soir');
  if (quand === 'demain') { toast('Relevé prêt : premier bloc demain matin'); return vueTension(); }
  const bloc = r.blocs.find((b) => b.moment === quand && b.date === S.jourDuBloc(quand));
  vueTension();
  mesurerBloc(r, bloc);
}

/** PDF : choisir les relevés (le dernier par défaut) et, en option, les mesures isolées. */
function fenetrePdfReleves() {
  const l = S.releves().filter((r) => S.mesuresReleve(r).length).sort((a, b) => b.debut.localeCompare(a.debut));
  const iso = S.mesuresIsolees();
  ouvrirFenetre(`
    <form>
      <h2>Relevés de tension en PDF</h2>
      <p class="aide">Plusieurs relevés : une page compare leurs moyennes, puis chaque relevé suit. Le PDF est créé maintenant puis partagé ; l'appli n'en garde pas de copie.</p>
      ${l.length ? `<div class="consignes">${l.map((r, i) => { const m = S.moyenneTension(S.mesuresComptees(r)); return `<label class="consigne"><input type="checkbox" name="r" value="${r.id}" ${i === 0 ? 'checked' : ''}><span>${I.check}</span>${periodeReleve(r)} · ${m ? texteTA(m) : '–'} · ${STATUT_RELEVE[r.statut]}</label>`; }).join('')}</div>` : '<p class="aide">Pas encore de relevé.</p>'}
      ${iso.length ? `<p class="titre-choix">Hors protocole</p><div class="consignes"><label class="consigne"><input type="checkbox" name="isolees"><span>${I.check}</span>Ajouter les mesures isolées (${iso.length}), dans une section à part</label></div>` : ''}
      <button class="btn btn-principal btn-large">${I.pdf} Créer le PDF</button>
    </form>`, (fd) => {
    const ids = fd.getAll('r');
    const isolees = fd.get('isolees') === 'on';
    if (!ids.length && !isolees) return toast('Choisis au moins un relevé');
    fermer();
    partagerPdf(ids.length > 1 ? 'Relevés tension' : 'Relevé tension', () => D.pdfReleves(ids, { isolees }));
  });
}

// --- Blessures

const dernierPoint = (b) => b.points[b.points.length - 1];
/** « dim 06/12 · 00:10 » (sans heure pour les anciens points). */
const quandPoint = (x) => `${dateCourte(x.date)}${x.heure ? ` · ${x.heure}` : ''}`;
const dureeSuivi = (b) => ecartJours(b.debut, b.fin || aujourdhui()) + 1;

function rappelsBlessures() {
  const l = S.blessuresActives();
  if (!l.length) return '';
  return `<div class="rappels-blessures">${l.map((b) => {
    const der = dernierPoint(b);
    const j = der ? joursDepuis(der.date) : null;
    return `<button class="rappel-blessure" data-action="blessure" data-id="${b.id}">${I.pansement}
      <span><strong>${esc(b.nom)}</strong>${der ? ` · ${der.intensite}/10` : ''}</span>
      <small>${j == null ? '' : j === 0 ? "noté aujourd'hui" : `noté il y a ${j} j`}</small></button>`;
  }).join('')}</div>`;
}

function vueBlessures() {
  flottant.innerHTML = '';
  const tout = S.blessures();
  const actives = tout.filter((b) => !b.fin);
  const finies = tout.filter((b) => b.fin).sort((a, b) => b.fin.localeCompare(a.fin));
  const carte = (b) => {
    const der = dernierPoint(b);
    const premier = b.points[0];
    return `<div class="carte-blessure">
      <button class="cb-tete" data-action="blessure" data-id="${b.id}">
        <span class="cb-texte"><strong>${esc(b.nom)}</strong>
          <small>depuis ${dureeSuivi(b)} j${premier && der && b.points.length > 1 ? ` · ${premier.intensite} → ${der.intensite}` : der ? ` · ${der.intensite}/10` : ''}</small>
          ${der?.note ? `<small class="exo-note">${esc(der.note)}</small>` : ''}</span>
        ${b.points.length > 1 ? G.mini(b.points.map((x) => x.intensite)) : ''}
        <span class="cb-val">${der ? `<b>${der.intensite}</b><small>/10</small>` : ''}</span>
      </button>
      <button class="cb-point" data-action="point-blessure" data-id="${b.id}">${I.plus} Nouveau point</button>
    </div>`;
  };
  app.innerHTML = `
    ${enteteSante('blessures', [['nouveau-suivi', 'plus', 'Nouveau suivi']])}
    ${tout.length ? `
      ${actives.length ? `<h3 class="titre-section">En cours</h3>${actives.map(carte).join('')}` : '<p class="vide">Aucune douleur en cours.</p>'}
      ${finies.length ? `<h3 class="titre-section">Terminés</h3><ul class="historique">${finies.map((b) => {
        const pic = Math.max(...b.points.map((x) => x.intensite), 0);
        return `<li><button class="ligne-histo" data-action="blessure" data-id="${b.id}">
          <span class="histo-texte"><strong>${esc(b.nom)}</strong><small>${dateCourte(b.debut)} → ${dateCourte(b.fin)} · ${dureeSuivi(b)} j · pic ${pic}/10</small></span>
          <span class="chevron-droit">${I.droite}</span></button></li>`;
      }).join('')}</ul>` : ''}`
    : `<p class="vide">Une douleur, une gêne, une blessure ? Crée un suivi, note son intensité de 0 à 10 quand tu veux, et termine-le quand tu n'as plus mal. Tu verras son évolution à côté de tes séances.</p>
       <button class="btn btn-principal btn-large" data-action="nouveau-suivi">${I.plus} Nouveau suivi</button>`}`;
  window.scrollTo(0, 0);
}

function grapheBlessure(b) {
  const fin = b.fin || aujourdhui();
  const d0 = ajouterJours(b.debut, -7);
  const d1 = ecartJours(d0, fin) < 13 ? ajouterJours(d0, 13) : fin;
  const jours = ecartJours(d0, d1) + 1;
  const { seances, libres } = S.activiteEntre(d0, d1);
  // Placé à son heure dans la colonne du jour (milieu de journée pour un point sans heure).
  const dansJour = (x) => { if (!x.heure) return 0; const [h, m] = x.heure.split(':').map(Number); return (h * 60 + m) / 1440 - 0.5; };
  const points = b.points.map((x) => ({ j: ecartJours(d0, x.date) + dansJour(x), y: x.intensite, tip: `${x.intensite}/10 · ${quandPoint(x)}${x.note ? `\n${x.note}` : ''}` }));
  const marques = [
    ...seances.map((x) => ({ j: ecartJours(d0, x.date), couleur: x.couleur, tip: `${x.nom} · ${x.programmeNom}\n${dateCourte(x.date)} · ${kg(Math.round(bilan(x).tonnage))} kg` })),
    ...libres.map((x) => ({ j: ecartJours(d0, x.date), libre: true, tip: `${x.nom}\n${dateCourte(x.date)} · activité libre` })),
  ];
  const etiquettes = [{ j: 0, texte: dateCourte(d0) }, ...(ecartJours(d0, b.debut) > 3 && ecartJours(b.debut, d1) > 3 ? [{ j: ecartJours(d0, b.debut), texte: 'début' }] : []), { j: jours - 1, texte: b.fin ? dateCourte(d1) : "aujourd'hui" }];
  const legende = new Map();
  const plusieurs = new Set(seances.map((x) => x.programmeId)).size > 1;
  seances.forEach((x) => legende.set(`${x.programmeId}|${x.splitId}`, { couleur: x.couleur, nom: plusieurs ? `${x.programmeNom} · ${x.nom}` : x.nom }));
  return `${G.suiviBlessure({ jours, points, seances: marques, periode: [ecartJours(d0, b.debut), ecartJours(d0, fin)], etiquettes })}
    ${legende.size || libres.length ? `<p class="legende-splits">${[...legende.values()].map((x) => `<span><i style="--c:${x.couleur}"></i>${esc(x.nom)}</span>`).join('')}${libres.length ? '<span><i class="libre"></i>Activité libre</span>' : ''}</p>` : '<p class="aide">Aucune séance sur cette période.</p>'}`;
}

function vueBlessure(b) {
  flottant.innerHTML = '';
  const pic = Math.max(...b.points.map((x) => x.intensite), 0);
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="onglet-sante" data-o="blessures" aria-label="Retour">${I.retour}</button>
        <button class="bandeau-titre titre-modifiable" data-action="modifier-blessure" data-id="${b.id}">
          <small>${b.fin ? `Terminé · ${dureeSuivi(b)} j` : `En cours depuis ${dureeSuivi(b)} j`}${b.points.length ? ` · pic ${pic}/10` : ''}</small>
          <h1>${esc(b.nom)} <span class="crayon">${I.crayon}</span></h1></button>
      </div>
      ${actions([...(b.fin ? [['rouvrir-blessure', 'pansement', 'Rouvrir', `data-id="${b.id}"`]]
        : [['point-blessure', 'plus', 'Nouveau point', `data-id="${b.id}"`], ['terminer-blessure', 'check', "Je n'ai plus mal", `data-id="${b.id}"`]]), ['pdf-blessure', 'pdf', 'PDF', `data-id="${b.id}"`]])}
    </header>
    ${b.note ? `<p class="note-seance">${esc(b.note)}</p>` : ''}
    <div class="carte-graphe">
      <p class="graphe-titre">Intensité et séances <small>${dateCourte(b.debut)} → ${b.fin ? dateCourte(b.fin) : "aujourd'hui"}</small></p>
      ${grapheBlessure(b)}
    </div>
    <h3 class="titre-section">Points</h3>
    <ul class="historique">${b.points.slice().reverse().map((x) => `<li><button class="ligne-histo" data-action="editer-point" data-id="${b.id}" data-point="${x.id}">
      <span class="intensite" style="--i:${x.intensite}"><b>${x.intensite}</b></span>
      <span class="histo-texte"><strong>${quandPoint(x)}</strong><small>${x.note ? esc(x.note) : 'sans note'}</small></span>
      <span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>
    <div class="pied"><button class="lien danger" data-action="supprimer-blessure" data-id="${b.id}">Supprimer ce suivi</button></div>`;
  window.scrollTo(0, 0);
}

const pucesIntensite = (v) => `<div class="choix intensites" data-groupe>
    <input type="hidden" name="intensite" value="${v ?? ''}">
    ${Array.from({ length: 11 }, (_, i) => `<button type="button" class="puce ${v === i ? 'choisi' : ''}" data-choix="${i}">${i}</button>`).join('')}
  </div>
  <p class="aide intensite-aide"><span>0 aucune douleur</span><span>10 insupportable</span></p>`;

function fenetreBlessure(b) {
  const nouveau = !b;
  ouvrirFenetre(`
    <form>
      <h2>${nouveau ? 'Nouveau suivi' : 'Modifier le suivi'}</h2>
      <label class="champ"><span>Quoi ?</span><input name="nom" autocomplete="off" autocapitalize="sentences" value="${esc(b?.nom || '')}" placeholder="Épaule droite, genou gauche, lombaires…" required></label>
      ${nouveau ? `<p class="titre-choix">Intensité aujourd'hui</p>${pucesIntensite(null)}
        <label class="champ"><span>Depuis le</span><input type="date" name="date" value="${aujourdhui()}" max="${aujourdhui()}"></label>` : ''}
      <label class="champ"><span>Note <small>facultatif</small></span><textarea name="note" rows="2" placeholder="Quand ça tire, ce qui soulage, ce qu'a dit le kiné…">${esc(b?.note || '')}</textarea></label>
      <button class="btn btn-principal btn-large">${nouveau ? 'Commencer le suivi' : 'Enregistrer'}</button>
    </form>`, (fd) => {
    const nom = majuscule(fd.get('nom'));
    if (!nom) return toast('Donne un nom au suivi');
    if (!nouveau) { b.nom = nom; b.note = String(fd.get('note') || '').trim(); S.enregistrer(); fermer(); return vueBlessure(b); }
    const i = fd.get('intensite');
    if (i === '' || i == null) return toast("Choisis l'intensité, de 0 à 10");
    const date = fd.get('date') || aujourdhui();
    const nb = { id: uid('bl'), nom, debut: date, fin: null, note: String(fd.get('note') || '').trim(), points: [{ id: uid('pt'), date, ...(date === aujourdhui() ? { heure: maintenantHM() } : {}), intensite: +i, note: '' }] };
    S.ajouterBlessure(nb);
    fermer(); aller(`#/blessure/${nb.id}`);
  });
}

function fenetrePointBlessure(b, point) {
  const nouveau = !point;
  const v = point || { date: aujourdhui(), heure: maintenantHM(), intensite: dernierPoint(b)?.intensite ?? null, note: '' };
  ouvrirFenetre(`
    <form>
      <h2>${esc(b.nom)}</h2>
      <p class="titre-choix">Intensité</p>
      ${pucesIntensite(v.intensite)}
      <label class="champ"><span>Note <small>facultatif</small></span><input name="note" autocomplete="off" autocapitalize="sentences" value="${esc(v.note || '')}" placeholder="Mieux après l'échauffement, tire en fin de séance…"></label>
      <div class="deux-champs">
        <label class="champ"><span>Date</span><input type="date" name="date" value="${v.date}" max="${aujourdhui()}"></label>
        <label class="champ"><span>Heure</span><input type="time" name="heure" value="${v.heure || ''}"></label>
      </div>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouveau ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer ce point</button></div>'}
    </form>`, (fd) => {
    const i = fd.get('intensite');
    if (i === '' || i == null) return toast("Choisis l'intensité, de 0 à 10");
    const heure = fd.get('heure') || '';
    S.pointBlessure(b, { id: point?.id || uid('pt'), date: fd.get('date') || aujourdhui(), ...(heure ? { heure } : {}), intensite: +i, note: String(fd.get('note') || '').trim() });
    fermer(); toast('Point noté');
    if (location.hash === `#/blessure/${b.id}`) vueBlessure(b); else route();
  });
  const sp = couche.querySelector('[data-f="supprimer"]');
  if (sp) sp.onclick = () => {
    if (!confirmerDeux(sp)) return;
    if (b.points.length <= 1) return toast('Un suivi garde au moins un point : supprime plutôt le suivi');
    b.points = b.points.filter((x) => x.id !== point.id);
    b.debut = b.points[0].date;
    S.enregistrer(); fermer(); vueBlessure(b);
  };
}

// --- Guide des nutriments ---------------------------------------------------------------
// Contenu en lecture seule (js/nutriments.js). Tuiles façon tableau périodique, une couleur par famille.

const filtreNutrition = { famille: 'tout', q: '' };
const nombreFr = (v) => v.toLocaleString('fr-FR', { maximumFractionDigits: 2 });
const texteBesoin = (b) => b.texte || `${nombreFr(b.valeur)} ${b.unite} par jour`;

function carteNutrition() {
  return `<button class="carte-idees carte-nutrition" data-action="nutrition">
    <span class="icone-idees">${I.feuille}</span>
    <span class="texte-idees"><strong>Nutrition</strong><small>${N.NUTRIMENTS.length} fiches</small></span>
  </button>`;
}

function tuileNutriment(n, classe = '') {
  const f = N.famille(n.famille);
  const legende = n.famille === 'lipo' || n.famille === 'hydro' ? (n.alias || '').split(',')[0] : n.nom;
  return `<button class="tuile-nut ${classe}" style="--c:${f.couleur}" data-action="nutriment" data-id="${n.id}" aria-label="${esc(n.nom)}">
    <small class="tn-haut">${n.numero || (n.famille === 'autre' ? '' : 'vit.')}</small>
    <b class="tn-symbole">${esc(n.symbole)}</b>
    <small class="tn-nom">${esc(legende)}</small>
  </button>`;
}

const cleRecherche = (n) => sansAccents([n.nom, n.alias, n.symbole, ...n.roles.map((r) => N.ROLES[r]), ...n.sources.map((x) => x[0])].join(' '));

function contenuNutrition() {
  const q = sansAccents(filtreNutrition.q).trim();
  const liste = N.NUTRIMENTS.filter((n) => (filtreNutrition.famille === 'tout' || n.famille === filtreNutrition.famille) && (!q || cleRecherche(n).includes(q)));
  // Recherche par aliment : « lentilles » → tout ce qu'elles apportent.
  const aliments = q.length >= 3 ? [...N.parAliment()].filter(([a]) => sansAccents(a).includes(q)).slice(0, 6) : [];
  const blocAliments = aliments.length ? `<h3 class="titre-section">Aliments</h3>${aliments.map(([a, l]) => `
    <div class="carte-aliment"><p><strong>${esc(a)}</strong></p>
      <div class="aliment-nuts">${l.map(({ n, portion, apport, precision }) => `<button class="aliment-nut" data-action="nutriment" data-id="${n.id}" style="--c:${N.famille(n.famille).couleur}">
        <b>${esc(n.symbole)}</b><span>${apport != null ? `${nombreFr(apport)} ${n.besoin.unite}` : esc(precision || '')}<small>${esc(portion)}</small></span></button>`).join('')}</div>
    </div>`).join('')}` : '';
  const groupes = N.FAMILLES.map((f) => ({ f, l: liste.filter((n) => n.famille === f.id) })).filter((g) => g.l.length);
  return `${blocAliments}${groupes.map(({ f, l }) => `
    <h3 class="titre-section">${f.nom}</h3>
    <div class="grille-nut">${l.map((n) => tuileNutriment(n)).join('')}</div>`).join('') || (aliments.length ? '' : '<p class="vide">Rien ne correspond.</p>')}`;
}

function vueNutrition() {
  flottant.innerHTML = '';
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="accueil" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>Guide des nutriments · végétarien</small><h1>Nutrition</h1></div>
      </div>
    </header>
    ${carteRoutine()}
    <label class="recherche">${I.loupe}<input type="search" data-recherche placeholder="Nutriment, aliment, rôle (fer, lentilles, muscles…)" value="${esc(filtreNutrition.q)}" autocomplete="off"></label>
    <div class="choix defile">${[['tout', 'Tout'], ...N.FAMILLES.map((f) => [f.id, f.nom])].map(([id, nom]) => `<button class="puce ${filtreNutrition.famille === id ? 'choisi' : ''}" data-action="filtre-nutrition" data-f="${id}">${nom}</button>`).join('')}</div>
    <div data-contenu>${contenuNutrition()}</div>
    <p class="aide centre note-sources">Besoins pour un homme adulte : références de l'Anses (2021). Teneurs : ordres de grandeur par portion (table Ciqual), qui varient selon les produits. Un guide pour se repérer, pas un avis médical.</p>`;
  const r = app.querySelector('[data-recherche]');
  r.addEventListener('input', () => { filtreNutrition.q = r.value; app.querySelector('[data-contenu]').innerHTML = contenuNutrition(); jaugesTuiles(); });
  jaugesTuiles();
  window.scrollTo(0, 0);
}

function vueNutriment(n) {
  flottant.innerHTML = '';
  const f = N.famille(n.famille);
  const b = n.besoin;
  const idx = N.NUTRIMENTS.indexOf(n);
  const prec = N.NUTRIMENTS[idx - 1], suiv = N.NUTRIMENTS[idx + 1];
  const ligneSource = ([aliment, portion, apport, precision]) => {
    const pct = apport != null && b.valeur ? Math.round((apport / b.valeur) * 100) : null;
    return `<li class="source-nut">
      <button class="sn-ajout" data-action="source-routine" data-q="${esc(aliment)}" data-portion="${esc(portion)}" aria-label="Essayer ${esc(aliment)} dans ma routine">${I.plus}</button>
      <span class="sn-texte"><strong>${esc(aliment)}</strong><small>${esc(portion)}</small></span>
      <span class="sn-val">${apport != null ? `<span class="sn-qte"><b>${nombreFr(apport)}</b> ${n.besoin.unite}</span>` : `<em>${esc(precision || '')}</em>`}
        ${pct != null ? `<span class="jauge" title="${pct} %"><i style="width:${Math.min(100, pct)}%"></i></span><small>${pct > 100 ? `${(pct / 100).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} ×` : `${pct} %`}${b.type === 'max' ? ' de la limite' : ''}</small>` : precision && apport != null ? `<small>${esc(precision)}</small>` : ''}</span>
    </li>`;
  };
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="nutrition" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>${f.nom}</small><h1>${esc(n.nom)}</h1></div>
      </div>
    </header>
    <div class="fiche-tete" style="--c:${f.couleur}">
      ${tuileNutriment(n, 'grande')}
      <div class="ft-texte">
        ${n.alias ? `<small class="ft-alias">${esc(n.alias)}</small>` : ''}
        <p class="ft-besoin">${b.valeur && !b.texte ? `<b>${nombreFr(b.valeur)}</b> ${b.unite}<span> / jour</span>` : `<span class="ft-besoin-texte">${esc(texteBesoin(b))}</span>`}
          ${b.type && b.type !== 'max' ? `<i class="badge-ref" title="${b.type === 'RNP' ? 'Couvre les besoins de presque tout le monde' : b.type === 'AS' ? 'Apport satisfaisant : repère quand les données manquent' : ''}">${esc(b.type)}</i>` : ''}</p>
        ${b.note ? `<small class="ft-note">${esc(b.note)}</small>` : ''}
        ${n.limite ? `<small class="ft-limite">${I.alerte || '⚠'} À ne pas dépasser : ${esc(n.limite)}</small>` : ''}
      </div>
    </div>
    <div class="roles-nut">${n.roles.map((r) => `<span class="etiquette" style="--c:${f.couleur}">${N.ROLES[r]}</span>`).join('')}</div>
    ${R.suivi(n.id) ? '<div data-routine-nut><p class="aide centre">Calcul de ta couverture…</p></div>' : ''}
    <div class="carte-texte"><p class="graphe-titre">Son rôle</p><p>${esc(n.role)}</p></div>
    <div class="carte-texte"><p class="graphe-titre">Où le trouver, en portion courante <small>part du besoin du jour · + pour l'essayer dans ta routine</small></p>
      <ul class="sources-nut">${n.sources.map(ligneSource).join('')}</ul></div>
    ${n.attention ? `<div class="carte-texte attention" style="--c:${f.couleur}"><p class="graphe-titre">Bon à savoir</p><p>${esc(n.attention)}</p></div>` : ''}
    ${n.sport ? `<div class="carte-texte"><p class="graphe-titre">${I.haltere || ''} Côté sport</p><p>${esc(n.sport)}</p></div>` : ''}
    ${n.voir?.length ? `<p class="titre-section">Voir aussi</p><div class="grille-nut">${n.voir.map((id) => tuileNutriment(N.nutriment(id))).join('')}</div>` : ''}
    <div class="nav-fiches">
      ${prec ? `<button data-action="nutriment" data-id="${prec.id}">${I.retour} ${esc(prec.nom)}</button>` : '<span></span>'}
      ${suiv ? `<button data-action="nutriment" data-id="${suiv.id}">${esc(suiv.nom)} <span class="chevron-droit">${I.droite}</span></button>` : '<span></span>'}
    </div>
    <p class="aide centre note-sources">${b.type === 'RNP' || b.type === 'AS' ? "Besoin : référence de l'Anses (2021) pour un homme adulte. " : ''}Teneurs : ordres de grandeur arrondis (table Ciqual), variables selon les produits.</p>`;
  if (R.suivi(n.id)) R.chargerBase().then(() => { const z = app.querySelector('[data-routine-nut]'); if (z) z.innerHTML = cartesRoutineNutriment(n); }).catch(() => {});
  window.scrollTo(0, 0);
}

// --- Routine alimentaire --------------------------------------------------------------------
// Comme un programme : des aliments (exercices) mangés régulièrement, leurs nutriments (muscles),
// les creux à combler. Pas de journal de repas : la routine vaut jusqu'à ce qu'on la change.

const fmtNut = (v) => (v == null ? '–' : v >= 100 ? Math.round(v).toLocaleString('fr-FR') : v.toLocaleString('fr-FR', { maximumFractionDigits: v >= 10 ? 1 : v >= 1 ? 2 : 3 }));
const poidsActuel = () => { const pt = S.pointPoids?.(); const s = pt ? S.serieCorps(pt.id) : []; return s.length ? s[s.length - 1].valeur : null; };
const texteFreq = (f) => (f.par === 'mois' ? `${f.n} fois par mois` : f.n === 7 ? 'tous les jours' : `${f.n} j / semaine`);
const texteQte = (el) => (el.type === 'complement' ? `${nombreFr(el.prises || 1)} prise${(el.prises || 1) > 1 ? 's' : ''}` : `${nombreFr(el.g)} g`);
let comparerVersion = null;

/** Couverture de la routine actuelle (ou d'une liste donnée), avec le besoin de chaque fiche suivie. */
function couvertureFiches(routine = S.nutrition().routine) {
  const nut = S.nutrition();
  const cov = R.couverture(routine, nut);
  const poids = poidsActuel();
  const out = new Map();
  for (const [id, cle] of R.SUIVIS) {
    const besoin = R.besoin(id, { poids });
    const c = cov[cle];
    const pct = besoin ? (c.total / besoin) * 100 : null;
    out.set(id, { id, cle, total: c.total, besoin, pct, incomplet: c.incomplet, contributions: c.contributions });
  }
  out.epadha = cov.epadha;
  out.brut = cov;
  return out;
}

/** Petite jauge (barre fine colorée par zone + pourcentage). */
function jaugeCouverture(c, { ancien = null } = {}) {
  if (!c || c.pct == null) return '';
  const z = R.zone(c.pct);
  const largeur = Math.min(100, c.pct);
  return `<span class="jc jc-${z.cle}"><span class="jc-barre"><i style="width:${largeur}%"></i>${ancien != null ? `<b class="jc-ancien" style="left:${Math.min(100, ancien)}%"></b>` : ''}</span><small>${c.incomplet && c.pct < 100 ? '≥ ' : ''}${Math.round(c.pct)} %</small></span>`;
}

function carteRoutine() {
  const nut = S.nutrition();
  if (!nut.routine.length) {
    return `<button class="carte-invite" data-action="routine">${I.feuille}<span><strong>Ma routine alimentaire</strong>
      <small>Note les aliments que tu manges régulièrement : l'appli montre ce qui est couvert et les creux à combler.</small></span><span class="chevron-droit">${I.droite}</span></button>`;
  }
  const base = R.baseChargee();
  if (!base) return `<button class="carte-invite" data-action="routine">${I.feuille}<span><strong>Ma routine alimentaire</strong><small>${nut.routine.length} éléments · calcul en cours…</small></span><span class="chevron-droit">${I.droite}</span></button>`;
  const cov = couvertureFiches();
  const creux = [...cov.values()].filter((c) => c.pct != null && c.pct < 50).map((c) => N.nutriment(c.id).symbole);
  const dep = R.depassements(cov.brut, nut.routine, nut);
  return `<button class="carte-invite" data-action="routine">${I.feuille}<span><strong>Ma routine alimentaire</strong>
    <small>${nut.routine.length} élément${nut.routine.length > 1 ? 's' : ''} · ${creux.length ? `creux : ${creux.slice(0, 8).join(', ')}${creux.length > 8 ? ` et ${creux.length - 8} autres` : ''}` : 'pas de creux marqué'}${dep.length ? ` · ${dep.length} limite${dep.length > 1 ? 's' : ''} dépassée${dep.length > 1 ? 's' : ''}` : ''}</small></span><span class="chevron-droit">${I.droite}</span></button>`;
}

/** Rafraîchit les tuiles du guide avec la couverture, une fois la base chargée. */
function jaugesTuiles(racine = app) {
  if (!S.nutrition().routine.length) return;
  R.chargerBase().then(() => {
    const cov = couvertureFiches();
    racine.querySelectorAll('.tuile-nut[data-id]').forEach((t) => {
      const c = cov.get(t.dataset.id);
      if (!c || c.pct == null || t.querySelector('.tn-jauge')) return;
      const z = R.zone(c.pct);
      t.insertAdjacentHTML('beforeend', `<span class="tn-jauge jc-${z.cle}"><i style="width:${Math.min(100, c.pct)}%"></i></span>`);
      t.classList.add('avec-jauge');
    });
    const carte = racine.querySelector('[data-action="routine"]');
    if (carte) carte.outerHTML = carteRoutine();
  }).catch(() => {});
}

function vueRoutine() {
  flottant.innerHTML = '';
  const nut = S.nutrition();
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="nutrition" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>Nutrition</small><h1>Ma routine</h1></div>
      </div>
      ${actions([['ajout-aliment', 'plus', 'Aliment'], ['nouvel-assemblage', 'bol', 'Assemblage'], ['nouveau-complement', 'gelule', 'Complément']])}
    </header>
    <div data-routine><p class="vide">Chargement de la base d'aliments…</p></div>`;
  R.chargerBase().then(() => {
    const zone = app.querySelector('[data-routine]');
    if (zone) { zone.innerHTML = contenuRoutine(); remplirContaminants(); }
  }).catch(() => { const zone = app.querySelector('[data-routine]'); if (zone) zone.innerHTML = '<p class="vide">La base d\'aliments n\'a pas pu être chargée. Vérifie la connexion puis recharge.</p>'; });
  window.scrollTo(0, 0);
}

/** Encart Équilibre : parts de l'énergie, limites (sel, sucres, saturés, cholestérol), détail des graisses. */
function equilibreHtml(cov) {
  const e = R.equilibre(cov);
  if (!e) return '';
  const ge = (x) => (x ? '≥ ' : '');
  const nut = S.nutrition();
  // Ce qui l'apporte : les éléments de la routine, du plus gros au plus petit.
  const apports = (cle, unite = 'g', titre = '') => {
    const c = cov[cle];
    if (!c?.contributions.length) return `<p class="aide">${titre ? `${titre} : ` : ''}rien dans ta routine n'en apporte.</p>`;
    // Pour un assemblage : le détail par ingrédient (qui, dans le mélange, en apporte le plus).
    const detail = (el, valeur) => {
      if (el.type !== 'assemblage') return '';
      const a = nut.assemblages.find((x) => x.id === el.ref);
      if (!a) return '';
      const parts = a.ingredients.map((ing) => ({ nom: R.nomDe({ type: ing.type || 'aliment', ref: ing.ref }, nut), x: (R.composition(ing.type || 'aliment', ing.ref, nut)?.v[cle] || 0) * (ing.g || 0) }));
      const tot = parts.reduce((t, p) => t + p.x, 0);
      if (!tot) return '';
      return `<small class="eq-ingr">${parts.filter((p) => p.x > 0).sort((p, q) => q.x - p.x).map((p) => `${esc(p.nom.split(',')[0])} ${fmtNut((valeur * p.x) / tot)} ${unite}`).join(' · ')}</small>`;
    };
    return `${titre ? `<p class="eq-sous">${titre}</p>` : ''}<ul class="contributions">${c.contributions.slice(0, 6).map(({ el, valeur }) => `<li><span>${esc(R.nomDe(el, nut))}${detail(el, valeur)}</span><b>${fmtNut(valeur)} ${unite}</b><small>${Math.round((valeur / c.total) * 100)} %</small></li>`).join('')}</ul>`;
  };
  const echelle = 70; // la barre des parts va de 0 à 70 %
  const part = (p) => `<div class="eq-part">
      <span class="eq-nom"><i style="background:${p.couleur}"></i>${p.nom}</span>
      <span class="eq-barre">${p.min != null ? `<b class="eq-bande" style="left:${(p.min / echelle) * 100}%;width:${((p.max - p.min) / echelle) * 100}%"></b>` : ''}<i style="left:${Math.min(100, (p.pct / echelle) * 100)}%;background:${p.couleur}"></i></span>
      <span class="eq-val"><b>${Math.round(p.pct)} %</b>${p.min != null ? `<small>${p.min}–${p.max} %</small>` : ''}</span>
    </div>`;
  const limite = (l) => {
    const z = R.zoneLimite(l.valeur, l.limite);
    const pct = (l.valeur / l.limite) * 100;
    const val = l.cle === 'ags' ? `${l.valeur.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} %` : `${fmtNut(l.valeur)} ${l.unite}`;
    return `<details class="eq-detail"><summary class="eq-limite">
      <span class="eq-nom">${l.nom}${l.indicatif ? ' <small>indicatif</small>' : ''}</span>
      <span class="jc jc-${z.cle}"><span class="jc-barre"><i style="width:${Math.min(100, pct)}%"></i></span><small>${ge(l.incomplet && z.cle !== 'faible')}${val}</small></span>
      <small class="eq-repere">${esc(l.texte)}${l.grammes != null ? ` · ${fmtNut(l.grammes)} g par jour` : ''}</small>
    </summary>${apports(l.cle, R.UNITES[l.cle])}</details>`;
  };
  const o = e.omega;
  return `<div class="carte-graphe equilibre">
    <p class="graphe-titre">Équilibre <small>sur ${Math.round(e.energie)} kcal par jour de ta routine</small></p>
    <p class="titre-choix">Part de l'énergie</p>
    <div class="eq-pile">${e.parts.map((p) => `<i style="width:${p.pct}%;background:${p.couleur}" title="${p.nom}"></i>`).join('')}</div>
    ${e.parts.map(part).join('')}
    <p class="aide">Zone grise : fourchette conseillée par l'Anses pour un adulte. Fibres comptées à 2 kcal par gramme.</p>
    <p class="titre-choix">À ne pas dépasser</p>
    ${e.limites.map(limite).join('')}
    ${e.familles.length ? `<p class="titre-choix">Les graisses <small>${fmtNut(e.lipides)} g par jour</small></p>
      <div class="eq-pile">${e.familles.map((f, i) => `<i style="width:${f.pct}%;background:${['#d99a7c', '#e3be6d', '#6fbfa5'][i]}"></i>`).join('')}</div>
      ${e.familles.map((f, i) => `<details class="eq-detail"><summary class="eq-famille"><i style="background:${['#d99a7c', '#e3be6d', '#6fbfa5'][i]}"></i><span>${f.nom}</span><b>${ge(f.incomplet)}${Math.round(f.pct)} %</b><small>${fmtNut(f.g)} g</small></summary>${apports(f.cle)}</details>`).join('')}
      <details class="eq-detail"><summary class="eq-omega">
        <span>Oméga-6 / oméga-3 <small>linoléique / alpha-linolénique</small></span>
        <b class="${o.ratio != null && o.ratio > 5 ? 'eq-haut' : ''}">${o.ratio != null ? `${fmtNut(o.ratio)} pour 1` : '—'}</b>
      </summary>${apports('la', 'g', 'Oméga-6')}${apports('ala', 'g', 'Oméga-3')}</details>
      <p class="aide">Repère Anses : oméga-6 vers 4 % de l'énergie, oméga-3 vers 1 %, soit un rapport de 5 pour 1 au plus. Ici : ${fmtNut(o.laPct)} % et ${fmtNut(o.alaPct)} %. Les graines de tournesol, de courge et de sésame font monter les oméga-6 ; le lin, la chia, la noix et le colza apportent les oméga-3.</p>` : ''}
    <p class="aide">Touche une ligne pour voir les aliments qui l'apportent. Calculé sur ta routine seule : un dépassement y est déjà un vrai signal ; un bon équilibre ne dit rien du reste de ce que tu manges.</p>
  </div>`;
}

/** Remplit l'encart Contaminants de la page routine (données chargées à la demande). */
function remplirContaminants() {
  const z = app.querySelector('[data-contaminants]');
  if (!z) return;
  C.charger().then(() => { if (z.isConnected) z.innerHTML = contaminantsHtml(); }).catch(() => { z.innerHTML = ''; });
}

function contaminantsHtml() {
  const nut = S.nutrition();
  const poids = poidsActuel();
  const r = C.exposition(nut.routine, nut, poids);
  if (!r) return '';
  const ligne = (m) => {
    const pct = Math.round(m.part * 100), pctH = Math.round(m.partHaut * 100);
    const z = { faible: 'ok', modere: 'juste', eleve: 'faible' }[m.niveau.cle];
    const hautUtile = m.partHaut > m.part * 1.5 && pctH - pct >= 5;
    return `<details class="ct-metal">
      <summary>
        <span class="ct-nom">${m.nom}</span>
        <span class="jc jc-${z}"><span class="jc-barre"><i style="width:${Math.min(100, pct)}%"></i>${hautUtile ? `<b class="ct-haut" style="left:${Math.min(100, pctH)}%"></b>` : ''}</span><small>${pct} %</small></span>
        <span class="ct-niveau ct-${m.niveau.cle}">${m.niveau.t}</span>
      </summary>
      <div class="ct-detail">
        <p>${m.type === 'dose' ? `Ta routine : <b>${pct} %</b> de la dose tolérable` : `Ta routine : <b>${pct} %</b> de l'exposition moyenne d'un adulte`}, soit ≈ ${fmtNut(m.ugJour)} µg par jour (${fmtNut(m.est)} µg par kg).</p>
        ${hautUtile ? `<p>Scénario haut, si tes graines, ton riz ou ton chocolat atteignaient tous le plafond légal européen (rare) : <b>${pctH} %</b>.</p>` : ''}
        ${m.contributions.length ? `<ul class="contributions">${m.contributions.slice(0, 5).map(({ el, valeur }) => `<li><span>${esc(R.nomDe(el, nut))}</span><b>${fmtNut(valeur)} µg</b><small>${Math.round((valeur / m.ugJour) * 100)} %</small></li>`).join('')}</ul>` : ''}
        <p class="aide">${esc(m.role)}</p>
        <p class="aide"><b>Pour réduire :</b> ${esc(m.conseil)}</p>
        <p class="aide">Repère : ${esc(m.texteRepere)}.</p>
      </div>
    </details>`;
  };
  return `<div class="carte-graphe contaminants">
    <p class="graphe-titre">Contaminants <small>métaux · estimation par famille d'aliments</small></p>
    ${r.metaux.map(ligne).join('')}
    ${r.nonCouverts.length ? `<p class="aide">Non comptés (pas de données) : ${r.nonCouverts.map((el) => esc(R.nomDe(el, nut))).join(', ')}. ${nut.routine.some((el) => nut.perso.some((p) => p.id === el.ref)) ? 'Pour un aliment perso, choisis sa famille dans sa fiche. ' : ''}</p>` : ''}
    <p class="aide">Barre : part de la dose tolérable, pour ${fmtNut(poids || 75)} kg (faible sous 25 %, élevé au-delà de 60 %). Plomb et arsenic n'ont pas de dose sans risque : la barre compare alors ta routine à ce qu'un adulte moyen reçoit de toute son alimentation. Trait : scénario haut. Seule ta routine est comptée : le reste de ce que tu manges et l'eau s'y ajoutent.</p>
    <p class="aide">Moyennes mesurées par l'Anses (EAT3, 2026 ; arsenic : EAT2, 2011, dont 70 % compté comme inorganique selon l'EFSA) sur des aliments tels que consommés ; d'un produit à l'autre, les teneurs varient souvent d'un facteur 10. Compléments non comptés. Algues non couvertes : certaines (hijiki) sont très riches en arsenic.</p>
  </div>`;
}

function contenuRoutine() {
  const nut = S.nutrition();
  const cov = couvertureFiches();
  const ancienne = comparerVersion ? nut.versions.find((v) => v.date === comparerVersion) : null;
  const covA = ancienne ? couvertureFiches(ancienne.routine) : null;
  const dep = R.depassements(cov.brut, nut.routine, nut);
  const kcal = cov.brut.kcal.total, prot = cov.brut.proteines.total;
  const ligne = (el) => {
    const nom = R.nomDe(el, nut);
    const icone = el.type === 'assemblage' ? I.bol : el.type === 'complement' ? I.gelule : '';
    return `<li><button class="ligne-histo ligne-routine" data-action="element-routine" data-id="${el.id}">
      <span class="histo-texte"><strong>${icone}${esc(nom)}</strong><small>${texteQte(el)} · ${texteFreq(el.frequence)}${el.type !== 'complement' ? ` · ≈ ${fmtNut(R.parJour(el))} g par jour` : ''}</small></span>
      <span class="chevron-droit">${I.droite}</span></button></li>`;
  };
  const groupes = N.FAMILLES.map((f) => ({ f, l: N.NUTRIMENTS.filter((n) => n.famille === f.id && R.suivi(n.id)) })).filter((g) => g.l.length);
  return `
    ${dep.map((d) => `<p class="alerte-ta grave">${I.alerte}<span>${esc(N.nutriment(d.fiche).nom)} : ${fmtNut(d.total)} par jour, au-dessus de la limite de sécurité (${fmtNut(d.valeur)}${d.texte ? `, ${esc(d.texte)}` : ''}). Regarde d'où il vient.</span></p>`).join('')}
    ${nut.routine.length ? `<div class="carte-graphe couverture">
      <p class="graphe-titre">Couverture moyenne par jour <small>${Math.round(kcal)} kcal · ${fmtNut(prot)} g de protéines</small></p>
      ${nut.versions.length > 1 ? `<div class="choix defile">${[['', 'Sans comparaison'], ...nut.versions.slice(0, -1).reverse().map((v) => [v.date, `Comparer au ${dateCourte(v.date)}`])].map(([d, t]) => `<button class="puce ${(comparerVersion || '') === d ? 'choisi' : ''}" data-action="comparer-routine" data-d="${d}">${t}</button>`).join('')}</div>` : ''}
      ${groupes.map(({ f, l }) => `<p class="titre-choix">${f.nom}</p>${l.map((n) => {
        const c = cov.get(n.id);
        return `<button class="ligne-couv" data-action="nutriment" data-id="${n.id}" style="--c:${f.couleur}"><b>${esc(n.symbole)}</b><span>${esc(n.nom)}</span>${jaugeCouverture(c, { ancien: covA?.get(n.id)?.pct })}</button>`;
      }).join('')}`).join('')}
      <p class="aide">Barre : part du besoin du jour (Anses). « ≥ » : certains aliments n'ont pas de valeur pour ce nutriment. ${covA ? 'Trait : la version comparée.' : ''}</p>
    </div>${equilibreHtml(cov.brut)}<div data-contaminants></div>` : '<p class="vide">Ajoute les aliments que tu manges régulièrement, avec une portion habituelle et leur fréquence. La couverture apparaîtra ici.</p>'}
    ${nut.routine.length ? `<h3 class="titre-section">Mes aliments</h3><ul class="historique">${nut.routine.map(ligne).join('')}</ul>` : ''}
    ${nut.assemblages.length ? `<h3 class="titre-section">Mes assemblages</h3><ul class="historique">${nut.assemblages.map((a) => `<li><button class="ligne-histo" data-action="assemblage" data-id="${a.id}"><span class="histo-texte"><strong>${I.bol}${esc(a.nom)}</strong><small>${a.ingredients.length} ingrédient${a.ingredients.length > 1 ? 's' : ''} · ${fmtNut(a.ingredients.reduce((s, x) => s + (x.g || 0), 0))} g en tout</small></span><span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>` : ''}
    ${nut.complements.length ? `<h3 class="titre-section">Mes compléments</h3><ul class="historique">${nut.complements.map((c) => `<li><button class="ligne-histo" data-action="complement" data-id="${c.id}"><span class="histo-texte"><strong>${I.gelule}${esc(c.nom)}</strong><small>${Object.entries(c.valeurs).filter(([, v]) => v).map(([k, v]) => `${R.NOMS_CLES[k]} ${fmtNut(v)} ${R.UNITES[k]}`).join(' · ') || 'aucune valeur'} par prise</small></span><span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>` : ''}
    ${nut.idees.length ? `<h3 class="titre-section">Idées à essayer</h3><ul class="historique">${nut.idees.map((x) => `<li><button class="ligne-histo" data-action="essai" data-type="${x.type}" data-ref="${x.ref}"><span class="histo-texte"><strong>${esc(R.nomDe(x, nut))}</strong><small>${x.note ? esc(x.note) : `gardé le ${dateCourte(x.date)}`}</small></span><span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>` : ''}
    ${nut.perso.length ? `<h3 class="titre-section">Mes aliments perso</h3><ul class="historique">${nut.perso.map((p) => `<li><button class="ligne-histo" data-action="aliment" data-ref="${p.id}"><span class="histo-texte"><strong>${esc(p.nom)}</strong><small>valeurs pour 100 g</small></span><span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>` : ''}
    <div class="pied"><button class="lien" data-action="nouvel-aliment-perso">${I.plus} Créer un aliment perso</button></div>
    <p class="aide centre note-sources">Teneurs : table Ciqual 2025 (Anses) ; biotine : BLS 4.0 (Max Rubner-Institut) ; choline : USDA. Valeurs moyennes : la cuisson, l'absorption (fer et zinc des végétaux) et les produits réels les font varier. La vitamine D vient surtout du soleil. Une carence se vérifie par une prise de sang.</p>`;
}

/** Choisir un aliment (base, perso) ou un assemblage. apres({ type, ref }). */
function fenetreChoixAliment(apres, { titre = 'Ajouter un aliment', assemblages = true, q: q0 = '' } = {}) {
  ouvrirFenetre(`
    <div class="choix-aliment">
      <h2>${titre}</h2>
      <label class="recherche">${I.loupe}<input type="search" data-q placeholder="amandes, curcuma, lentilles…" autocomplete="off" autocapitalize="off" value="${esc(q0)}"></label>
      <ul class="resultats" data-res><li class="aide">Chargement de la base…</li></ul>
      <div class="actions-sec"><button type="button" class="lien" data-f="perso">${I.plus} Créer un aliment perso (valeurs de l'étiquette)</button></div>
    </div>`);
  const el = couche.querySelector('.choix-aliment');
  const res = el.querySelector('[data-res]'), q = el.querySelector('[data-q]');
  const nut = S.nutrition();
  const maj = () => {
    if (!R.baseChargee()) return;
    const t = q.value.trim();
    const ass = assemblages ? nut.assemblages.filter((a) => !t || sansAccents(a.nom).includes(sansAccents(t))).map((a) => ({ type: 'assemblage', ref: a.id, nom: a.nom })) : [];
    const l = t.length >= 2 ? R.chercher(t, nut) : [];
    res.innerHTML = [...ass, ...l].map((x) => `<li><button type="button" data-type="${x.type}" data-ref="${x.ref}">${x.type === 'assemblage' ? I.bol : ''}${esc(x.nom)}${x.perso ? ' <small>perso</small>' : ''}</button></li>`).join('')
      || `<li class="aide">${t.length >= 2 ? 'Rien trouvé. Essaie un autre mot, ou crée un aliment perso.' : 'Tape au moins deux lettres.'}</li>`;
  };
  R.chargerBase().then(maj);
  q.addEventListener('input', maj);
  res.addEventListener('click', (ev) => { const b = ev.target.closest('[data-ref]'); if (b) apres({ type: b.dataset.type, ref: b.dataset.ref }); });
  el.querySelector('[data-f="perso"]').onclick = () => fenetrePerso(null, (p) => apres({ type: 'aliment', ref: p.id }));
  setTimeout(() => q.focus(), 50);
}

/** Les nutriments qui bougent le plus si on ajoute (ou modifie) cet élément. */
function essaiHtml(avant, apres) {
  const l = [];
  for (const [id, c] of apres) {
    if (typeof id !== 'string' || !(c.pct > 0)) continue;
    const a = avant.get(id)?.pct || 0;
    if (c.pct - a > 0.5) l.push({ id, a, b: c.pct });
  }
  l.sort((x, y) => (y.b - y.a) - (x.b - x.a));
  if (!l.length) return '<p class="aide">Pas de changement notable sur les nutriments suivis.</p>';
  return `<div class="essai">${l.slice(0, 10).map(({ id, a, b }) => {
    const n = N.nutriment(id), z = R.zone(b);
    return `<div class="essai-ligne"><b style="--c:${N.famille(n.famille).couleur}">${esc(n.symbole)}</b><span class="jc jc-${z.cle}"><span class="jc-barre"><i class="jc-avant" style="width:${Math.min(100, a)}%"></i><i style="width:${Math.min(100, b)}%"></i></span><small>${Math.round(a)} → ${Math.round(b)} %</small></span></div>`;
  }).join('')}</div>`;
}

/**
 * Élément de routine : nouveau (essai en direct avant d'adopter) ou existant (modifier, retirer).
 * cand = { type, ref } ; el = élément existant.
 */
function fenetreElement(cand, el = null) {
  const nut = S.nutrition();
  const type = el?.type || cand.type, ref = el?.ref || cand.ref;
  const deja = !el && nut.routine.find((x) => x.type === type && x.ref === ref);
  if (deja) return fenetreElement(null, deja);
  const idee = nut.idees.find((x) => x.type === type && x.ref === ref);
  const v = el || { type, ref, g: cand?.g || idee?.g || (type === 'complement' ? null : 100), prises: 1, frequence: idee?.frequence || { n: 7, par: 'semaine' } };
  const nom = R.nomDe({ type, ref }, nut);
  const compl = type === 'complement';
  ouvrirFenetre(`
    <form>
      <h2>${esc(nom)}</h2>
      ${type === 'aliment' ? `<button type="button" class="lien petit" data-f="fiche">Voir ses teneurs pour 100 g</button>` : ''}
      <div class="deux-champs">
        ${compl ? `<label class="champ"><span>Prises par fois</span><input name="q" inputmode="decimal" value="${nombreFr(v.prises || 1)}"></label>`
          : `<label class="champ"><span>Portion (g)</span><input name="q" inputmode="decimal" value="${v.g ?? ''}"></label>`}
        <label class="champ"><span>Combien de fois</span><input name="n" inputmode="numeric" value="${v.frequence.n}"></label>
      </div>
      <div class="choix" data-groupe>
        <input type="hidden" name="par" value="${v.frequence.par}">
        <button type="button" class="puce ${v.frequence.par === 'semaine' ? 'choisi' : ''}" data-choix="semaine">par semaine</button>
        <button type="button" class="puce ${v.frequence.par === 'mois' ? 'choisi' : ''}" data-choix="mois">par mois</button>
      </div>
      <p class="titre-choix">${el ? 'Ce que cet élément apporte' : 'Essai : ce que ça changerait'}</p>
      <div data-essai></div>
      <label class="champ"><span>Note</span><input name="note" autocomplete="off" autocapitalize="sentences" value="${esc(el?.note || idee?.note || '')}" placeholder="goût, préparation, vaisselle…"></label>
      <button class="btn btn-principal btn-large">${el ? 'Enregistrer' : 'Ajouter à ma routine'}</button>
      ${el ? '<div class="actions-sec"><button type="button" class="lien danger" data-f="retirer">Retirer de ma routine</button></div>'
        : `<button type="button" class="btn btn-large" data-f="idee">${idee ? 'Mettre à jour l\'idée' : 'Garder en idée'}</button>${idee ? '<div class="actions-sec"><button type="button" class="lien" data-f="oublier">Oublier cette idée</button></div>' : ''}`}
    </form>`, (fd) => {
    const val = lire(fd);
    if (!val) return;
    S.enregistrerElement({ ...(el || {}), ...val });
    if (!el) S.retirerIdee(type, ref);
    fermer(); toast(el ? 'Routine mise à jour' : 'Ajouté à ta routine');
    rafraichirNutrition();
  });
  const f = couche.querySelector('form');
  const lire = (fd) => {
    const q = num(fd.get('q')), n = Math.round(num(fd.get('n')));
    const par = fd.get('par') || 'semaine';
    if (!(q > 0)) { toast(compl ? 'Indique le nombre de prises' : 'Indique la portion en grammes'); return null; }
    if (!(n >= 1 && n <= (par === 'semaine' ? 7 : 31))) { toast(par === 'semaine' ? 'De 1 à 7 fois par semaine' : 'De 1 à 31 fois par mois'); return null; }
    return { type, ref, ...(compl ? { prises: q } : { g: q }), frequence: { n, par }, note: String(fd.get('note') || '').trim() };
  };
  const maj = () => {
    const fd = new FormData(f);
    const q = num(fd.get('q')), n = Math.round(num(fd.get('n')));
    const essai = { type, ref, ...(compl ? { prises: q || 0 } : { g: q || 0 }), frequence: { n: n || 0, par: fd.get('par') || 'semaine' } };
    const sans = nut.routine.filter((x) => x !== el);
    f.querySelector('[data-essai]').innerHTML = essaiHtml(couvertureFiches(sans), couvertureFiches([...sans, essai]));
  };
  R.chargerBase().then(maj);
  f.addEventListener('input', maj);
  f.addEventListener('click', () => setTimeout(maj));
  f.querySelector('[data-f="fiche"]')?.addEventListener('click', () => fenetreAliment(ref));
  f.querySelector('[data-f="retirer"]')?.addEventListener('click', (ev) => {
    if (!confirmerDeux(ev.currentTarget)) return;
    S.retirerElement(el.id); fermer(); toast('Retiré de ta routine'); rafraichirNutrition();
  });
  f.querySelector('[data-f="idee"]')?.addEventListener('click', () => {
    const fd = new FormData(f);
    S.garderIdee({ type, ref, g: compl ? null : num(fd.get('q')) || null, frequence: { n: Math.round(num(fd.get('n'))) || 7, par: fd.get('par') || 'semaine' }, note: String(fd.get('note') || '').trim() });
    fermer(); toast('Gardé dans tes idées'); rafraichirNutrition();
  });
  f.querySelector('[data-f="oublier"]')?.addEventListener('click', () => { S.retirerIdee(type, ref); fermer(); toast('Idée oubliée'); rafraichirNutrition(); });
}

/** Grammes d'une portion écrite : « 1 moyenne (80 g) » → 80 ; « 250 ml » → 250 ; « 1 l » → 1000. */
function grammesPortion(t) {
  const m = String(t || '').match(/(\d+(?:[,.]\d+)?)\s*(g|ml|l)\b/);
  if (!m) return null;
  const n = num(m[1]);
  return m[2] === 'l' ? n * 1000 : n;
}

function rafraichirNutrition() {
  if (location.hash === '#/nutrition/routine') return vueRoutine();
  if (location.hash === '#/nutrition') return vueNutrition();
  const mn = location.hash.match(/^#\/nutriment\/([^/]+)$/);
  if (mn) { const y = window.scrollY; vueNutriment(N.nutriment(mn[1])); return window.scrollTo(0, y); }
  const ma = location.hash.match(/^#\/nutrition\/assemblage\/([^/]+)$/);
  if (ma) return vueAssemblage(ma[1]);
}

// Champs de valeurs (aliment perso, correction, complément).
const GROUPES_CLES = [
  ['Énergie et macronutriments', ['kcal', 'proteines', 'glucides', 'sucres', 'lipides', 'ags', 'fibres', 'sel']],
  ['Acides gras', ['agmi', 'agpi', 'ala', 'epa', 'dha', 'la', 'cholesterol']],
  ['Vitamines', ['a', 'retinol', 'd', 'e', 'k', 'b1', 'b2', 'b3', 'b5', 'b6', 'b8', 'b9', 'b12', 'c']],
  ['Minéraux et oligo-éléments', ['ca', 'mg', 'k-min', 'p', 'fe', 'zn', 'i', 'se', 'cu', 'na']],
  ['Autres', ['choline', 'alcool']],
];
function champsValeurs(valeurs, { origine = null, src = {} } = {}) {
  return GROUPES_CLES.map(([titre, cles]) => `<p class="titre-choix">${titre}</p><div class="champs-valeurs">${cles.map((k) => {
    const v = valeurs[k];
    const o = origine?.[k];
    return `<label class="champ-valeur${origine && v !== undefined && v !== o ? ' modifie' : ''}"><span>${R.NOMS_CLES[k]} <small>${R.UNITES[k]}</small></span>
      <input name="v-${k}" inputmode="decimal" value="${v == null ? '' : String(v).replace('.', ',')}" placeholder="${origine ? (o == null ? 'absent' : String(o).replace('.', ',')) : ''}">
      ${src[k] ? `<small class="cv-src">${esc(src[k])}</small>` : ''}</label>`;
  }).join('')}</div>`).join('');
}
function lireValeurs(fd) {
  const v = {};
  for (const [, cles] of GROUPES_CLES) for (const k of cles) {
    const t = String(fd.get(`v-${k}`) ?? '').trim();
    v[k] = t === '' ? null : num(t);
  }
  return v;
}

/** Teneurs d'un aliment pour 100 g, avec la source de chaque valeur ; modifiable. */
function fenetreAliment(ref) {
  const nut = S.nutrition();
  const perso = nut.perso.find((x) => x.id === ref);
  if (perso) return fenetrePerso(perso);
  const a = R.baseChargee()?.aliments.get(ref);
  if (!a) return;
  const mod = nut.modifs[ref] || {};
  const ligne = (k) => {
    const v = k in mod ? mod[k] : a.v[k];
    return `<li><span>${R.NOMS_CLES[k]}</span><b>${v == null ? '<em>absent</em>' : `${fmtNut(v)} <small>${R.UNITES[k]}</small>`}</b>${k in mod ? '<small class="cv-mod">modifié</small>' : a.src[k] ? `<small class="cv-src">${esc(a.src[k])}</small>` : ''}</li>`;
  };
  ouvrirFenetre(`
    <div>
      <h2>${esc(a.nom)}</h2>
      <p class="aide">Pour 100 g. Source : Ciqual 2025 (Anses), sauf mention. Une valeur « absent » n'a pas été mesurée : ce n'est pas un zéro.</p>
      ${GROUPES_CLES.map(([t, cles]) => `<p class="titre-choix">${t}</p><ul class="teneurs">${cles.map(ligne).join('')}</ul>`).join('')}
      <button class="btn btn-principal btn-large" data-f="routine">${I.plus} Ajouter à ma routine</button>
      <button class="btn btn-large" data-f="modifier">Corriger ou compléter des valeurs</button>
    </div>`);
  couche.querySelector('[data-f="routine"]').onclick = () => fenetreElement({ type: 'aliment', ref });
  couche.querySelector('[data-f="modifier"]').onclick = () => {
    ouvrirFenetre(`
      <form>
        <h2>${esc(a.nom)}</h2>
        <p class="aide">Pour 100 g. Laisse vide pour garder la valeur d'origine (en grisé). Les champs corrigés sont signalés.</p>
        ${champsValeurs(Object.fromEntries(Object.entries(mod)), { origine: a.v, src: a.src })}
        <button class="btn btn-principal btn-large">Enregistrer</button>
        ${Object.keys(mod).length ? '<div class="actions-sec"><button type="button" class="lien" data-f="origine">Revenir aux valeurs d\'origine</button></div>' : ''}
      </form>`, (fd) => {
      const v = lireValeurs(fd);
      const m = {};
      for (const [k, x] of Object.entries(v)) if (x != null && x !== a.v[k]) m[k] = x;
      S.modifierAliment(ref, m);
      fermer(); toast('Valeurs enregistrées'); rafraichirNutrition();
    });
    couche.querySelector('[data-f="origine"]')?.addEventListener('click', () => { S.modifierAliment(ref, {}); fermer(); toast('Valeurs d\'origine'); rafraichirNutrition(); });
  };
}

function fenetrePerso(p, apres = null) {
  const nouveau = !p;
  const v = p || { nom: '', valeurs: {} };
  ouvrirFenetre(`
    <form>
      <h2>${nouveau ? 'Aliment perso' : esc(v.nom)}</h2>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(v.nom)}" autocomplete="off" autocapitalize="sentences" placeholder="Levure maltée, lait de soja enrichi…"></label>
      <p class="aide">Valeurs pour 100 g, comme sur l'étiquette. Laisse vide ce que tu ne connais pas.</p>
      ${champsValeurs(v.valeurs)}
      <label class="champ"><span>Contaminants : se rapproche de</span><select name="famille" data-familles><option value="">Je ne sais pas (non compté)</option>${v.famille ? `<option value="${esc(v.famille)}" selected>${esc(v.famille)}</option>` : ''}</select></label>
      <p class="aide">Pour estimer les métaux (cadmium, arsenic…), choisis la famille la plus proche. Une poudre de protéine de riz : « Riz complet » (estimation basse, la poudre est plus concentrée).</p>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouveau ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cet aliment</button></div>'}
    </form>`, (fd) => {
    const nom = String(fd.get('nom') || '').trim();
    if (!nom) return toast('Donne un nom à l\'aliment');
    const valeurs = Object.fromEntries(Object.entries(lireValeurs(fd)).filter(([, x]) => x != null));
    const famille = String(fd.get('famille') || '') || undefined;
    const rec = { ...(p || {}), nom, valeurs, famille };
    S.enregistrerPerso(rec);
    const final = S.nutrition().perso.find((x) => x.nom === nom && (p ? x.id === p.id : true));
    toast('Aliment enregistré');
    if (apres) return apres(final);
    fermer(); rafraichirNutrition();
  });
  C.charger().then(() => {
    const sel = couche.querySelector('[data-familles]');
    if (sel) sel.innerHTML = `<option value="">Je ne sais pas (non compté)</option>${C.familles().map((f) => `<option value="${f.id}" ${f.id === v.famille ? 'selected' : ''}>${esc(f.nom)}</option>`).join('')}`;
  }).catch(() => {});
  couche.querySelector('[data-f="supprimer"]')?.addEventListener('click', (ev) => {
    if (!confirmerDeux(ev.currentTarget)) return;
    S.supprimerPerso(p.id); fermer(); toast('Aliment supprimé'); rafraichirNutrition();
  });
}

function fenetreComplement(c) {
  const nouveau = !c;
  const v = c || { nom: '', valeurs: {} };
  ouvrirFenetre(`
    <form>
      <h2>${nouveau ? 'Complément' : esc(v.nom)}</h2>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(v.nom)}" autocomplete="off" autocapitalize="sentences" placeholder="B12, vitamine D3, oméga-3 d'algue…"></label>
      <p class="aide">Quantités par prise, d'après l'étiquette. Ne remplis que ce qu'il contient.</p>
      ${champsValeurs(v.valeurs)}
      <button class="btn btn-principal btn-large">${nouveau ? 'Enregistrer et l\'ajouter à ma routine' : 'Enregistrer'}</button>
      ${nouveau ? '' : '<div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer ce complément</button></div>'}
    </form>`, (fd) => {
    const nom = String(fd.get('nom') || '').trim();
    if (!nom) return toast('Donne un nom au complément');
    const valeurs = Object.fromEntries(Object.entries(lireValeurs(fd)).filter(([, x]) => x != null));
    S.enregistrerComplement({ ...(c || {}), nom, valeurs });
    if (nouveau) {
      const cree = S.nutrition().complements.slice(-1)[0];
      return fenetreElement({ type: 'complement', ref: cree.id });
    }
    fermer(); toast('Complément enregistré'); rafraichirNutrition();
  });
  couche.querySelector('[data-f="supprimer"]')?.addEventListener('click', (ev) => {
    if (!confirmerDeux(ev.currentTarget)) return;
    S.supprimerComplement(c.id); fermer(); toast('Complément supprimé'); rafraichirNutrition();
  });
}

/** Assemblage : un mélange nommé, défini une fois avec ses proportions (en grammes). */
function vueAssemblage(id) {
  flottant.innerHTML = '';
  const nut = S.nutrition();
  const a = nut.assemblages.find((x) => x.id === id);
  if (!a) return aller('#/nutrition/routine');
  const total = a.ingredients.reduce((s, x) => s + (x.g || 0), 0);
  const dans = nut.routine.find((x) => x.type === 'assemblage' && x.ref === id);
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="routine" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>Assemblage · ${fmtNut(total)} g en tout</small><h1>${esc(a.nom)}</h1></div>
      </div>
      ${actions([['ingredient', 'plus', 'Ingrédient', `data-id="${id}"`], ['renommer-assemblage', 'crayon', 'Renommer', `data-id="${id}"`], ['assemblage-routine', 'feuille', dans ? 'Dans ma routine' : 'À ma routine', `data-id="${id}"`]])}
    </header>
    ${a.ingredients.length ? `<ul class="historique">${a.ingredients.map((x, i) => `<li><button class="ligne-histo" data-action="ingredient-modifier" data-id="${id}" data-i="${i}">
      <span class="histo-texte"><strong>${esc(R.nomDe(x, nut))}</strong><small>${fmtNut(x.g)} g · ${total ? Math.round((x.g / total) * 100) : 0} % du mélange</small></span><span class="chevron-droit">${I.droite}</span></button></li>`).join('')}</ul>`
      : '<p class="vide">Ajoute les ingrédients avec leurs quantités pour une préparation : l\'appli en tire les proportions.</p>'}
    <p class="aide centre">Dans ta routine, tu indiques ensuite la quantité que tu en manges (en grammes) et combien de fois : les nutriments sont répartis selon ces proportions.</p>
    <div class="pied"><button class="lien danger" data-action="supprimer-assemblage" data-id="${id}">Supprimer cet assemblage</button></div>`;
  window.scrollTo(0, 0);
}

function fenetreIngredient(a, i) {
  const x = a.ingredients[i];
  ouvrirFenetre(`
    <form>
      <h2>${esc(R.nomDe(x, S.nutrition()))}</h2>
      <label class="champ"><span>Quantité dans le mélange (g)</span><input name="g" inputmode="decimal" value="${x.g ?? ''}"></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      <div class="actions-sec"><button type="button" class="lien danger" data-f="retirer">Retirer l'ingrédient</button></div>
    </form>`, (fd) => {
    const g = num(fd.get('g'));
    if (!(g > 0)) return toast('Indique la quantité en grammes');
    x.g = g; S.enregistrerAssemblage(a); fermer(); vueAssemblage(a.id);
  });
  couche.querySelector('[data-f="retirer"]').onclick = () => { a.ingredients.splice(i, 1); S.enregistrerAssemblage(a); fermer(); vueAssemblage(a.id); };
}

function fenetreNomAssemblage(a) {
  ouvrirFenetre(`
    <form>
      <h2>${a ? 'Renommer' : 'Nouvel assemblage'}</h2>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(a?.nom || '')}" autocomplete="off" autocapitalize="sentences" placeholder="Bol yaourt et graines, quiche végétarienne…"></label>
      <button class="btn btn-principal btn-large">${a ? 'Enregistrer' : 'Créer'}</button>
    </form>`, (fd) => {
    const nom = String(fd.get('nom') || '').trim();
    if (!nom) return toast('Donne un nom');
    if (a) { a.nom = nom; S.enregistrerAssemblage(a); fermer(); return vueAssemblage(a.id); }
    S.enregistrerAssemblage({ nom, ingredients: [] });
    const cree = S.nutrition().assemblages.slice(-1)[0];
    fermer(); aller(`#/nutrition/assemblage/${cree.id}`);
  });
}

/** Cartes ajoutées à la fiche d'un nutriment suivi : ta couverture, d'où il vient, aliments riches. */
let richesFiltre = 'vegetarien';
function cartesRoutineNutriment(n) {
  const cle = R.cleDe(n.id);
  if (!cle) return '';
  const nut = S.nutrition();
  const cov = couvertureFiches().get(n.id);
  const u = R.UNITES[cle];
  const dansRoutine = new Set(nut.routine.map((x) => `${x.type}|${x.ref}`));
  const riches = R.plusRiches(cle, nut, { filtre: richesFiltre });
  const epa = n.id === 'omega3' ? couvertureFiches().epadha : null;
  return `
    ${nut.routine.length ? `<div class="carte-texte"><p class="graphe-titre">Ta couverture <small>moyenne par jour selon ta routine</small></p>
      <p class="couv-chiffre"><b>${cov.incomplet && cov.pct < 100 ? '≥ ' : ''}${fmtNut(cov.total)} ${u}</b> sur ${fmtNut(cov.besoin)} ${u}</p>
      ${jaugeCouverture(cov)}
      ${epa ? `<p class="aide">EPA + DHA : ${fmtNut(epa.total * 1000)} mg par jour (repère : 500 mg, dont 250 mg de DHA).</p>` : ''}
      ${cov.contributions.length ? `<ul class="contributions">${cov.contributions.slice(0, 8).map(({ el, valeur }) => `<li><span>${esc(R.nomDe(el, nut))}</span><b>${fmtNut(valeur)} ${u}</b><small>${Math.round((valeur / cov.total) * 100)} %</small></li>`).join('')}</ul>` : '<p class="aide">Rien dans ta routine n\'en apporte pour l\'instant.</p>'}
      ${cov.incomplet ? '<p class="aide">Certains éléments de ta routine n\'ont pas de valeur pour ce nutriment : la couverture réelle est sans doute un peu plus haute.</p>' : ''}
    </div>` : ''}
    <div class="carte-texte"><p class="graphe-titre">Les plus riches, pour 100 g <small>table Ciqual · touche pour essayer</small></p>
      <div class="choix">${[['vegetarien', 'Végétarien'], ['base', 'Aliments de base'], ['tout', 'Tout']].map(([k, t]) => `<button class="puce ${richesFiltre === k ? 'choisi' : ''}" data-action="riches-tout" data-v="${k}">${t}</button>`).join('')}</div>
      <ul class="riches">${riches.map((x) => `<li><button data-action="essai" data-type="${x.type}" data-ref="${x.ref}"><span>${esc(x.nom)}${dansRoutine.has(`${x.type}|${x.ref}`) ? '<small class="dans-routine">dans ta routine</small>' : ''}${x.src ? `<small class="cv-src">${esc(x.src)}</small>` : ''}</span><b>${fmtNut(x.valeur)} <small>${u}</small></b></button></li>`).join('')}</ul>
      <p class="aide">Teneur pour 100 g : à toi de voir la portion réaliste (on mange 30 g de levure, pas 100 g de poivre). L'essai montre l'effet réel sur ta couverture.</p>
    </div>`;
}

// --- Base d'idées d'exercices -----------------------------------------------------
// Une idée = un bloc (1 à 4 exercices) rangé à part, avec une catégorie et un matériel facultatifs.
// Piocher une idée en recopie les exercices : l'idée et les programmes ne s'influencent jamais.

const filtreIdees = { cat: 'toutes', q: '' };
const nomIdee = (i) => i.nom || i.exos.map((e) => e.nom).join(' + ') || 'Exo sans nom';
const reposDefaut = (ex) => (['cardio', 'echauffement'].includes(ex.mesure) ? 0 : 90);
const sansAccents = (t) => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

function copieExo(e) {
  return {
    id: uid('e'), nom: e.nom, mesure: e.mesure, uni: !!e.uni, note: e.note || '', pct: e.pct ?? null, assiste: !!e.assiste,
    liens: copieLiens(e.liens),
    muscles: copieMuscles(e.muscles),
    series: (e.series || []).map((x) => ({ ...(x.prevu || x), paliers: (x.paliers || x.prevu?.paliers)?.map((p) => ({ ...p })) })).map(({ fait, faitA, saute, prevu, ...v }) => v),
  };
}

function cxIdee(idee) {
  const nouvelle = !S.idee(idee.id);
  return {
    porteur: { get blocs() { return idee.exos.length ? [idee] : []; }, set blocs(v) { if (!v.includes(idee)) idee.exos = []; } },
    titreNouveau: nouvelle ? 'Nouvel exo' : null,
    titre: 'Exercice de mes exos',
    rafraichir: () => {
      if (!idee.exos.length) { if (!nouvelle) { S.supprimerIdee(idee.id); toast('Exo supprimé'); } return aller('#/idees'); }
      if (nouvelle && !S.idee(idee.id)) {
        idee.repos = reposDefaut(idee.exos[0]);
        S.ajouterIdee(idee);
        return aller(`#/idee/${idee.id}`);
      }
      vueIdee(idee);
    },
  };
}

function nouvelleIdee() {
  const cat = filtreIdees.cat !== 'toutes' && filtreIdees.cat !== 'sans' ? filtreIdees.cat : null;
  const idee = { id: uid('i'), nom: null, categorie: cat, materiel: '', repos: 90, exos: [] };
  fenetreModeleExo(cxIdee(idee), idee, null);
}

function carteIdees() {
  const { liste, notes } = S.idees();
  return `<button class="carte-idees" data-action="idees">
    <span class="icone-idees">${I.ampoule}</span>
    <span class="texte-idees"><strong>Mes exos</strong><small>${liste.length || notes.length ? [liste.length ? `${liste.length} exo${liste.length > 1 ? 's' : ''}` : '', notes.length ? `${notes.length} note${notes.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ') : 'Tes exercices à piocher'}</small></span>
    <span class="chevron-droit">${I.droite}</span>
  </button>`;
}

function resumeIdee(i) {
  const n = i.exos.length;
  const quoi = n > 1 ? `${n} exercices` : (i.exos[0] ? texteModele(i.exos[0]) + (i.exos[0].mesure !== 'charge' ? ` · ${MESURES[i.exos[0].mesure].toLowerCase()}` : '') : '');
  return [quoi, i.materiel].filter(Boolean).map(esc).join(' · ');
}

/** Notes en vrac : affichées en tête (catégorie « Toutes » ou « Notes »), filtrées par la recherche. */
function listeNotes({ q = '', cat = 'toutes' } = {}) {
  if (cat !== 'toutes' && cat !== 'notes') return '';
  const qq = sansAccents(q).trim();
  const l = S.idees().notes.filter((n) => !qq || sansAccents(n.texte).includes(qq));
  if (!l.length) return cat === 'notes' ? '<p class="vide">Aucune note ne correspond.</p>' : '';
  return `<h3 class="titre-section">Notes</h3>
    <div class="notes-exos">${l.map((n) => `<button class="note-exo" data-action="editer-note" data-id="${n.id}">
      <span class="ne-texte">${esc(n.texte)}</span>
      <small>${dateCourte(n.maj || n.date)}${n.maj && n.maj !== n.date ? ' · modifiée' : ''}</small></button>`).join('')}</div>`;
}

function fenetreNote(n) {
  const nouvelle = !n;
  ouvrirFenetre(`
    <form>
      <h2>${nouvelle ? 'Nouvelle note' : 'Note'}</h2>
      <label class="champ"><textarea name="texte" rows="6" autocapitalize="sentences" placeholder="Une réflexion sur un exo, une façon de le faire, une piste à tester…">${esc(n?.texte || '')}</textarea></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${nouvelle ? '' : `<p class="aide centre">Écrite le ${dateCourte(n.date, true)}</p><div class="actions-sec"><button type="button" class="lien danger" data-f="supprimer">Supprimer cette note</button></div>`}
    </form>`, (fd) => {
    const texte = String(fd.get('texte') || '').trim();
    if (!texte) return toast('La note est vide');
    S.enregistrerNote(nouvelle ? { id: uid('n'), texte, date: aujourdhui() } : { ...n, texte, maj: aujourdhui() });
    fermer(); vueIdees();
  });
  const t = couche.querySelector('textarea');
  if (nouvelle) setTimeout(() => t.focus(), 50);
  const sp = couche.querySelector('[data-f="supprimer"]');
  if (sp) sp.onclick = () => { if (!confirmerDeux(sp)) return; S.supprimerNote(n.id); fermer(); toast('Note supprimée'); vueIdees(); };
}

/** Liste des idées filtrée (recherche + catégorie), groupée par catégorie dans l'ordre choisi. */
function listeIdees({ q = '', cat = 'toutes', choisir = false, max = 4 } = {}) {
  const { categories, liste } = S.idees();
  const qq = sansAccents(q).trim();
  const ok = (i) => (!qq || sansAccents([nomIdee(i), i.materiel, ...i.exos.map((e) => e.nom)].join(' ')).includes(qq))
    && (cat === 'toutes' || (cat === 'sans' ? !categories.some((c) => c.id === i.categorie) : i.categorie === cat));
  const groupes = [...categories.map((c) => ({ nom: c.nom, items: liste.filter((i) => i.categorie === c.id) })),
    { nom: 'Sans catégorie', items: liste.filter((i) => !categories.some((c) => c.id === i.categorie)) }]
    .map((g) => ({ ...g, items: g.items.filter(ok).sort((a, b) => nomIdee(a).localeCompare(nomIdee(b), 'fr')) })).filter((g) => g.items.length);
  if (!groupes.length) return S.idees().notes.length && !qq ? '' : `<p class="vide">${liste.length ? 'Aucun exo ne correspond.' : 'Aucun exo pour l\'instant.'}</p>`;
  return groupes.map((g) => `
    <h3 class="titre-section">${esc(g.nom)}</h3>
    <ul class="pool idees">${g.items.map((i) => {
      const trop = choisir && i.exos.length > max;
      return `<li><button class="idee ${trop ? 'trop' : ''}" ${choisir ? `type="button" data-f="choisir" data-id="${i.id}"` : `data-action="ouvrir-idee" data-id="${i.id}"`} ${trop ? 'disabled' : ''}>
        <span class="idee-texte"><strong>${esc(nomIdee(i))}${i.exos.some((e) => e.liens?.length) ? pastilleLiens(i.exos.find((e) => e.liens?.length)) : ''}</strong>
        <small>${trop ? `${i.exos.length} exercices : maximum ${max} ici` : resumeIdee(i)}</small></span>
        ${choisir ? (trop ? '' : `<span class="ajout-idee">${I.plus}</span>`) : `<span class="chevron-droit">${I.droite}</span>`}
      </button></li>`;
    }).join('')}</ul>`).join('');
}

function pucesCategories(cat, attr, avecNotes = false) {
  const { categories, liste, notes } = S.idees();
  const sans = liste.some((i) => !categories.some((c) => c.id === i.categorie));
  const l = [['toutes', 'Toutes'], ...(avecNotes && notes.length ? [['notes', 'Notes']] : []), ...categories.map((c) => [c.id, c.nom]), ...(sans && categories.length ? [['sans', 'Sans catégorie']] : [])];
  return l.length > 1 ? `<div class="choix defile">${l.map(([id, n]) => `<button type="button" class="puce ${id === cat ? 'choisi' : ''}" ${attr}="${id}" data-cat="${id}">${esc(n)}</button>`).join('')}</div>` : '';
}

function vueIdees() {
  flottant.innerHTML = '';
  const { liste, notes } = S.idees();
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="accueil" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>${[liste.length || !notes.length ? `${liste.length} exo${liste.length > 1 ? 's' : ''}` : '', notes.length ? `${notes.length} note${notes.length > 1 ? 's' : ''}` : ''].filter(Boolean).join(' · ')}</small><h1>Mes exos</h1></div>
      </div>
      ${actions([['nouvelle-idee', 'plus', 'Nouvel exo'], ['nouvelle-note', 'crayon', 'Note'], ['categories-idees', 'reglages', 'Catégories']])}
    </header>
    ${liste.length || notes.length ? `<label class="recherche">${I.loupe || ''}<input type="search" data-recherche placeholder="Chercher un exo, une machine, une note…" value="${esc(filtreIdees.q)}" autocomplete="off"></label>` : ''}
    ${pucesCategories(filtreIdees.cat, 'data-action="filtre-idees"', true)}
    <div data-liste-idees>${listeNotes(filtreIdees)}${filtreIdees.cat === 'notes' ? '' : listeIdees(filtreIdees)}</div>
    ${liste.length ? '' : '<p class="aide centre">Ajoute un exercice seul ou un enchaînement tout prêt. Depuis un split, le bouton « mes exos » d\'un bloc l\'envoie aussi ici. Pour une réflexion en vrac, écris une note.</p>'}`;
  const r = app.querySelector('[data-recherche]');
  if (r) r.addEventListener('input', () => { filtreIdees.q = r.value; app.querySelector('[data-liste-idees]').innerHTML = listeNotes(filtreIdees) + (filtreIdees.cat === 'notes' ? '' : listeIdees(filtreIdees)); });
  window.scrollTo(0, 0);
}

function vueIdee(idee) {
  flottant.innerHTML = '';
  const cat = S.idees().categories.find((c) => c.id === idee.categorie);
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="idees" aria-label="Retour">${I.retour}</button>
        <button class="bandeau-titre titre-modifiable" data-action="renommer-idee" data-id="${idee.id}">
          <small>Mes exos${cat ? ` · ${esc(cat.nom)}` : ''}</small>
          <h1>${esc(nomIdee(idee))} <span class="crayon">${I.crayon}</span></h1></button>
      </div>
    </header>
    <ul class="pool"><li><button class="split ligne-prog" data-action="infos-idee" data-id="${idee.id}" style="--c:var(--b)">
      <span class="split-texte"><strong>${cat ? esc(cat.nom) : 'Sans catégorie'}</strong><small>${idee.materiel ? `Matériel : ${esc(idee.materiel)}` : 'Matériel : non précisé'}</small></span>
      <span class="chevron-droit">${I.droite}</span>
    </button></li></ul>
    <div class="blocs">
      <article class="bloc bloc-idee">
        <div class="bloc-tete"><div class="bloc-titres">
          ${idee.exos.map((e) => `
            <button class="modele-exo" data-action="idee-exo" data-id="${idee.id}" data-exo="${e.id}">
              <span class="exo-titre"><span class="exo-nom">${esc(e.nom)}</span>${pastilleLiens(e)}${e.uni ? '<span class="etiquette">Unilatéral</span>' : ''}</span>
              <small>${texteModele(e)}${e.mesure !== 'charge' ? ` · ${MESURES[e.mesure].toLowerCase()}` : ''}</small>
              ${e.note ? `<small class="exo-note">${esc(e.note)}</small>` : ''}
            </button>`).join('')}
        </div></div>
        <div class="bloc-pied">
          <button data-action="idee-repos" data-id="${idee.id}">${I.chrono} repos ${duree(idee.repos)}</button>
          <button data-action="idee-enchainer" data-id="${idee.id}" ${idee.exos.length >= 4 ? 'disabled' : ''}>${I.plus} enchaîner</button>
        </div>
      </article>
    </div>
    <p class="aide centre">Piocher cet exo dans un split en recopie les exercices : le modifier ici ne change pas tes programmes.</p>
    <div class="pied"><button class="lien danger" data-action="supprimer-idee" data-id="${idee.id}">Supprimer cet exo</button></div>`;
  window.scrollTo(0, 0);
}

/** Catégorie (puces + nouvelle) et matériel (avec suggestions) d'une idée. */
function champsClassement(categorie, materiel) {
  const { categories, liste } = S.idees();
  const materiels = [...new Set(liste.map((i) => i.materiel).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'fr'));
  return `
    <p class="titre-choix">Catégorie</p>
    <div class="choix" data-groupe>
      <input type="hidden" name="categorie" value="${categorie || ''}">
      <button type="button" class="puce ${!categorie ? 'choisi' : ''}" data-choix="">Aucune</button>
      ${categories.map((c) => `<button type="button" class="puce ${c.id === categorie ? 'choisi' : ''}" data-choix="${c.id}">${esc(c.nom)}</button>`).join('')}
    </div>
    <label class="champ"><span>Ou nouvelle catégorie</span><input name="nouvelleCat" autocomplete="off" autocapitalize="sentences" placeholder="Boxe, Jambes, Mobilité…"></label>
    <label class="champ"><span>Matériel <small>facultatif</small></span><input name="materiel" list="materiels" autocomplete="off" autocapitalize="sentences" value="${esc(materiel || '')}" placeholder="Machine abductor, élastique…"></label>
    <datalist id="materiels">${materiels.map((m) => `<option value="${esc(m)}">`).join('')}</datalist>`;
}

function lireClassement(fd) {
  const n = majuscule(fd.get('nouvelleCat'));
  return { categorie: n ? S.categorieIdee(n).id : (fd.get('categorie') || null), materiel: majuscule(fd.get('materiel')) };
}

function fenetreInfosIdee(idee) {
  ouvrirFenetre(`
    <form>
      <h2>Classement</h2>
      ${champsClassement(idee.categorie, idee.materiel)}
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => { Object.assign(idee, lireClassement(fd)); S.enregistrer(); fermer(); vueIdee(idee); });
}

/** Bloc d'un split → nouvelle idée (copie). */
function fenetreVersIdee(bloc) {
  const proposition = bloc.exos.map((e) => e.nom).join(' + ');
  ouvrirFenetre(`
    <form>
      <h2>Enregistrer dans mes exos</h2>
      <p class="aide">${esc(proposition)} · une copie : modifier l'un ne changera pas l'autre.</p>
      <label class="champ"><span>Nom <small>facultatif</small></span><input name="nom" autocomplete="off" autocapitalize="sentences" placeholder="${esc(proposition)}"></label>
      ${champsClassement(filtreIdees.cat !== 'toutes' && filtreIdees.cat !== 'sans' ? filtreIdees.cat : null, '')}
      <button class="btn btn-principal btn-large">Enregistrer dans mes exos</button>
    </form>`, (fd) => {
    S.ajouterIdee({ id: uid('i'), nom: majuscule(fd.get('nom')) || null, ...lireClassement(fd), repos: bloc.repos, exos: bloc.exos.map(copieExo) });
    fermer(); toast('Ajouté à tes exos');
  });
}

/** « + Exercice » ou « Enchaîner » : saisir un nouvel exercice ou piocher dans les idées. */
function ajouterAuModele(cx, bloc) {
  const max = 4 - (bloc ? bloc.exos.length : 0);
  if (!S.idees().liste.length) return fenetreModeleExo(cx, bloc, null);
  const etatPioche = { q: '', cat: 'toutes', choisir: true, max };
  ouvrirFenetre(`
    <div class="pioche">
      <h2>${bloc ? 'Enchaîner' : 'Ajouter un exercice'}</h2>
      <button type="button" class="btn btn-large" data-f="nouveau">${I.crayon} Saisir un nouvel exercice</button>
      <p class="titre-choix">…ou piocher dans mes exos${bloc ? ` <small>${max} place${max > 1 ? 's' : ''} dans ce bloc</small>` : ''}</p>
      <label class="recherche"><input type="search" data-recherche placeholder="Chercher…" autocomplete="off"></label>
      ${pucesCategories('toutes', 'data-f="cat"')}
      <div data-liste-idees>${listeIdees(etatPioche)}</div>
    </div>`);
  const z = couche.querySelector('.pioche');
  const maj = () => { z.querySelector('[data-liste-idees]').innerHTML = listeIdees(etatPioche); };
  z.querySelector('[data-recherche]').addEventListener('input', (ev) => { etatPioche.q = ev.target.value; maj(); });
  z.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-f="nouveau"]')) return fenetreModeleExo(cx, bloc, null);
    const c = ev.target.closest('[data-f="cat"]');
    if (c) { etatPioche.cat = c.dataset.cat; z.querySelectorAll('[data-f="cat"]').forEach((b) => b.classList.toggle('choisi', b === c)); return maj(); }
    const ch = ev.target.closest('[data-f="choisir"]');
    if (!ch || ch.disabled) return;
    const idee = S.idee(ch.dataset.id);
    const copies = idee.exos.map(copieExo);
    if (bloc) bloc.exos.push(...copies);
    else cx.porteur.blocs.push({ id: uid('b'), repos: idee.repos ?? reposDefaut(copies[0]), exos: copies });
    S.enregistrer(); fermer(); cx.rafraichir();
    toast(`${nomIdee(idee)} ajouté`);
  });
}

function fenetreCategories() {
  const { categories, liste } = S.idees();
  const nb = (id) => liste.filter((i) => i.categorie === id).length;
  ouvrirFenetre(`
    <form>
      <h2>Catégories</h2>
      <p class="aide">L'ordre ici est celui de la page des idées. Supprimer une catégorie garde ses idées, sans catégorie.</p>
      <ul class="liste-cats">${categories.map((c, k) => `
        <li data-id="${c.id}">
          <button type="button" class="cat-nom" data-f="renommer">${esc(c.nom)} <small>${nb(c.id)}</small></button>
          <button type="button" class="btn-icone petit" data-f="monter" ${k ? '' : 'disabled'} aria-label="Monter">${I.haut}</button>
          <button type="button" class="btn-icone petit" data-f="descendre" ${k < categories.length - 1 ? '' : 'disabled'} aria-label="Descendre">${I.bas}</button>
          <button type="button" class="btn-icone petit" data-f="supprimer" aria-label="Supprimer">${I.croix}</button>
        </li>`).join('') || '<li class="vide">Aucune catégorie.</li>'}</ul>
      <label class="champ"><span>Nouvelle catégorie</span><input name="nom" autocomplete="off" autocapitalize="sentences" placeholder="Jambes, Pecs, Boxe…"></label>
      <button class="btn btn-principal btn-large">Ajouter</button>
    </form>`, (fd) => {
    const n = majuscule(fd.get('nom'));
    if (!n) return fermer();
    S.categorieIdee(n); fenetreCategories(); vueIdeesSiOuverte();
  });
  couche.querySelector('.liste-cats').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-f]');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const c = categories.find((x) => x.id === id);
    const k = categories.indexOf(c);
    if (b.dataset.f === 'renommer') return fenetreNom('Catégorie', c.nom, '', (n) => { c.nom = majuscule(n); S.enregistrer(); fenetreCategories(); vueIdeesSiOuverte(); });
    if (b.dataset.f === 'monter' || b.dataset.f === 'descendre') {
      const j = k + (b.dataset.f === 'monter' ? -1 : 1);
      [categories[k], categories[j]] = [categories[j], categories[k]];
    }
    if (b.dataset.f === 'supprimer') {
      if (!confirmerDeux(b)) return;
      S.supprimerCategorie(id);
      if (filtreIdees.cat === id) filtreIdees.cat = 'toutes';
    }
    S.enregistrer(); fenetreCategories(); vueIdeesSiOuverte();
  });
}

const vueIdeesSiOuverte = () => { if (location.hash === '#/idees') vueIdees(); };

// --- Séance -------------------------------------------------------------------------

const actifs = (b) => b.exos.filter((e) => !e.remplacePar);
function nbTours(b) { return Math.max(0, ...actifs(b).map((e) => e.series.length)); }
function blocFini(b) { return actifs(b).every((e) => e.series.length && e.series.every((x) => x.fait || x.saute)); }
const blocEntame = (b) => actifs(b).some((e) => e.series.some((x) => x.fait || x.saute));

const vide = (v) => v == null || v === '';
const nb = (v, f = (x) => x) => (vide(v) ? '–' : f(v));

/** Une série dont il manque une valeur à saisir. */
function serieIncomplete(e, s) {
  if (e.mesure === 'charge') return vide(s.kg) || vide(s.reps);
  if (e.mesure === 'pdc') return vide(s.reps);
  if (e.mesure === 'temps') return vide(s.sec);
  if (e.mesure === 'cardio') return vide(s.min);
  return false;
}

function valeurs(e, s) {
  const u = e.uni ? '<i>/côté</i>' : '';
  if (e.mesure === 'temps') return `<span class="v"><b>${nb(s.sec)}</b> s${u}</span>`;
  if (e.mesure === 'cardio') return `<span class="v"><b>${nb(s.min, kg)}</b> min</span>`;
  if (e.mesure === 'echauffement') return `<span class="v">${s.fait ? 'Fait' : 'À faire'}</span>`;
  if (e.mesure === 'pdc') return `<span class="v"><b>${nb(s.reps)}</b> reps${u}</span>${s.lest ? `<span class="v"><b>${signeLest(e)}${kg(s.lest)}</b> kg</span>` : ''}`;
  return `<span class="v v-kg"><b>${nb(s.kg, kg)}</b> kg</span><span class="v"><b>${nb(s.reps)}</b> reps${u}</span>`;
}

function ligneSerie(b, e, si, numero) {
  const s = e.series[si];
  if (!s) return '';
  const change = s.prevu && !serieIncomplete(e, s.prevu) && texteSerie(e, s) !== texteSerie(e, s.prevu);
  return `
    <div class="serie ${s.fait ? 'faite' : ''} ${s.saute ? 'sautee' : ''}">
      <span class="serie-num">${numero}</span>
      <button class="serie-valeur" data-action="editer-serie" data-bloc="${b.id}" data-exo="${e.id}" data-i="${si}">
        ${valeurs(e, s)}${change ? '<span class="modifie" title="Différent du prévu"></span>' : ''}
      </button>
      ${s.saute
        ? `<button class="coche passee" data-action="reprendre-serie" data-bloc="${b.id}" data-exo="${e.id}" data-i="${si}" aria-label="Série passée : la reprendre">${I.passer}</button>`
        : `<button class="coche" data-action="cocher" data-bloc="${b.id}" data-exo="${e.id}" data-i="${si}" aria-label="Valider la série">${I.check}</button>`}
    </div>
    ${accepteDegressif(e) && s.paliers?.length ? `<button class="paliers-serie ${s.fait ? 'faite' : ''}" data-action="editer-serie" data-bloc="${b.id}" data-exo="${e.id}" data-i="${si}">
      ${s.paliers.map((p) => `<span class="palier">↘ ${e.mesure === 'pdc'
        ? `<b>${nb(p.reps)}</b> reps${p.lest ? ` ${signeLest(e)}${kg(p.lest)} kg` : ''}`
        : `<b>${nb(p.kg, kg)}</b> kg × <b>${nb(p.reps)}</b>`}</span>`).join('')}
    </button>` : ''}`;
}

function etiquettes(e, s) {
  const t = [];
  if (e.uni) t.push('Unilatéral');
  if (e.remplace) {
    const r = s.blocs.flatMap((b) => b.exos).find((x) => x.id === e.remplace);
    t.push(`Remplace ${r ? r.nom : ''}`);
  }
  if (e.ponctuel) t.push('En plus');
  if (e.mesure === 'pdc' && e.assiste) t.push('Assisté : la charge aide');
  return t.map((x) => `<span class="etiquette">${esc(x)}</span>`).join('');
}

/**
 * Heure de fin d'un bloc : prise au moment où sa dernière série est cochée.
 * Sa durée part du repère précédent : le dernier bloc terminé avant lui (quel que soit
 * l'ordre affiché), sinon le début de la séance. Pas de minutage pour une séance saisie
 * après coup ni en modification.
 */
function majFinBloc(s, b) {
  if (!b || s.passee || s.edition || !s.debut) return;
  if (!blocFini(b)) { delete b.finA; delete b.duree; return; }
  if (b.finA) return;
  b.finA = Date.now();
  const avant = s.blocs.filter((x) => x !== b && x.finA && x.finA <= b.finA).map((x) => x.finA);
  const repere = avant.length ? Math.max(...avant) : new Date(s.debut).getTime();
  b.duree = Math.max(0, Math.round((b.finA - repere - pauseEntre(s, repere, b.finA)) / 1000));
}

const heureCourte = (ms) => new Date(ms).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
const minutes = (sec) => `${Math.max(1, Math.round(sec / 60))} min`;

/**
 * Estimation enchaînée des blocs restants.
 * Point de départ : la fin du dernier exercice terminé (sinon le début de la séance), plus les pauses depuis.
 * Cocher une série ne bouge rien ; seuls la fin d'un exercice, l'ordre et les pauses comptent.
 * L'exercice en cours (déjà entamé, sinon le premier restant) passe en tête ; s'il dépasse son heure
 * prévue, le retard s'affiche et les suivants partent de maintenant.
 */
function estimations(s) {
  const res = new Map();
  if (!s.debut || s.passee || s.edition) return res;
  const moy = S.dureesMoyennes(s.programmeId, s.splitId);
  const repere = Math.max(new Date(s.debut).getTime(), ...s.blocs.filter((b) => b.finA).map((b) => b.finA));
  const maintenant = Date.now();
  const restants = s.blocs.filter((b) => actifs(b).length && !blocFini(b) && !b.exos.every((e) => e.mesure === 'echauffement'));
  const encours = restants.find(blocEntame);
  const ordre = encours ? [encours, ...restants.filter((b) => b !== encours)] : restants;
  let curseur = repere + pauseEntre(s, repere, maintenant);
  ordre.forEach((b, k) => {
    const m = b.src ? moy.get(b.src) : null;
    if (m) curseur += m * 1000;
    const r = m ? { moyenne: m, fin: curseur } : { inconnu: true };
    if (k === 0 && maintenant > curseur) { if (m) r.retard = maintenant - curseur; curseur = maintenant; }
    res.set(b.id, r);
  });
  return res;
}

/** « Fin estimée vers 18:40 » : fin du dernier bloc restant ; « au plus tôt » si un bloc n'a pas encore de durée moyenne. */
function finEstimee(est) {
  const l = [...est.values()];
  if (!l.length) return '';
  const fins = l.filter((e) => e.fin).map((e) => e.fin);
  if (!fins.length) return '';
  // Bloc en cours déjà en retard : il ne finira pas avant maintenant.
  const enRetard = l.some((e) => e.retard), fin = Math.max(...fins, enRetard ? Date.now() : 0);
  const plusTot = l.some((e) => e.inconnu) || fin > Math.max(...fins);
  return `Fin estimée vers ${heureCourte(fin)}${plusTot ? ' au plus tôt' : ''}`;
}

function ligneTemps(s, b, est) {
  if ((s.edition || s.passee) && actifs(b).length && !b.exos.every((e) => e.mesure === 'echauffement')) {
    return `<button class="bloc-temps modifiable ${b.duree != null ? 'fini' : ''}" data-action="duree-bloc" data-bloc="${b.id}">${I.chrono}${b.duree != null ? `${b.finA ? `fini à ${heureCourte(b.finA)} · ` : ''}${minutes(b.duree)}` : 'durée ?'} <span class="crayon">${I.crayon}</span></button>`;
  }
  if (b.finA && b.duree != null) return `<small class="bloc-temps fini">${I.check}fini à ${heureCourte(b.finA)} · ${minutes(b.duree)}</small>`;
  const e = est?.get(b.id);
  if (e?.retard) return `<small class="bloc-temps retard">≈ ${minutes(e.moyenne)} · prévu ${heureCourte(e.fin)} · +${minutes(e.retard / 1000)}</small>`;
  if (e?.moyenne) return `<small class="bloc-temps">≈ ${minutes(e.moyenne)} · fin vers ${heureCourte(e.fin)}</small>`;
  return '';
}

/** Tonnage des séries cochées d'un bloc (null si aucun exercice du bloc ne se compte en kg). */
function tonnageBloc(b, date) {
  let t = 0, enKilos = false;
  for (const e of actifs(b)) {
    if (!enKg(e, date)) continue;
    enKilos = true;
    for (const x of e.series) if (x.fait) t += volumeSerie(e, x, date);
  }
  return enKilos ? Math.round(t) : null;
}

/** Même bloc (même origine dans le modèle) à la séance précédente du split. */
function blocPrecedent(prec, b) {
  return prec && b.src ? prec.blocs.find((x) => x.src === b.src) || null : null;
}

/** « 820 kg · la dernière fois 1 580 kg » sous le titre du bloc. */
function ligneTonnage(s, b, prec) {
  const t = tonnageBloc(b, s.date);
  if (t == null) return '';
  const pb = blocPrecedent(prec, b);
  const avant = pb ? tonnageBloc(pb, prec.date) : null;
  if (!avant && !t) return '';
  const fini = blocFini(b);
  const ecart = fini && avant ? t - avant : null;
  const classe = avant && t >= avant ? 'atteint' : '';
  return `<small class="bloc-ton ${classe}"><b>${kg(t)} kg</b>${avant ? ` · la dernière fois ${kg(avant)} kg` : ''}${ecart ? ` <span class="ecart">(${ecart > 0 ? '+' : '−'}${kg(Math.abs(ecart))})</span>` : ''}</small>`;
}

function resumeBloc(b) {
  let faites = 0, total = 0;
  for (const e of actifs(b)) { total += seriesExo(e); faites += seriesExo(e, true); }
  if (!total) return ''; // bloc d'échauffement ou de cardio : la coche suffit
  return `${faites}/${total}`;
}

function carteBloc(s, b, est, prec) {
  const tous = s.blocs.flatMap((x) => x.exos);
  const poignee = `<span class="poignee" data-glisser aria-label="Déplacer">${I.poignee}</span>`;
  if (!actifs(b).length) {
    return `
    <article class="bloc remplace" data-id="${b.id}">
      ${poignee}
      <p>${b.exos.map((e) => `<s>${esc(e.nom)}</s> → ${esc(tous.find((x) => x.id === e.remplacePar)?.nom || '')}`).join('<br>')}</p>
    </article>`;
  }
  const exos = actifs(b);
  const multi = exos.length > 1;
  const fini = blocFini(b);
  const titres = exos.map((e) => `
    <div class="exo-titre">
      <button class="exo-nom" data-action="editer-exo" data-bloc="${b.id}" data-exo="${e.id}">${esc(e.nom)}</button>
      ${pastilleLiens(e, `data-action="liens-exo" data-bloc="${b.id}" data-exo="${e.id}"`)}
      ${b.replie ? '' : etiquettes(e, s)}
    </div>
    ${e.note && !b.replie ? `<p class="exo-note">${esc(e.note)}</p>` : ''}`).join('');

  const tete = `
    <div class="bloc-tete">
      ${poignee}
      <div class="bloc-titres">${titres}${ligneTonnage(s, b, prec)}${ligneTemps(s, b, est)}</div>
      <button class="bloc-plier" data-action="plier" data-bloc="${b.id}" aria-label="${b.replie ? 'Déplier' : 'Replier'}" aria-expanded="${!b.replie}">
        ${b.replie ? `<span class="bloc-resume ${fini ? 'fini' : ''}">${fini ? I.check : ''}${resumeBloc(b)}</span>` : (b.repos ? `<span class="bloc-repos">${I.chrono}${duree(b.repos)}</span>` : '')}
        <span class="chevron">${b.replie ? I.bas : I.haut}</span>
      </button>
    </div>`;

  if (b.replie) return `<article class="bloc replie ${fini ? 'fini' : ''}" data-id="${b.id}">${tete}</article>`;

  const series = multi
    ? Array.from({ length: nbTours(b) }, (_, t) => `<div class="tour">${exos.map((e, i) => ligneSerie(b, e, t, i === 0 ? t + 1 : '')).join('')}</div>`).join('')
    : `<div class="tour">${exos[0].series.map((_, i) => ligneSerie(b, exos[0], i, exos[0].mesure === 'echauffement' ? '' : i + 1)).join('')}</div>`;

  return `
    <article class="bloc ${multi ? 'multi' : ''}" data-id="${b.id}">
      ${tete}
      <div class="series">${series}</div>
      ${exos.every((e) => e.mesure === 'echauffement') ? '' : `<div class="bloc-pied">
        <button data-action="retirer-serie" data-bloc="${b.id}">${I.moins} ${exos.every((e) => e.mesure === 'cardio') ? 'segment' : 'série'}</button>
        <button data-action="ajouter-serie" data-bloc="${b.id}">${I.plus} ${exos.every((e) => e.mesure === 'cardio') ? 'segment' : 'série'}</button>
        ${!fini ? `<button data-action="terminer-exo" data-bloc="${b.id}">${I.check} Terminer</button>`
          : exos.some((e) => e.series.some((x) => x.saute)) ? `<button data-action="reprendre-exo" data-bloc="${b.id}">${I.passer} Reprendre</button>` : ''}
      </div>`}
    </article>`;
}

function vueSeance() {
  const s = active();
  if (!s) return aller('#/');
  gererVeille();
  const b = bilan(s);
  const r = S.get().reglages;
  app.innerHTML = `
    <header class="bandeau-tete seance" style="--c:${s.couleur}">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="${s.edition ? 'recap' : 'ouvrir-programme'}" data-id="${s.edition ? s.id : s.programmeId}" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><h1>${esc(s.nom)}</h1>
          <small>${s.edition ? `Modification · séance du ${dateCourte(s.date)}` : s.passee ? `Séance du ${dateCourte(s.date)}${S.heure(s.debut) !== '12:00' ? ` · ${S.heure(s.debut)}` : ''}` : s.debut ? `${dateCourte(s.date)} · <span data-temps-seance>${duree(b.dureeSec)}</span>` : 'Pas commencée'}</small>${(() => { const t = s.debut && !enPause(s) ? finEstimee(estimations(s)) : ''; return t ? `<small class="fin-estimee">${t}</small>` : ''; })()}</div>
        ${s.debut && !s.passee && !s.edition ? `<button class="btn-icone sur-couleur" data-action="affluence-point" aria-label="Noter l'affluence maintenant">${I.groupe}</button>` : ''}
        ${s.debut && !s.passee && !s.edition && !enPause(s) ? `<button class="btn-icone sur-couleur" data-action="pause-seance" aria-label="Mettre la séance en pause">${I.pause}</button>` : ''}
        <button class="btn-icone sur-couleur ${r.antiVeille ? 'actif' : ''}" data-action="veille" aria-label="Garder l'écran allumé" aria-pressed="${r.antiVeille}">${I.ecran}</button>
        <button class="btn-icone sur-couleur" data-action="menu-seance" aria-label="Plus d'actions">${I.menu}</button>
      </div>
      ${enPause(s) ? `<button class="btn-demarrer pause" data-action="reprendre-seance"><span class="l1">${I.play} Reprendre la séance</span><small>en pause depuis ${heureCourte(s.pauses[s.pauses.length - 1].de)}</small></button>` : ''}
      ${s.debut ? `
        <div class="progression"><span style="width:${b.series ? (b.faites / b.series) * 100 : 0}%"></span></div>
        <div class="bandeau-chiffres"><span><b>${b.faites}</b>/${b.series} séries</span><span><b>${kg(Math.round(b.tonnage))}</b> kg${(() => { const pr = S.precedente(s); return pr ? `<small class="ton-avant"> / ${kg(Math.round(bilan(pr).tonnage))} la dernière fois</small>` : ''; })()}</span></div>`
      : `<button class="btn-demarrer" data-action="lancer">${I.play} Démarrer la séance</button>`}
    </header>
    ${s.debut ? '' : '<p class="aide centre">Ajuste ce que tu veux avant : le temps ne part qu\'au démarrage.</p>'}

    ${(() => { const exos = s.blocs.flatMap((bl) => actifs(bl)); const v = blocVolume(exos, { faites: true, musclesDe: (e) => musclesDe(s, e) }); return v ? `<details class="tour-splits seance-volume" ${etatVolumeSeance.ouvert ? 'open' : ''}><summary>Séries par muscle<span class="chevron-droit">${I.bas}</span></summary>${v}</details>` : ''; })()}
    ${encartAffluence(s, 'arrivee')}
    <div class="blocs" data-liste="blocs">${(() => { const est = estimations(s); const prec = S.precedente(s); return s.blocs.map((bl) => carteBloc(s, bl, est, prec)).join(''); })()}</div>
    ${encartAffluence(s, 'depart')}

    <button class="ajout" data-action="ajouter-exo">${I.plus} Ajouter un exercice</button>
    ${s.debut ? `<button class="btn btn-principal btn-large" data-action="terminer">${s.edition ? 'Enregistrer les modifications' : 'Terminer la séance'}</button>` : ''}
    ${s.edition ? '<div class="actions-sec"><button class="lien" data-action="annuler-edition">Annuler les modifications</button></div>' : ''}
    <div class="espace-chrono"></div>`;
  dessinerChrono();
}

const etatVolumeSeance = { ouvert: false };
document.addEventListener('toggle', (ev) => { if (ev.target.classList?.contains('seance-volume')) etatVolumeSeance.ouvert = ev.target.open; }, true);

function musclesDe(s, e) {
  if (e.muscles) return e.muscles;
  return (e.src && S.exoModele(s.programmeId, s.splitId, e.src)?.muscles) || undefined;
}

function trouver(s, blocId, exoId) {
  const b = s.blocs.find((x) => x.id === blocId);
  return { b, e: b?.exos.find((x) => x.id === exoId) };
}

// --- Récap d'une séance terminée ---------------------------------------------------

function vueRecap(s) {
  flottant.innerHTML = '';
  const b = bilan(s);
  const tous = s.blocs.flatMap((x) => x.exos);
  app.innerHTML = `
    <header class="bandeau-tete seance" style="--c:${s.couleur}">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="ouvrir-programme" data-id="${s.programmeId}" aria-label="Retour au programme">${I.retour}</button>
        <button class="bandeau-titre titre-modifiable" data-action="dater" data-id="${s.id}"><h1>${esc(s.nom)}</h1><small>${dateCourte(s.date)}${S.heure(s.debut) !== '12:00' ? ` · ${S.heure(s.debut)}` : ''} · terminée <span class="crayon">${I.crayon}</span></small></button>
      </div>
    </header>
    <div class="tuiles">
      <div class="tuile"><small>Durée</small><strong>${b.dureeSec >= 60 ? dureeSeance(b.dureeSec) : '–'}${S.horsTiming(s) ? ' <em>hors timing</em>' : ''}</strong></div>
      <div class="tuile"><small>Tonnage</small><strong>${kg(Math.round(b.tonnage))} kg${b.tonnageCorps ? ` <em>dont ${kg(Math.round(b.tonnageCorps))} au poids du corps</em>` : ''}</strong></div>
      <div class="tuile"><small>Séries</small><strong>${b.faites}/${b.series}</strong></div>
      <div class="tuile"><small>Ressenti</small><strong>${s.ressenti ? `${s.ressenti}/10` : '–'}</strong></div>
    </div>
    ${s.note ? `<p class="note-seance">${esc(s.note)}</p>` : ''}
    ${interrupteurTiming(s)}
    <div class="recap">
      ${s.blocs.map((bl) => bl.exos.map((e) => {
        if (e.remplacePar) return `<div class="recap-exo remplace"><s>${esc(e.nom)}</s> → ${esc(tous.find((x) => x.id === e.remplacePar)?.nom || '')}</div>`;
        const ton = enKg(e, s.date) ? e.series.reduce((a, x) => a + volumeSerie(e, x, s.date), 0) : 0;
        return `
        <div class="recap-exo">
          <div class="recap-tete"><strong>${esc(e.nom)}</strong>${etiquettes(e, s)}${ton ? `<span class="recap-ton">${kg(Math.round(ton))} kg</span>` : ''}</div>
          ${e.note ? `<p class="exo-note">${esc(e.note)}</p>` : ''}
          <div class="recap-series">${e.series.map((x, i) => `<span class="${x.fait ? '' : 'non-faite'}">${i + 1}. ${texteSerie(e, x)}</span>`).join('')}</div>
        </div>`;
      }).join('')).join('')}
    </div>
    <button class="btn btn-large ${s.edition ? 'btn-principal' : ''}" data-action="modifier-seance" data-id="${s.id}">${I.crayon} ${s.edition ? 'Reprendre la modification en cours' : 'Modifier cette séance'}</button>
    <p class="aide centre">Pour corriger la durée d'un exercice : Modifier cette séance, puis touche sa durée sous son nom.</p>
    <div class="pied"><button class="lien danger" data-action="supprimer-seance" data-id="${s.id}">Supprimer cette séance</button></div>`;
  brancherTiming(s, () => vueRecap(s));
  window.scrollTo(0, 0);
}

// --- Chrono -------------------------------------------------------------------------

function blocCourant(s) {
  if (s.chrono?.blocId) return s.blocs.find((b) => b.id === s.chrono.blocId);
  if (s.dernierBloc) return s.blocs.find((b) => b.id === s.dernierBloc) || s.blocs.find((b) => !blocFini(b));
  return s.blocs.find((b) => !blocFini(b) && actifs(b).length) || s.blocs[0];
}

// Chrono libre : lecture / pause (reprend là où il s'était arrêté) et remise à zéro.
// État : s.chrono = { depart } quand il tourne ; s.chronoCumul = temps déjà écoulé (ms).
const tempsChrono = (s) => (s.chronoCumul || 0) + (s.chrono ? Date.now() - s.chrono.depart : 0);

function dessinerChrono() {
  const s = active();
  // Pas de chrono pour une séance saisie après coup ou en modification.
  if (!s || !location.hash.startsWith('#/seance') || s.edition || s.passee) { flottant.innerHTML = ''; return; }
  const marche = !!s.chrono;
  const t = tempsChrono(s);
  flottant.innerHTML = `
    <div class="chrono ${marche ? 'marche' : ''} ${!marche && t ? 'arrete' : ''}">
      <div class="chrono-temps" data-chrono>${chronoTexte(t)}</div>
      <button class="chrono-reset" data-action="chrono-reset" aria-label="Remettre à zéro" ${t ? '' : 'disabled'}>${I.reset}</button>
      <button class="chrono-btn" data-action="chrono" aria-label="${marche ? 'Mettre en pause' : 'Lancer'} le chrono">${marche ? I.pause : I.play}</button>
    </div>`;
  if (marche) requestAnimationFrame(boucleChrono);
}

function basculerChrono() {
  const s = S.seanceEnCours();
  if (!s) return;
  if (!s.debut) { S.lancer(s); vueSeance(); }
  if (!s.chrono) s.chrono = { depart: Date.now() };
  else { s.chronoCumul = tempsChrono(s); s.chrono = null; }
  S.enregistrer();
  dessinerChrono();
}

function remettreChrono() {
  const s = S.seanceEnCours();
  if (!s) return;
  s.chrono = null;
  s.chronoCumul = 0;
  S.enregistrer();
  dessinerChrono();
}

const chronoTexte = (ms) => {
  const cs = Math.floor(ms / 10) % 100;
  return `${duree(Math.floor(ms / 1000))}<span class="centiemes">,${String(cs).padStart(2, '0')}</span>`;
};

function boucleChrono() {
  const s = S.seanceEnCours();
  const c = document.querySelector('[data-chrono]');
  if (!s?.chrono || !c) return;
  c.innerHTML = chronoTexte(tempsChrono(s));
  requestAnimationFrame(boucleChrono);
}

function tic() {
  const s = S.seanceEnCours();
  if (!s || !s.debut || s.passee) return;
  const t = duree(bilan(s).dureeSec);
  document.querySelectorAll('[data-temps-seance]').forEach((el) => { el.textContent = t; });
}

// --- Écran allumé (option) ----------------------------------------------------------

let verrou = null;
async function gererVeille() {
  const voulu = S.get().reglages.antiVeille && !!S.seanceEnCours() && location.hash.startsWith('#/seance');
  try {
    if (voulu && !verrou && 'wakeLock' in navigator && document.visibilityState === 'visible') {
      verrou = await navigator.wakeLock.request('screen');
      verrou.addEventListener('release', () => { verrou = null; });
    } else if (!voulu && verrou) {
      await verrou.release();
      verrou = null;
    }
  } catch { verrou = null; }
}

// --- Fenêtres -----------------------------------------------------------------------

// Bouton précédent (Android) : un panneau ouvert ajoute une entrée d'historique sur la même adresse ;
// « précédent » la retire et ferme le panneau au lieu de quitter la page. Fermer autrement (croix,
// fond, enregistrement) retire l'entrée nous-mêmes ; tant que ce retour n'a pas eu lieu, les
// changements d'adresse et les nouveaux panneaux attendent, pour que le retour ne les annule pas.
const hist = { attendu: false, aller: null, pousser: false };
function entreeFenetre() {
  if (hist.attendu) { hist.pousser = true; return; }
  if (!history.state?.fenetre) history.pushState({ fenetre: true }, '');
}
window.addEventListener('popstate', () => {
  if (hist.attendu) {
    hist.attendu = false;
    if (hist.pousser) { hist.pousser = false; if (!couche.hidden) history.pushState({ fenetre: true }, ''); }
    if (hist.aller) { const h = hist.aller; hist.aller = null; aller(h); }
    return;
  }
  if (!couche.hidden) fermer(true);
});
if (history.state?.fenetre) history.replaceState(null, '');

function ouvrirFenetre(html, onSubmit) {
  if (couche.hidden) entreeFenetre();
  couche.innerHTML = `<div class="fenetre" role="dialog" aria-modal="true"><div class="poignee-fenetre"></div>${html}</div>`;
  couche.hidden = false;
  document.body.classList.add('fige');
  couche.onclick = (ev) => { if (ev.target === couche) fermer(); };
  const f = couche.querySelector('form');
  if (f && onSubmit) f.onsubmit = (ev) => { ev.preventDefault(); onSubmit(new FormData(f), f); };
  // Case « Avec assistance » : le lest devient une assistance (signe −) dans tout le formulaire.
  const ca = f?.querySelector('[name="assiste"]');
  if (ca) { f.classList.toggle('assiste', ca.checked); ca.addEventListener('change', () => f.classList.toggle('assiste', ca.checked)); }
}

/** Lien Google Maps de la salle : le bouton Salle de l'accueil l'ouvre directement. */
function fenetreListeMuscles() {
  const l = S.muscles();
  const nb = new Map();
  for (const e of S.tousLesExos()) for (const id of [...(e.muscles?.p || []), ...(e.muscles?.s || [])]) nb.set(id, (nb.get(id) || 0) + 1);
  ouvrirFenetre(`
    <form>
      <h2>Muscles</h2>
      <p class="aide">Une seule liste pour toute l'appli : renommer un muscle le change partout. Le supprimer le retire des exercices qui l'utilisent.</p>
      <ul class="liste-cats">${l.map((m, k) => `
        <li data-id="${m.id}">
          <button type="button" class="cat-nom" data-f="renommer">${esc(m.nom)}</button>
          <button type="button" class="btn-icone petit" data-f="monter" ${k ? '' : 'disabled'} aria-label="Monter">${I.haut}</button>
          <button type="button" class="btn-icone petit" data-f="descendre" ${k < l.length - 1 ? '' : 'disabled'} aria-label="Descendre">${I.bas}</button>
          <button type="button" class="btn-icone petit" data-f="supprimer" aria-label="Supprimer${nb.get(m.id) ? ` (utilisé par ${nb.get(m.id)} exercices)` : ''}">${I.croix}</button>
        </li>`).join('')}</ul>
      <label class="champ"><span>Nouveau muscle</span><input name="nom" autocomplete="off" autocapitalize="sentences" placeholder="Psoas, grand rond…"></label>
      <button class="btn btn-principal btn-large">Ajouter</button>
    </form>`, (fd) => {
    const n = majuscule(fd.get('nom'));
    if (!n) return fermer();
    S.ajouterMuscle(n); fenetreListeMuscles();
  });
  couche.querySelector('.liste-cats').addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-f]');
    if (!b) return;
    const id = b.closest('li').dataset.id;
    const m = l.find((x) => x.id === id);
    const k = l.indexOf(m);
    if (b.dataset.f === 'renommer') return fenetreNom('Muscle', m.nom, '', (n) => { m.nom = majuscule(n); S.enregistrer(); fenetreListeMuscles(); });
    if (b.dataset.f === 'monter' || b.dataset.f === 'descendre') {
      const j = k + (b.dataset.f === 'monter' ? -1 : 1);
      [l[k], l[j]] = [l[j], l[k]];
      S.enregistrer(); return fenetreListeMuscles();
    }
    if (b.dataset.f === 'supprimer') {
      if (!confirmerDeux(b)) return toast(nb.get(id) ? `Utilisé par ${nb.get(id)} exercice${nb.get(id) > 1 ? 's' : ''} : touche encore pour supprimer` : 'Touche encore pour supprimer');
      S.supprimerMuscle(id); fenetreListeMuscles();
    }
  });
}

// --- Fréquentation de la salle ------------------------------------------------------

const affluenceOuverte = new Set();
const texteTranche = (n) => (n ? `${S.tranches()[n]} personnes` : 'personne');

/** Encart discret avant le premier exercice (en arrivant) et après le dernier (en partant). */
function encartAffluence(s, moment) {
  if (!s.debut || s.passee || s.edition) return '';
  const titre = moment === 'arrivee' ? 'Affluence en arrivant' : 'Affluence en partant';
  const a = s.affluence?.[moment];
  // Points notés pendant la séance (icône du bandeau), listés au-dessus de l'encart du départ.
  const pts = moment === 'depart' ? s.affluence?.points || [] : [];
  const milieu = pts.length ? `<div class="affluence-milieu"><span>Pendant la séance</span>${pts.map((p) => `<button class="puce" data-action="affluence-point-modifier" data-id="${p.id}">${heureCourte(p.t)} · ${S.tranches()[p.n]}</button>`).join('')}</div>` : '';
  if (a && !affluenceOuverte.has(moment)) {
    return `${milieu}<button class="encart-affluence replie" data-action="affluence-ouvrir" data-m="${moment}">${I.groupe}<span>${titre}</span><b>${heureCourte(a.t)} · ${texteTranche(a.n)}</b></button>`;
  }
  return `${milieu}<div class="encart-affluence">
    <p>${I.groupe}<span>${titre}</span></p>
    <div class="choix">${S.tranches().map((t, n) => `<button class="puce ${a?.n === n ? 'choisi' : ''}" data-action="affluence" data-m="${moment}" data-n="${n}">${t}</button>`).join('')}</div>
    ${a ? `<div class="affluence-heure"><span>Notée à <b>${heureCourte(a.t)}</b></span><button class="lien" data-action="affluence-heure" data-m="${moment}">Modifier l'heure</button><button class="lien" data-action="affluence-effacer" data-m="${moment}">Effacer</button></div>` : ''}
  </div>`;
}

/** Point d'affluence pendant la séance : nouveau (un toucher note tranche + heure) ou à corriger. */
function fenetrePointAffluence(s, id) {
  const p = id ? s.affluence?.points?.find((x) => x.id === id) : null;
  if (id && !p) return;
  ouvrirFenetre(`
    <form>
      <h2>Affluence maintenant</h2>
      ${p ? `<p class="aide">Noté à ${heureCourte(p.t)}. Changer la tranche ne change pas l'heure.</p>` : '<p class="aide">Touche une tranche : elle est notée avec l\'heure exacte.</p>'}
      <div class="choix tranches-affluence">${S.tranches().map((t, n) => `<button type="button" class="puce ${p?.n === n ? 'choisi' : ''}" data-n="${n}">${t}</button>`).join('')}</div>
      ${p ? `<label class="champ"><span>Heure</span><input type="time" name="h" value="${heureCourte(p.t)}"></label>
        <button class="btn btn-principal btn-large">Enregistrer</button>
        <div class="actions-sec"><button type="button" class="lien danger" data-f="effacer">Effacer ce point</button></div>` : ''}
    </form>`, (fd) => {
    const n = couche.querySelector('.tranches-affluence .choisi')?.dataset.n;
    S.modifierPointAffluence(s, p.id, { n: n != null ? Number(n) : null, hm: fd.get('h') || null });
    fermer(); vueSeance(); toast('Point corrigé');
  });
  couche.querySelectorAll('.tranches-affluence .puce').forEach((b) => b.addEventListener('click', () => {
    if (!p) { const q = S.noterPointAffluence(s, Number(b.dataset.n)); fermer(); vueSeance(); return toast(`Affluence notée à ${heureCourte(q.t)}`); }
    couche.querySelectorAll('.tranches-affluence .puce').forEach((x) => x.classList.toggle('choisi', x === b));
  }));
  const ef = couche.querySelector('[data-f="effacer"]');
  if (ef) ef.onclick = () => { S.effacerPointAffluence(s, p.id); fermer(); vueSeance(); toast('Point effacé'); };
}

function fenetreHeureAffluence(s, moment) {
  const a = s.affluence?.[moment];
  if (!a) return;
  ouvrirFenetre(`
    <form>
      <h2>${moment === 'arrivee' ? 'Affluence en arrivant' : 'Affluence en partant'}</h2>
      <p class="aide">L'heure à laquelle tu as vraiment compté. Elle place le point sur la frise.</p>
      <label class="champ"><span>Heure</span><input type="time" name="h" value="${heureCourte(a.t)}" required></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
    </form>`, (fd) => {
    const h = fd.get('h');
    if (!h) return;
    S.heureAffluence(s, moment, h);
    affluenceOuverte.delete(moment);
    fermer(); vueSeance(); toast(`Heure corrigée : ${h}`);
  });
}

function vueSalle() {
  flottant.innerHTML = '';
  const f = S.frequentation();
  const maintenant = new Date();
  const r = S.get().reglages;
  app.innerHTML = `
    <header class="bandeau-tete">
      <div class="bandeau-ligne">
        <button class="btn-icone sur-couleur" data-action="programmes" aria-label="Retour">${I.retour}</button>
        <div class="bandeau-titre"><small>Ma salle</small><h1>Fréquentation</h1></div>
      </div>
      ${actions([...(r.salle ? [['ouvrir-maps', 'lieu', 'Google Maps']] : []), ['reglages-affluence', 'reglages', 'Tranches et zone']])}
    </header>
    <div class="carte-graphe">
      <p class="graphe-titre">Affluence dans ta zone <small>${f.seances ? `${f.seances} séance${f.seances > 1 ? 's' : ''} sur les 6 derniers mois${f.depuis ? ` · depuis le réaménagement du ${dateNum(f.depuis)}` : ''}` : 'pas encore de séance notée'}</small></p>
      ${G.frise({ jours: f.jours, tranches: S.tranches(), debut: S.DEBUT_FRISE, fin: S.FIN_FRISE, pas: S.PAS_FRISE, maintenant: { j: (maintenant.getDay() + 6) % 7, min: maintenant.getHours() * 60 + maintenant.getMinutes() } })}
      <div class="legende-affluence">${S.tranches().map((t, n) => `<span><i style="background:${G.COULEURS_AFFLUENCE[n]}"></i>${t}</span>`).join('')}<span><i class="jamais"></i>jamais vu</span></div>
      <p class="aide">Entre ton arrivée et ton départ, l'affluence est estimée en ligne droite. Plus une heure a été couverte par des séances, plus sa couleur est franche. Le trait marque maintenant.</p>
    </div>
    ${f.seances ? '' : '<p class="vide">Pendant une séance, touche une tranche dans « Affluence en arrivant » (au-dessus du premier exercice) puis dans « Affluence en partant » (après le dernier). L\'heure exacte est notée avec.</p>'}`;
  window.scrollTo(0, 0);
}

function fenetreReglagesAffluence() {
  const [a, b, c] = S.bornesAffluence();
  ouvrirFenetre(`
    <form>
      <h2>Tranches et zone</h2>
      <p class="aide">Compte les gens dans ta zone seulement (cours collectifs et autres espaces à part). Règle les tranches une fois pour toutes : la zone étant fixe, le nombre suffit.</p>
      <div class="trois-champs">
        <label class="champ"><span>Peu, jusqu'à</span><input name="a" inputmode="numeric" value="${a}"></label>
        <label class="champ"><span>Moyen, jusqu'à</span><input name="b" inputmode="numeric" value="${b}"></label>
        <label class="champ"><span>Beaucoup, jusqu'à</span><input name="c" inputmode="numeric" value="${c}"></label>
      </div>
      <p class="aide" data-apercu></p>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      <div class="actions-sec"><button type="button" class="lien" data-f="reamenager">La zone a été réaménagée</button></div>
      ${S.zoneDepuis() ? `<p class="aide centre">Frise repartie de zéro le ${dateNum(S.zoneDepuis())}.</p>` : ''}
    </form>`, (fd) => {
    const v = ['a', 'b', 'c'].map((k) => Math.round(num(fd.get(k))));
    if (!(v[0] >= 1 && v[1] > v[0] && v[2] > v[1])) return toast('Les trois limites doivent aller en croissant');
    S.definirBornes(v); fermer(); vueSalle(); toast('Tranches enregistrées');
  });
  const f = couche.querySelector('form');
  const ap = () => { const v = ['a', 'b', 'c'].map((k) => Math.round(num(f.elements[k].value))); f.querySelector('[data-apercu]').textContent = v[0] >= 1 && v[1] > v[0] && v[2] > v[1] ? `Personne · 1–${v[0]} · ${v[0] + 1}–${v[1]} · ${v[1] + 1}–${v[2]} · ${v[2] + 1} et plus` : ''; };
  f.addEventListener('input', ap); ap();
  const re = f.querySelector('[data-f="reamenager"]');
  re.onclick = () => {
    if (!confirmerDeux(re)) return toast('Touche encore : la frise repartira de zéro (les anciennes notes restent dans les séances)');
    S.reamenager(); fermer(); vueSalle(); toast('Frise remise à zéro pour la nouvelle zone');
  };
}

function fenetreSalle(apres) {
  const r = S.get().reglages;
  ouvrirFenetre(`
    <form>
      <h2>Ma salle</h2>
      <p class="aide">Dans Google Maps, ouvre ta salle → Partager → Copier le lien, puis colle-le ici. Le bouton Salle de l'accueil l'ouvrira directement, pratique pour voir la fréquentation.</p>
      <label class="champ"><span>Lien Google Maps</span><input name="lien" inputmode="url" autocomplete="off" placeholder="https://maps.app.goo.gl/…" value="${esc(r.salle || '')}"></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${r.salle ? '<div class="actions-sec"><button type="button" class="lien" data-f="tester">Ouvrir le lien</button> · <button type="button" class="lien danger" data-f="effacer">Effacer</button></div>' : ''}
    </form>`, (fd) => {
    const texte = String(fd.get('lien') || '').trim();
    const url = (texte.match(/https?:\/\/\S+/) || [])[0];
    if (texte && !url) return toast('Colle un lien qui commence par https://');
    if (url) r.salle = url; else delete r.salle;
    S.enregistrer(); fermer(); toast(url ? 'Lien de la salle enregistré' : 'Lien effacé');
    (apres || route)();
  });
  const t = couche.querySelector('[data-f="tester"]');
  if (t) t.onclick = () => window.open(r.salle, '_blank', 'noopener');
  const e = couche.querySelector('[data-f="effacer"]');
  if (e) e.onclick = () => { delete r.salle; S.enregistrer(); fermer(); toast('Lien effacé'); (apres || route)(); };
}

function fermer(parPrecedent = false) {
  if (!couche.hidden && !parPrecedent && history.state?.fenetre && !hist.attendu) { hist.attendu = true; history.back(); }
  couche.hidden = true;
  couche.innerHTML = '';
  document.body.classList.remove('fige');
}

let toastMinuteur;
function toast(t) {
  toastEl.textContent = t;
  toastEl.hidden = false;
  clearTimeout(toastMinuteur);
  toastMinuteur = setTimeout(() => { toastEl.hidden = true; }, 2600);
}

const num = (v) => {
  const n = parseFloat(String(v).replace(',', '.'));
  return Number.isFinite(n) ? n : 0;
};

function stepper(nom, libelle, valeur, pas, unite) {
  return `
    <div class="stepper">
      <span class="stepper-lib">${libelle}</span>
      <div class="stepper-ligne">
        <button type="button" class="btn-icone" data-pas="-${pas}" data-champ="${nom}" aria-label="Moins">${I.moins}</button>
        <label class="stepper-champ"><input name="${nom}" inputmode="decimal" value="${valeur == null ? '' : String(valeur).replace('.', ',')}" placeholder="0" autocomplete="off"><span>${unite}</span></label>
        <button type="button" class="btn-icone" data-pas="${pas}" data-champ="${nom}" aria-label="Plus">${I.plus}</button>
      </div>
    </div>`;
}

function champsMesure(mesure, v, e) {
  if (mesure === 'temps') return stepper('sec', 'Durée', v.sec, 5, 's');
  if (mesure === 'cardio') return stepper('min', 'Durée', v.min ?? 20, 1, 'min');
  if (mesure === 'echauffement') return '';
  if (mesure === 'pdc') return `<div class="deux">${stepper('reps', 'Répétitions', v.reps, 1, 'reps')}${stepper('lest', e?.assiste ? 'Assistance (aide)' : '<span class="lib-lest"></span>', v.lest || 0, 2.5, 'kg')}</div>`;
  return `<div class="deux">${stepper('kg', 'Charge', v.kg, 2.5, 'kg')}${stepper('reps', 'Répétitions', v.reps, 1, 'reps')}</div>`;
}

function lireMesure(fd, mesure) {
  if (mesure === 'temps') return { sec: Math.max(0, Math.round(num(fd.get('sec')))) };
  if (mesure === 'cardio') return { min: Math.max(0, num(fd.get('min'))) };
  if (mesure === 'echauffement') return {};
  if (mesure === 'pdc') return { reps: Math.max(0, Math.round(num(fd.get('reps')))), lest: fd.has('lest') ? Math.max(0, num(fd.get('lest'))) : 0 };
  return { kg: Math.max(0, num(fd.get('kg'))), reps: Math.max(0, Math.round(num(fd.get('reps')))) };
}

couche.addEventListener('click', (ev) => {
  const p = ev.target.closest('[data-pas]');
  if (p) {
    const input = (p.closest('[data-palier]') || couche).querySelector(`[name="${p.dataset.champ}"]`);
    const v = Math.max(0, Math.round((num(input.value) + num(p.dataset.pas)) * 100) / 100);
    input.value = String(v).replace('.', ',');
    return;
  }
  const choix = ev.target.closest('[data-choix]');
  if (choix) {
    const groupe = choix.closest('[data-groupe]');
    groupe.querySelectorAll('[data-choix]').forEach((x) => x.classList.toggle('choisi', x === choix));
    const cache = groupe.querySelector('input[type=hidden]');
    if (cache) { cache.value = choix.dataset.choix; cache.dispatchEvent(new Event('change', { bubbles: true })); }
  }
});

function fenetreSerie(s, blocId, exoId, i) {
  const { e } = trouver(s, blocId, exoId);
  const v = e.series[i];
  ouvrirFenetre(`
    <form>
      <h2>${esc(e.nom)} <small>série ${i + 1}</small></h2>
      ${v.prevu ? `<p class="aide">Prévu : ${texteSerie(e, v.prevu)}${e.uni ? ' par côté' : ''}</p>` : ''}
      ${champsMesure(e.mesure, v, e)}
      ${accepteDegressif(e) ? `<div class="degressives ${e.assiste ? 'assiste' : ''}">
        <div data-paliers data-boutons="1">${(v.paliers || []).map((p) => lignePalier(e.mesure, p, true)).join('')}</div>
        <button type="button" class="lien" data-f="ajouter-palier">↘ Ajouter une dégressive</button>
      </div>` : ''}
      ${e.mesure === 'temps' ? `<div class="mini-chrono">
        <div class="mini-temps" data-mini>${chronoTexte(0)}</div>
        <button type="button" class="mini-btn" data-f="mini-chrono" aria-label="Chronométrer">${I.play}</button>
      </div>
      <p class="aide mini-aide" data-mini-aide>Lance le chrono : à l'arrêt, la durée s'inscrit dans le champ.</p>` : ''}
      <button class="btn btn-principal btn-large">${v.fait ? 'Enregistrer' : 'Valider la série'}</button>
      <div class="actions-sec">
        ${v.fait ? '<button type="button" class="lien" data-f="defaire">Marquer non faite</button>' : `<button type="button" class="lien" data-f="passer">${v.saute ? 'Ne plus passer cette série' : 'Passer cette série'}</button>`}
        <button type="button" class="lien danger" data-f="supprimer">Retirer cette série</button>
      </div>
    </form>`, (fd) => {
    if (!v.fait) v.faitA = Date.now();
    Object.assign(v, lireMesure(fd, e.mesure), { fait: true });
    delete v.saute;
    reprendreSiPause(s);
    if (accepteDegressif(e)) v.paliers = lirePaliers(couche.querySelector('.degressives [data-paliers]'), e.mesure);
    s.dernierBloc = blocId;
    const fin = () => { majFinBloc(s, s.blocs.find((x) => x.id === blocId)); S.enregistrer(); vueSeance(); };
    fermer();
    if (!s.debut) return fenetreDemarrage(s, fin);
    fin();
  });
  const deg = couche.querySelector('.degressives');
  if (deg) deg.addEventListener('click', (ev) => {
    if (ev.target.closest('[data-f="ajouter-palier"]')) ajouterPalier(deg.querySelector('[data-paliers]'), e.mesure, lireFacultatif(couche.querySelector('[name="kg"]')?.value));
    const rp = ev.target.closest('[data-f="retirer-palier"]');
    if (rp) rp.closest('[data-palier]').remove();
  });
  // Mini chrono des exercices en temps : à l'arrêt, les secondes s'inscrivent dans le champ.
  const mc = couche.querySelector('[data-f="mini-chrono"]');
  if (mc) {
    let depart = null, minuteur = null;
    const cadre = mc.closest('.mini-chrono');
    const lib = cadre.querySelector('[data-mini]');
    const aide = couche.querySelector('[data-mini-aide]');
    mc.onclick = () => {
      if (!depart) {
        depart = Date.now();
        cadre.classList.add('marche');
        mc.innerHTML = I.stop;
        aide.textContent = 'Arrête quand tu as fini : la durée s\'inscrira dans le champ.';
        minuteur = setInterval(() => {
          if (couche.hidden || !document.contains(mc)) return clearInterval(minuteur);
          lib.innerHTML = chronoTexte(Date.now() - depart);
        }, 50);
      } else {
        const sec = Math.round((Date.now() - depart) / 1000);
        clearInterval(minuteur);
        depart = null;
        cadre.classList.remove('marche');
        mc.innerHTML = I.play;
        couche.querySelector('[name="sec"]').value = sec;
        aide.textContent = `${duree(sec)} inscrit dans le champ. Relancer repart de zéro.`;
      }
    };
  }
  couche.querySelector('[data-f="supprimer"]').onclick = () => {
    e.series.splice(i, 1);
    majFinBloc(s, s.blocs.find((x) => x.id === blocId));
    S.enregistrer(); fermer(); vueSeance();
    toast('Série retirée');
  };
  const ps = couche.querySelector('[data-f="passer"]');
  if (ps) ps.onclick = () => {
    if (v.saute) delete v.saute; else v.saute = true;
    majFinBloc(s, s.blocs.find((x) => x.id === blocId));
    S.enregistrer(); fermer(); vueSeance();
    if (v.saute) toast('Série passée : ni faite, ni due');
  };
  const d = couche.querySelector('[data-f="defaire"]');
  if (d) d.onclick = () => { v.fait = false; delete v.faitA; majFinBloc(s, s.blocs.find((x) => x.id === blocId)); S.enregistrer(); fermer(); vueSeance(); };
}

function choixMesure(actuelle) {
  return `
    <div class="choix" data-groupe>
      <input type="hidden" name="mesure" value="${actuelle}">
      ${Object.entries(MESURES).map(([k, l]) => `<button type="button" class="puce ${k === actuelle ? 'choisi' : ''}" data-choix="${k}">${l}</button>`).join('')}
    </div>`;
}

function fenetreExo(s, blocId, exoId) {
  const { b, e } = trouver(s, blocId, exoId);
  ouvrirFenetre(`
    <form>
      <h2>Modifier l'exercice</h2>
      <p class="aide">Nom, mesure et unilatéral : pour cette séance seulement. La note et les liens, eux, sont gardés pour les prochaines séances.</p>
      <label class="champ"><span>Nom</span><input name="nom" value="${esc(e.nom)}" required autocapitalize="sentences"></label>
      ${choixMesure(e.mesure)}
      <label class="interrupteur"><input type="checkbox" name="uni" ${e.uni ? 'checked' : ''}><span></span>Unilatéral (valeurs par côté)</label>
      <div data-pct ${e.mesure === 'pdc' ? '' : 'hidden'}>${champPct(e)}</div>
      ${champMuscles(musclesDe(s, e))}
      <label class="champ"><span>Note</span><textarea name="note" rows="2" placeholder="Bras opposé en tension, demi-reps en fin de série…">${esc(e.note)}</textarea></label>
      ${champLiens(e.liens)}
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${e.remplace || e.ponctuel ? '<div class="actions-sec"><button type="button" class="lien danger" data-f="retirer">Retirer cet exercice</button></div>' : ''}
    </form>`, (fd) => {
    const mesure = fd.get('mesure');
    if (mesure !== e.mesure) e.series.forEach((x) => { if (mesure === 'cardio' && x.min == null) x.min = 20; if (mesure === 'temps' && x.sec == null) x.sec = 30; if (mesure !== 'temps' && x.reps == null) x.reps = 10; if (mesure === 'charge' && x.kg == null) x.kg = 0; });
    const pctTxt = String(fd.get('pct') || '').trim();
    Object.assign(e, { nom: majuscule(fd.get('nom')) || e.nom, mesure, uni: fd.get('uni') === 'on', note: fd.get('note').trim(), pct: mesure === 'pdc' && pctTxt ? num(pctTxt) : null, assiste: mesure === 'pdc' && fd.get('assiste') === 'on' });
    e.liens = lireLiens(couche.querySelector('form'));
    e.muscles = lireMuscles(couche.querySelector('form'));
    if (!e.muscles) delete e.muscles;
    // Note, liens et muscles sont transversaux : ils repartent dans le modèle et suivent les prochaines séances.
    const modele = e.src && S.exoModele(s.programmeId, s.splitId, e.src);
    if (modele) { modele.note = e.note; modele.liens = copieLiens(e.liens); modele.muscles = copieMuscles(e.muscles); if (!modele.muscles) delete modele.muscles; }
    S.enregistrer(); fermer(); vueSeance();
  });
  const fe = couche.querySelector('form');
  brancherLiens(fe);
  brancherMuscles(fe);
  fe.elements.mesure.addEventListener('change', () => {
    fe.querySelector('[data-pct]').hidden = fe.elements.mesure.value !== 'pdc';
    if (fe.elements.mesure.value === 'pdc' && !fe.elements.pct.value) fe.elements.pct.value = pctSuggere(fe.elements.nom.value) ?? '';
  });
  const r = couche.querySelector('[data-f="retirer"]');
  if (r) r.onclick = () => {
    s.blocs.flatMap((x) => x.exos).forEach((x) => { if (x.remplacePar === e.id) delete x.remplacePar; });
    b.exos = b.exos.filter((x) => x.id !== e.id);
    if (!b.exos.length) s.blocs = s.blocs.filter((x) => x.id !== b.id);
    S.enregistrer(); fermer(); vueSeance();
  };
}

function fenetreAjout(s) {
  const candidats = s.blocs.flatMap((b) => b.exos.filter((e) => !e.remplace && !e.ponctuel && !e.remplacePar && !e.series.every((x) => x.fait)));
  ouvrirFenetre(`
    <form>
      <h2>Ajouter un exercice</h2>
      <label class="champ"><span>Exercice</span><input name="nom" required placeholder="Fentes marchées" autocomplete="off" autocapitalize="sentences"></label>
      ${choixMesure('charge')}
      <div data-mesure-champs>${champsMesure('charge', { kg: 20, reps: 10 })}</div>
      <div data-pct hidden>${champPct({ nom: '' })}</div>
      <div class="deux">${stepper('nb', 'Séries faites', 3, 1, '')}
        <label class="interrupteur bas"><input type="checkbox" name="uni"><span></span>Unilatéral</label></div>
      <input type="hidden" name="mode" value="">
      <p class="titre-choix">Cet exercice…</p>
      <button class="btn btn-large" data-mode="plus">vient en plus</button>
      ${candidats.length ? `<p class="titre-choix">…ou remplace :</p>
        <div class="choix">${candidats.map((e) => `<button class="puce remplace" data-mode="r:${e.id}">${esc(e.nom)}</button>`).join('')}</div>` : ''}
    </form>`, (fd) => {
    const mode = fd.get('mode');
    const mesure = fd.get('mesure');
    const val = lireMesure(fd, mesure);
    const nb = mesure === 'echauffement' ? 1 : Math.max(1, Math.round(num(fd.get('nb'))));
    const exo = {
      id: uid('e'), src: null, nom: majuscule(fd.get('nom')), mesure, uni: fd.get('uni') === 'on', note: '',
      pct: mesure === 'pdc' && String(fd.get('pct') || '').trim() ? Math.min(200, Math.max(1, num(fd.get('pct')))) : null,
      assiste: mesure === 'pdc' && fd.get('assiste') === 'on',
      series: Array.from({ length: nb }, () => ({ prevu: null, ...val, fait: true, faitA: Date.now() })),
    };
    const bloc = { id: uid('b'), src: null, repos: 60, exos: [exo] };
    if (mode.startsWith('r:')) {
      exo.remplace = mode.slice(2);
      const cible = s.blocs.flatMap((b) => b.exos).find((x) => x.id === exo.remplace);
      if (cible) cible.remplacePar = exo.id;
      bloc.repos = s.blocs.find((b) => b.exos.some((x) => x.id === exo.remplace))?.repos || 60;
    } else {
      exo.ponctuel = true;
    }
    s.blocs.push(bloc);
    s.dernierBloc = bloc.id;
    S.enregistrer(); fermer(); vueSeance();
    toast(exo.remplace ? 'Ajouté en remplacement' : 'Ajouté en plus');
  });
  const f = couche.querySelector('form');
  f.querySelectorAll('[data-mode]').forEach((btn) => btn.addEventListener('click', () => { f.elements.mode.value = btn.dataset.mode; }));
  f.elements.mesure.addEventListener('change', () => {
    f.querySelector('[data-mesure-champs]').innerHTML = champsMesure(f.elements.mesure.value, { kg: 20, reps: 10, sec: 30, min: 20 });
    f.querySelector('[data-pct]').hidden = f.elements.mesure.value !== 'pdc';
    if (f.elements.mesure.value === 'pdc' && !f.elements.pct.value) f.elements.pct.value = pctSuggere(f.elements.nom.value) ?? '';
  });
  setTimeout(() => f.elements.nom.focus(), 60);
}

function fenetreFin(s) {
  const b = bilan(s);
  const restantes = b.series - b.faites;
  ouvrirFenetre(`
    <form>
      <h2>${s.edition ? 'Enregistrer les modifications' : 'Terminer la séance'}</h2>
      ${restantes ? `<p class="aide">${restantes} série${restantes > 1 ? 's' : ''} non validée${restantes > 1 ? 's' : ''} : elle${restantes > 1 ? 's' : ''} ne compte${restantes > 1 ? 'nt' : ''} pas.</p>` : ''}
      <p class="titre-choix">Ressenti</p>
      <div class="choix ressenti" data-groupe>
        <input type="hidden" name="ressenti" value="${s.ressenti || ''}">
        ${Array.from({ length: 10 }, (_, i) => `<button type="button" class="puce ${s.ressenti === i + 1 ? 'choisi' : ''}" data-choix="${i + 1}">${i + 1}</button>`).join('')}
      </div>
      <div class="ressenti-legende"><span>KO</span><span>En forme</span></div>
      <label class="champ"><span>Note</span><textarea name="note" rows="2" placeholder="Fatigué, machine prise…">${esc(s.note || '')}</textarea></label>
      <button class="btn btn-principal btn-large">Enregistrer la séance</button>
    </form>`, (fd) => {
    if (s.chrono) basculerChrono();
    const etaitEdition = !!s.edition;
    S.terminer(s, { ressenti: parseInt(fd.get('ressenti'), 10) || null, note: fd.get('note').trim() });
    if (etaitEdition) { toast('Modifications enregistrées'); return aller(`#/recap/${s.id}`); }
    recapAOuvrir = s.id;
    aller(`#/p/${s.programmeId}`);
  });
}

// Confirmation sans boîte de dialogue du navigateur : un second toucher confirme.
function confirmerDeux(btn) {
  if (btn.dataset.arme) return true;
  btn.dataset.arme = '1';
  const t = btn.textContent;
  btn.textContent = 'Toucher encore pour confirmer';
  setTimeout(() => { delete btn.dataset.arme; btn.textContent = t; }, 3000);
  return false;
}

const AIDE_TIMING = "Désactivé : la durée de la séance et celle de ses exercices n'entrent ni dans les moyennes ni dans les estimations de fin. Les charges et le tonnage comptent toujours.";

function interrupteurTiming(s) {
  return `<div class="bloc-timing">
    <label class="interrupteur bas"><input type="checkbox" data-f="timing" ${S.horsTiming(s) ? '' : 'checked'}><span></span>Compter dans le timing</label>
    <p class="aide">${AIDE_TIMING}</p></div>`;
}

function brancherTiming(s, apres) {
  const c = (couche.hidden ? app : couche).querySelector('[data-f="timing"]');
  if (c) c.onchange = () => { S.definirTiming(s, c.checked); toast(c.checked ? 'Comptée dans le timing' : 'Hors timing : charges toujours comptées'); if (apres) apres(); };
}

/** Durée d'un exercice corrigée à la main (modification ou saisie après coup). */
function fenetreDureeBloc(s, b) {
  const noms = actifs(b).map((e) => esc(e.nom)).join(' + ');
  ouvrirFenetre(`
    <form>
      <h2>Durée</h2>
      <p class="aide">${noms}</p>
      <label class="champ"><span>Durée en minutes</span><input name="min" inputmode="numeric" value="${b.duree != null ? Math.round(b.duree / 60) : ''}" placeholder="9"></label>
      <button class="btn btn-principal btn-large">Enregistrer</button>
      ${b.duree != null ? '<div class="actions-sec"><button type="button" class="lien danger" data-f="effacer">Effacer la durée</button></div>' : ''}
    </form>`, (fd) => {
    const m = num(fd.get('min'));
    if (m > 0) b.duree = Math.round(m * 60); else { delete b.duree; delete b.finA; }
    S.enregistrer(); fermer(); vueSeance();
    if (m > 0 && S.horsTiming(s)) toast('Séance hors timing : active « Compter dans le timing » (menu ⋯) pour que ces durées comptent');
  });
  const e = couche.querySelector('[data-f="effacer"]');
  if (e) e.onclick = () => { delete b.duree; delete b.finA; S.enregistrer(); fermer(); vueSeance(); };
}

/** Première série cochée d'une séance pas démarrée : démarrer le temps, ou saisir sans minutage. */
function fenetreDemarrage(s, suite) {
  ouvrirFenetre(`
    <form>
      <h2>Démarrer la séance ?</h2>
      <p class="aide">« Démarrer » lance le temps et le minutage des exercices. Pour ressaisir une séance déjà faite, choisis « Sans minutage » : seules les séries et les charges comptent.</p>
      <button type="button" class="btn btn-principal btn-large" data-f="demarrer">${I.play} Démarrer maintenant</button>
      <p class="titre-choix">Sans minutage</p>
      <label class="champ"><span>Date de la séance</span><input type="date" name="date" value="${aujourdhui()}" max="${aujourdhui()}" required></label>
      <button class="btn btn-large">Saisir sans minutage</button>
    </form>`, (fd) => {
    S.saisieSansMinutage(s, fd.get('date') || aujourdhui());
    fermer(); suite(); toast('Saisie sans minutage');
  });
  couche.querySelector('[data-f="demarrer"]').onclick = () => { S.lancer(s); fermer(); suite(); };
}

function reprendreSiPause(s) {
  const p = s.pauses?.[s.pauses.length - 1];
  if (p && p.a == null) p.a = Date.now();
}

function fenetreMenuSeance(s) {
  ouvrirFenetre(`
    <h2>${esc(s.nom)}</h2>
    <button class="btn btn-large" data-f="date">${s.passee ? `Séance du ${dateCourte(s.date)} : modifier` : 'Saisir à une autre date'}</button>
    ${S.programme(s.programmeId)?.splits.some((x) => x.id === s.splitId) ? '<button class="btn btn-large" data-f="modele">Modifier le modèle de ce split</button>' : ''}
    <div class="deux">
      <button class="btn" data-f="replier">Tout replier</button>
      <button class="btn" data-f="deplier">Tout déplier</button>
    </div>
    ${interrupteurTiming(s)}
    <p class="aide">Pour changer l'ordre des blocs, attrape la poignée ⠿ à gauche d'un bloc.</p>
    <div class="actions-sec"><button class="lien danger" data-f="abandon">${s.edition ? 'Annuler les modifications' : s.debut ? 'Abandonner la séance' : 'Fermer sans démarrer'}</button></div>`);
  const tous = (v) => () => { s.blocs.forEach((b) => { b.replie = v; }); S.enregistrer(); fermer(); vueSeance(); };
  brancherTiming(s, vueSeance);
  couche.querySelector('[data-f="date"]').onclick = () => fenetreDate(s, vueSeance);
  const mo = couche.querySelector('[data-f="modele"]');
  if (mo) mo.onclick = () => { retourConfig = 'programme'; fermer(); aller(`#/split/${s.programmeId}/${s.splitId}`); toast('Le modèle vaut pour les prochaines séances'); };
  couche.querySelector('[data-f="replier"]').onclick = tous(true);
  couche.querySelector('[data-f="deplier"]').onclick = tous(false);
  couche.querySelector('[data-f="abandon"]').onclick = (ev) => {
    if (s.edition) { const id = s.id; S.annulerEdition(s); fermer(); toast('Modifications annulées'); return aller(`#/recap/${id}`); }
    if (!s.debut || confirmerDeux(ev.currentTarget)) { S.abandonner(s); fermer(); aller(`#/p/${s.programmeId}`); }
  };
}

// --- Sauvegarde par le menu de partage ----------------------------------------------

async function partagerFichier(nom, contenu, type = 'text/plain') {
  const fichier = new File([contenu], nom, { type });
  try {
    if (navigator.canShare?.({ files: [fichier] })) {
      await navigator.share({ files: [fichier], title: nom });
      toast('Fichier partagé');
      return;
    }
  } catch (e) {
    if (e?.name === 'AbortError') return;
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(fichier);
  a.download = nom;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Fichier téléchargé');
}

// --- PDF : générés au toucher, partagés, jamais gardés par l'appli ----------------------

const nomFichier = (t) => t.replace(/[\\/:*?"<>|]/g, '').trim();
function partagerPdf(titre, fabriquer) {
  let octets;
  try { octets = fabriquer(); } catch (e) { console.error(e); return toast('Le PDF n\'a pas pu être créé'); }
  return partagerFichier(`${aaaammjj()} - ${nomFichier(titre)}.pdf`, octets, 'application/pdf');
}

function fenetreSauvegarde() {
  ouvrirFenetre(`
    <h2>Sauvegarde</h2>
    <p class="aide">L'export complet contient tout : programmes, séances, réglages. C'est lui qui sert à tout restaurer.</p>
    <button class="btn btn-principal btn-large" data-f="exporter">${I.partage} Export complet</button>
    <p class="titre-choix">Restaurer</p>
    <p class="aide">Réimporter un export complet remplace toutes les données de cet appareil.</p>
    <label class="btn btn-large fichier">Choisir un export complet<input type="file" accept=".txt,.json,text/plain,application/json" hidden></label>
    <p class="aide centre">Les exports Structure et Données d'un programme se trouvent sur sa page.</p>`);
  couche.querySelector('[data-f="exporter"]').onclick = () => {
    S.get().reglages.dernierExport = new Date().toISOString();
    S.enregistrer();
    partagerFichier(X.nomComplet(), S.contenuSauvegarde());
    if (!location.hash || location.hash === '#/') setTimeout(vueAccueil, 400);
  };
  couche.querySelector('input[type=file]').onchange = async (ev) => {
    const f = ev.target.files[0];
    if (!f) return;
    let donnees;
    try { donnees = JSON.parse(await f.text()); } catch { return toast("Ce fichier n'est pas un export complet"); }
    if (!Array.isArray(donnees?.programmes) || !Array.isArray(donnees?.seances)) return toast("Ce fichier n'est pas un export complet");
    ouvrirFenetre(`
      <h2>Tout remplacer ?</h2>
      <p class="aide">${f.name}<br>${donnees.programmes.length} programme${donnees.programmes.length > 1 ? 's' : ''} · ${donnees.seances.length} séance${donnees.seances.length > 1 ? 's' : ''}${donnees.exporte ? ` · exporté le ${dateCourte(donnees.exporte.slice(0, 10))}` : ''}</p>
      <p class="aide">Les données actuelles de cet appareil seront remplacées.</p>
      <button class="btn btn-principal btn-large" data-f="ok">Remplacer</button>
      <div class="actions-sec"><button class="lien" data-f="non">Annuler</button></div>`);
    couche.querySelector('[data-f="non"]').onclick = fermer;
    couche.querySelector('[data-f="ok"]').onclick = () => {
      try { S.remplacerTout(donnees); } catch { return toast("Import impossible : fichier incomplet"); }
      fermer(); toast('Données restaurées'); aller('#/'); route();
    };
  };
}

// --- Actions ------------------------------------------------------------------------

app.addEventListener('pointerdown', activerGlisser);

app.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el) return;
  const s = active();
  const d = el.dataset;
  switch (d.action) {
    case 'accueil': return aller('#/');
    case 'reprendre': return aller('#/seance');
    case 'sauvegarder': return fenetreSauvegarde();
    case 'export-structure': { const pr = S.programme(d.id); return partagerFichier(X.nomStructure(pr), X.texteStructure(pr)); }
    case 'export-donnees': { const pr = S.programme(d.id); return partagerFichier(X.nomDonnees(pr), X.texteDonnees(pr, S.seancesDe(pr.id), S.bilanProgramme(pr), S.activitesDe(pr), corpsPendant(pr))); }
    case 'couleur':
      S.get().reglages.couleur = d.couleur;
      S.enregistrer();
      appliquerCouleur();
      return vueAccueil();
    case 'recap': return aller(`#/recap/${d.id}`);
    case 'activite': return fenetreActivite(d.id ? S.activite(d.id) : null);
    case 'modifier-seance': {
      const se = S.seance(d.id);
      S.rouvrirSeance(se);
      return aller('#/edition');
    }
    case 'dater': { const se = S.seance(d.id); return fenetreDate(se, () => vueRecap(se)); }
    case 'programmes': return aller('#/programmes');
    case 'salle': {
      const url = S.get().reglages.salle;
      if (url) return window.open(url, '_blank', 'noopener');
      return fenetreSalle();
    }
    case 'regler-salle': return fenetreSalle();
    case 'frequentation': return aller('#/salle');
    case 'reglages-affluence': return fenetreReglagesAffluence();
    case 'ouvrir-maps': return window.open(S.get().reglages.salle, '_blank', 'noopener');
    case 'gerer-muscles': return fenetreListeMuscles();
    case 'ouvrir-programme': return aller(`#/p/${d.id}`);
    case 'configurer': retourConfig = 'programme'; return aller(`#/programme/${d.id}`);
    case 'stats': return aller(`#/stats/${d.id}`);
    case 'couloir': return fenetreCouloir(derniersCouloirs.find((c) => c.id === d.id));
    case 'calendrier': calMode = null; calMois = null; S.synchroniserPlan(S.programme(d.id)); return aller(`#/calendrier/${d.id}`);
    case 'cal-mode': {
      calMode = calMode === d.mode ? null : d.mode;
      return vueCalendrier(S.programme(location.hash.split('/')[2]));
    }
    case 'cal-mois': {
      const [a, m] = calMois.split('-').map(Number);
      const n = new Date(a, m - 1 + Number(d.pas), 1);
      calMois = `${n.getFullYear()}-${String(n.getMonth() + 1).padStart(2, '0')}`;
      return vueCalendrier(S.programme(location.hash.split('/')[2]));
    }
    case 'cal-jour': return calToucherJour(S.programme(location.hash.split('/')[2]), d.date);
    case 'cal-appliquer': {
      const pr = S.programme(d.id);
      S.appliquerPlan(pr);
      calMode = null;
      toast('Dates appliquées aux splits');
      return aller(`#/p/${pr.id}`);
    }
    case 'mensurations': return aller('#/corps');
    case 'onglet-sante': return aller(d.o === 'mesures' ? '#/corps' : `#/sante/${d.o}`);
    case 'commencer-releve': return commencerReleve(d.quand);
    case 'mesurer-bloc': { const r = S.releveEnCours(); return r && mesurerBloc(r, r.blocs.find((b) => b.date === d.date && b.moment === d.moment)); }
    case 'prolonger-releve': { const r = S.releve(d.id); if (S.prolongerReleve(r)) toast('Relevé prolongé d\'un jour'); return vueTension(); }
    case 'terminer-releve': { const r = S.releve(d.id); S.terminerReleve(r); toast('Relevé terminé, incomplet'); return location.hash.startsWith('#/sante/releve/') ? vueReleve(r) : vueTension(); }
    case 'supprimer-releve': { if (!confirmerDeux(el)) return toast('Touche encore pour supprimer le relevé et ses mesures'); S.supprimerReleve(d.id); toast('Relevé supprimé'); return aller('#/sante/tension'); }
    case 'releve': return aller(`#/sante/releve/${d.id}`);
    case 'mesure-isolee': return fenetreAvantMesure('Mesure isolée : hors protocole, elle ne comptera pas dans les moyennes.', (contexte) => fenetreTension(null, null, { contexte, isolee: true }));
    case 'isolees-toutes': { isoleesToutes = !isoleesToutes; const y = window.scrollY; vueTension(); return window.scrollTo(0, y); }
    case 'pdf-releves': return fenetrePdfReleves();
    case 'pdf-releve': return partagerPdf('Relevé tension', () => D.pdfReleves([d.id], { isolees: false }));
    case 'texte-releve': return partagerFichier(`${aaaammjj()} - Relevé tension.txt`, texteReleveTension(S.releve(d.id)));
    case 'tension': return fenetreTension(S.sante().tension.find((m) => m.id === d.id));
    case 'pdf-blessure': { const bl = S.blessure(d.id); return partagerPdf(`Suivi ${bl.nom}`, () => D.pdfBlessure(bl)); }
    case 'pdf-mesures': return partagerPdf('Mensurations', () => D.pdfMensurations());
    case 'pdf-bilan': { const pr = S.programme(d.id); return partagerPdf(`Bilan ${pr.nom}`, () => D.pdfBilan(pr)); }
    case 'pdf-structure': { const pr = S.programme(d.id); return partagerPdf(`Programme ${pr.nom}`, () => D.pdfStructure(pr)); }
    case 'nouveau-suivi': return fenetreBlessure(null);
    case 'blessure': return aller(`#/blessure/${d.id}`);
    case 'point-blessure': return fenetrePointBlessure(S.blessure(d.id), null);
    case 'editer-point': { const b = S.blessure(d.id); return fenetrePointBlessure(b, b.points.find((x) => x.id === d.point)); }
    case 'modifier-blessure': return fenetreBlessure(S.blessure(d.id));
    case 'terminer-blessure': { const b = S.blessure(d.id); b.fin = aujourdhui(); S.enregistrer(); toast('Suivi terminé : bonne nouvelle !'); return vueBlessure(b); }
    case 'rouvrir-blessure': { const b = S.blessure(d.id); delete b.fin; S.enregistrer(); toast('Suivi rouvert'); return vueBlessure(b); }
    case 'supprimer-blessure':
      if (confirmerDeux(el)) { S.supprimerBlessure(d.id); toast('Suivi supprimé'); aller('#/sante/blessures'); }
      return;
    case 'nouvelle-mesure': return fenetreMesure(null);
    case 'mesure': return fenetreMesure(S.corps().mesures.find((m) => m.id === d.id));
    case 'points-corps': return fenetrePoints();
    case 'taille': return fenetreTaille();
    case 'repere': return fenetreRepere(d.r);
    case 'point-corps': return fenetrePointCorps(S.corps().points.find((x) => x.id === d.id));
    case 'programme': retourConfig = d.depuis === 'gestion' ? 'gestion' : retourConfig; return aller(`#/programme/${d.id}`);
    case 'split': return aller(`#/split/${d.programme}/${d.split}`);
    case 'nouveau-programme':
      return fenetreNom('Nouveau programme', '', 'Il démarre en préparation : tu le construis pendant le programme en cours, puis tu le démarres le jour J.', (n) => {
        const np = S.creerProgramme(n); fermer(); retourConfig = 'gestion'; aller(`#/programme/${np.id}`);
      });
    case 'renommer-programme': {
      const pr = S.programme(d.id);
      return fenetreNom('Programme', pr.nom, '', (n) => { pr.nom = n; S.enregistrer(); fermer(); vueProgramme(pr); });
    }
    case 'basculer': return fenetreBascule(S.programme(d.id));
    case 'rouvrir': S.rouvrir(S.programme(d.id)); return vueProgramme(S.programme(d.id));
    case 'supprimer-programme':
      if (S.seanceEnCours()?.programmeId === d.id) return toast("Termine d'abord la séance en cours");
      if (confirmerDeux(el)) { S.supprimerProgramme(d.id); toast('Programme supprimé'); aller('#/programmes'); }
      return;
    case 'nouveau-split': {
      const pr = S.programme(d.programme);
      return fenetreNom('Nouveau split', '', '', (n, fd) => {
        const sp = S.creerSplit(pr, n, fd.get('couleur')); fermer(); aller(`#/split/${pr.id}/${sp.id}`);
      }, choixCouleurSplit(S.couleurLibre(pr)));
    }
    case 'renommer-split': {
      const pr = S.programme(d.programme);
      const sp = pr.splits.find((x) => x.id === d.split);
      return fenetreNom('Split', sp.nom, '', (n, fd) => { sp.nom = n; sp.couleur = fd.get('couleur'); S.enregistrer(); fermer(); vueSplit(pr, sp); }, choixCouleurSplit(sp.couleur));
    }
    case 'supprimer-split': {
      const pr = S.programme(d.programme);
      if (confirmerDeux(el)) { S.supprimerSplit(pr, d.split); toast('Split supprimé'); aller(`#/programme/${pr.id}`); }
      return;
    }
    case 'modele-exo':
    case 'modele-repos':
    case 'modele-enchainer':
    case 'modele-ajouter': {
      const pr = S.programme(d.programme);
      const sp = pr.splits.find((x) => x.id === d.split);
      const bl = d.bloc ? sp.blocs.find((x) => x.id === d.bloc) : null;
      const cx = cxSplit(pr, sp);
      if (d.action === 'modele-exo') return fenetreModeleExo(cx, bl, bl.exos.find((x) => x.id === d.exo));
      if (d.action === 'modele-repos') return fenetreModeleRepos(cx, bl);
      if (d.action === 'modele-enchainer') return ajouterAuModele(cx, bl);
      return ajouterAuModele(cx, null);
    }
    case 'vers-idee': {
      const pr = S.programme(d.programme);
      const sp = pr.splits.find((x) => x.id === d.split);
      return fenetreVersIdee(sp.blocs.find((x) => x.id === d.bloc));
    }
    case 'idees': return aller('#/idees');
    case 'nutrition': return aller('#/nutrition');
    case 'nutriment': return aller(`#/nutriment/${d.id}`);
    case 'filtre-nutrition': filtreNutrition.famille = d.f; return vueNutrition();
    case 'routine': return aller('#/nutrition/routine');
    case 'ajout-aliment': return fenetreChoixAliment((c) => fenetreElement(c));
    case 'nouvel-assemblage': return fenetreNomAssemblage(null);
    case 'nouveau-complement': return fenetreComplement(null);
    case 'nouvel-aliment-perso': return fenetrePerso(null);
    case 'element-routine': { const e = S.nutrition().routine.find((x) => x.id === d.id); return e && fenetreElement(null, e); }
    case 'comparer-routine': { comparerVersion = d.d || null; const y = window.scrollY; vueRoutine(); return window.scrollTo(0, y); }
    case 'assemblage': return aller(`#/nutrition/assemblage/${d.id}`);
    case 'complement': return fenetreComplement(S.nutrition().complements.find((x) => x.id === d.id));
    case 'essai': return R.chargerBase().then(() => fenetreElement({ type: d.type, ref: d.ref }));
    case 'source-routine': {
      // « Où le trouver » : on cherche l'aliment dans la table, tu choisis la bonne entrée ; la portion suit.
      const g = grammesPortion(d.portion);
      const q = d.q.replace(/\s*\(.*\)$/, '').trim();
      return fenetreChoixAliment((x) => fenetreElement({ ...x, g }), { titre: `Essayer : ${d.q}`, assemblages: false, q });
    }
    case 'aliment': return R.chargerBase().then(() => fenetreAliment(d.ref));
    case 'riches-tout': { richesFiltre = d.v; return rafraichirNutrition(); }
    case 'ingredient': { const a = S.nutrition().assemblages.find((x) => x.id === d.id); return fenetreChoixAliment((c) => { a.ingredients.push({ ...c, g: 50 }); S.enregistrerAssemblage(a); fenetreIngredient(a, a.ingredients.length - 1); vueAssemblage(a.id); }, { titre: 'Ajouter un ingrédient', assemblages: false }); }
    case 'ingredient-modifier': { const a = S.nutrition().assemblages.find((x) => x.id === d.id); return fenetreIngredient(a, Number(d.i)); }
    case 'renommer-assemblage': return fenetreNomAssemblage(S.nutrition().assemblages.find((x) => x.id === d.id));
    case 'assemblage-routine': return fenetreElement({ type: 'assemblage', ref: d.id });
    case 'supprimer-assemblage': { if (!confirmerDeux(el)) return toast('Touche encore pour supprimer l\'assemblage'); S.supprimerAssemblage(d.id); toast('Assemblage supprimé'); return aller('#/nutrition/routine'); }
    case 'ouvrir-idee': return aller(`#/idee/${d.id}`);
    case 'nouvelle-idee': return nouvelleIdee();
    case 'nouvelle-note': return fenetreNote(null);
    case 'editer-note': return fenetreNote(S.noteExo(d.id));
    case 'categories-idees': return fenetreCategories();
    case 'filtre-idees': filtreIdees.cat = d.cat; return vueIdees();
    case 'infos-idee': return fenetreInfosIdee(S.idee(d.id));
    case 'renommer-idee': {
      const idee = S.idee(d.id);
      return fenetreNom('Nom de l\'exo', nomIdee(idee), 'Vide = les noms des exercices, reliés par « + ».', (n) => { idee.nom = n; S.enregistrer(); fermer(); vueIdee(idee); });
    }
    case 'idee-exo':
    case 'idee-repos':
    case 'idee-enchainer': {
      const idee = S.idee(d.id);
      const cx = cxIdee(idee);
      if (d.action === 'idee-exo') return fenetreModeleExo(cx, idee, idee.exos.find((x) => x.id === d.exo));
      if (d.action === 'idee-repos') return fenetreModeleRepos(cx, idee);
      return ajouterAuModele(cx, idee);
    }
    case 'supprimer-idee':
      if (confirmerDeux(el)) { S.supprimerIdee(d.id); toast('Exo supprimé'); aller('#/idees'); }
      return;
    case 'supprimer-seance':
      if (confirmerDeux(el)) { const pid = S.seance(d.id)?.programmeId; S.supprimerSeance(d.id); aller(pid ? `#/p/${pid}` : '#/'); toast('Séance supprimée'); }
      return;
    case 'ouvrir':
      if (s) {
        if (s.splitId === d.split) return aller('#/seance');
        return toast(s.debut ? "Termine d'abord la séance en cours" : `${s.nom} est déjà ouverte : ferme-la d'abord`);
      }
      S.ouvrir(S.programmeEnCours().id, d.split);
      return aller('#/seance');
    case 'lancer': S.lancer(s); return vueSeance();
    case 'pause-seance': (s.pauses ||= []).push({ de: Date.now(), a: null }); S.enregistrer(); toast('Séance en pause : le temps ne compte plus'); return vueSeance();
    case 'reprendre-seance': reprendreSiPause(s); S.enregistrer(); return vueSeance();
    case 'reprendre-serie': {
      const { e } = trouver(s, d.bloc, d.exo);
      delete e.series[+d.i].saute;
      majFinBloc(s, s.blocs.find((x) => x.id === d.bloc)); S.enregistrer();
      return vueSeance();
    }
    case 'terminer-exo': {
      const bl = s.blocs.find((x) => x.id === d.bloc);
      const fin = () => {
        reprendreSiPause(s);
        actifs(bl).forEach((e) => e.series.forEach((x) => { if (!x.fait) x.saute = true; }));
        s.dernierBloc = bl.id; bl.replie = true;
        majFinBloc(s, bl); S.enregistrer(); vueSeance();
      };
      if (!s.debut) return fenetreDemarrage(s, fin);
      return fin();
    }
    case 'reprendre-exo': {
      const bl = s.blocs.find((x) => x.id === d.bloc);
      actifs(bl).forEach((e) => e.series.forEach((x) => { delete x.saute; }));
      majFinBloc(s, bl); S.enregistrer();
      return vueSeance();
    }
    case 'veille': {
      const r = S.get().reglages;
      r.antiVeille = !r.antiVeille;
      S.enregistrer();
      if (r.antiVeille && !('wakeLock' in navigator)) toast("Ce navigateur ne peut pas garder l'écran allumé");
      else toast(r.antiVeille ? 'Écran gardé allumé' : 'Mise en veille normale');
      return vueSeance();
    }
    case 'menu-seance': return fenetreMenuSeance(s);
    case 'plier': {
      const b = s.blocs.find((x) => x.id === d.bloc);
      b.replie = !b.replie;
      S.enregistrer();
      return vueSeance();
    }
    case 'cocher': {
      const { e } = trouver(s, d.bloc, d.exo);
      const v = e.series[+d.i];
      if (!v.fait && serieIncomplete(e, v)) return fenetreSerie(s, d.bloc, d.exo, +d.i);
      if (!v.fait && !s.debut) return fenetreDemarrage(s, () => { v.fait = true; v.faitA = Date.now(); s.dernierBloc = d.bloc; majFinBloc(s, s.blocs.find((x) => x.id === d.bloc)); S.enregistrer(); vueSeance(); });
      v.fait = !v.fait;
      if (v.fait) { v.faitA = Date.now(); s.dernierBloc = d.bloc; if (!s.debut) S.lancer(s); reprendreSiPause(s); } else delete v.faitA;
      majFinBloc(s, s.blocs.find((x) => x.id === d.bloc));
      S.enregistrer();
      return vueSeance();
    }
    case 'editer-serie': return fenetreSerie(s, d.bloc, d.exo, +d.i);
    case 'liens-exo': return ouvrirLiens(trouver(s, d.bloc, d.exo).e);
    case 'duree-bloc': return fenetreDureeBloc(s, s.blocs.find((x) => x.id === d.bloc));
    case 'editer-exo': return fenetreExo(s, d.bloc, d.exo);
    case 'ajouter-serie': {
      const b = s.blocs.find((x) => x.id === d.bloc);
      actifs(b).forEach((e) => {
        const der = e.series[e.series.length - 1] || {};
        e.series.push({ prevu: null, kg: der.kg, reps: der.reps, sec: der.sec, min: der.min, lest: der.lest || 0, paliers: (der.paliers || []).map((x) => ({ ...x })), fait: false });
      });
      majFinBloc(s, b);
      S.enregistrer();
      return vueSeance();
    }
    case 'retirer-serie': {
      // Retire la dernière série non faite ; sinon la dernière tout court.
      const b = s.blocs.find((x) => x.id === d.bloc);
      let retire = false;
      actifs(b).forEach((e) => {
        if (!e.series.length) return;
        const i = e.series.map((x) => x.fait).lastIndexOf(false);
        e.series.splice(i >= 0 ? i : e.series.length - 1, 1);
        retire = true;
      });
      if (retire) { majFinBloc(s, b); S.enregistrer(); vueSeance(); toast('Série retirée'); }
      return;
    }
    case 'ajouter-exo': return fenetreAjout(s);
    case 'affluence': S.noterAffluence(s, d.m, Number(d.n)); affluenceOuverte.delete(d.m); return vueSeance();
    case 'affluence-ouvrir': affluenceOuverte.add(d.m); return vueSeance();
    case 'affluence-heure': return fenetreHeureAffluence(s, d.m);
    case 'affluence-point': return fenetrePointAffluence(s, null);
    case 'affluence-point-modifier': return fenetrePointAffluence(s, d.id);
    case 'affluence-effacer': S.effacerAffluence(s, d.m); affluenceOuverte.delete(d.m); toast('Affluence effacée'); return vueSeance();
    case 'terminer': return fenetreFin(s);
    case 'annuler-edition': { const pid = s.programmeId, id = s.id; S.annulerEdition(s); toast('Modifications annulées'); void pid; return aller(`#/recap/${id}`); }
  }
});

flottant.addEventListener('click', (ev) => {
  if (ev.target.closest('[data-action="chrono-reset"]')) return remettreChrono();
  if (ev.target.closest('[data-action="chrono"]')) basculerChrono();
});

document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') { gererVeille(); tic(); } });
window.addEventListener('hashchange', route);
document.addEventListener('keydown', (ev) => { if (ev.key === 'Escape' && !couche.hidden) fermer(); });

appliquerCouleur();
G.activerBulles();
suivreZoneVisible();
// Mesures d'avant les relevés : rangées une fois pour toutes (relevés complets ou mesures isolées).
S.migrerReleves();
route();
setInterval(tic, 250);

if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
