# Fiche App Store et vérification Apple — Scout

## Fiche (App Store Connect)

Tout le texte ci-dessous est dans `app/store.config.json` et s'envoie en une commande : `cd app && npx eas-cli@latest metadata:push`.
Captures prêtes : `store/screenshots/fr` et `store/screenshots/en` (1290×2796), refaites avec `store/tools/capture.cjs` puis `compose.py`.

| Champ | Valeur | Limite |
|---|---|---|
| Nom | `Scout : Trending Repos` | 22 / 30 |
| Sous-titre (FR) | `Open source qui décolle` | 23 / 30 |
| Sous-titre (EN) | `Rising open source, explained` | 29 / 30 |
| Catégorie | Outils de développement (principale), Actualités (secondaire) | |
| Prix | Gratuit (aucun achat intégré) | |
| Bundle ID | `com.neodys.scouttrending` | |
| URL d'assistance | https://jamithes.github.io/scout-trending/support.html | |
| URL de confidentialité | https://jamithes.github.io/scout-trending/privacy.html | |

**Mots-clés FR (100 car. max)** : `tendance,repo,open source,étoiles,développeur,code,radar,dev,projets,veille,programmation`

**Mots-clés EN** : `trending,repos,open source,stars,developer,code,radar,dev tools,rising,new projects,programming`

Pas de « GitHub » ni de « Git » dans le nom, le sous-titre ou les mots-clés (marques déposées : guidelines 2.3.7 et 5.2). Pas de mot « gratuit » ou « free » (2.3.7).

**Texte promotionnel (170)** : Les repos qui montent, expliqués en une phrase. Et ceux qui vont monter, repérés avant tout le monde par Scout.

**Description (FR)**

> Scout te montre chaque jour les projets open source qui gagnent le plus d'étoiles, et t'explique chacun en une phrase claire.
>
> TENDANCES : jour, semaine, mois et 3 mois. Une liste courte, triée par étoiles gagnées, pas par popularité totale.
>
> RADAR : Scout repère les repos que les développeurs les plus suivis viennent d'étoiler, et ceux dont les étoiles accélèrent, avant qu'ils n'arrivent dans les tendances.
>
> FICHES CLAIRES : à quoi sert le repo, pour qui, et s'il est facile à prendre en main. Résumés écrits par un modèle d'IA open source.
>
> SUIVIS : suis un repo, Scout te prévient quand il décolle. Une alerte par jour au maximum.
>
> Sans compte, sans publicité, sans traceur. Données publiques de GitHub, mises à jour toutes les 3 heures.
>
> Scout n'est pas affilié à GitHub, Inc.

## Questionnaires

- **Confidentialité de l'app** : « Aucune donnée collectée ». C'est exact : aucun SDK d'analyse, aucun compte, notifications locales uniquement, préférences stockées sur l'iPhone.
- **Classification d'âge** : aucun contenu sensible ; **accès web illimité : Non**. Les pages GitHub s'ouvrent dans Safari, hors de l'app, et seules nos pages d'assistance et de confidentialité s'ouvrent dans l'app. Fonctions de réseau social : aucune (pas de messagerie, pas de profil, pas de contenu publié par les utilisateurs).
- **Chiffrement** : `usesNonExemptEncryption: false` déjà dans `app.json`.
- **Connexion requise** : décochée (l'app n'a pas de comptes).

## Remarques pour l'équipe de vérification (à coller)

> Scout shows trending open-source repositories with one-sentence summaries. No account, no in-app purchase.
> - Data comes from GitHub's public Trending page and public REST/GraphQL API, processed every 3 hours by a GitHub Actions job and published as a static JSON file on GitHub Pages. The app also ships with an embedded snapshot, so it works offline.
> - Summaries are generated once per repository by an open-source model (Qwen3, Apache 2.0) from the repository description and README; the app labels them as AI-written. Repositories with adult, malware or harassment-related content are filtered out automatically, and every repo page has a "Report this repo" link.
> - Notifications are local (computed on-device by a background task), opt-in from the onboarding's single "Continue" button, limited to one per day, and can be turned off in Settings.
> - GitHub pages open in Safari, outside the app.

## Points de vigilance (guidelines)

| Guideline | Risque | Ce qui est fait |
|---|---|---|
| 4.2 / 4.3 Fonctionnalité minimale, spam | moyen | Radar (étoiles des devs influents), résumés en une phrase, suivis et alertes, mascottes 3D animées. Rien de tout ça n'est une simple page web. |
| 5.2.1 / 5.2.2 Marques et service tiers | moyen | Nom sans « GitHub », mention « non affilié ». La lecture de la page Trending peut être coupée (`NO_SCRAPE=1`) pour n'utiliser que l'API officielle si Apple ou GitHub le demande. |
| 1.1 / 1.2 Contenu tiers | faible | Filtre automatique (`pipeline/src/safety.mjs`) et lien « Signaler ». |
| 4.5.4 Notifications | faible | Opt-in, désactivables, aucune pub, une par jour maximum. |
| 5.1.1(iv) Écran avant permission | faible | Un seul bouton « Continuer » qui ouvre la demande système. |
| 2.1 Complétude | faible | Flux embarqué complet en secours, aucun écran vide sans explication. |
| iPad | faible | `supportsTablet: false` : l'app tourne en mode iPhone sur iPad, mise en page souple. |

## Checklist avant envoi (playbook `publier-app-ios`)

- [x] `npx tsc --noEmit` et `npx expo lint` passent
- [x] Aucun flag de test dans le profil `production`
- [x] Pages d'assistance et de confidentialité écrites (`docs/`)
- [ ] URLs d'assistance et de confidentialité : 200 (après le premier passage de la tâche GitHub et l'activation de Pages)
- [ ] Fiche App Store Connect créée (automatiquement par `--auto-submit` au premier envoi)
- [ ] Premier build EAS installé sur un vrai iPhone : l'app démarre, l'onboarding s'affiche, la demande de notifications apparaît
- [x] Captures iPhone 6,9" FR et EN (aucun prix à l'écran) : `store/screenshots/`
- [ ] Questionnaires d'âge et de confidentialité remplis comme ci-dessus
