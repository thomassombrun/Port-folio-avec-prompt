# Portfolio — [Prénom Nom]

Portfolio web personnel réalisé dans le cadre de l'atelier **Prompt Engineering** (B1 Informatique, [École], [Ville]).

Particularité du projet : **tout le code a été généré uniquement à l'aide de prompts** envoyés à une IA (Claude). Mon travail a consisté à concevoir, structurer et améliorer ces prompts, puis à tester, vérifier et documenter le résultat.

> 🔗 Démo en ligne : [lien GitHub Pages / Netlify]
> 🖼️ Capture d'écran : `images/apercu.webp` *(à ajouter)*

---

## ✨ Fonctionnalités

| Catégorie | Fonctionnalité | Détail |
|---|---|---|
| Structure | 4 sections | À propos, Compétences, Projets, Contact + header et footer |
| Structure | Thème moderne | Variables CSS, cartes à ombres douces, polices Google Fonts |
| Interactivité | Formulaire de contact | Envoi réel via **Formspree** avec `fetch`, sans rechargement |
| Interactivité | Carrousel de projets | 3 projets (Lootstorm, Pokédex, ESC Surf Casting) — flèches, points, swipe mobile, clavier (← → Début Fin) |
| Interactivité | Mode sombre / clair | Suit `prefers-color-scheme`, choix sauvegardé (localStorage) |
| Interactivité | Animations d'entrée | Fondu + glissement au scroll (IntersectionObserver), désactivées si « réduire les animations » |
| Avancé | Filtrage par catégorie | Boutons générés depuis les `data-category`, compatible avec le carrousel |
| Avancé | Validation en temps réel | Message sous chaque champ, bordure verte/rouge, bouton désactivé, annonces `aria-live` |
| Avancé | Compteur de visites | « Vous êtes venu X fois » (localStorage, 1 visite par session) |
| Avancé | Responsive optimisé | Breakpoints 480 / 768 / 1024 px, menu burger, cibles tactiles ≥ 44 px |
| Optimisation | Performances | Images WebP, `loading="lazy"`, `defer`, minification |
| Optimisation | Compatibilité | Corrections pour Safari, Firefox et anciens navigateurs (voir [TESTS.md](TESTS.md)) |

**Accessibilité** : HTML sémantique, lien d'évitement, navigation 100 % clavier, focus visible, contrastes WCAG AA (thèmes clair et sombre), textes alternatifs, labels de formulaire.

---

## 🛠️ Technologies

- **HTML5** sémantique
- **CSS3** (variables, Flexbox, Grid, media queries) — mobile-first
- **JavaScript vanilla** (ES6+) — aucun framework, aucune librairie
- **Formspree** pour l'envoi du formulaire

---

## 📁 Arborescence

```
portfolio/
├── index.html      → structure de la page
├── style.css       → styles, thèmes clair/sombre, responsive
├── script.js       → toutes les fonctionnalités JavaScript
├── README.md       → ce fichier
├── TESTS.md        → checklist des tests navigateurs
├── images/
│   ├── photo.jpg       → photo de profil (à convertir en WebP)
│   ├── lootstorm.svg   → logo du projet Lootstorm
│   └── pokedex-go.svg  → logo du projet Pokédex
└── prompts/        → texte complet de chaque prompt utilisé (recommandé)
```

Organisation de `script.js` : une fonction par fonctionnalité (`initThemeToggle`, `initCarousel`, `initFilters`, `initFormValidation`, `initContactForm`, `initVisitCounter`, `initRevealAnimations`…), toutes lancées depuis `init()`.

---

## 🚀 Lancer le site

1. Cloner le dépôt :
   ```bash
   git clone [url-du-depot]
   cd portfolio
   ```
2. Lancer un serveur local (nécessaire pour `fetch` et Lighthouse) — au choix :
   - **VS Code** : extension *Live Server* → clic droit sur `index.html` → *Open with Live Server*
   - **Python** : `python -m http.server 8000` puis ouvrir http://localhost:8000
