#!/usr/bin/env python3
"""Construit data/aliments.json, la base d'aliments embarquée dans l'appli (nutrition).

Sources (fichiers bruts hors dépôt, chemins en arguments) :
  - Ciqual 2025, Anses (base : 3 484 aliments, noms français) — Excel + XML des noms anglais
  - BLS 4.0, Max Rubner-Institut (2025) — biotine (B8) pour combler Ciqual
  - USDA FoodData Central SR Legacy (2018) — choline totale
  - USDA Choline Release 2 (2008) — choline, en secours

Les valeurs étrangères ne font que combler une valeur absente de Ciqual ; l'aliment rapproché
(par les noms anglais) est noté pour être affiché à côté de la valeur.

Usage : build_aliments.py CIQUAL.xlsx CIQUAL_ALIM.xml BLS.xlsx SR_LEGACY.json CHOLINE_DIR SORTIE.json
"""
import json, math, re, sys, unicodedata, warnings, xml.etree.ElementTree as ET
from collections import Counter

import openpyxl

warnings.filterwarnings('ignore')
CIQ, CIQ_XML, BLS, SR, CHOL_DIR, SORTIE = sys.argv[1:7]

# Ordre des valeurs dans le fichier (une valeur par clé, pour 100 g).
CLES = ['kcal', 'proteines', 'glucides', 'lipides', 'fibres', 'ala', 'epa', 'dha', 'la',
        'a', 'retinol', 'd', 'e', 'k', 'b1', 'b2', 'b3', 'b5', 'b6', 'b8', 'b9', 'b12', 'c',
        'ca', 'mg', 'k-min', 'p', 'fe', 'zn', 'i', 'se', 'cu', 'na', 'choline',
        'sucres', 'ags', 'agmi', 'agpi', 'cholesterol', 'sel', 'alcool']

# Colonne Ciqual (début du libellé) → clé.
COL = {
    'Energie,\nRèglement\nUE N°\n1169\n2011 (kcal': 'kcal',
    'Protéines,\nN x\nfacteur de\nJones': 'proteines',
    'Glucides\n(g': 'glucides', 'Lipides\n(g': 'lipides', 'Fibres\nalimentaires': 'fibres',
    'AG 18:3': 'ala', 'AG 20:5': 'epa', 'AG 22:6': 'dha', 'AG 18:2': 'la',
    'Activité\nvitaminique\nA': 'a', 'Rétinol': 'retinol', 'Vitamine\nD (µg': 'd',
    'Vitamine\nE (mg': 'e', 'Alpha-tocophérol': 'e_alpha', 'Vitamine\nK1': 'k', 'Vitamine\nB1': 'b1', 'Vitamine\nB2': 'b2',
    'Vitamine\nB3': 'b3', 'Vitamine B5': 'b5', 'Vitamine\nB6': 'b6',
    'Vitamine B9 ou\nFolates totaux,\néquivalents': 'b9', 'Vitamine\nB12': 'b12', 'Vitamine\nC': 'c',
    'Calcium': 'ca', 'Magnésium': 'mg', 'Potassium': 'k-min', 'Phosphore': 'p', 'Fer (mg': 'fe',
    'Zinc': 'zn', 'Iode': 'i', 'Sélénium': 'se', 'Cuivre': 'cu', 'Sodium': 'na',
    # Équilibre : sucres, graisses par famille, cholestérol, sel, alcool (pour la part d'énergie).
    'Sucres\n(g': 'sucres', 'AG\nsaturés': 'ags', 'AG\nmonoinsaturés': 'agmi', 'AG\npolyinsaturés': 'agpi',
    'Cholestérol': 'cholesterol', 'Sel\nchlorure': 'sel', 'Alcool\n': 'alcool',
}


def nombre(v):
    """'12,3' → 12.3 ; '-' → None (absent) ; 'traces' et '< x' → 0 (sous le seuil)."""
    if v is None:
        return None
    if isinstance(v, (int, float)):
        return float(v)
    v = v.strip()
    if v in ('-', ''):
        return None
    if v == 'traces' or v.startswith('<'):
        return 0.0
    try:
        return float(v.replace(',', '.'))
    except ValueError:
        return None


def arrondi(x):
    if x is None:
        return None
    if x == 0:
        return 0
    n = 3 - int(math.floor(math.log10(abs(x)))) - 1
    r = round(x, max(0, n))
    return int(r) if r == int(r) else r


