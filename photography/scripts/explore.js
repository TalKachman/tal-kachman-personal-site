const Explore = {
  activeType: "all",
  activeValue: "",
  query: "",
  grid: null,

  init() {
    this.grid = document.getElementById("explore-grid");
    if (!this.grid) return;

    this.renderPlaceStories();

    this.renderFilterGroup(
      document.getElementById("collection-filters"),
      "collection",
      COLLECTIONS.map((collection) => ({ value: collection.slug, label: collection.title }))
    );
    this.renderFilterGroup(
      document.getElementById("place-filters"),
      "place",
      PLACES.map((place) => ({ value: place.slug, label: place.name }))
    );
    this.renderFilterGroup(
      document.getElementById("tag-filters"),
      "tag",
      allTags().map((tag) => ({ value: tag, label: `#${tag}` }))
    );

    this.readUrl();
    this.bindEvents();
    this.render();
  },

  renderPlaceStories() {
    const container = document.getElementById("place-stories");
    if (!container) return;

    PLACES.forEach((place) => {
      const photos = photosForPlace(place.slug);
      const card = document.createElement("a");
      card.className = "place-story";
      card.href = `place.html?place=${place.slug}`;

      const image = document.createElement("img");
      image.src = place.thumb.replace("/thumbs/", "/");
      image.alt = `Photographic story from ${place.name}`;
      image.loading = "lazy";

      const copy = document.createElement("div");
      copy.className = "place-story-copy";
      copy.innerHTML = `
        <span class="place-story-count">${photos.length} photographs</span>
        <h3 class="display">${place.name}</h3>
        <p>${place.blurb}</p>
        <blockquote>${place.note}</blockquote>
        <span class="place-story-link">Read the place →</span>
      `;

      card.appendChild(image);
      card.appendChild(copy);
      container.appendChild(card);
    });
  },

  renderFilterGroup(container, type, options) {
    options.forEach((option) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "facet-filter";
      button.dataset.type = type;
      button.dataset.value = option.value;
      button.textContent = option.label;
      button.setAttribute("aria-pressed", "false");
      container.appendChild(button);
    });
  },

  readUrl() {
    const params = new URLSearchParams(location.search);
    for (const type of ["collection", "place", "tag"]) {
      if (params.has(type)) {
        this.activeType = type;
        this.activeValue = params.get(type);
        break;
      }
    }
  },

  bindEvents() {
    document.querySelector(".explore-tools").addEventListener("click", (event) => {
      const filter = event.target.closest(".facet-filter");
      if (!filter) return;
      const isCurrent = this.activeType === filter.dataset.type && this.activeValue === filter.dataset.value;
      this.activeType = isCurrent ? "all" : filter.dataset.type;
      this.activeValue = isCurrent ? "" : filter.dataset.value;
      this.updateUrl();
      this.render();
    });

    document.getElementById("archive-search").addEventListener("input", (event) => {
      this.query = event.target.value.trim().toLowerCase();
      this.render();
    });

    document.getElementById("clear-filters").addEventListener("click", () => {
      this.activeType = "all";
      this.activeValue = "";
      this.query = "";
      document.getElementById("archive-search").value = "";
      this.updateUrl();
      this.render();
    });
  },

  updateUrl() {
    const params = new URLSearchParams();
    if (this.activeType !== "all") params.set(this.activeType, this.activeValue);
    const suffix = params.toString() ? `?${params}` : location.pathname;
    history.replaceState({}, "", suffix);
  },

  matchingPhotos() {
    let photos = allPhotos();
    if (this.activeType === "collection") {
      photos = photosForCollection(this.activeValue);
    } else if (this.activeType === "place") {
      photos = photosForPlace(this.activeValue);
    } else if (this.activeType === "tag") {
      photos = photosForTag(this.activeValue);
    }

    if (this.query) {
      photos = photos.filter((photo) => {
        const haystack = [
          photo.caption,
          placeName(photo.place),
          ...photo.tags,
          ...collectionTitles(photo),
        ].join(" ").toLowerCase();
        return haystack.includes(this.query);
      });
    }
    return photos;
  },

  render() {
    document.querySelectorAll(".facet-filter").forEach((button) => {
      const active = button.dataset.type === this.activeType && button.dataset.value === this.activeValue;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    const photos = this.matchingPhotos();
    const noun = photos.length === 1 ? "photograph" : "photographs";
    document.getElementById("result-count").textContent = `${photos.length} ${noun}`;
    renderMasonryGrid(this.grid, photos);
  },
};

document.addEventListener("DOMContentLoaded", () => Explore.init());
