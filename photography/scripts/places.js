/**
 * glasshousegalary — places data
 *
 * The map itself (real, shaded continent shapes + pan/zoom) is drawn by
 * scripts/map.js using d3 + a world-atlas basemap loaded from a CDN at
 * runtime — see the comment at the top of map.js for why, and the README's
 * "The map" section for the tradeoffs.
 *
 * PLACES is what you edit day to day: one entry per pin. Photographs connect
 * to places through their canonical `place` field in scripts/data.js.
 */

// --- places --------------------------------------------------------------
// thumb/cover point at an existing collection's assets so the map works
// out of the box with the current placeholder photos.

const PLACES = [
  {
    slug: "amsterdam",
    name: "Amsterdam",
    lat: 52.37,
    lon: 4.9,
    thumb: "assets/photos/transit/thumbs/02.jpg",
    blurb:
      "Canals, brown cafes, late trains, and a standing list of places to bring friends who say they only have one night.",
    note: "Start near the water, keep dinner informal, and let the route bend toward conversation.",
  },
  {
    slug: "lisbon",
    name: "Lisbon",
    lat: 38.72,
    lon: -9.14,
    thumb: "assets/photos/tables/thumbs/01.jpg",
    blurb:
      "Hills, tiles, seafood, and the precise geometry of earning your next glass of vinho verde.",
    note: "The good version is never a straight line: climb first, eat second, linger third.",
  },
  {
    slug: "tokyo",
    name: "Tokyo",
    lat: 35.68,
    lon: 139.65,
    thumb: "assets/photos/street-light/thumbs/02.jpg",
    blurb:
      "Saved counters, station-adjacent rituals, quiet bars, and the feeling that every detail has a second detail behind it.",
    note: "Eventually this should become a dense layer of tiny, useful coordinates.",
  },
  {
    slug: "nyc",
    name: "New York",
    lat: 40.71,
    lon: -74.01,
    thumb: "assets/photos/margins/thumbs/03.jpg",
    blurb:
      "Old addresses, new appetite, neighborhood walks, and places that still know how to hold noise.",
    note: "Best read by neighborhood, mood, and how late the evening has already become.",
  },
  {
    slug: "shanghai",
    name: "Shanghai",
    lat: 31.23,
    lon: 121.47,
    thumb: "assets/photos/transit/thumbs/05.jpg",
    blurb:
      "Food memories, old routines, and the kind of city scale that rewrites your sense of distance.",
    note: "A future place for older stories, favorite corners, and things I would try to find again.",
  },
];

function getPlace(slug) {
  return PLACES.find((p) => p.slug === slug);
}
