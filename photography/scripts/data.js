/**
 * Field Coordinates — canonical photograph archive.
 *
 * Every photograph is defined exactly once in PHOTOS. Its physical files can
 * remain in any existing folder; sourceFolder points to that folder. Series,
 * places, tags, and the homepage are views over these records.
 *
 * To add a photograph:
 * 1. Prepare the full image + thumbnail with tools/prepare_photos.py.
 * 2. Add one PHOTOS entry below.
 * 3. Add its id to any curated COLLECTIONS.photoIds where ordering matters.
 */

const PHOTOS = [
  { id: "transit-01", sourceFolder: "transit", file: "01.jpg", w: 1000, h: 1500, caption: "Platform, early", place: "amsterdam", collections: ["transit", "humankind"], tags: ["platform", "morning", "people"], featured: true },
  { id: "transit-02", sourceFolder: "transit", file: "02.jpg", w: 1500, h: 1000, caption: "Window seat", place: "amsterdam", collections: ["transit"], tags: ["window", "train", "motion"] },
  { id: "transit-03", sourceFolder: "transit", file: "03.jpg", w: 1200, h: 1200, caption: "Waiting room", place: "tokyo", collections: ["transit", "humankind"], tags: ["waiting", "station", "people"] },
  { id: "transit-04", sourceFolder: "transit", file: "04.jpg", w: 900, h: 1350, caption: "Departures", place: "shanghai", collections: ["transit"], tags: ["station", "signs", "departure"] },
  { id: "transit-05", sourceFolder: "transit", file: "05.jpg", w: 1600, h: 900, caption: "Last train", place: "shanghai", collections: ["transit", "street-light"], tags: ["train", "night", "motion"] },
  { id: "transit-06", sourceFolder: "transit", file: "06.jpg", w: 1100, h: 1450, caption: "Transfer", place: "nyc", collections: ["transit", "humankind"], tags: ["commute", "people", "station"] },

  { id: "tables-01", sourceFolder: "tables", file: "01.jpg", w: 1000, h: 1500, caption: "Second course", place: "lisbon", collections: ["tables"], tags: ["dinner", "food", "restaurant"], featured: true },
  { id: "tables-02", sourceFolder: "tables", file: "02.jpg", w: 1500, h: 1000, caption: "Long lunch", place: "lisbon", collections: ["tables", "humankind"], tags: ["lunch", "people", "restaurant"] },
  { id: "tables-03", sourceFolder: "tables", file: "03.jpg", w: 1200, h: 1200, caption: "Bar seat", place: "tokyo", collections: ["tables", "humankind"], tags: ["bar", "portrait", "night"] },
  { id: "tables-04", sourceFolder: "tables", file: "04.jpg", w: 900, h: 1350, caption: "Still warm", place: "shanghai", collections: ["tables"], tags: ["food", "restaurant", "detail"] },
  { id: "tables-05", sourceFolder: "tables", file: "05.jpg", w: 1600, h: 900, caption: "Communal table", place: "nyc", collections: ["tables", "humankind"], tags: ["people", "dinner", "gathering"] },
  { id: "tables-06", sourceFolder: "tables", file: "06.jpg", w: 1100, h: 1450, caption: "After hours", place: "amsterdam", collections: ["tables", "street-light"], tags: ["night", "restaurant", "empty"], featured: true },

  { id: "street-01", sourceFolder: "street-light", file: "01.jpg", w: 1000, h: 1500, caption: "Corner store", place: "tokyo", collections: ["street-light", "humankind"], tags: ["night", "shop", "people"] },
  { id: "street-02", sourceFolder: "street-light", file: "02.jpg", w: 1500, h: 1000, caption: "Empty avenue", place: "tokyo", collections: ["street-light"], tags: ["night", "street", "empty"], featured: true },
  { id: "street-03", sourceFolder: "street-light", file: "03.jpg", w: 1200, h: 1200, caption: "Neon, wet pavement", place: "shanghai", collections: ["street-light"], tags: ["neon", "rain", "night"] },
  { id: "street-04", sourceFolder: "street-light", file: "04.jpg", w: 900, h: 1350, caption: "Walk home", place: "nyc", collections: ["street-light", "humankind"], tags: ["night", "walking", "people"] },
  { id: "street-05", sourceFolder: "street-light", file: "05.jpg", w: 1600, h: 900, caption: "Overpass", place: "amsterdam", collections: ["street-light", "transit"], tags: ["architecture", "night", "transit"] },
  { id: "street-06", sourceFolder: "street-light", file: "06.jpg", w: 1100, h: 1450, caption: "Blue hour", place: "lisbon", collections: ["street-light"], tags: ["blue-hour", "street", "twilight"] },

  { id: "margins-01", sourceFolder: "margins", file: "01.jpg", w: 1000, h: 1500, caption: "Stairwell", place: "nyc", collections: ["margins"], tags: ["architecture", "black-and-white", "stairs"] },
  { id: "margins-02", sourceFolder: "margins", file: "02.jpg", w: 1500, h: 1000, caption: "Fence line", place: "shanghai", collections: ["margins"], tags: ["geometry", "black-and-white", "street"] },
  { id: "margins-03", sourceFolder: "margins", file: "03.jpg", w: 1200, h: 1200, caption: "Shadow, noon", place: "nyc", collections: ["margins"], tags: ["shadow", "black-and-white", "geometry"], featured: true },
  { id: "margins-04", sourceFolder: "margins", file: "04.jpg", w: 900, h: 1350, caption: "Doorway", place: "lisbon", collections: ["margins", "humankind"], tags: ["doorway", "people", "black-and-white"] },
  { id: "margins-05", sourceFolder: "margins", file: "05.jpg", w: 1600, h: 900, caption: "Parking lot", place: "amsterdam", collections: ["margins"], tags: ["empty", "geometry", "black-and-white"] },
  { id: "margins-06", sourceFolder: "margins", file: "06.jpg", w: 1100, h: 1450, caption: "Reflection", place: "tokyo", collections: ["margins", "humankind"], tags: ["reflection", "people", "black-and-white"] },
];

