const posterIds = ["k16j-k19", "v37j-p16", "d10b"];
const coverIds = ["v37j-p16", "p59j-pro"];

const escape = value => String(value).replace(/[&<>"']/g, char => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[char]);

function photo(image) {
  return `<img src="..${escape(image.path)}" alt="" width="${image.width}" height="${image.height}" decoding="async" loading="lazy">`;
}

function entryCover(featured, starting, words) {
  const text = key => escape(words[key]);
  return `<section class="ac-cover ac-olive" aria-labelledby="showroom-title">
    <div class="o-entry">
      <div class="o-layout">
        <div class="o-copy">
          <header class="o-meta"><h1 id="showroom-title" data-t="seoTitle">${text("seoTitle")}</h1><span data-t="introRegion">${text("introRegion")}</span></header>
          <p class="o-kind" data-t="heroKind">${text("heroKind")}</p>
          <h2 id="hero-title" class="o-model">${escape(featured.name)}</h2>
          <h3 class="o-line" data-t="heroLine">${text("heroLine")}</h3>
          <p class="ac-summary" data-t="heroSummary">${text("heroSummary")}</p>
          <div class="ac-offer">
            <p class="ac-price"><strong data-hero-price>${escape(featured.prices.display)}</strong><span data-t="included">${text("included")}</span></p>
            <div class="ac-actions">
              <a href="#collection"><span data-t="browse">${text("browse")}</span><span aria-hidden="true">↓</span></a>
              <button type="button" data-show-featured><span data-t="thisLock">${text("thisLock")}</span><span aria-hidden="true">↗</span></button>
            </div>
          </div>
        </div>
        <figure class="o-view" data-aria="heroFigure" aria-label="${text("heroFigure")}">
          <div class="o-mounted hero-board">
            <span class="panel-view o-face">
              <img class="o-lock o-out" src="../assets/v37-out.webp" width="131" height="635" data-alt="exteriorAlt" alt="${text("exteriorAlt")}" fetchpriority="high">
              <button class="o-retry o-out" type="button" data-hero-image-retry hidden data-t="retryExterior">${text("retryExterior")}</button>
            </span>
            <span class="panel-view o-face">
              <img class="o-lock o-in" src="../assets/v37-in.webp" width="128" height="633" data-alt="interiorAlt" alt="${text("interiorAlt")}" fetchpriority="high">
              <button class="o-retry o-in" type="button" data-hero-image-retry hidden data-t="retryInterior">${text("retryInterior")}</button>
            </span>
          </div>
          <figcaption class="o-controls">
            <fieldset><legend data-t="viewsCaption">${text("viewsCaption")}</legend>
              <label><input type="radio" name="olive-panel" value="outside" checked><span><b data-t="outside">${text("outside")}</b><small data-t="hiddenPrint">${text("hiddenPrint")}</small></span></label>
              <label><input type="radio" name="olive-panel" value="inside"><span><b data-t="inside">${text("inside")}</b><small data-t="indoorScreen">${text("indoorScreen")}</small></span></label>
            </fieldset>
          </figcaption>
        </figure>
      </div>
    </div>
    <aside class="ac-catalog" aria-labelledby="showroom-title">
      <p data-t="seoAnswer">${text("seoAnswer")}</p>
      <div class="ac-g13"><img src="..${escape(starting.cardImage.path)}" width="${starting.cardImage.width}" height="${starting.cardImage.height}" data-alt="introImageAlt" alt="${text("introImageAlt")}">
        <span>${escape(starting.name)}</span><span class="ac-g13-price"><span data-t="introPriceLabel">${text("introPriceLabel")}</span> <b>${escape(starting.prices.display)}</b></span>
      </div>
    </aside>
  </section>`;
}

function posterRail(byId, words) {
  const posters = posterIds.map(id => {
    const model = byId.get(id);
    return `<a class="edition-cover" data-model="${id}" href="/zh/lock/${id}/">
        <div class="edition-image">${photo(model.imageInfo)}</div>
        <div class="edition-caption"><small>${escape(words[model.group])}</small><strong>${escape(model.name)}</strong><span>${escape(model.prices.display)} · ${escape(words.included)}</span><i aria-hidden="true">↗</i></div>
      </a>`;
  });
  return `<div class="collection-editions" data-more-models="查看其余 {count} 款" data-fewer-models="收起">\n      ${posters.join("\n      ")}\n    </div>`;
}

function modelIndex(catalog, byId, words) {
  const ordered = [...coverIds.map(id => byId.get(id)),
    ...catalog.filter(model => !coverIds.includes(model.id)).sort((a, b) => b.price - a.price)];
  // The single-file, offline showroom can switch locale without navigating.
  // Preserve its relative model links alongside the canonical Chinese links.
  const offlineLinks = catalog.map(model => `<a class="studio-link lock-card" data-relative-link href="lock/${model.id}/" aria-describedby="model-prices-included">
        <div class="dir-thumb">${photo(model.thumbnailInfo)}</div><span><b class="dir-index-model">${escape(model.name)}</b><small class="dir-index-price">${escape(model.prices.display)}</small></span>
      </a>`);
  const links = ordered.map(model => {
    const featured = coverIds.includes(model.id);
    const highlights = model.feature.highlights.slice(0, featured ? undefined : 1).map(field => escape(field.zh)).join(" · ");
    return `<a class="index-piece${featured ? " index-cover" : ""}" data-product="${model.id}" data-local-link href="/zh/lock/${model.id}/" aria-describedby="model-prices-included">
        <div class="index-stage">${photo(model.cardImage)}</div>
        <span class="index-information"><small class="index-category">${escape(words[model.group])}</small><b class="dir-index-model">${escape(model.name)}</b><span class="index-features">${highlights}</span><small class="dir-index-price">${escape(model.prices.display)}</small><span class="index-arrow" aria-hidden="true">↗</span></span>
      </a>`;
  });
  return `<div class="section-actions model-detail-links olive-editions">\n      ${[...offlineLinks, ...links].join("\n      ")}\n    </div>`;
}

export function renderOliveHome(html, catalog, sources) {
  const models = new Map(catalog.map(model => [model.id, model]));
  const words = sources.showroomWords.zh;
  const sections = {
    cover: entryCover(models.get("v37j-p16"), models.get("g13"), words),
    posters: posterRail(models, words),
    index: modelIndex(catalog, models, words),
  };
  for (const [name, section] of Object.entries(sections)) {
    const start = `<!-- olive-home:${name} -->`;
    const end = `<!-- /olive-home:${name} -->`;
    const slot = new RegExp(start + "[\\s\\S]*?" + end, "g");
    if ([...html.matchAll(slot)].length !== 1) throw new Error(`Expected one Chinese showroom ${name} slot`);
    html = html.replace(slot, () => start + "\n  " + section + "\n  " + end);
  }
  return html;
}
