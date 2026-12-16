/* =========================================================
   SCRIPT PRINCIPAL DU PORTFOLIO — THÈME CYBERPUNK GAMIFIÉ
   Chaque fonctionnalité est isolée dans sa propre fonction
   d'initialisation, appelée depuis init() en bas du fichier.
   ========================================================= */

"use strict";

/* Préférence « animations réduites » de l'utilisateur */
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* Breakpoint à partir duquel le menu burger disparaît (identique au CSS) */
const desktopNav = window.matchMedia("(min-width: 768px)");

/* ---------- Compatibilité : écoute d'une media query ----------
   Safari < 14 ne connaît pas addEventListener sur matchMedia,
   seulement l'ancienne méthode addListener. */
function onMediaChange(mediaQuery, callback) {
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", callback);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(callback);
  }
}

/* ---------- Compatibilité : attribut inert ----------
   inert (rendre une zone non focusable) n'existe que depuis Safari 15.5
   et Firefox 112. Sinon, on retire à la main les éléments de l'ordre de tabulation. */
const supportsInert = "inert" in HTMLElement.prototype;
const FOCUSABLE = "a[href], button, input, select, textarea, [tabindex]";

function setInert(element, inert) {
  if (supportsInert) {
    element.inert = inert;
    return;
  }
  element.setAttribute("aria-hidden", String(inert));
  element.querySelectorAll(FOCUSABLE).forEach((el) => {
    if (inert) {
      el.setAttribute("tabindex", "-1");
    } else {
      el.removeAttribute("tabindex");
    }
  });
}

/* ---------- Petits utilitaires de stockage (localStorage peut être bloqué) ---------- */
function storageGet(storage, key) {
  try {
    return storage.getItem(key);
  } catch (error) {
    return null;
  }
}

function storageSet(storage, key, value) {
  try {
    storage.setItem(key, value);
    return true;
  } catch (error) {
    return false;
  }
}

/* =========================================================
   1. ÉCRAN DE DÉMARRAGE « SYSTEM BOOT »
   - Affiché 2 secondes, une seule fois par session (sessionStorage).
   - Jamais affiché si les animations sont réduites (décidé dans le <head>).
   - Une touche ou un clic permet de le passer.
   Renvoie une promesse résolue quand l'écran a disparu.
   ========================================================= */
const BOOT_DURATION = 2000;

function initBootScreen() {
  const root = document.documentElement;
  const screen = document.getElementById("boot-screen");
  const percent = document.getElementById("boot-percent");

  return new Promise((resolve) => {
    if (!screen || !root.classList.contains("is-booting")) {
      resolve();
      return;
    }

    storageSet(sessionStorage, "booted", "true");
    const start = performance.now();
    let finished = false;

    // Fin du démarrage : fondu de sortie puis suppression de l'écran
    function finish() {
      if (finished) return;
      finished = true;
      document.removeEventListener("keydown", finish);
      screen.removeEventListener("click", finish);
      screen.classList.add("boot-screen--hide");
      resolve(); // les animations de la page démarrent pendant le fondu de sortie
      setTimeout(() => {
        root.classList.remove("is-booting");
        screen.classList.remove("boot-screen--hide");
      }, 350);
    }

    // Pourcentage affiché, synchronisé avec la barre CSS
    function tick(now) {
      if (finished) return;
      const progress = Math.min(1, (now - start) / BOOT_DURATION);
      if (percent) percent.textContent = `${Math.round(progress * 100)}%`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      } else {
        finish();
      }
    }

    document.addEventListener("keydown", finish);
    screen.addEventListener("click", finish);
    requestAnimationFrame(tick);
  });
}

/* =========================================================
   2. MENU BURGER (mobile)
   ========================================================= */