# --- Ciqual ------------------------------------------------------------------------------
wb = openpyxl.load_workbook(CIQ, read_only=True)
ws = wb.active
rows = ws.iter_rows(values_only=True)
entete = next(rows)
idx = {}
for i, h in enumerate(entete):
    for debut, cle in COL.items():
        if h and str(h).startswith(debut) and cle not in idx:
            idx[cle] = i
manque = [c for c in COL.values() if c not in idx]  # noqa
assert not manque, manque
aliments = {}
for r in rows:
    code = str(r[6]).strip()
    aliments[code] = {
        'code': code, 'nom': str(r[7]).strip().replace('\n', ' '), 'grp': str(r[0]).strip().zfill(2), 'ssgrp': str(r[1]).strip().zfill(4),
        'v': {cle: nombre(r[i]) for cle, i in idx.items()},
    }
    v = aliments[code]['v']
    if v.get('e') is None:  # vitamine E : à défaut, l'alpha-tocophérol
        v['e'] = v.get('e_alpha')
    v.pop('e_alpha', None)
    if v.get('sel') is None and v.get('na') is not None:  # sel = sodium × 2,5
        v['sel'] = v['na'] * 2.5 / 1000
for a in ET.parse(CIQ_XML).getroot():
    code = a.findtext('alim_code').strip()
    if code in aliments:
        aliments[code]['eng'] = (a.findtext('alim_nom_eng') or '').strip()

# --- Rapprochement par les noms anglais -----------------------------------------------------
VIDES = {'and', 'or', 'with', 'without', 'of', 'in', 'the', 'a', 'for', 'to', 'from', 'type', 'food', 'average', 'prepacked',
         'ns', 'nfs', 'plain', 'peel', 'skin', 'whole', 'not', 'fortified', 'unfortified', 'extra', 'virgin', 'regular', 'commercial'}
ETATS = {'raw', 'cooked', 'boiled', 'dried', 'roasted', 'fried', 'canned', 'frozen', 'baked', 'steamed', 'grilled', 'toasted', 'powder', 'ground', 'fresh'}
# Mots de forme : un candidat qui en porte un absent de la requête est une autre chose (boisson d'amande ≠ amande).
FORMES = {'brittle', 'nougat', 'marzipan', 'praline', 'chip', 'snack', 'fry', 'frie', 'pasta', 'noodle', 'dumpling', 'schupfnudeln', 'pesto', 'drink', 'beverage', 'oil', 'cake', 'soup', 'spread', 'sausage', 'biscuit', 'cookie', 'juice', 'sauce', 'bar', 'flour',
          'butter', 'cream', 'liqueur', 'milk', 'stew', 'dish', 'salad', 'sandwich', 'pie', 'tart', 'pastry', 'bread', 'paste',
          'nectar', 'roe', 'liver', 'heart', 'kidney', 'palm', 'syrup', 'jam', 'candy', 'chocolate', 'cereal', 'flake', 'puree', 'dessert'}
SYNONYMES = {'soymilk': 'soy drink', 'filbert': 'hazelnut', 'garbanzo': 'chickpea', 'ground': 'powder', 'linseed': 'flaxseed', 'flax': 'flaxseed'}
ESPECES = {'beef', 'veal', 'pork', 'chicken', 'turkey', 'lamb', 'mutton', 'duck', 'goose', 'rabbit', 'horse', 'salmon', 'trout', 'tuna', 'cod'}
SECS = {'0203', '0205', '0301', '0304'}  # légumineuses, oléagineux, céréales, farines : « sec » = « cru »
PHRASES = [r'no added salt', r'without (added )?salt', r'with salt( added)?', r'unsalted', r'salt added', r'\(average\)', r'average food']


def mots(t):
    t = unicodedata.normalize('NFKD', t.lower()).encode('ascii', 'ignore').decode()
    for ph in PHRASES:
        t = re.sub(ph, ' ', t)
    for a, b in SYNONYMES.items():
        t = re.sub(rf'\b{a}s?\b', b, t)
    out = []
    for m in re.findall(r'[a-z]+', t):
        if m in VIDES or len(m) < 2:
            continue
        if len(m) > 3 and m.endswith('ies'):
            m = m[:-3] + 'y'
        elif len(m) > 4 and m.endswith('oes'):
            m = m[:-2]
        elif len(m) > 3 and m.endswith('s') and not m.endswith('ss'):
            m = m[:-1]
        out.append(m)
    return out


