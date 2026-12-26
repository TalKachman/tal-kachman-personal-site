(() => {
  const $ = selector => document.querySelector(selector);
  const root = document.documentElement;
  const canvas = $('.plate canvas');
  const ctx = canvas.getContext('2d');
  const slider = $('#parameter');
  const tabs = document.querySelectorAll('.studies a');
  const play = $('#play');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const controls = {
    mountains: ['Hurst exponent', .1, .9, .01, .65],
    market: ['Buy orders', 25, 75, 1, 50, 420],
    machines: ['Memory', 1, 30, 1, 6, 420],
    walk: ['Walkers', 1, 96, 1, 36, 135]
  };
  let study, model, seed, running, timer;
  let w, h, link, paper, ink, accent, bid, soft, rule;

  function line(points, color, width = 1, opacity = 1, fill = false) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.globalAlpha = opacity;
    if (fill) {
      ctx.fillStyle = color;
      ctx.fill();
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  function dot(x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function label(text, x, y, color = soft, align = 'left') {
    ctx.font = '14px system-ui, sans-serif';
    ctx.textAlign = align;
    ctx.fillStyle = color;
    ctx.fillText(text, x, y);
  }

  function mountains(hurst, valley = false) {
    const random = Terrain.random(seed);
    const n = 132;
    for (let layer = 0; layer < 4; layer++) {
      const values = valley ? model.hills[layer] : Terrain.ridge(seed + 47 * layer, hurst, n);
      const depth = layer / 3;
      const skyline = values.map((value, i) => {
        const t = i / n;
        if (valley) {
          const bank = Math.pow(Math.abs(2*t - 1), 2);
          return [t*w, h * (1 - bank * (.64 - .38*depth + .24*value))];
        }
        const height = layer === 0 ? value * .68 :
          (.45 - depth * .2) * (value + .36 * Math.cos(t * 6 + 2 * layer));
        return [t * w, h * (.71 + depth * .19 - height)];
      });
      const ground = [...skyline, [w, h], [0, h]];
      line(ground, paper, 1, 1, true);
      line(ground, link, 1, .045 + depth * .13, true);
      line(skyline, link, 1.2, .55 + depth * .4);

      // Fine parallel strokes on the slopes, clipped by the next ridge.
      ctx.save();
      ctx.beginPath();
      for (const [x,y] of ground) ctx.lineTo(x, y);
      ctx.clip();
      for (let i = 1; i < n; i++) {
        const [x, y] = skyline[i];
        const shade = y < skyline[i - 1][1];
        const length = (shade ? 70 : 30) * (.4 + .6 * random());
        for (let j = 0; j < w / n; j += 1.8) {
          const reach = length * (.4 + .6 * random());
          line([[x+j,y], [x+j-7,y+12], [x+j-reach*.85,y+reach]], link, .85, shade ? .38 : .15);
        }
      }
      ctx.restore();
    }
    return 'Four mountain ridges with Hurst exponent ' + hurst.toFixed(2);
  }

  function market() {
    const floor = h - 37;
    const scale = Math.max(1, ...[true, false].map(side =>
      model.orders.reduce((sum, o) => sum + (o.bid === side ? o.size : 0), 0)));
    const x = price => (price - 80) * w / 40;
    for (let price = 85; price < 120; price += 5) {
      line([[x(price), 50], [x(price), floor]], rule, 1, .55);
      label(price, x(price), h - 12, soft, 'center');
    }
    for (const side of [true, false]) {
      const color = side ? bid : accent;
      const levels = new Map();
      for (const o of model.orders) {
        if (o.bid === side) levels.set(o.price, (levels.get(o.price) || 0) + o.size);
      }
      let y = floor;
      const curve = [];
      for (const price of [...levels.keys()].sort((a, b) => side ? b-a : a-b)) {
        curve.push([x(price), y]);
        y -= levels.get(price) / scale * (floor - 65);
        curve.push([x(price), y]);
      }
      const edge = side ? 0 : w;
      curve.push([edge, y]);
      line([...curve, [edge, floor]], color, 1, .16, true);
      line(curve, color, 2);
      label(side ? 'Bids' : 'Asks', edge, 29, color, side ? 'left' : 'right');
    }
    label('Last trade  ' + model.price, w/2, 29, ink, 'center');
    return 'Cumulative bid and ask sizes by price. Last trade at ' + model.price;
  }

  function machines() {
    const history = model.history.slice(-Math.min(42, Math.floor(w/15)));
    const pitch = w / history.length;
    const center = h/2;
    const score = [model.matches, model.rounds - model.matches];
    label('Match  ' + score[0], 0, 28, bid);
    label('Differ  ' + score[1], 0, h - 18, accent);
    label('Round ' + model.rounds, w, 28, soft, 'right');
    history.forEach(([a,b], i) => {
      const x = (i + .5) * pitch;
      line([[x, center - 40], [x, center + 40]], rule, 1);
      dot(x, center, 3, a === b ? bid : accent);
    });
    for (const side of [0,1]) {
      const points = history.map((pair, i) =>
        [(i + .5) * pitch, center + (side ? 1 : -1) * (pair[side] ? h*.32 : h*.16)]);
      const color = side ? accent : bid;
      line(points, color, 1.4);
      points.forEach(([x,y]) => dot(x,y,3.3,color));
    }
    return 'After ' + model.rounds + ' rounds: ' + score[0] + ' matches and ' + score[1] + ' differences';
  }

  function walk(count) {
    const paths = model.paths.slice(0, count);
    mountains(.65, true);
    // Keep a fixed step length until a trail reaches the edge of the plate.
    const scale = Math.min(w, h - 66) / (2 * model.extent);
    ctx.save();
    ctx.translate(w/2, h/2 + 13);
    ctx.beginPath();
    ctx.arc(0, 0, scale * Math.sqrt(model.steps), 0, 2*Math.PI);
    ctx.setLineDash([3,5]);
    ctx.strokeStyle = soft;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.setLineDash([]);
    for (let i = paths.length - 1; i >= 0; i--) {
      const points = paths[i].map(([x,y]) => [x*scale, y*scale]);
      line(points, i ? link : accent, i ? 1 : 1.8, i ? .27 : 1);
      dot(...points.at(-1), i ? 2.6 : 4, i ? link : accent);
    }
    dot(0, 0, 3.5, ink);
    ctx.restore();
    label(model.steps + ' steps', 0, 27);
    label('RMS radius  ' + Math.sqrt(model.steps).toFixed(2), w, 27, soft, 'right');
    return count + ' independent walks, each of ' + model.steps + ' steps';
  }

  function archive() {
    const proof = $('.proof');
    const layout = $('#layout'), align = $('#align'), scale = $('#scale');
    const weight = scale.value.toLowerCase();
    // Each percentage is relative to the excess sheet width or height.
    proof.style.setProperty('--column', 100 * (8 + 554 * align.selectedIndex) / (1668 - 540) + '%');
    proof.style.setProperty('--row', 100 * (31 + 392 * layout.selectedIndex) / (1182 - 352) + '%');
    proof.dataset.scale = weight;
    proof.setAttribute('aria-label', [layout.value + ' layout', align.value + ' title', scale.value + ' balloon'].join(', '));
  }

  function draw() {
    if (study === 'evolution') return archive();
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(2, window.devicePixelRatio);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.lineJoin = 'round';
    const style = getComputedStyle($('.cabinet'));
    [link, paper, ink, accent, bid, soft, rule] = ['link','paper','ink','mark','bid','soft','rule']
      .map(key => style.getPropertyValue('--' + key).trim());
    const value = slider.valueAsNumber;
    $('output').value = study === 'mountains' ? value.toFixed(2) : value + (study === 'market' ? '%' : '');
    const description = { mountains, market, machines, walk }[study](value);
    canvas.setAttribute('aria-label', description);
  }

  function schedule() {
    clearInterval(timer);
    if (running && !document.hidden) timer = setInterval(tick, controls[study][5]);
  }

  function setRunning(on) {
    running = on;
    play.classList.toggle('running', on);
    play.title = on ? 'Pause' : 'Play';
    play.setAttribute('aria-label', play.title);
    schedule();
  }

  function tick() {
    if (study === 'walk' && model.steps === 300) reset();
    model.step(slider.valueAsNumber);
    draw();
    if (study === 'walk' && model.steps === 300) setRunning(false);
  }

  function reset() {
    seed = Terrain.today(new Date());
    if (study !== 'mountains') model = Studies[study](Terrain.random(seed));
    if (study === 'walk') {
      model.hills = Array.from({ length: 4 }, (_, i) => Terrain.ridge(seed + 47 * i, .65));
    }
    draw();
  }

  function choose() {
    setRunning(false);
    study = [...tabs].find(a => a.hash === location.hash)?.hash.slice(1) || 'mountains';
    for (const a of tabs) {
      if (a.hash === '#' + study) a.setAttribute('aria-current', 'location');
      else a.removeAttribute('aria-current');
    }
    for (const note of document.querySelectorAll('[data-note]')) note.hidden = note.dataset.note !== study;
    $('#archive').hidden = study !== 'evolution';
    $('#experiment').hidden = study === 'evolution';
    if (study === 'evolution') return archive();

    const [name, min, max, step, value, speed] = controls[study];
    $('.parameter label').textContent = name;
    Object.assign(slider, {min, max, step, value});
    play.hidden = $('#step').hidden = !speed;
    $('.aerostat').hidden = $('#shuffle').hidden = !!speed;
    reset();
    setRunning(!!speed && !reduced.matches);
  }

  slider.oninput = draw;
  play.onclick = () => setRunning(!running);
  $('#step').onclick = () => { setRunning(false); tick(); };
  $('#shuffle').onclick = () => { seed++; draw(); };
  $('#reset').onclick = () => {
    setRunning(false);
    slider.value = controls[study][4];
    reset();
  };
  $('#archive').onchange = archive;
  window.addEventListener('hashchange', choose);
  document.addEventListener('visibilitychange', schedule);
  reduced.addEventListener('change', () => setRunning(false));
  choose();
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
})();
