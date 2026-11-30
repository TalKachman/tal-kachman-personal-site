/**
 * glasshousegalary — interactive world map
 *
 * Real, shaded continent shapes (not a dot grid) with pan/zoom, so there's
 * room to keep adding pins over time. This trades the "everything is local,
 * no network calls" purity of the rest of the site for a proper map: it
 * loads d3 + a public-domain basemap (Natural Earth via the world-atlas
 * package) from a CDN at runtime. That means:
 *   - You need an internet connection to see the map (the rest of the site
 *     still works fully offline).
 *   - d3.js / topojson-client / the basemap json are pulled in via <script>
 *     tags in map.html, not npm — no build step either way.
 *
 * Depends on scripts/places.js being loaded first.
 */

const WORLD_ATLAS_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
const DENSITY_RASTERS = [
  "assets/density/density-1x.png",
  "assets/density/density-2x.png",
  "assets/density/density-4x.png",
  "assets/density/density-8x.png",
];
const VIEW_W = 960;
const VIEW_H = 500;

async function renderWorldMap(mountEl) {
  mountEl.innerHTML = `<p class="map-status">Loading map…</p>`;

  let topology;
  try {
    const res = await fetch(WORLD_ATLAS_URL);
    if (!res.ok) throw new Error(`${res.status}`);
    topology = await res.json();
  } catch (err) {
    mountEl.innerHTML = `
      <p class="map-status map-status-error">
        Couldn't load the map basemap (needs an internet connection). Places
        are still browsable from <a href="albums.html">the collections page</a>.
      </p>`;
    return;
  }

  mountEl.innerHTML = "";
  const land = topojson.feature(topology, topology.objects.countries);

  const svg = d3
    .select(mountEl)
    .append("svg")
    .attr("viewBox", `0 0 ${VIEW_W} ${VIEW_H}`)
    .attr("class", "world-map-svg");

  const projection = d3.geoNaturalEarth1().fitSize([VIEW_W, VIEW_H], land);
  const path = d3.geoPath(projection);

  const zoomLayer = svg.append("g").attr("class", "zoom-layer");

  const defs = svg.append("defs");
  const densityMask = defs
    .append("mask")
    .attr("id", "travel-density-mask")
    .attr("maskUnits", "userSpaceOnUse")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", VIEW_W)
    .attr("height", VIEW_H)
    .style("mask-type", "luminance");

  const densityMaskImage = densityMask
    .append("image")
    .attr("href", DENSITY_RASTERS[0])
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", VIEW_W)
    .attr("height", VIEW_H)
    .attr("preserveAspectRatio", "none");

  zoomLayer
    .append("g")
    .attr("class", "land")
    .selectAll("path")
    .data(land.features)
    .join("path")
    .attr("d", path);

  zoomLayer
    .append("g")
    .attr("class", "density-layer")
    .attr("aria-hidden", "true")
    .append("rect")
    .attr("class", "density-raster")
    .attr("x", 0)
    .attr("y", 0)
    .attr("width", VIEW_W)
    .attr("height", VIEW_H)
    .attr("mask", "url(#travel-density-mask)");

  const pinsLayer = zoomLayer.append("g").attr("class", "pins-layer");

  const pins = pinsLayer
    .selectAll("g")
    .data(PLACES)
    .join("g")
    .attr("class", "map-pin")
    .attr("transform", (d) => {
      const [x, y] = projection([d.lon, d.lat]);
      return `translate(${x},${y})`;
    })
    .style("cursor", "pointer");

  pins.append("circle").attr("class", "map-pin-glow").attr("r", 9);
  pins.append("circle").attr("class", "map-pin-dot").attr("r", 3.2);

  // hover preview popover (plain HTML, positioned to follow the pin on screen)
  const popover = document.createElement("div");
  popover.className = "map-popover glass";
  popover.innerHTML = `
    <img class="map-popover-img" src="" alt="">
    <div class="map-popover-body">
      <span class="map-popover-name"></span>
      <span class="map-popover-hint">Click to open →</span>
    </div>
  `;
  popover.style.display = "none";
  mountEl.appendChild(popover);
  const popoverImg = popover.querySelector(".map-popover-img");
  const popoverName = popover.querySelector(".map-popover-name");

  let currentTransform = d3.zoomIdentity;
  let densityResolution = 0;

  function updateDensityResolution(scale) {
    const nextResolution = Math.min(
      DENSITY_RASTERS.length - 1,
      Math.max(0, Math.ceil(Math.log2(scale)))
    );
    if (nextResolution === densityResolution) return;
    densityResolution = nextResolution;
    densityMaskImage.attr("href", DENSITY_RASTERS[densityResolution]);
  }

  function positionPopover(place, screenX, screenY) {
    popoverImg.src = place.thumb;
    popoverImg.alt = place.name;
    popoverName.textContent = place.name;
    popover.style.display = "flex";

    const bounds = mountEl.getBoundingClientRect();
    let translateX = "-50%";
    const pctX = (screenX / bounds.width) * 100;
    if (pctX < 15) translateX = "0%";
    if (pctX > 85) translateX = "-100%";

    popover.style.left = `${screenX}px`;
    popover.style.top = `${screenY}px`;
    popover.style.transform = `translate(${translateX}, calc(-100% - 16px))`;
  }

  pins
    .on("mouseenter", function (event, d) {
      const [x, y] = projection([d.lon, d.lat]);
      const transformed = currentTransform.apply([x, y]);
      const scaleFactor = mountEl.querySelector("svg").clientWidth / VIEW_W;
      positionPopover(d, transformed[0] * scaleFactor, transformed[1] * scaleFactor);
    })
    .on("mouseleave", () => {
      popover.style.display = "none";
    })
    .on("click", (event, d) => {
      window.location.href = `place.html?place=${d.slug}`;
    });

  // pan + zoom — keeps pin size constant regardless of zoom level
  const zoom = d3
    .zoom()
    .scaleExtent([1, 8])
    .translateExtent([
      [0, 0],
      [VIEW_W, VIEW_H],
    ])
    .on("zoom", (event) => {
      currentTransform = event.transform;
      updateDensityResolution(event.transform.k);
      zoomLayer.attr("transform", event.transform);
      pins.attr("transform", (d) => {
        const [x, y] = projection([d.lon, d.lat]);
        return `translate(${x},${y}) scale(${1 / event.transform.k})`;
      });
      popover.style.display = "none";
    });

  svg.call(zoom);

  // zoom controls
  const controls = document.createElement("div");
  controls.className = "map-controls";
  controls.innerHTML = `
    <button type="button" class="map-control" data-zoom="in" aria-label="Zoom in">+</button>
    <button type="button" class="map-control" data-zoom="out" aria-label="Zoom out">&minus;</button>
    <button type="button" class="map-control" data-zoom="reset" aria-label="Reset view">⟲</button>
  `;
  mountEl.appendChild(controls);

  controls.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-zoom]");
    if (!btn) return;
    if (btn.dataset.zoom === "in") svg.transition().duration(250).call(zoom.scaleBy, 1.6);
    if (btn.dataset.zoom === "out") svg.transition().duration(250).call(zoom.scaleBy, 0.6);
    if (btn.dataset.zoom === "reset") svg.transition().duration(300).call(zoom.transform, d3.zoomIdentity);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const mapEl = document.getElementById("world-map");
  if (mapEl) renderWorldMap(mapEl);
});