function initMobileMenu() {
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("main-nav");
  if (!toggle || !nav) return;

  // Ouvre ou ferme le menu
  function setMenu(open) {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
    nav.classList.toggle("nav--open", open);
  }

  const isOpen = () => toggle.getAttribute("aria-expanded") === "true";

  toggle.addEventListener("click", () => setMenu(!isOpen()));

  // Fermeture automatique après un clic sur un lien
  nav.querySelectorAll(".nav__link").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
  });

  // Fermeture avec la touche Échap (accessibilité)
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && isOpen()) {
      setMenu(false);
      toggle.focus();
    }
  });

  // Fermeture au clic en dehors du menu
  document.addEventListener("click", (event) => {
    if (isOpen() && !nav.contains(event.target) && !toggle.contains(event.target)) {
      setMenu(false);
    }
  });

  // Si l'écran passe en mode tablette/ordinateur, on remet le menu à zéro
  onMediaChange(desktopNav, (event) => {
    if (event.matches) setMenu(false);
  });
}

/* =========================================================
   3. LIEN ACTIF DANS LA NAVIGATION
   Met en surbrillance le lien de la section visible à l'écran.
   ========================================================= */
function initActiveLink() {
  const links = document.querySelectorAll(".nav__link");
  const sections = document.querySelectorAll("main section[id]");
  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const isCurrent = link.getAttribute("href") === `#${entry.target.id}`;
          link.classList.toggle("nav__link--active", isCurrent);
          if (isCurrent) {
            link.setAttribute("aria-current", "true");
          } else {
            link.removeAttribute("aria-current");
          }
        });
      });
    },
    { rootMargin: "-50% 0px -50% 0px" } // la section au milieu de l'écran est « active »
  );

  sections.forEach((section) => observer.observe(section));
}

/* =========================================================
   4. MODE NUIT (néon) / JOUR
   - Premier chargement : préférence système, appliquée dans le <head>.
   - Clic sur le bouton : bascule + sauvegarde dans localStorage.
   ========================================================= */
const THEME_KEY = "theme";
const THEME_COLORS = { dark: "#0a0a12", light: "#e4e7ee" };

function initThemeToggle() {
  const button = document.getElementById("theme-toggle");
  if (!button) return;

  const root = document.documentElement;
  const icon = button.querySelector(".theme-toggle__icon");
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  const systemLight = window.matchMedia("(prefers-color-scheme: light)");

  // Applique un thème et met à jour le bouton (icône + état pour les lecteurs d'écran)
  function applyTheme(theme) {
    root.setAttribute("data-theme", theme);
    const isDark = theme === "dark";
    button.setAttribute("aria-pressed", String(isDark));
    if (icon) icon.textContent = isDark ? "☀️" : "🌙";
    if (metaTheme) metaTheme.setAttribute("content", THEME_COLORS[theme]); // couleur de la barre du navigateur mobile
  }

  // Synchronise le bouton avec le thème posé dans le <head>
  applyTheme(root.getAttribute("data-theme") === "light" ? "light" : "dark");
  button.hidden = false; // le bouton n'apparaît que si le JS fonctionne

  button.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    storageSet(localStorage, THEME_KEY, next);
  });

  // Si l'utilisateur n'a jamais choisi, on suit les changements du système en direct
  onMediaChange(systemLight, (event) => {
    if (!storageGet(localStorage, THEME_KEY)) applyTheme(event.matches ? "light" : "dark");
  });
}

/* =========================================================
   5. CARROUSEL DES MISSIONS
   - Flèches précédent / suivant
   - Points indicateurs (un par position)
   - Swipe sur écran tactile
   - Clavier : ← → (et Début / Fin) quand le carrousel a le focus
   Le nombre de cartes visibles vient de la variable CSS --per-view.
   Les cartes avec l'attribut "hidden" (filtrées) sont ignorées :
   l'événement "projects:updated" réinitialise le carrousel.
   ========================================================= */
