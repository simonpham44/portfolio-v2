// ============================================================
// Petites interactions du portfolio.
// Volontairement simple et commenté : chaque bloc explique
// ce qu'il fait. Les micro-transitions sont numérotées comme
// dans la vidéo qui les a inspirées.
// ============================================================

// Réglages partagés : animations activées ou non, souris fine ou tactile.
// Si le système demande de réduire les animations, on démarre éteint.
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
let animationsOn = !reduceMotion.matches;
if (!animationsOn) document.body.classList.add("no-animations");

// 1) Année automatique dans le pied de page,
//    pour ne pas avoir à la changer à la main chaque année.
document.getElementById("year").textContent = new Date().getFullYear();

// 2) Apparition douce des sections quand elles entrent à l'écran.
//    IntersectionObserver = l'outil du navigateur qui surveille
//    si un élément devient visible pendant le défilement.
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible"); // déclenche l'animation CSS
      observer.unobserve(entry.target);      // une seule fois, pas à chaque scroll
    }
  });
}, { threshold: 0.1 }); // visible à partir de 10 % de la section affichée

// On surveille la présentation et chaque section de la page.
document.querySelectorAll(".hero, .section").forEach((el) => observer.observe(el));

// 3) Barre de menu : invisible en haut de page, elle apparaît
//    dès qu'on commence à descendre (plus de 40 px de défilement),
//    et disparaît quand on remonte tout en haut.
const nav = document.querySelector(".nav");
function updateNav() {
  nav.classList.toggle("nav-visible", window.scrollY > 40);
}
window.addEventListener("scroll", updateNav, { passive: true });
updateNav(); // état correct dès le chargement (ex. page rechargée au milieu)

// 4) Fenêtres pop-up des projets.
//    Un clic sur une carte ouvre la fenêtre <dialog> correspondante
//    au lieu d'aller sur la page du projet (qui reste le repli
//    si JavaScript est désactivé).
//    Fermeture : bouton ×, touche Échap (intégrée à <dialog>)
//    ou clic en dehors de la fenêtre.
let lastCard = null; // carte cliquée, pour y remettre le focus à la fermeture

document.querySelectorAll("[data-project]").forEach((card) => {
  card.addEventListener("click", (event) => {
    const dialog = document.getElementById(card.dataset.project);
    if (!dialog || typeof dialog.showModal !== "function") return; // repli : lien normal
    event.preventDefault();
    lastCard = card;
    // Transition 7 : la fenêtre naît depuis la carte cliquée.
    // On mesure l'écart entre le centre de la carte et le centre
    // de l'écran, le CSS s'en sert comme point de départ.
    const cardRect = card.getBoundingClientRect();
    dialog.style.setProperty("--from-x", `${cardRect.left + cardRect.width / 2 - window.innerWidth / 2}px`);
    dialog.style.setProperty("--from-y", `${cardRect.top + cardRect.height / 2 - window.innerHeight / 2}px`);
    dialog.classList.add("from-card");
    dialog.showModal();
    document.body.classList.add("dialog-open"); // fige la page derrière
    dialog.querySelector(".dialog-close").focus(); // focus accessible dès l'ouverture
  });
});

document.querySelectorAll(".project-dialog").forEach((dialog) => {
  // Bouton ×
  dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());

  // Clic en dehors : si le clic tombe hors du rectangle de la fenêtre,
  // c'est le fond assombri, donc on ferme.
  dialog.addEventListener("click", (event) => {
    const rect = dialog.getBoundingClientRect();
    const outside = event.clientX < rect.left || event.clientX > rect.right ||
                    event.clientY < rect.top || event.clientY > rect.bottom;
    if (outside) dialog.close();
  });

  // À la fermeture (×, Échap ou clic extérieur) :
  // on défige la page et on rend le focus à la carte cliquée.
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    if (lastCard) lastCard.focus();
  });
});

// 5) Parcours : chaque étape apparaît petit à petit au défilement,
//    l'une après l'autre (léger délai entre chaque étape visible).
const stepObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      // Petit délai en cascade si plusieurs étapes arrivent ensemble
      entry.target.style.transitionDelay = `${index * 0.12}s`;
      entry.target.classList.add("visible");
      stepObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.25 });
document.querySelectorAll(".timeline .step").forEach((el) => stepObserver.observe(el));

// ============================================================
// Micro-transitions 1 à 10
// ============================================================

