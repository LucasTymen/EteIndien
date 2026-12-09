# Landing EteIndien — double template (LPPP)

Double du projet **LPPP-OppyAI** (`deploy/static-oppy-ai-vercel/`, déployé sur
https://lppp-oppy-h9f4q3pxm-lucas-tymens-projects.vercel.app/) pour le nouveau projet **EteIndien**.

## Ce qui est repris (template)

- `index.html` : structure complète (thème sombre/cyan, hero Waves Pins, nav, sections 00 → 07, carrousel, modale contact, scripts).
- Toutes les **infographies** : `01_…` à `09_…`, `competitive_mapping_2d.html`, `infographies-oppy-ai.html`, `infographie-lppp-oppy-ai-7-formats.html`, `positionnement-marketing.html`, `radar_chart_positioning.html`, `revenue_gap_calculator.html`, `reverse_waterfall_funnel.html`, les 2 SVG, `waves-pins-hero.js`.
- `vercel.json` : config statique (framework null, build vide, output `.`).

## Ce qui n'est PAS repris (contenus)

- **Aucun contenu Oppy** dans `index.html` : tous les textes (hero, enjeux, chiffres clés, roadmap, services, SEO, mission flash…) sont remplacés par des placeholders `[à définir — données EteIndien]`.
- `rapport.html` exclu (contenu 100 % Oppy) — à produire pour EteIndien.
- Les pages d'infographie gardent les **visuels/templates** mais leurs **données chiffrées sont encore des échantillons Oppy** (titres rebrandés EteIndien) : à regénérer avec les données EteIndien.
- Thème (cyan) et noms de classes/fichiers `oppy-*` conservés : c'est le template, à re-thématiser si besoin.

## Données du projet

- Dossier contact : `docs/contacts/eteindien/` (JSON squelette `landing-proposition-eteindien.json` à remplir).
- Registre : entrée `eteindien` dans `docs/contacts/REGISTRE-CONTACTS.md`.

## Déploiement Vercel (idem Oppy)

Framework = **Other**, Build Command = vide, Output Directory = `.`.
Si déploiement depuis le monorepo : Root Directory = `deploy/static-eteindien-vercel`.
Voir `VERCEL-CONFIG.md` (copié) et `deploy/PUSH-OPPY-AI.md` pour la procédure push (créer un repo dédié type `LPPP_EteIndien` ou Root Directory).