function initCarousel() {
  const carousel = document.getElementById("projects-carousel");
  if (!carousel) return;

  const viewport = carousel.querySelector(".carousel__viewport");
  const track = document.getElementById("projects-track");
  const prevBtn = document.getElementById("carousel-prev");
  const nextBtn = document.getElementById("carousel-next");
  const dotsContainer = document.getElementById("carousel-dots");
  const controls = carousel.querySelector(".carousel__controls");
  const status = document.getElementById("carousel-status");

  const SWIPE_THRESHOLD = 50; // distance minimale (px) pour valider un swipe
  let index = 0;              // index de la première carte visible
  let slides = [];
  let perView = 1;

  // Cartes actuellement affichées (non filtrées)
  function getVisibleSlides() {
    return Array.from(track.querySelectorAll(".project-card")).filter((card) => !card.hidden);
  }

  // Nombre de cartes visibles, lu dans le CSS (1 ou 2 selon l'écran)
  function readPerView() {
    const value = parseInt(getComputedStyle(carousel).getPropertyValue("--per-view"), 10);
    return Number.isNaN(value) ? 1 : value;
  }

  // Nombre de positions possibles (ex. 3 cartes, 2 visibles → 2 positions)
  function getPageCount() {
    return Math.max(1, slides.length - perView + 1);
  }

  // Crée un point par position
  function buildDots() {
    dotsContainer.innerHTML = "";
    for (let i = 0; i < getPageCount(); i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "carousel__dot";
      dot.setAttribute("aria-label", `Aller à la position ${i + 1}`);
      dot.addEventListener("click", () => goTo(i));
      dotsContainer.appendChild(dot);
    }
  }

  // Déplace la piste et met à jour flèches, points, accessibilité
  function render() {
    const pageCount = getPageCount();
    index = Math.min(Math.max(index, 0), pageCount - 1);

    // Décalage = index × (largeur d'une carte + espace entre cartes)
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    const slideWidth = slides.length ? slides[0].getBoundingClientRect().width : 0;
    track.style.transform = `translateX(${-index * (slideWidth + gap)}px)`;

    // Flèches désactivées aux extrémités
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index >= pageCount - 1;

    // Point actif
    dotsContainer.querySelectorAll(".carousel__dot").forEach((dot, i) => {
      if (i === index) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });

    // Les cartes hors écran ne doivent pas recevoir le focus clavier
    slides.forEach((slide, i) => {
      setInert(slide, !(i >= index && i < index + perView));
      slide.setAttribute("aria-roledescription", "diapositive");
      slide.setAttribute("aria-label", `Mission ${i + 1} sur ${slides.length}`);
    });

    // Contrôles inutiles si tout tient à l'écran
    controls.hidden = pageCount <= 1;

    // Annonce pour les lecteurs d'écran
    const last = Math.min(index + perView, slides.length);
    status.textContent = slides.length
      ? `Missions ${index + 1} à ${last} sur ${slides.length}`
      : "Aucune mission à afficher";
  }

  function goTo(newIndex) {
    index = newIndex;
    render();
  }

  // (Re)construit le carrousel : chargement, redimensionnement, filtrage
  function refresh(resetIndex = false) {
    slides = getVisibleSlides();
    perView = readPerView();
    if (resetIndex) index = 0;
    if (dotsContainer.children.length !== getPageCount()) buildDots();
    render();
  }

  // --- Flèches ---
  prevBtn.addEventListener("click", () => goTo(index - 1));
  nextBtn.addEventListener("click", () => goTo(index + 1));

  // --- Clavier (quand le carrousel ou un élément à l'intérieur a le focus) ---
  carousel.addEventListener("keydown", (event) => {
    const actions = {
      ArrowLeft: () => goTo(index - 1),
      ArrowRight: () => goTo(index + 1),
      Home: () => goTo(0),
      End: () => goTo(getPageCount() - 1)
    };
    if (actions[event.key]) {
      event.preventDefault();
      actions[event.key]();
    }
  });

  // --- Swipe tactile (pointer events : doigt et stylet uniquement) ---
  let startX = null;
  let startY = null;

  viewport.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "mouse") return; // à la souris, on garde les clics sur les liens
    startX = event.clientX;
    startY = event.clientY;
  });

  viewport.addEventListener("pointerup", (event) => {
    if (startX === null) return;
    const deltaX = event.clientX - startX;
    const deltaY = event.clientY - startY;
    // On ne compte que les gestes plus horizontaux que verticaux
    if (Math.abs(deltaX) > SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY)) {
      goTo(deltaX < 0 ? index + 1 : index - 1);
    }
    startX = null;
  });

  viewport.addEventListener("pointercancel", () => {
    startX = null;
  });

  // --- Redimensionnement (debounce pour éviter trop de calculs) ---
  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => refresh(), 150);
  });

  // --- Filtrage : le carrousel repart de la première carte filtrée ---
  document.addEventListener("projects:updated", () => refresh(true));

  refresh(true);
}