const COLLECTIONS = [
  {
    slug: "transit",
    title: "Transit",
    dates: "2023 — ongoing",
    description: "Trains, platforms, the in-between. Photographs taken on the way to somewhere else.",
    photoIds: ["transit-01", "transit-02", "transit-03", "transit-04", "transit-05", "transit-06", "street-05"],
  },
  {
    slug: "tables",
    title: "Tables",
    dates: "2022 — ongoing",
    description: "Dinners, coffee, and the bottoms of glasses and plates in places I can't always pronounce.",
    photoIds: ["tables-01", "tables-02", "tables-03", "tables-04", "tables-05", "tables-06"],
  },
  {
    slug: "street-light",
    title: "Street Light",
    dates: "2023 — ongoing",
    description: "Cities after dark. Neon, sodium, and whatever is left of the sky.",
    photoIds: ["street-02", "street-03", "street-01", "street-04", "street-05", "street-06", "transit-05", "tables-06"],
  },
  {
    slug: "margins",
    title: "Margins",
    dates: "2021 — ongoing",
    description: "Black and white. The edges of frames, and everything easy to overlook.",
    photoIds: ["margins-03", "margins-01", "margins-02", "margins-04", "margins-05", "margins-06"],
  },
  {
    slug: "humankind",
    title: "Humankind",
    dates: "Various years",
    description: "People caught between performance and privacy: waiting, eating, leaving, and looking back.",
    photoIds: ["transit-01", "tables-03", "street-01", "transit-03", "tables-05", "street-04", "margins-04", "margins-06"],
  },
];

function getPhoto(id) {
  return PHOTOS.find((photo) => photo.id === id);
}

function photoSrc(photoOrFolder, file) {
  if (typeof photoOrFolder === "object") {
    return `assets/photos/${photoOrFolder.sourceFolder}/${photoOrFolder.file}`;
  }
  return `assets/photos/${photoOrFolder}/${file}`;
}

function photoThumb(photoOrFolder, file) {
  if (typeof photoOrFolder === "object") {
    return `assets/photos/${photoOrFolder.sourceFolder}/thumbs/${photoOrFolder.file}`;
  }
  return `assets/photos/${photoOrFolder}/thumbs/${file}`;
}

function collectionForPhoto(photo) {
  return COLLECTIONS.find((collection) => collection.photoIds.includes(photo.id));
}

function collectionTitles(photo) {
  return photo.collections
    .map((slug) => COLLECTIONS.find((collection) => collection.slug === slug)?.title)
    .filter(Boolean);
}

function enrichPhoto(photo, contextCollection = null) {
  const context = contextCollection
    ? COLLECTIONS.find((collection) => collection.slug === contextCollection)
    : collectionForPhoto(photo);
  return {
    ...photo,
    albumSlug: photo.sourceFolder,
    albumTitle: context?.title || collectionTitles(photo)[0] || "Archive",
    contextCollection: contextCollection || context?.slug || "",
  };
}

function getCollection(slug) {
  const collection = COLLECTIONS.find((item) => item.slug === slug);
  if (!collection) return null;
  return {
    ...collection,
    photos: collection.photoIds.map(getPhoto).filter(Boolean).map((photo) => enrichPhoto(photo, slug)),
  };
}

// Compatibility name retained for the existing album pages.
function getAlbum(slug) {
  return getCollection(slug);
}

const ALBUMS = COLLECTIONS.map((collection) => getCollection(collection.slug));

function allPhotos() {
  return PHOTOS.map((photo) => enrichPhoto(photo));
}

function featuredPhotos() {
  return PHOTOS.filter((photo) => photo.featured).map((photo) => enrichPhoto(photo));
}

function photosForPlace(placeSlug) {
  return PHOTOS.filter((photo) => photo.place === placeSlug).map((photo) => enrichPhoto(photo));
}

function photosForTag(tag) {
  return PHOTOS.filter((photo) => photo.tags.includes(tag)).map((photo) => enrichPhoto(photo));
}

function photosForCollection(collectionSlug) {
  return getCollection(collectionSlug)?.photos || [];
}

function allTags() {
  return [...new Set(PHOTOS.flatMap((photo) => photo.tags))].sort();
}