3. **Configurer le formulaire** : créer un formulaire sur [formspree.io](https://formspree.io), puis remplacer `[MON_ID]` dans l'attribut `action` du formulaire (`index.html`).

---

## ⚡ Optimisations

- Images au format **WebP** compressées avec Squoosh (qualité ~75–80, largeur 1200 px max).
- `loading="lazy"` + `decoding="async"` sur les images des projets.
- Photo de profil **sans** lazy-loading mais avec `fetchpriority="high"` : c'est l'élément principal visible au chargement (LCP), la différer ralentirait l'affichage.
- `width` / `height` sur toutes les images → pas de décalage de mise en page (CLS).
- `<script defer>` : le JavaScript ne bloque pas l'affichage. Seul le mini-script du thème dans le `<head>` est volontairement bloquant, pour éviter un flash de la mauvaise couleur.
- Google Fonts : seulement les graisses utilisées + `display=swap` + `preconnect`.
- Minification CSS/JS pour la mise en ligne (`style.min.css`, `script.min.js`).

### Résultats Lighthouse (mobile)

| Mesure | Avant optimisation | Après optimisation |
|---|---|---|
| Performance | [ ] | [ ] |
| Accessibilité | [ ] | [ ] |
| Bonnes pratiques | [ ] | [ ] |
| SEO | [ ] | [ ] |

---

## 🧪 Tests navigateurs

Testé sur Chrome, Firefox, Edge et Safari (iOS). Checklist complète et corrections de compatibilité : **[TESTS.md](TESTS.md)**.

---

## 🤖 Processus de création avec l'IA

### Méthode de prompt utilisée

Chaque prompt suit la même structure, ce qui rend les réponses plus précises et cohérentes d'une étape à l'autre :

1. **Rôle** — « Tu es un développeur front-end senior et un designer UI expert »
2. **Contexte** — étudiant B1, projet noté, portfolio réalisé uniquement par prompts
3. **Informations** — mes données personnelles et mes projets
4. **Objectif** — ce que l'étape doit produire
5. **Contraintes techniques** — vanilla JS, 3 fichiers, variables CSS, accessibilité…
6. **Format de sortie** — fichiers complets + explications courtes ou checklist

Dès le premier prompt, j'ai demandé un code **pensé pour la suite** (variables CSS pour le mode sombre, `data-category` pour le filtrage, emplacements réservés). À partir de l'étape 2, chaque prompt contient la consigne **« garde tout l'existant / sans rien supprimer »** pour éviter les régressions.

### Les 5 étapes

| # | Étape | Objectif du prompt | Résultat |
|---|---|---|---|
| 1 | **Fondations** | Page avec 4 sections, header/footer, thème moderne, code prêt pour les évolutions | Structure sémantique, variables CSS, mobile-first, emplacements réservés |
| 2 | **Interactivité** | Formulaire Formspree, carrousel, mode sombre, animations d'entrée | 4 fonctionnalités ajoutées sans casser l'existant |
| 3 | **Fonctionnalités avancées** | Filtrage + carrousel, validation temps réel, compteur de visites, responsive 480/768/1024 | Filtres automatiques, bouton Envoyer désactivé tant que invalide, cibles ≥ 44 px |
| 4 | **Optimisation, tests, documentation** | Performances, compatibilité navigateurs, README | WebP, lazy-loading, corrections Safari/Firefox, TESTS.md, ce README |
| 5 | **Personnalisation et CV gamifié** | [à compléter] | [à compléter] |

### Détail par étape

**Étape 1 — Fondations**
- *Technique de prompt* : rôle d'expert, informations listées, contraintes numérotées, format de sortie imposé.
- *Ce que l'IA a apporté* : une architecture prévue pour les étapes suivantes (variables CSS, `data-category`, `id` réservés).
- *Difficulté / ajustement* : j'avais laissé les champs `[...]` du prompt vides → l'IA a conservé ces textes de remplacement dans le HTML. **Leçon** : remplir toutes les informations avant d'envoyer un prompt.

**Étape 2 — Interactivité**
- *Technique de prompt* : exigences précises pour chaque fonctionnalité (swipe, clavier, `prefers-color-scheme`, `prefers-reduced-motion`).
- *Ce que l'IA a apporté* : des détails auxquels je n'avais pas pensé (thème appliqué dans le `<head>` pour éviter le flash blanc, champ anti-spam, cartes hors écran non focusables).
- *Difficulté / ajustement* : [à compléter avec ton expérience]

**Étape 3 — Fonctionnalités avancées**
- *Technique de prompt* : règles de validation chiffrées (nom ≥ 2, message ≥ 20), breakpoints exacts, critère mesurable (cibles ≥ 44 px).
- *Ce que l'IA a apporté* : un lien propre entre filtrage et carrousel (événement `projects:updated`).
- *Difficulté / ajustement* : lors des tests, le menu mobile débordait de l'écran → corrigé. Le champ « Sujet » n'avait pas de règle dans mon prompt : l'IA l'a rendu simplement obligatoire. **Leçon** : préciser une règle pour chaque champ.

**Étape 4 — Optimisation, tests, documentation**
- *Technique de prompt* : demander à la fois du code, des explications pas à pas et de la documentation.
- *Ce que l'IA a apporté* : une liste d'incompatibilités connues (Safari < 14, `inert`, `overflow-x: clip`, styles natifs iOS/Firefox) et leurs correctifs.
- *Difficulté / ajustement* : les tests ont révélé que l'animation d'entrée bloquait l'effet de survol des cartes → corrigé en utilisant la propriété `translate` au lieu de `transform`. L'IA a aussi refusé le lazy-loading sur la photo de profil, en expliquant pourquoi (LCP). **Leçon** : l'IA peut améliorer une consigne, mais il faut comprendre et vérifier ses choix.

**Étape 5 — Personnalisation et CV gamifié**
- [à compléter]

### Bilan

- ✅ **Ce qui a aidé** : [à compléter — ex. rapidité, bonnes pratiques d'accessibilité proposées automatiquement…]
- ⚠️ **Difficultés** : [à compléter — ex. vérifier que rien n'est cassé entre deux étapes, tester sur plusieurs navigateurs…]
- 🎓 **Ce que j'ai appris sur le prompt engineering** : [à compléter — ex. un prompt structuré et précis donne un code plus fiable ; préparer le terrain dès le premier prompt ; toujours tester ce que l'IA produit]

> 📄 Le texte **complet** de chaque prompt est dans le dossier `prompts/` (`01-fondations.md`, `02-interactivite.md`…).

---

## 👤 Auteur

**[Prénom Nom]** — B1 Informatique, [École]
[email] · [GitHub] · [LinkedIn]