/* =========================================================
   6. FILTRAGE DES MISSIONS PAR CATÉGORIE
   Les boutons sont générés automatiquement à partir des valeurs
   data-category : ajouter un projet d'une nouvelle catégorie
   crée son bouton sans toucher au JavaScript.
   ========================================================= */
function initFilters() {
  const container = document.getElementById("filters-slot");
  const cards = Array.from(document.querySelectorAll("#projects-track .project-card"));
  if (!container || cards.length === 0) return;

  // Liste des catégories uniques, avec le libellé affiché sur la carte et le nombre de projets
  const categories = new Map();
  cards.forEach((card) => {
    const value = card.dataset.category;
    if (!value) return;
    const labelEl = card.querySelector(".project-card__category");
    const label = labelEl ? labelEl.textContent.trim() : value;
    const entry = categories.get(value) || { label, count: 0 };
    entry.count += 1;
    categories.set(value, entry);
  });

  // Crée un bouton de filtre
  function createButton(value, label, count) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "filter-btn";
    button.dataset.filter = value;
    button.setAttribute("aria-pressed", "false");
    button.innerHTML = `${label}<span class="filter-btn__count" aria-hidden="true">${count}</span>`;
    button.setAttribute("aria-label", `${label} (${count} mission${count > 1 ? "s" : ""})`);
    return button;
  }

  container.appendChild(createButton("all", "Toutes", cards.length));
  categories.forEach(({ label, count }, value) => {
    container.appendChild(createButton(value, label, count));
  });

  // Applique un filtre : masque les cartes hors catégorie puis prévient le carrousel
  function applyFilter(filter) {
    cards.forEach((card) => {
      card.hidden = filter !== "all" && card.dataset.category !== filter;
    });

    container.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.dataset.filter === filter));
    });

    document.dispatchEvent(new Event("projects:updated"));
  }

  // Un seul écouteur pour tous les boutons (délégation d'événement)
  container.addEventListener("click", (event) => {
    const button = event.target.closest(".filter-btn");
    if (button) applyFilter(button.dataset.filter);
  });

  applyFilter("all");
}

/* =========================================================
   7. VALIDATION DU FORMULAIRE EN TEMPS RÉEL
   - Vérifie chaque champ à chaque saisie
   - Message d'erreur sous le champ (lu grâce à aria-live)
   - Bordure verte / rouge + aria-invalid
   Renvoie un petit objet utilisé par le module d'envoi.
   ========================================================= */
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const MESSAGE_MIN = 20;

// Règles : chaque fonction renvoie "" si le champ est valide, sinon le message d'erreur
const VALIDATION_RULES = {
  name: (value) => {
    if (value === "") return "Le nom est obligatoire.";
    if (value.length < 2) return "Le nom doit contenir au moins 2 caractères.";
    return "";
  },
  email: (value) => {
    if (value === "") return "L'adresse email est obligatoire.";
    if (!EMAIL_REGEX.test(value)) return "Adresse email invalide (exemple : nom@domaine.fr).";
    return "";
  },
  subject: (value) => (value === "" ? "Le sujet est obligatoire." : ""),
  message: (value) => {
    if (value === "") return "Le message est obligatoire.";
    if (value.length < MESSAGE_MIN) return `Le message doit contenir au moins ${MESSAGE_MIN} caractères.`;
    return "";
  }
};

