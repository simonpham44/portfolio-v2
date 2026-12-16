// ============================================================
// Petites interactions du portfolio.
// Volontairement très simple : deux fonctions seulement.
// ============================================================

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