// 6) Vidéo d'intro en haut de page.
//    Le fichier vidéo est rangé en texte (intro.mp4.b64) parce que
//    l'outil de publication ne pousse que des fichiers texte.
//    Ici on le retélécharge, on le retransforme en vraie vidéo
//    (un « blob » = un fichier fabriqué dans le navigateur),
//    puis on la lance sans le son, en boucle.
//    Si les animations sont coupées (interrupteur en bas de page
//    ou réglage système « réduire les animations »), la vidéo
//    reste en pause et le texte « Simon. » sert d'image fixe.
const introSection = document.querySelector(".intro");
const introVideo = document.getElementById("intro-video");
let introLoaded = false;

async function loadIntroVideo() {
  if (introLoaded) return;
  introLoaded = true; // une seule tentative, même si ça échoue
  try {
    const response = await fetch("intro.mp4.b64");
    const base64 = (await response.text()).replace(/\s/g, "");
    const binary = atob(base64); // texte -> octets de la vidéo
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
    introVideo.src = URL.createObjectURL(new Blob([bytes], { type: "video/mp4" }));
    syncIntroVideo();
  } catch (error) {
    // Pas de vidéo : le texte de repli reste affiché, rien ne casse.
  }
}

function syncIntroVideo() {
  if (!introVideo) return;
  if (animationsOn) {
    loadIntroVideo();
    if (introVideo.src) introVideo.play().catch(() => {});
  } else {
    introVideo.pause();
    introSection.classList.remove("playing");
  }
}

// Le texte de repli disparaît dès que la vidéo joue pour de vrai.
introVideo.addEventListener("playing", () => introSection.classList.add("playing"));
syncIntroVideo();

// ----- Transition 1 : interrupteur écrasé (animations on/off) -----
// L'écrasement est en CSS ; ici on bascule juste l'état, et
// body.no-animations coupe réellement toutes les animations.
const animToggle = document.getElementById("anim-toggle");
function syncAnimToggle() {
  animToggle.setAttribute("aria-checked", String(animationsOn));
  document.body.classList.toggle("no-animations", !animationsOn);
}
animToggle.addEventListener("click", () => {
  animationsOn = !animationsOn;
  syncAnimToggle();
  syncIntroVideo(); // pause ou relance la vidéo d'intro
  if (animationsOn) movePillTo(activeNavLink, false); // recale la pastille
});
syncAnimToggle();

// ----- Transition 4 : onglet glissant dans la navigation -----
// La pastille suit le lien survolé, sinon le lien de la section
// visible. Pour l'effet élastique, elle s'étire d'abord pour
// couvrir l'ancien ET le nouveau lien, puis se resserre.
const navLinks = [...document.querySelectorAll(".nav-links a")];
const navPill = document.querySelector(".nav-pill");
let activeNavLink = navLinks[0];
let pillTimer = null;

function placePill(link, left, width) {
  navPill.style.transform = `translateX(${left}px)`;
  navPill.style.width = `${width}px`;
  navPill.style.opacity = width > 0 ? "1" : "0";
}
function movePillTo(link, elastic = true) {
  if (!link || link.offsetParent === null && link.offsetWidth === 0) {
    navPill.style.opacity = "0";
    return;
  }
  const targetLeft = link.offsetLeft;
  const targetWidth = link.offsetWidth;
  clearTimeout(pillTimer);
  if (!elastic || !animationsOn || navPill.style.opacity !== "1") {
    placePill(link, targetLeft, targetWidth);
    return;
  }
  // 1) Étirement : la pastille couvre l'ancien et le nouveau lien
  const currentLeft = parseFloat(navPill.dataset.left || targetLeft);
  const currentWidth = parseFloat(navPill.dataset.width || targetWidth);
  const stretchLeft = Math.min(currentLeft, targetLeft);
  const stretchRight = Math.max(currentLeft + currentWidth, targetLeft + targetWidth);
  placePill(link, stretchLeft, stretchRight - stretchLeft);
  // 2) Resserrement sur le nouveau lien, avec le rebond du CSS
  pillTimer = setTimeout(() => placePill(link, targetLeft, targetWidth), 140);
  navPill.dataset.left = targetLeft;
  navPill.dataset.width = targetWidth;
}
// Mémorise la position finale à chaque déplacement simple
const basePlacePill = placePill;
placePill = function (link, left, width) {
  basePlacePill(link, left, width);
  if (width > 0) { navPill.dataset.left = left; navPill.dataset.width = width; }
};