function initFormValidation(form, onChange) {
  const fields = Object.keys(VALIDATION_RULES)
    .map((name) => form.elements.namedItem(name))
    .filter(Boolean);
  const counter = document.getElementById("message-counter");

  // Erreur du champ (chaîne vide = valide)
  const getError = (field) => VALIDATION_RULES[field.name](field.value.trim());

  // Affiche l'état d'un champ (message, couleur, aria-invalid)
  function showState(field) {
    const error = getError(field);
    const errorEl = document.getElementById(`${field.id}-error`);
    // On ne réécrit le message que s'il change : évite que le lecteur d'écran le répète à chaque touche
    if (errorEl && errorEl.textContent !== error) errorEl.textContent = error;
    field.classList.toggle("form__input--invalid", error !== "");
    field.classList.toggle("form__input--valid", error === "");
    field.setAttribute("aria-invalid", String(error !== ""));
  }

  // Compteur visuel du message
  function updateCounter() {
    if (!counter || !form.elements.message) return;
    const length = form.elements.message.value.trim().length;
    counter.textContent = `${length} / ${MESSAGE_MIN}`;
    counter.classList.toggle("form__counter--ok", length >= MESSAGE_MIN);
  }

  const isValid = () => fields.every((field) => getError(field) === "");

  fields.forEach((field) => {
    // À chaque saisie : on valide le champ et on met à jour le bouton
    field.addEventListener("input", () => {
      field.dataset.touched = "true";
      showState(field);
      if (field.name === "message") updateCounter();
      onChange();
    });

    // En quittant un champ déjà touché ou vide : on affiche aussi son état
    field.addEventListener("blur", () => {
      if (field.dataset.touched === "true" || field.value === "") {
        field.dataset.touched = "true";
        showState(field);
      }
    });

    // Saisie automatique du navigateur (ne déclenche pas toujours "input")
    field.addEventListener("change", () => {
      showState(field);
      onChange();
    });
  });

  return {
    isValid,

    // Affiche toutes les erreurs et renvoie le premier champ invalide
    validateAll() {
      fields.forEach((field) => {
        field.dataset.touched = "true";
        showState(field);
      });
      return fields.find((field) => getError(field) !== "") || null;
    },

    // Remet les champs dans leur état neutre (après un envoi réussi)
    reset() {
      fields.forEach((field) => {
        delete field.dataset.touched;
        field.classList.remove("form__input--valid", "form__input--invalid");
        field.removeAttribute("aria-invalid");
        const errorEl = document.getElementById(`${field.id}-error`);
        if (errorEl) errorEl.textContent = "";
      });
      updateCounter();
    }
  };
}

/* =========================================================
   8. FORMULAIRE DE CONTACT (envoi réel via Formspree)
   Envoi avec fetch : pas de rechargement de page.
   Le bouton « TRANSMETTRE » reste désactivé tant que le formulaire est invalide.
   ========================================================= */
