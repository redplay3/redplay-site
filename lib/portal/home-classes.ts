// Render these static links in the homepage shell before the portal scripts run.
const guides = [
  ["samurai", "Самурай", "Одноручный меч", "/portal/samurai/samurai.webp"],
  ["warg", "Варг", "Кастеты", "/portal/classes/warg.webp"],
] as const;
export const homeClasses = `<section id="classes" aria-labelledby="rp-class-heading">
<div class="line"><h2 id="rp-class-heading">Классы Lineage 2 Main</h2></div>
<div class="rp-cards">${guides
  .map(
    ([id, title, weapon, image]) => `
<a class="rp-class rp-${id}" href="/lineage-2/classes/main/${id}">
  <img src="${image}" loading="lazy" decoding="async" width="840" height="840" alt="">
  <strong>${title}</strong><span>${weapon}</span>
  <b>Открыть гайд <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg></b>
</a>`,
  )
  .join("")}</div></section>`;
