/* ============================================================
   Devis — modèle partagé "avis chiffré" du livre blanc augmenté.
   Source unique : formules du classeur Simulateur_rentabilite_Ete_Indien.xlsx
   (onglets Hypotheses / Proj_* / Synthese). Toutes les valeurs sont des
   HYPOTHÈSES ILLUSTRATIVES, jamais des données réelles d'Été Indien.
   Partage inter-pages : query string (?org=80&...) > localStorage > défauts.
   ============================================================ */
window.Devis = (function () {
  "use strict";

  var PARAMS = [
    ['org', 'Organismes contactés / mois', 80, 'number', 0],
    ['verif', 'Part avec contact vérifié', 0.70, 'number', 0],
    ['reponse', 'Taux de réponse', 0.08, 'number', 0],
    ['rdv', 'Taux de rendez-vous', 0.50, 'number', 0],
    ['qual', 'Part de RDV qualifiés', 0.60, 'number', 0],
    ['conv', 'Conversion RDV qualifié → contrat', 0.20, 'number', 0],
    ['delai', 'Délai RDV qualifié → signature (mois)', 4, 'number', 0],
    ['montee', 'Montée en charge (mois)', 3, 'number', 1],
    ['panier', 'Panier annuel moyen / contrat (€ HT)', 12000, 'number', 0],
    ['marge', 'Taux de marge brute', 0.35, 'number', 0],
    ['duree', 'Durée moyenne de la relation (ans)', 2, 'number', 0],
    ['outils', 'Outils et données (€/mois)', 900, 'number', 0],
    ['cvar', 'Coût variable / organisme contacté (€)', 1.5, 'number', 0],
    ['heures', 'Temps interne (heures/mois)', 60, 'number', 0],
    ['coutH', 'Coût horaire chargé (€/h)', 45, 'number', 0],
    ['autres', 'Autres coûts (€/mois)', 300, 'number', 0],
    ['setup', 'Mise en place initiale, mois 1 (€)', 6000, 'number', 0]
  ];

  var SCENARIOS = {
    prudent:   { org: 40,  verif: .60, reponse: .04, rdv: .40, qual: .50, conv: .10, delai: 6, montee: 4, panier: 8000,  marge: .25, duree: 1.5, outils: 500,  cvar: 2,   heures: 40, coutH: 45, autres: 200, setup: 6000 },
    central:   { org: 80,  verif: .70, reponse: .08, rdv: .50, qual: .60, conv: .20, delai: 4, montee: 3, panier: 12000, marge: .35, duree: 2,   outils: 900,  cvar: 1.5, heures: 60, coutH: 45, autres: 300, setup: 6000 },
    ambitieux: { org: 150, verif: .80, reponse: .12, rdv: .60, qual: .70, conv: .30, delai: 3, montee: 2, panier: 15000, marge: .45, duree: 3,   outils: 1500, cvar: 1,   heures: 80, coutH: 45, autres: 500, setup: 8000 }
  };

  var LS_KEY = 'lppp-devis-eteindien';

  function defaults() {
    var o = {};
    PARAMS.forEach(function (p) { o[p[0]] = p[2]; });
    return o;
  }

  function load() {
    var h = defaults();
    try {
      var saved = JSON.parse(localStorage.getItem(LS_KEY) || 'null');
      if (saved) Object.keys(h).forEach(function (k) { if (typeof saved[k] === 'number') h[k] = saved[k]; });
    } catch (e) {}
    var q = new URLSearchParams(location.search);
    PARAMS.forEach(function (p) {
      var v = parseFloat(q.get(p[0]));
      if (!isNaN(v)) h[p[0]] = v;
    });
    return h;
  }

  function save(h) {
    try { localStorage.setItem(LS_KEY, JSON.stringify(h)); } catch (e) {}
  }

  function toQuery(h) {
    return Object.keys(h).map(function (k) { return k + '=' + encodeURIComponent(h[k]); }).join('&');
  }

  /* Formules identiques au classeur (Proj_* lignes 4..15 + Synthese) */
  function compute(h) {
    var rows = [], cumC = 0, cumR = 0, firstPos = null;
    for (var m = 1; m <= 12; m++) {
      var f = Math.min(1, m / Math.max(1, h.montee));
      var c = h.org * f, d = c * h.verif, e = d * h.reponse, rdv = e * h.rdv, g = rdv * h.qual;
      var de = Math.round(h.delai);
      var contrats = (m > de && rows[m - 1 - de]) ? rows[m - 1 - de].g * h.conv : 0;
      cumC += contrats;
      var ca = cumC * h.panier / 12, mg = ca * h.marge;
      var couts = h.outils + h.cvar * c + h.heures * h.coutH + h.autres + (m === 1 ? h.setup : 0);
      var res = mg - couts; cumR += res;
      if (cumR >= 0 && firstPos === null) firstPos = m;
      rows.push({ m: m, contactes: c, verifies: d, reponses: e, rdvs: rdv, g: g, contrats: contrats, actifs: cumC, ca: ca, marge: mg, couts: couts, resultat: res, cumule: cumR });
    }
    var sum = function (k) { return rows.reduce(function (s, r) { return s + r[k]; }, 0); };
    var rdvQ = sum('g'), contrats = sum('contrats'), ca = sum('ca'), mg = sum('marge'), couts = sum('couts'), res = sum('resultat');
    var ltv = h.panier * h.marge * h.duree;
    var cac = contrats ? couts / contrats : null;
    return {
      rows: rows,
      rdvQual12: rdvQ, contrats12: contrats, ca12: ca, marge12: mg, couts12: couts, resultat12: res,
      coutParRdv: rdvQ ? couts / rdvQ : null,
      cac: cac, ltv: ltv,
      ratioLtvCac: (cac && ltv) ? ltv / cac : null,
      pointMort: ltv ? couts / ltv : null,
      moisPositif: firstPos === null ? 'non atteint sur 12 mois' : firstPos,
      sensibilites: [
        ['Panier −20 %', couts / (h.panier * 0.8 * h.marge * h.duree)],
        ['Panier +20 %', couts / (h.panier * 1.2 * h.marge * h.duree)],
        ['Marge −5 pts', couts / (h.panier * (h.marge - 0.05) * h.duree)],
        ['Durée = 1 an', couts / (h.panier * h.marge * 1)]
      ]
    };
  }

  function fmt(n, digits) {
    if (n === null || n === undefined || isNaN(n)) return 'n.d.';
    return Number(n).toLocaleString('fr-FR', { maximumFractionDigits: digits === undefined ? 2 : digits });
  }
  function eur(n) { return fmt(n, 0) + ' €'; }

  /* Rendu du résumé "avis chiffré" dans tout conteneur [data-devis-summary] */
  function renderSummary(el, h, r) {
    el.innerHTML =
      '<div class="tiles">' +
      '<div class="tile"><strong>' + eur(r.couts12) + '</strong><span>coût total de la prestation (12 mois, mise en place incluse) — <em>devis</em></span></div>' +
      '<div class="tile"><strong>' + eur(r.ca12) + '</strong><span>CA attendu HT (contrats actifs × panier / 12)</span></div>' +
      '<div class="tile"><strong>' + fmt(r.contrats12) + '</strong><span>contrats signés attendus / 12 mois</span></div>' +
      '<div class="tile"><strong>' + eur(r.marge12) + '</strong><span>marge brute</span></div>' +
      '<div class="tile"><strong>' + eur(r.resultat12) + '</strong><span>résultat 12 mois</span></div>' +
      '<div class="tile"><strong>' + fmt(r.pointMort) + '</strong><span>contrats pour amortir (point mort)</span></div>' +
      '<div class="tile"><strong>' + eur(r.cac) + '</strong><span>coût d’acquisition / contrat (CAC)</span></div>' +
      '<div class="tile"><strong>' + eur(r.ltv) + '</strong><span>valeur vie client (LTV = panier × marge × durée)</span></div>' +
      '<div class="tile"><strong>' + fmt(r.ratioLtvCac) + '</strong><span>ratio LTV / CAC</span></div>' +
      '<div class="tile"><strong>' + r.moisPositif + '</strong><span>mois où le cumul devient ≥ 0</span></div>' +
      '</div>' +
      '<p><small>Estimé à partir des hypothèses courantes (' + toQuery(h).slice(0, 80) + '…). Hypothèses illustratives — non des données réelles d’Été Indien. Détail et édition : <a href="devis.html?' + toQuery(h) + '">page Devis</a>.</small></p>';
  }

  /* Barre transversale "kit infographies" injectée dans les pages infographie */
  var KIT = [
    ['devis.html', 'Devis (avis chiffré)'],
    ['02_revenue_gap_calculator.html', '02 — Revenue gap'],
    ['03_chiffres_cles.html', '03 — Chiffres clés'],
    ['04_dashboard_strategique.html', '04 — Dashboard'],
    ['07_reverse_waterfall_native.html', '07 — Waterfall'],
    ['08_radar_positionnement.html', '08 — Radar'],
    ['livre-blanc.html', 'Livre blanc']
  ];
  function injectKit() {
    var h = load(), r = compute(h), q = toQuery(h);
    var bar = document.createElement('nav');
    bar.setAttribute('aria-label', 'Kit infographies — avis chiffré partagé');
    bar.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:99;display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:8px 12px;background:#fff;color:#3f444a;border-top:2px solid #ff5c00;font:13px/1.3 Rubik,sans-serif;box-shadow:0 -2px 8px rgba(0,0,0,.12)';
    var label = document.createElement('strong');
    label.textContent = 'Avis chiffré :';
    label.style.cssText = 'color:#c24400;margin-right:4px;text-transform:uppercase;letter-spacing:.08em;font-size:11px';
    bar.appendChild(label);
    KIT.forEach(function (k) {
      var a = document.createElement('a');
      a.href = k[0] + '?' + q;
      a.textContent = k[1];
      a.style.cssText = 'color:#3f444a;text-decoration:none;border:1px solid #d0d7de;border-radius:6px;padding:3px 8px;background:#fff';
      a.addEventListener('mouseenter', function () { a.style.color = '#c24400'; a.style.borderColor = '#ff5c00'; });
      a.addEventListener('mouseleave', function () { a.style.color = '#3f444a'; a.style.borderColor = '#d0d7de'; });
      bar.appendChild(a);
    });
    var kpi = document.createElement('span');
    kpi.style.cssText = 'margin-left:auto;color:#3f444a';
    kpi.innerHTML = 'Devis 12 mois : <strong style="color:#c24400">' + eur(r.couts12) + '</strong> · CA attendu <strong style="color:#c24400">' + eur(r.ca12) + '</strong> · Résultat <strong style="color:#c24400">' + eur(r.resultat12) + '</strong> · Point mort <strong style="color:#c24400">' + fmt(r.pointMort) + '</strong> contrats';
    bar.appendChild(kpi);
    document.body.appendChild(bar);
    document.body.style.paddingBottom = '48px';
  }

  return {
    PARAMS: PARAMS, SCENARIOS: SCENARIOS,
    defaults: defaults, load: load, save: save, toQuery: toQuery,
    compute: compute, fmt: fmt, eur: eur,
    renderSummary: renderSummary, injectKit: injectKit
  };
})();