function initContactForm() {
  const form = document.getElementById("contact-form");
  const status = document.getElementById("form-status");
  const submitBtn = document.getElementById("form-submit");
  if (!form || !status || !submitBtn) return;

  const defaultLabel = submitBtn.textContent;
  let isSending = false;

  // Bouton actif uniquement si tout est valide et qu'aucun envoi n'est en cours
  function updateSubmitState() {
    submitBtn.disabled = isSending || !validation.isValid();
  }

  const validation = initFormValidation(form, updateSubmitState);
  updateSubmitState(); // désactivé au chargement (formulaire vide)

  // Affiche un message de succès ou d'erreur sous le formulaire
  function showStatus(message, type) {
    status.textContent = message;
    status.classList.remove("form__status--success", "form__status--error");
    if (type) status.classList.add(`form__status--${type}`);
  }

  // Active / désactive l'état « transmission en cours »
  function setLoading(loading) {
    isSending = loading;
    submitBtn.textContent = loading ? "TRANSMISSION EN COURS…" : defaultLabel;
    form.setAttribute("aria-busy", String(loading));
    updateSubmitState();
  }

  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    // Double sécurité (ex. touche Entrée) : on revérifie tout avant l'envoi
    const firstInvalid = validation.validateAll();
    if (firstInvalid) {
      showStatus("Merci de corriger les champs signalés.", "error");
      firstInvalid.focus();
      return;
    }

    // Rappel si l'identifiant Formspree n'a pas été renseigné
    const endpoint = form.getAttribute("action");
    if (endpoint.includes("[MON_ID]")) {
      showStatus("Formulaire non configuré : remplacez [MON_ID] par votre identifiant Formspree.", "error");
      return;
    }

    setLoading(true);
    showStatus("", null);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        body: new FormData(form),
        headers: { Accept: "application/json" } // Formspree répond en JSON au lieu de rediriger
      });

      if (response.ok) {
        form.reset();
        validation.reset();
        showStatus("✓ TRANSMISSION RÉUSSIE — je vous réponds rapidement.", "success");
      } else {
        // Formspree renvoie la liste des erreurs dans data.errors
        const data = await response.json().catch(() => ({}));
        const details = Array.isArray(data.errors)
          ? data.errors.map((err) => err.message).join(" ")
          : "";
        showStatus(`ÉCHEC DE LA TRANSMISSION. ${details}`.trim(), "error");
      }
    } catch (error) {
      // Erreur réseau (pas de connexion, serveur injoignable…)
      showStatus("ÉCHEC DE LA TRANSMISSION : vérifiez votre connexion et réessayez.", "error");
    } finally {
      setLoading(false);
    }
  });
}

/* =========================================================
   9. COMPTEUR DE VISITES (localStorage)
   Une visite = une session de navigation : recharger la page
   ne fait pas grimper le compteur (repère dans sessionStorage).
   Renvoie { count, isNewVisit } pour les succès.
   ========================================================= */
const VISIT_KEY = "visitCount";
const SESSION_KEY = "visitCounted";

function initVisitCounter() {
  const output = document.getElementById("visit-counter");
  let count = parseInt(storageGet(localStorage, VISIT_KEY), 10) || 0;
  let isNewVisit = false;

  if (!storageGet(sessionStorage, SESSION_KEY)) {
    count += 1;
    // Si le stockage est bloqué, on n'affiche rien plutôt qu'un chiffre faux
    if (!storageSet(localStorage, VISIT_KEY, String(count))) return { count: 0, isNewVisit: false };
    storageSet(sessionStorage, SESSION_KEY, "true");
    isNewVisit = true;
  }

  if (output) output.textContent = `Vous êtes venu ${count} fois`;
  return { count, isNewVisit };
}

/* =========================================================
   10. SUCCÈS « ACHIEVEMENT UNLOCKED »
   Notification à la 1re, 5e et 10e visite (une seule fois,
   au moment où la visite est comptée). Fermeture automatique
   après 6 secondes, ou avec le bouton ✕ / la touche Échap.
   ========================================================= */
const ACHIEVEMENTS = {
  1: { title: "Première connexion", desc: "Bienvenue sur mon portfolio, joueur !" },
  5: { title: "Habitué du réseau", desc: "5 visites : vous connaissez le chemin." },
  10: { title: "Légende du portfolio", desc: "10 visites : vous faites partie de la guilde !" }
};
const ACHIEVEMENT_DURATION = 6000;