navLinks.forEach((link) => {
  link.addEventListener("mouseenter", () => movePillTo(link));
  link.addEventListener("focus", () => movePillTo(link));
});
document.querySelector(".nav-links").addEventListener("mouseleave", () => movePillTo(activeNavLink));
window.addEventListener("resize", () => movePillTo(activeNavLink, false));

// Section visible = lien actif (la pastille y retourne toute seule)
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const link = navLinks.find((a) => a.getAttribute("href") === `#${entry.target.id}`);
    if (!link) return;
    activeNavLink = link;
    navLinks.forEach((a) => a.classList.toggle("is-active", a === link));
    if (!document.querySelector(".nav-links:hover")) movePillTo(link);
  });
}, { rootMargin: "-40% 0px -55% 0px" });
document.querySelectorAll("main section[id]").forEach((s) => sectionObserver.observe(s));
requestAnimationFrame(() => movePillTo(activeNavLink, false));

// ----- Transition 3 : boutons magnétiques (souris uniquement) -----
// Le bouton se décale vers le curseur, le texte suit un peu plus.
if (finePointer.matches) {
  document.querySelectorAll(".magnetic").forEach((button) => {
    const text = button.querySelector(".magnetic-text");
    button.addEventListener("pointermove", (event) => {
      if (!animationsOn) return;
      const rect = button.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      button.classList.add("is-magnetized");
      button.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
      if (text) text.style.transform = `translate(${dx * 0.1}px, ${dy * 0.14}px)`;
    });
    button.addEventListener("pointerleave", () => {
      button.classList.remove("is-magnetized");
      button.style.transform = "";
      if (text) text.style.transform = "";
    });
  });
}

// ----- Transition 5 : skeleton puis révélation des images -----
// Dès qu'une image de projet est chargée, son cadre passe en
// .is-loaded : le skeleton s'arrête et l'image apparaît en fondu.
document.querySelectorAll(".project-media").forEach((media) => {
  const img = media.querySelector("img");
  const reveal = () => media.classList.add("is-loaded");
  if (img.complete && img.naturalWidth > 0) reveal();
  else {
    img.addEventListener("load", reveal, { once: true });
    img.addEventListener("error", reveal, { once: true }); // pas de skeleton éternel
  }
});

// ----- Transition 9 : inclinaison selon la vitesse (souris) -----
// On mesure la vitesse horizontale de la souris sur la carte :
// plus elle va vite, plus la carte balance (skew), puis ça se calme.
if (finePointer.matches) {
  document.querySelectorAll(".project-card").forEach((card) => {
    let lastX = null, lastTime = 0, skew = 0, rafId = null;
    function settle() {
      skew *= 0.82; // le balancement s'amortit tout seul
      card.style.transform = Math.abs(skew) < 0.02 ? "" : `perspective(900px) skewX(${skew}deg)`;
      if (Math.abs(skew) >= 0.02) rafId = requestAnimationFrame(settle);
      else { card.classList.remove("is-tilting"); rafId = null; }
    }
    card.addEventListener("pointermove", (event) => {
      if (!animationsOn) return;
      const now = performance.now();
      if (lastX !== null && now > lastTime) {
        const velocity = (event.clientX - lastX) / (now - lastTime); // px par ms
        skew = Math.max(-1.8, Math.min(1.8, velocity * -1.1)); // balancement inverse, très léger
        card.classList.add("is-tilting");
        card.style.transform = `perspective(900px) skewX(${skew}deg)`;
        if (!rafId) rafId = requestAnimationFrame(settle);
      }
      lastX = event.clientX;
      lastTime = now;
    });
    card.addEventListener("pointerleave", () => { lastX = null; });
  });
}