class Index:
    def __init__(self, noms):
        self.noms = noms
        self.toks = [set(mots(n)) for n in noms]
        df = Counter(t for s in self.toks for t in s)
        N = len(noms)
        self.idf = {t: math.log(N / c) for t, c in df.items()}
        self.par = {}
        for i, s in enumerate(self.toks):
            for t in s:
                self.par.setdefault(t, []).append(i)

    def meilleur(self, nom, sec=False):
        lst = mots(nom)
        if sec:
            lst = ['raw' if m == 'dried' else m for m in lst]
        if not lst:
            return None, 0
        tete, q = lst[0], set(lst)
        w = lambda s: sum(self.idf.get(t, 3) for t in s) or 1
        best, score = None, 0
        for i in self.par.get(tete, []):  # la tête (premier mot) doit être présente
            s = self.toks[i]
            inter = q & s
            if sec:
                s = {'raw' if m == 'dried' else m for m in s}
                inter = q & s
            if (q & ESPECES) ^ (s & ESPECES):  # l'espèce doit concorder
                continue
            if 'potato' in s and ('sweet' in s) != ('sweet' in q):  # pomme de terre ≠ patate douce
                continue
            rec = w(inter) / w(q)
            if rec < 0.75:  # l'essentiel de la requête doit se retrouver (cœur de bœuf ≠ cœur de dinde)
                continue
            sc = 0.5 * rec + 0.5 * w(inter) / w(s)
            if (s - q) & FORMES:
                sc *= 0.3
            eq, es = q & ETATS, s & ETATS
            if eq and es and not (eq & es):
                sc *= 0.7
            if sc > score or (sc == score and best is not None and len(s) < len(self.toks[best])):
                best, score = i, sc
        return best, score


SEUIL = 0.6

# BLS : biotine
wb = openpyxl.load_workbook(BLS, read_only=True)
ws = wb.active
rows = ws.iter_rows(values_only=True)
h = list(next(rows))
ib, ine = h.index('BIOT Biotin [µg/100g]'), h.index('Food name')
bls = [(r[ine], nombre(r[ib]) if not (isinstance(r[ib], str) and 'LOQ' in r[ib]) else 0.0) for r in rows if r[ine]]
ix_bls = Index([n for n, _ in bls])

# SR Legacy : choline totale ; base spéciale en secours
sr = json.load(open(SR))
sr = [x for x in sr[list(sr)[0]] if x]
chol = []
for x in sr:
    for n in x.get('foodNutrients') or []:
        if n and ((n.get('nutrient') or {}).get('name') or '').startswith('Choline, total') and n.get('amount') is not None:
            chol.append((x['description'], float(n['amount'])))
            break
noms_ch = {}
for l in open(f'{CHOL_DIR}/FOOD_DES.txt', encoding='latin-1'):
    p = l.strip().split('^')
    noms_ch[p[0].strip('~')] = p[2].strip('~')
for l in open(f'{CHOL_DIR}/NUT_DATA.txt', encoding='latin-1'):
    p = l.strip().split('^')
    if p[1].strip('~') == '421':
        nm = noms_ch.get(p[0].strip('~'))
        if nm and not any(nm == c[0] for c in chol):
            chol.append((nm, float(p[2])))
ix_ch = Index([n for n, _ in chol])

stats = Counter()
for a in aliments.values():
    eng = a.get('eng') or ''
    a['src'] = {}
    if a['v'].get('b8') is None:
        i, sc = ix_bls.meilleur(eng, a['ssgrp'] in SECS)
        if i is not None and sc >= SEUIL and bls[i][1] is not None:
            a['v']['b8'] = bls[i][1]
            a['src']['b8'] = f'BLS · {bls[i][0]}'
            stats['b8'] += 1
    if a['v'].get('choline') is None:
        i, sc = ix_ch.meilleur(eng, a['ssgrp'] in SECS)
        if i is not None and sc >= SEUIL:
            a['v']['choline'] = chol[i][1]
            a['src']['choline'] = f'USDA · {chol[i][0]}'
            stats['choline'] += 1

# --- Sortie compacte ------------------------------------------------------------------------
sortie = {
    'version': 'Ciqual 2025 + BLS 4.0 + USDA SR Legacy 2018',
    'cles': CLES,
    'aliments': [[a['code'], a['nom'], a['grp'], [arrondi(a['v'].get(c)) for c in CLES], a['src'] or 0]
                 for a in sorted(aliments.values(), key=lambda x: x['nom'])],
}
json.dump(sortie, open(SORTIE, 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(aliments), 'aliments ;', dict(stats))