function showAchievement({ count, isNewVisit }) {
  const achievement = ACHIEVEMENTS[count];
  const box = document.getElementById("achievement");
  if (!isNewVisit || !achievement || !box) return;

  const closeBtn = document.getElementById("achievement-close");
  document.getElementById("achievement-title").textContent = achievement.title;
  document.getElementById("achievement-desc").textContent = achievement.desc;
  box.hidden = false;

  let timer;

  function close() {
    clearTimeout(timer);
    document.removeEventListener("keydown", onKey);
    box.classList.add("achievement--hide");
    setTimeout(() => {
      box.hidden = true;
      box.classList.remove("achievement--hide");
    }, prefersReducedMotion.matches ? 0 : 300);
  }

  function onKey(event) {
    if (event.key === "Escape") close();
  }

  closeBtn.addEventListener("click", close, { once: true });
  document.addEventListener("keydown", onKey);
  timer = setTimeout(close, ACHIEVEMENT_DURATION);
}

/* =========================================================
   11. BARRES D'XP ANIMÉES AU SCROLL
   Les barres sont vidées (classe xp-bar--pending) puis se
   remplissent jusqu'à leur niveau (--progress) quand elles
   apparaissent. Sans JS ou avec animations réduites : déjà pleines.
   ========================================================= */
function initXpBars() {
  const bars = document.querySelectorAll(".xp-bar");
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) return;

  // Décalage en cascade pour les compétences
  document.querySelectorAll(".skills__grid .xp-bar__fill").forEach((fill, i) => {
    fill.style.setProperty("--xp-delay", `${0.2 + i * 0.08}s`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.remove("xp-bar--pending");
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.6 }
  );

  bars.forEach((bar) => {
    bar.classList.add("xp-bar--pending");
    observer.observe(bar);
  });
}

/* =========================================================
   12. ANIMATIONS D'ENTRÉE AU SCROLL
   Les éléments [data-reveal] apparaissent en fondu + glissement
   quand ils entrent dans l'écran. Rien n'est animé si
   l'utilisateur a activé « réduire les animations ».
   ========================================================= */
const REVEAL_DURATION = 600; // ms, identique à --reveal-duration dans le CSS

function initRevealAnimations() {
  const elements = document.querySelectorAll("[data-reveal]");
  if (prefersReducedMotion.matches || !("IntersectionObserver" in window)) return;

  // Effet cascade : chaque carte de compétence arrive 80 ms après la précédente
  document.querySelectorAll(".skills__grid [data-reveal]").forEach((el, i) => {
    el.style.setProperty("--reveal-delay", `${i * 80}ms`);
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add("is-visible");
        observer.unobserve(el); // l'animation ne se joue qu'une fois

        // Fin de l'animation : on retire les classes (durée + décalage + marge).
        // Un minuteur est plus fiable que "transitionend", qui ne se déclenche pas si
        // l'élément est déjà visible au chargement, et qui remonte depuis les enfants.
        const delay = parseFloat(el.style.getPropertyValue("--reveal-delay")) || 0;
        setTimeout(() => {
          el.classList.remove("reveal", "is-visible");
          el.style.removeProperty("--reveal-delay");
        }, REVEAL_DURATION + delay + 100);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  elements.forEach((el) => {
    el.classList.add("reveal");
    observer.observe(el);
  });
}

/* =========================================================
   13. FOOTER : année en cours
   ========================================================= */
function initFooterYear() {
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();
}

/* =========================================================
   POINT D'ENTRÉE
   - L'ordre compte : le carrousel doit exister avant les filtres
     (les filtres déclenchent "projects:updated").
   - Les animations et le succès démarrent APRÈS l'écran de boot,
     pour être visibles par l'utilisateur.
   ========================================================= */
function init() {
  initMobileMenu();
  initActiveLink();
  initThemeToggle();
  initCarousel();
  initFilters();
  initContactForm();
  initFooterYear();
  const visits = initVisitCounter();

  initBootScreen().then(() => {
    initRevealAnimations();
    initXpBars();
    showAchievement(visits);
  });
}

// Le script est chargé avec "defer" : le DOM est déjà prêt ici
init();