// ----- Transition 8 : recherche de projets qui s'ouvre -----
// La loupe déroule le champ ; taper filtre les cartes en direct
// (titre, technos et texte, sans tenir compte des accents).
const searchBox = document.querySelector(".project-search");
const searchToggle = document.querySelector(".search-toggle");
const searchInput = document.getElementById("project-search-input");
const projectCards = [...document.querySelectorAll(".project-card")];
const projectEmpty = document.querySelector(".project-empty");
const normalize = (text) => text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function filterProjects() {
  const query = normalize(searchInput.value.trim());
  let visible = 0;
  projectCards.forEach((card) => {
    const match = !query || normalize(card.textContent).includes(query);
    card.classList.toggle("is-filtered-out", !match);
    if (match) visible++;
  });
  projectEmpty.hidden = visible > 0;
}
searchToggle.addEventListener("click", () => {
  const open = searchBox.classList.toggle("is-open");
  searchToggle.setAttribute("aria-expanded", String(open));
  searchToggle.setAttribute("aria-label", open ? "Fermer la recherche de projets" : "Ouvrir la recherche de projets");
  if (open) searchInput.focus();
  else { searchInput.value = ""; filterProjects(); }
});
searchInput.addEventListener("input", filterProjects);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    searchInput.value = "";
    filterProjects();
    searchBox.classList.remove("is-open");
    searchToggle.setAttribute("aria-expanded", "false");
    searchToggle.focus();
  }
});

// ----- Copier l'e-mail en un clic -----
// Un simple clic copie l'e-mail. Le bouton goutte d'eau se
// colore : un dégradé bleu-violet façon Apple Intelligence
// éclot depuis le point cliqué, et de petites formes en verre
// (cercles, anneaux, étincelles, triangles, gouttelettes)
// jaillissent autour, flottent puis s'estompent — esprit des
// micro-animations Google, mais en DA Apple : translucide,
// doux, rien de criard. Après ~2 s, retour à l'état de repos.
// Un seul libellé existe dans le HTML : pour changer de texte,
// on l'efface d'abord, on change le texte pendant qu'il est
// invisible, puis on le réaffiche. Les deux textes ne peuvent
// donc jamais se superposer.
// Animations réduites ou interrupteur éteint : copie et
// changement de couleur/libellé, sans éclat de formes.
const copyButton = document.getElementById("copy-email");
const copyLabel = copyButton.querySelector(".copy-label");
const copyBurst = document.querySelector(".copy-burst");
const copyStatus = document.querySelector(".copy-status");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const motionOff = () => reducedMotion.matches || !animationsOn;
// Numéro de séquence : si on re-clique pendant l'animation,
// l'ancienne séquence s'arrête au lieu de revenir en arrière
// par-dessus la nouvelle.
let copyRun = 0;

// Change le libellé sans fantôme : fondu sortant, échange du
// texte à opacité 0, fondu entrant. Un seul texte à la fois.
async function swapLabel(text) {
  if (copyLabel.textContent === text) return;
  if (motionOff()) { copyLabel.textContent = text; return; }
  copyLabel.classList.add("is-swapping");
  await wait(170);
  copyLabel.textContent = text;
  copyLabel.classList.remove("is-swapping");
  await wait(170);
}

async function copyEmail() {
  const email = copyButton.dataset.email;
  try {
    await navigator.clipboard.writeText(email);
    return true;
  } catch {
    const area = document.createElement("textarea");
    area.value = email;
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { ok = false; }
    area.remove();
    return ok;
  }
}

// Les petites formes de l'éclat, dessinées en SVG : cercle,
// anneau, étincelle à 4 branches, triangle arrondi, goutte.
// Remplissage translucide + fin contour blanc = verre liquide.
const SHAPES = [
  (c) => `<circle cx="10" cy="10" r="7" fill="${c}" fill-opacity="0.75" stroke="#fff" stroke-opacity="0.8"/>`,
  (c) => `<circle cx="10" cy="10" r="7" fill="none" stroke="${c}" stroke-width="3" stroke-opacity="0.8"/>`,
  (c) => `<path d="M10 1 Q11.5 8.5 19 10 Q11.5 11.5 10 19 Q8.5 11.5 1 10 Q8.5 8.5 10 1Z" fill="${c}" fill-opacity="0.85" stroke="#fff" stroke-opacity="0.7"/>`,
  (c) => `<path d="M10 3 Q10.8 2 11.8 3.4 L17.5 14 Q18.4 16 16 16 L4 16 Q1.6 16 2.5 14 L8.2 3.4 Q9.2 2 10 3Z" fill="${c}" fill-opacity="0.7" stroke="#fff" stroke-opacity="0.8"/>`,
  (c) => `<path d="M10 2 Q16 9.5 16 13 A6 6 0 1 1 4 13 Q4 9.5 10 2Z" fill="${c}" fill-opacity="0.75" stroke="#fff" stroke-opacity="0.8"/>`,
];
// Couleurs douces façon Apple : bleu, violet, rose, orange, menthe.
const SHAPE_COLORS = ["#0a84ff", "#5e5ce6", "#bf5af2", "#ff6482", "#ff9f0a", "#64d2ff", "#30d158"];

