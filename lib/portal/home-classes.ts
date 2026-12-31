// Render these static links in the homepage shell before the portal scripts run.
const guides = [
  ["samurai", "Самурай", "Одноручный меч", "/portal/samurai/samurai.webp"],
  ["warg", "Варг", "Кастеты", "/portal/classes/warg.webp"],
  ["spectral-master", "Владыка Теней", "Призыватель Веньо", "/articles/main-solo-2027/wynn-spectral-master.webp"],
] as const;
export const homeClasses = `<section id="classes" aria-labelledby="rp-class-heading">
<div class="line"><h2 id="rp-class-heading">Классы Lineage 2 Main</h2></div>
<div class="rp-cards">${guides
  .map(
    ([id, title, weapon, image]) => `
<article class="rp-class rp-${id}">
<a class="rp-guide" href="/lineage-2/classes/main/${id}">
  <img src="${image}" loading="lazy" decoding="async" width="840" height="840" alt="">
  <strong>${title} <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></strong><span class="rp-weapon">${weapon}</span>
</a>
<div class="rp-home-feedback" data-class-path="/lineage-2/classes/main/${id}"></div>
</article>`,
  )
  .join("")}</div></section>`;
