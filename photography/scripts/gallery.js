/**
 * Field Coordinates — shared photograph rendering and lightbox.
 * Depends on scripts/data.js and, for place names, scripts/places.js.
 */

function placeName(slug) {
  if (typeof getPlace !== "function") return slug;
  return getPlace(slug)?.name || slug;
}

function facetMarkup(photo) {
  const place = photo.place
    ? `<a href="place.html?place=${photo.place}">${placeName(photo.place)}</a>`
    : "";
  const tags = photo.tags
    .slice(0, 2)
    .map((tag) => `<a href="explore.html?tag=${encodeURIComponent(tag)}">#${tag}</a>`)
    .join("");
  return `<span class="facet-place">${place}</span><span class="facet-tags">${tags}</span>`;
}

const Lightbox = {
  el: null,
  imgEl: null,
  titleEl: null,
  metaEl: null,
  photos: [],
  index: 0,
  lastTrigger: null,

  init() {
    if (this.el) return;
    const el = document.createElement("div");
    el.className = "lightbox";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-hidden", "true");
    el.innerHTML = `
      <div class="lightbox-stage">
        <button class="lightbox-close" aria-label="Close photograph">Close ×</button>
        <button class="lightbox-prev" aria-label="Previous photograph">&#8249;</button>
        <button class="lightbox-next" aria-label="Next photograph">&#8250;</button>
        <img class="lightbox-image" src="" alt="">
        <div class="lightbox-caption">
          <div class="cap-title"></div>
          <div class="cap-meta"></div>
        </div>
      </div>
    `;
    document.body.appendChild(el);

    this.el = el;
    this.imgEl = el.querySelector(".lightbox-image");
    this.titleEl = el.querySelector(".cap-title");
    this.metaEl = el.querySelector(".cap-meta");

    el.querySelector(".lightbox-close").addEventListener("click", () => this.close());
    el.querySelector(".lightbox-prev").addEventListener("click", () => this.step(-1));
    el.querySelector(".lightbox-next").addEventListener("click", () => this.step(1));
    el.addEventListener("click", (event) => {
      if (event.target === el) this.close();
    });
    document.addEventListener("keydown", (event) => {
      if (!el.classList.contains("active")) return;
      if (event.key === "Escape") this.close();
      if (event.key === "ArrowLeft") this.step(-1);
      if (event.key === "ArrowRight") this.step(1);
    });
  },

  open(photos, index, trigger = null) {
    this.photos = photos;
    this.index = index;
    this.lastTrigger = trigger;
    this.render();
    this.el.classList.add("active");
    this.el.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    this.el.querySelector(".lightbox-close").focus();
  },

  close() {
    this.el.classList.remove("active");
    this.el.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    this.lastTrigger?.focus();
  },

  step(delta) {
    this.index = (this.index + delta + this.photos.length) % this.photos.length;
    this.render();
  },

  render() {
    const photo = this.photos[this.index];
    if (!photo) return;
    this.imgEl.src = photoSrc(photo);
    this.imgEl.alt = photo.caption || "Photograph from the archive";
    this.titleEl.textContent = photo.caption || "";
    this.metaEl.innerHTML = facetMarkup(photo);
  },
};

function buildTile(photo, photoList, indexInList) {
  const tile = document.createElement("figure");
  tile.className = "tile";
  tile.style.setProperty("--ar", photo.w / photo.h);

  const button = document.createElement("button");
  button.className = "tile-button";
  button.type = "button";
  button.setAttribute("aria-label", `Open ${photo.caption || "photograph"}`);

  const img = document.createElement("img");
  img.loading = "lazy";
  img.src = photoThumb(photo);
  img.alt = photo.caption || photo.albumTitle;
  img.width = photo.w;
  img.height = photo.h;

  const info = document.createElement("figcaption");
  info.className = "tile-info";
  info.innerHTML = `
    <span class="tile-caption">${photo.caption || ""}</span>
    <span class="tile-album">${photo.albumTitle || ""}</span>
    <span class="tile-facets">${facetMarkup(photo)}</span>
  `;

  button.appendChild(img);
  tile.appendChild(button);
  tile.appendChild(info);
  button.addEventListener("click", () => Lightbox.open(photoList, indexInList, button));
  return tile;
}

function renderMasonryGrid(containerEl, photos) {
  containerEl.innerHTML = "";
  if (!photos.length) {
    const empty = document.createElement("p");
    empty.className = "empty-state";
    empty.textContent = "No photographs match this view yet.";
    containerEl.appendChild(empty);
    return;
  }
  photos.forEach((photo, index) => containerEl.appendChild(buildTile(photo, photos, index)));
}

function buildCollectionCard(album) {
  const card = document.createElement("a");
  card.className = "collection-card";
  card.href = `album.html?album=${album.slug}`;

  const cover = album.photos[0];
  const img = document.createElement("img");
  img.loading = "lazy";
  img.src = photoThumb(cover);
  img.alt = album.title;

  const body = document.createElement("div");
  body.className = "collection-card-body";
  body.innerHTML = `
    <span class="count">${album.photos.length} photos · ${album.dates}</span>
    <h3 class="display">${album.title}</h3>
    <p>${album.description}</p>
  `;

  card.appendChild(img);
  card.appendChild(body);
  return card;
}

function renderCollectionsGrid(containerEl, albums) {
  containerEl.innerHTML = "";
  albums.forEach((album) => containerEl.appendChild(buildCollectionCard(album)));
}

document.addEventListener("DOMContentLoaded", () => Lightbox.init());
