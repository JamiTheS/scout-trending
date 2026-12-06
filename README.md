# Scout : Trending Repos

App iOS (Expo) qui montre les repos open source qui montent, expliqués en une phrase, avec un radar qui repère les suivants avant tout le monde.

```
app/        App iOS (Expo SDK 58, expo-router)
pipeline/   Moteur de données (Node 22, sans dépendance)
docs/       Pages web publiques : accueil, assistance, confidentialité
.github/    Tâche automatique toutes les 3 h
STORE.md    Fiche App Store, remarques pour Apple, checklist
```

## Fonctionnement, zéro maintenance

1. Toutes les 3 h, GitHub Actions lance `pipeline/src/run.mjs` :
   - lit la page Trending (jour, semaine, mois) ;
   - relève les étoiles de chaque repo suivi (historique sur 100 jours) ;
   - calcule « 3 mois » et le radar (étoiles des ~300 devs les plus suivis, accélérations) ;
   - résume chaque nouveau repo avec Qwen3-8B (Apache 2.0) via llama.cpp, sur la machine GitHub, gratuitement.
2. Le résultat est publié sur la branche `gh-pages` : `v1/feed.json` (lu par l'app) et les pages web.
3. L'app télécharge ce fichier, le garde en cache et embarque un instantané pour le hors-ligne.
4. Les alertes sont locales : une tâche iOS en arrière-plan relit le flux, une alerte par jour au maximum.

Si la page Trending change de format, l'app continue en mode calculé et une issue est ouverte automatiquement (e-mail).

## Commandes

```bash
cd pipeline && node --test            # tests du moteur
cd app && npx tsc --noEmit && npx expo lint
cd app && npx eas-cli@latest init                                   # une seule fois
cd app && npx eas-cli@latest build -p ios --profile production --auto-submit
```
