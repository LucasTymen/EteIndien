# EteIndien — Livre blanc augmenté V0.1 (proposition indépendante Lucas Tymen)

Site statique du projet **EteIndien** (destinataire : Benjamin Braquet, Été Indien Éditions).
**Ce site n'est pas édité par Été Indien Éditions.** Hypothèses chiffrées illustratives.

## Pages

| Page | Rôle |
|------|------|
| `index.html` | Accueil + synthèse exécutive (10 points) |
| `livre-blanc.html` | Livre blanc : 11 parties, 24 chapitres (étude volet 2), sommaire hiérarchique |
| `simulateur.html` | Simulateur 12 mois (formules du classeur xlsx) |
| `devis.html` | **Avis chiffré / devis estimatif dynamique** — moteur partagé des infographies |
| `plan-action.html` | Feuille de route 90 jours + décisions à valider |
| `dossier-documentaire.html` | Méthode, regard critique, sources S1–S34, contributions brutes |
| `01…09_*.html`, `kit-infographies.html`, `competitive_mapping_2d.html`, etc. | Infographies (kit) reliées par la barre « avis chiffré » |

## Architecture technique

- `assets/css/site.css` — thème identité ete-indien-editions.fr (orange `#ff5c00`, Fraunces/Rubik) + composants **fiches** (transposition des fiches de programmes `#nos_programmes`).
- `assets/js/devis.js` — modèle partagé (formules `Simulateur_rentabilite_Ete_Indent.xlsx`), partage query string + localStorage.
- `assets/js/simulateur.js`, `devis-boot.js`, `devis-sync.js` (barre de liaison dans les infographies), `nav.js`.
- `contenu/etude-prospection-ete-indien-volet2.md` — **source éditoriale commune** (les pages HTML sont générées depuis cette source).
- `waves-pins-hero.js`, 2 SVG — composants techniques réutilisables conservés.

## Déploiement Vercel

Repo 100 % statique à la racine : `vercel.json` = `{ "version": 2, "framework": null, "outputDirectory": "." }`.
Dashboard : Root `./`, Framework **Other**, Build/Install en Override **vide**, Output `.`.
Voir `VERCEL-CONFIG.md`. Projet : `lppp-ete-indien`.

## Hors dépôt

`AFAC/` (maquettes, étude, simulateur xlsx, contributions brutes) est ignoré via `.gitignore`.