// L'éclat : ~18 formes jaillissent depuis le bouton, chacune
// avec sa direction, sa distance, sa rotation et sa durée.
// Trajectoire en arc (point haut au milieu), léger rebond
// élastique à l'apparition, puis fondu. Tout est nettoyé à
// la fin : aucun élément ne reste dans la page.
function burstShapes() {
  copyBurst.replaceChildren(); // repart propre si on re-clique
  // Anneau de verre qui s'étend autour de la goutte
  const ring = document.createElement("span");
  ring.className = "copy-ring";
  copyBurst.appendChild(ring);
  ring.animate([
    { transform: "scale(1)", opacity: 0.9 },
    { transform: "scale(1.22, 1.55)", opacity: 0 },
  ], { duration: 650, easing: "cubic-bezier(0.22, 1, 0.36, 1)" })
    .finished.then(() => ring.remove()).catch(() => ring.remove());

  const count = 18;
  for (let i = 0; i < count; i++) {
    const size = 9 + Math.random() * 11; // petites : 9 à 20 px
    const el = document.createElement("span");
    el.className = "copy-shape";
    el.style.width = el.style.height = `${size}px`;
    el.style.margin = `${-size / 2}px 0 0 ${-size / 2}px`;
    const shape = SHAPES[i % SHAPES.length];
    const color = SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
    el.innerHTML = `<svg viewBox="0 0 20 20" width="${size}" height="${size}">${shape(color)}</svg>`;
    copyBurst.appendChild(el);

    // Direction répartie tout autour, un peu plus vers le haut
    const angle = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.7;
    const distX = Math.cos(angle) * (55 + Math.random() * 75);
    const distY = Math.sin(angle) * (38 + Math.random() * 45) - 26;
    const spin = (Math.random() - 0.5) * 260;
    const duration = 820 + Math.random() * 380; // 0,8 à 1,2 s
    el.animate([
      { transform: "translate(0, 0) rotate(0deg) scale(0)", opacity: 0 },
      { transform: `translate(${distX * 0.55}px, ${distY * 0.75 - 14}px) rotate(${spin * 0.5}deg) scale(1.15)`,
        opacity: 1, offset: 0.38 },
      { transform: `translate(${distX}px, ${distY + 16}px) rotate(${spin}deg) scale(0.55)`,
        opacity: 0 },
    ], {
      duration,
      delay: Math.random() * 70,
      easing: "cubic-bezier(0.22, 1, 0.36, 1)",
      fill: "backwards",
    }).finished.then(() => el.remove()).catch(() => el.remove());
  }
}

// Le clic : copie immédiate, couleur qui éclot depuis le point
// cliqué, éclat de formes, libellé « E-mail copié ✓ », puis
// retour fluide après ~2 s. Re-cliquer relance tout proprement.
copyButton.addEventListener("click", async (event) => {
  const run = ++copyRun;
  // Point de départ de la couleur : là où on a cliqué
  // (au clavier, le centre du bouton).
  const rect = copyButton.getBoundingClientRect();
  const x = event.detail === 0 ? 50 : ((event.clientX - rect.left) / rect.width) * 100;
  const y = event.detail === 0 ? 50 : ((event.clientY - rect.top) / rect.height) * 100;
  copyButton.style.setProperty("--bloom-x", `${x}%`);
  copyButton.style.setProperty("--bloom-y", `${y}%`);

  const ok = await copyEmail();
  if (run !== copyRun) return; // un clic plus récent a pris le relais
  copyStatus.textContent = ok ? "Adresse e-mail copiée dans le presse-papiers." : "";
  if (ok) {
    copyButton.classList.add("is-done"); // la couleur éclot (CSS)
    if (!motionOff()) burstShapes();
  }
  await swapLabel(ok ? "E-mail copié ✓" : "Copie impossible");
  await wait(1750);
  if (run !== copyRun) return;
  copyButton.classList.remove("is-done"); // la couleur se retire
  await swapLabel("Copier mon e-mail");
});

// ----- Transition 10 : cœur liquide -----
// Au clic, le liquide monte dans le cœur (CSS) ; re-cliquer le vide.
const heartButton = document.getElementById("heart-button");
heartButton.addEventListener("click", () => {
  const pressed = heartButton.getAttribute("aria-pressed") === "true";
  heartButton.setAttribute("aria-pressed", String(!pressed));
});
