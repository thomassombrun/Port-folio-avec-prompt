# Tests navigateurs — Portfolio

Cocher chaque case (✅ OK / ❌ problème + note) pour chaque navigateur.
**Conseil** : toujours tester via un serveur local (Live Server), jamais en ouvrant le fichier directement.

Navigateurs : **Chrome** (ordinateur) · **Firefox** (ordinateur) · **Edge** (ordinateur) · **Safari / mobile** (iPhone ou Mac + un téléphone Android avec Chrome)

> Pas de Mac ni d'iPhone ? Teste sur le téléphone d'un camarade, ou utilise un service de test en ligne proposant de vrais appareils (BrowserStack, LambdaTest — offres d'essai gratuites).

---

## 1. Structure et affichage

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Les 4 sections, le header et le footer s'affichent | ☐ | ☐ | ☐ | ☐ |
| Les polices Google Fonts se chargent (titres en Space Grotesk) | ☐ | ☐ | ☐ | ☐ |
| Les images WebP s'affichent | ☐ | ☐ | ☐ | ☐ |
| Les liens du menu font défiler jusqu'à la bonne section, titre non caché par le header | ☐ | ☐ | ☐ | ☐ |
| Le lien actif du menu change pendant le scroll | ☐ | ☐ | ☐ | ☐ |

## 2. Mode sombre / clair

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| 1ʳᵉ visite : le thème suit celui du système | ☐ | ☐ | ☐ | ☐ |
| Le bouton change le thème et l'icône (🌙 / ☀️) | ☐ | ☐ | ☐ | ☐ |
| Le choix est conservé après rechargement | ☐ | ☐ | ☐ | ☐ |
| Pas de « flash » blanc au chargement en mode sombre | ☐ | ☐ | ☐ | ☐ |
| Tous les textes restent lisibles en mode sombre | ☐ | ☐ | ☐ | ☐ |

## 3. Carrousel

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Flèches précédent / suivant (désactivées aux extrémités) | ☐ | ☐ | ☐ | ☐ |
| Les points indiquent la position et sont cliquables | ☐ | ☐ | ☐ | ☐ |
| Clavier : Tab jusqu'au carrousel puis ← → Début Fin | ☐ | ☐ | ☐ | — |
| Tab ne va pas sur les liens des cartes cachées | ☐ | ☐ | ☐ | ☐ |
| Swipe au doigt (mobile) ; le scroll vertical reste possible | — | — | — | ☐ |
| Redimensionner la fenêtre : le carrousel se recalcule (1 / 2 / 3 cartes) | ☐ | ☐ | ☐ | — |

## 4. Filtrage

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Boutons « Tous » + une catégorie par projet, avec le nombre | ☐ | ☐ | ☐ | ☐ |
| Le bouton actif est mis en évidence | ☐ | ☐ | ☐ | ☐ |
| Filtrer n'affiche que les bons projets | ☐ | ☐ | ☐ | ☐ |
| Après un filtre, le carrousel revient au début et les points sont recalculés | ☐ | ☐ | ☐ | ☐ |

## 5. Formulaire (validation + envoi)

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Bouton Envoyer désactivé au chargement | ☐ | ☐ | ☐ | ☐ |
| Nom « A » → erreur rouge ; « Al » → vert | ☐ | ☐ | ☐ | ☐ |
| Email « test@ » → erreur ; « test@mail.fr » → vert | ☐ | ☐ | ☐ | ☐ |
| Message < 20 caractères → erreur + compteur | ☐ | ☐ | ☐ | ☐ |
| Aucune bulle ni lueur rouge native du navigateur | ☐ | ☐ | ☐ | ☐ |
| Champs sans ombre intérieure ni coins forcés (iOS) | — | — | — | ☐ |
| Pas de zoom automatique en touchant un champ (iPhone) | — | — | — | ☐ |
| Envoi réel : message de confirmation, formulaire vidé | ☐ | ☐ | ☐ | ☐ |
| Le mail arrive bien dans la boîte Formspree | ☐ | ☐ | ☐ | ☐ |
| Lecteur d'écran : erreurs annoncées (NVDA / VoiceOver) | ☐ | ☐ | ☐ | ☐ |

## 6. Compteur de visites

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Affiche « Vous êtes venu 1 fois » à la 1ʳᵉ visite | ☐ | ☐ | ☐ | ☐ |
| F5 ne change pas le chiffre | ☐ | ☐ | ☐ | ☐ |
| Fermer l'onglet puis revenir → +1 | ☐ | ☐ | ☐ | ☐ |
| Navigation privée : pas d'erreur (le compteur repart à 1) | ☐ | ☐ | ☐ | ☐ |

## 7. Animations

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| Les éléments apparaissent en fondu au scroll | ☐ | ☐ | ☐ | ☐ |
| Après l'animation, le survol des cartes fonctionne | ☐ | ☐ | ☐ | — |
| « Réduire les animations » activé dans le système → aucune animation | ☐ | ☐ | ☐ | ☐ |
| Mobile : pas d'effet de survol « collé » après un toucher | — | — | — | ☐ |

## 8. Responsive

| Test | Chrome | Firefox | Edge | Safari / mobile |
|---|---|---|---|---|
| 320 / 375 px : menu burger, 1 carte, aucun défilement horizontal | ☐ | ☐ | ☐ | ☐ |
| 480 px : compétences sur 3 colonnes | ☐ | ☐ | ☐ | — |
| 768 px : menu horizontal, 2 cartes, contact sur 2 colonnes | ☐ | ☐ | ☐ | ☐ (tablette) |
| 1024 px : 2 cartes plus larges, compétences sur 4 colonnes | ☐ | ☐ | ☐ | — |
| Menu burger : se ferme avec Échap, clic extérieur, élargissement | ☐ | ☐ | ☐ | ☐ |
| Mode paysage sur téléphone | — | — | — | ☐ |

---

## Corrections de compatibilité déjà appliquées

| Problème connu | Navigateurs concernés | Correction |
|---|---|---|
| `matchMedia(...).addEventListener` inexistant | Safari < 14 | Fonction `onMediaChange()` qui utilise `addListener` en secours |
| Attribut `inert` non supporté | Safari < 15.5, Firefox < 112 | Fonction `setInert()` : `tabindex="-1"` + `aria-hidden` en secours |
| `overflow-x: clip` non supporté | Safari < 16 | `overflow-x: hidden` déclaré juste avant |
| Opérateur `?.` | Navigateurs anciens | Remplacé par une vérification classique |
| Ombre intérieure et coins arrondis imposés sur les champs | Safari iOS | `appearance: none` |
| Lueur rouge native sur les champs invalides | Firefox | `box-shadow: none` sur `:invalid` et `:-moz-ui-invalid` |
| Zoom automatique sur les champs < 16 px | Safari iOS | `font-size: max(16px, …)` |
| Effet de survol « collé » après un toucher | Mobiles | `@media (hover: none)` |
| Flash gris au toucher | iOS / Android | `-webkit-tap-highlight-color: transparent` |
| `clip` déprécié (texte pour lecteurs d'écran) | Tous (futur) | Ajout de `clip-path: inset(50%)` |
| `localStorage` bloqué (navigation privée, cookies refusés) | Safari, Firefox | Accès protégés par `try / catch` |

**Edge** utilise le même moteur que Chrome (Chromium) : les résultats sont normalement identiques, mais il faut quand même le tester.