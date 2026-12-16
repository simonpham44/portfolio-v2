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
