# Config Vercel — LucasTymen/EteIndien (site 100 % statique, racine du repo)

Le repo ne contient **aucun framework** (pas de package.json) : Vercel doit servir
les fichiers statiques tels quels, **sans build**.

## vercel.json (racine)

```json
{
  "version": 2,
  "framework": null,
  "outputDirectory": "."
}
```

- `framework: null` = preset **Other**, aucune détection de framework.
- **PAS de `buildCommand` / `installCommand` vides** (`""`) : selon les versions,
  Vercel les ignore ou échoue dessus — d'où les déploiements qui tente un build.
- `outputDirectory: "."` = racine du repo.

## Réglages dashboard (New Project → import LucasTymen/EteIndien)

| Paramètre | Valeur |
|-----------|--------|
| Root Directory | `./` |
| Framework Preset | **Other** |
| Build Command | **Override** activé, champ **vide** |
| Output Directory | `.` |
| Install Command | **Override** activé, champ **vide** |

Puis **Deploy**. En cas d'ancien projet lié à ce repo : le push sur `main`
déclenche un redéploiement automatique ; sinon **Redeploy** depuis l'overview.

Réf. : procédure LPPP de push Vercel (même stratégie que les autres landings LPPP, mais ici le repo
est déjà 100 % statique à la racine, donc aucune commande de build).
