/* Simulateur de rentabilité — transposition fidèle du classeur
   Simulateur_rentabilite_Ete_Indien.xlsx (onglets Hypotheses / Proj_* / Synthese).
   Toutes les valeurs sont des HYPOTHÈSES D'EXEMPLE arbitraires (cf. onglet « Lisez-moi »),
   jamais des prévisions ni des données réelles d'Été Indien. */
(function () {
  "use strict";

  // Hypothèses par scénario — identiques à l'onglet Hypotheses du classeur (B/C/D = Prudent/Central/Ambitieux)
  var HYP = {
    prudent:   { org: 40,  verif: 0.60, reponse: 0.04, rdv: 0.40, qual: 0.50, conv: 0.10, delai: 6, montee: 4, panier: 8000,  marge: 0.25, duree: 1.5, outils: 500,  cvar: 2,   heures: 40, coutH: 45, autres: 200, setup: 6000 },
    central:   { org: 80,  verif: 0.70, reponse: 0.08, rdv: 0.50, qual: 0.60, conv: 0.20, delai: 4, montee: 3, panier: 12000, marge: 0.35, duree: 2,   outils: 900,  cvar: 1.5, heures: 60, coutH: 45, autres: 300, setup: 6000 },
    ambitieux: { org: 150, verif: 0.80, reponse: 0.12, rdv: 0.60, qual: 0.70, conv: 0.30, delai: 3, montee: 2, panier: 15000, marge: 0.45, duree: 3,   outils: 1500, cvar: 1,   heures: 80, coutH: 45, autres: 500, setup: 8000 }
  };

  function projet(h) {
    // Reproduction des formules mensuelles de l'onglet Proj_* (lignes 4..15 = mois 1..12)
    var rows = [];
    var cumulContrats = 0, cumulResultat = 0, premierMoisPositif = null;
    for (var m = 1; m <= 12; m++) {
      var facteur = Math.min(1, m / h.montee);                       // B
      var contactes = h.org * facteur;                                // C
      var verifies = contactes * h.verif;                             // D
      var reponses = verifies * h.reponse;                            // E
      var rdvs = reponses * h.rdv;                                    // F
      var rdvQual = rdvs * h.qual;                                    // G
      var delaiArr = Math.round(h.delai);
      var contrats = (m > delaiArr) ? (rows[m - 1 - delaiArr].g * h.conv) : 0; // H (INDEX($G$4:$G$15, m-delai))
      cumulContrats += contrats;                                      // I
      var ca = cumulContrats * h.panier / 12;                         // J
      var marge = ca * h.marge;                                       // K
      var couts = h.outils + h.cvar * contactes + h.heures * h.coutH + h.autres + (m === 1 ? h.setup : 0); // L
      var resultat = marge - couts;                                   // M
      cumulResultat += resultat;                                      // N
      if (cumulResultat >= 0 && premierMoisPositif === null) premierMoisPositif = m; // O
      rows.push({ m: m, facteur: facteur, contactes: contactes, verifies: verifies, reponses: reponses, rdvs: rdvs, g: rdvQual, contrats: contrats, actifs: cumulContrats, ca: ca, marge: marge, couts: couts, resultat: resultat, cumule: cumulResultat });
    }
    var sum = function (k) { return rows.reduce(function (s, r) { return s + r[k]; }, 0); };
    var rdvQual12 = sum('g'), contrats12 = sum('contrats');
    var ca12 = sum('ca'), marge12 = sum('marge'), couts12 = sum('couts'), resultat12 = sum('resultat');
    var ltv = h.panier * h.marge * h.duree;                           // Valeur vie client (marge brute)
    return {
      rows: rows,
      rdvQual12: rdvQual12, contrats12: contrats12, actifs12: cumulContrats,
      ca12: ca12, marge12: marge12, couts12: couts12, resultat12: resultat12,
      coutParRdv: rdvQual12 ? couts12 / rdvQual12 : null,             // Coût par RDV qualifié
      cac: contrats12 ? couts12 / contrats12 : null,                  // Coût d'acquisition par contrat
      ltv: ltv,
      ratioLtvCac: (contrats12 && ltv) ? ltv / (couts12 / contrats12) : null,
      pointMort: ltv ? couts12 / ltv : null,                          // Contrats nécessaires pour amortir les coûts
      moisPositif: premierMoisPositif === null ? 'non atteint sur 12 mois' : premierMoisPositif
    };
  }

  function fmt(n, digits) {
    if (n === null || n === undefined || isNaN(n)) return 'n.d.';
    return Number(n).toLocaleString('fr-FR', { minimumFractionDigits: 0, maximumFractionDigits: digits === undefined ? 2 : digits });
  }
  function fmtEur(n) { return fmt(n, 0) + ' €'; }

  function renderTable(container, p) {
    var html = '<table><thead><tr><th>Mois</th><th>Org. contactés</th><th>Contacts vérif.</th><th>Réponses</th><th>RDV</th><th>RDV qual.</th><th>Contrats</th><th>CA (€ HT)</th><th>Marge (€)</th><th>Coûts (€)</th><th>Résultat (€)</th><th>Cumul (€)</th></tr></thead><tbody>';
    p.rows.forEach(function (r) {
      html += '<tr><td>' + r.m + '</td><td>' + fmt(r.contactes, 1) + '</td><td>' + fmt(r.verifies, 1) + '</td><td>' + fmt(r.reponses, 1) + '</td><td>' + fmt(r.rdvs, 1) + '</td><td>' + fmt(r.g, 2) + '</td><td>' + fmt(r.contrats, 2) + '</td><td>' + fmt(r.ca, 0) + '</td><td>' + fmt(r.marge, 0) + '</td><td>' + fmt(r.couts, 0) + '</td><td>' + fmt(r.resultat, 0) + '</td><td>' + fmt(r.cumule, 0) + '</td></tr>';
    });
    html += '</tbody></table>';
    container.innerHTML = html;
  }

  function renderSynthese(el, p, h) {
    var sensibilites = [
      ['Panier annuel −20 %', p.couts12 / (h.panier * 0.8 * h.marge * h.duree)],
      ['Panier annuel +20 %', p.couts12 / (h.panier * 1.2 * h.marge * h.duree)],
      ['Marge −5 points', p.couts12 / (h.panier * (h.marge - 0.05) * h.duree)],
      ['Durée de relation = 1 an', p.couts12 / (h.panier * h.marge * 1)]
    ];
    el.innerHTML =
      '<table><thead><tr><th>Indicateur (12 mois)</th><th>Valeur</th></tr></thead><tbody>' +
      '<tr><td>Rendez-vous qualifiés</td><td>' + fmt(p.rdvQual12) + '</td></tr>' +
      '<tr><td>Contrats signés</td><td>' + fmt(p.contrats12) + '</td></tr>' +
      '<tr><td>CA reconnu (€ HT)</td><td>' + fmtEur(p.ca12) + '</td></tr>' +
      '<tr><td>Marge brute</td><td>' + fmtEur(p.marge12) + '</td></tr>' +
      '<tr><td>Coûts totaux (mise en place incluse)</td><td>' + fmtEur(p.couts12) + '</td></tr>' +
      '<tr><td><strong>Résultat</strong></td><td><strong>' + fmtEur(p.resultat12) + '</strong></td></tr>' +
      '<tr><td>Coût par RDV qualifié</td><td>' + fmtEur(p.coutParRdv) + '</td></tr>' +
      '<tr><td>Coût d’acquisition par contrat (CAC)</td><td>' + fmtEur(p.cac) + '</td></tr>' +
      '<tr><td>Valeur vie client (marge brute)</td><td>' + fmtEur(p.ltv) + '</td></tr>' +
      '<tr><td>Ratio valeur vie / CAC</td><td>' + fmt(p.ratioLtvCac) + '</td></tr>' +
      '<tr><td>Point mort (contrats nécessaires)</td><td>' + fmt(p.pointMort) + '</td></tr>' +
      '<tr><td>Mois où le résultat cumulé devient positif</td><td>' + p.moisPositif + '</td></tr>' +
      '</tbody></table>' +
      '<h3>Sensibilité du point mort</h3><table><thead><tr><th>Variation</th><th>Contrats nécessaires</th></tr></thead><tbody>' +
      sensibilites.map(function (s) { return '<tr><td>' + s[0] + '</td><td>' + fmt(s[1]) + '</td></tr>'; }).join('') +
      '</tbody></table>';
  }

  function run() {
    var scenario = (document.getElementById('scenario') && document.getElementById('scenario').value) || 'central';
    var h = (window.Devis && Devis.SCENARIOS[scenario]) || HYP[scenario];
    if (!h) return;
    // Renseigner les champs d'hypothèses depuis le scénario choisi
    var map = { org: 'h-org', verif: 'h-verif', reponse: 'h-reponse', rdv: 'h-rdv', qual: 'h-qual', conv: 'h-conv', delai: 'h-delai', montee: 'h-montee', panier: 'h-panier', marge: 'h-marge', duree: 'h-duree', outils: 'h-outils', cvar: 'h-cvar', heures: 'h-heures', coutH: 'h-couth', autres: 'h-autres', setup: 'h-setup' };
    Object.keys(map).forEach(function (k) {
      var el = document.getElementById(map[k]);
      if (el) el.value = h[k];
    });
    compute();
  }

  function readHyp() {
    var g = function (id) { var el = document.getElementById(id); return el ? parseFloat(el.value) : NaN; };
    return {
      org: g('h-org'), verif: g('h-verif'), reponse: g('h-reponse'), rdv: g('h-rdv'), qual: g('h-qual'),
      conv: g('h-conv'), delai: g('h-delai'), montee: Math.max(1, g('h-montee')), panier: g('h-panier'),
      marge: g('h-marge'), duree: g('h-duree'), outils: g('h-outils'), cvar: g('h-cvar'),
      heures: g('h-heures'), coutH: g('h-couth'), autres: g('h-autres'), setup: g('h-setup')
    };
  }

  function compute() {
    var h = readHyp();
    if (Object.keys(h).some(function (k) { return isNaN(h[k]); })) return;
    // Modèle partagé avec les infographies (devis) si disponible, sinon repli interne identique
    var p = (window.Devis ? Devis.compute(h) : projet(h));
    if (window.Devis) { p.sensibilites = p.sensibilites; }
    var t = document.getElementById('table-mois');
    var s = document.getElementById('synthese');
    if (t) renderTable(t, p);
    if (s) renderSynthese(s, p, h);
    var r = document.getElementById('resume-kpi');
    if (r) {
      r.innerHTML =
        '<div class="tile"><strong>' + fmt(p.contrats12) + '</strong><span>contrats signés (12 mois)</span></div>' +
        '<div class="tile"><strong>' + fmtEur(p.ca12) + '</strong><span>CA reconnu HT</span></div>' +
        '<div class="tile"><strong>' + fmtEur(p.resultat12) + '</strong><span>résultat 12 mois</span></div>' +
        '<div class="tile"><strong>' + fmt(p.pointMort) + '</strong><span>contrats pour amortir (point mort)</span></div>' +
        '<div class="tile"><strong>' + p.moisPositif + '</strong><span>mois où le cumul devient ≥ 0</span></div>';
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    var sel = document.getElementById('scenario');
    if (sel) sel.addEventListener('change', run);
    document.querySelectorAll('#hypotheses input').forEach(function (i) {
      i.addEventListener('input', compute);
    });
    var btn = document.getElementById('btn-recalculer');
    if (btn) btn.addEventListener('click', compute);
    run();
  });
})();
