(() => {
  const sky = document.querySelector('.etchings');
  const flight = document.querySelector('.flight');
  const ridge = sky.querySelector('#ridge');
  const plane = document.querySelector('#plane');
  const discoveries = [
    'papers-that-influenced-me.html', 'cabinet.html#machines', 'cabinet.html#evolution',
    'cabinet.html#walk'
  ];
  window.addEventListener('pageshow', () => {
    plane.href = discoveries[Math.floor(Math.random() * discoveries.length)];
  });
  let lastDay;
  let timer;

  function engrave(day) {
    const heights = Terrain.ridge(day, .65);
    const points = heights.map((h, i) => {
      const t = i / (heights.length - 1);
      return [Math.round(970 + 370 * t), Math.round(579 - 21 * t - 67 * h)];
    });
    const faces = [], strokes = [];
    for (let i = 3; i < points.length - 3; i++) {
      const [x, y] = points[i];
      if (points[i-1][1] <= y || points[i+1][1] < y || heights[i] < .18) continue;
      const length = Math.round(22 * heights[i]);
      faces.push(`M${x} ${y}l-3 8 -${length} ${length} 6 -3Z`);
      strokes.push(`M${x+3} ${y+5}l4 7 8 5 M${x-3} ${y+11}l-${length} ${length}`);
    }
    const [line, face, stroke] = ridge.children;
    line.setAttribute('points', points.join(' '));
    face.setAttribute('d', faces.join(' '));
    stroke.setAttribute('d', strokes.join(' '));
  }

  function moon(date) {
    const { fraction, phase } = SunCalc.getMoonIllumination(date);
    const lunar = sky.querySelector('#lunar');
    // A semicircle and the illuminated limb's projected ellipse.
    const radius = Math.abs(1 - 2 * fraction) * 19;
    const shape = lunar.querySelector('path');
    shape.setAttribute('d', `M0 -19A19 19 0 0 1 0 19A${radius} 19 0 0 ${fraction > .5 ? 1 : 0} 0 -19Z`);
    shape.setAttribute('transform', phase < .5 ? 'scale(1 1)' : 'scale(-1 1)');
    lunar.removeAttribute('hidden');
  }

  function update() {
    clearTimeout(timer);
    if (document.hidden) return;
    const now = new Date();
    const day = Terrain.today(now);
    if (day !== lastDay) {
      engrave(day);
      lastDay = day;
    }
    const hours = now.getHours() + now.getMinutes() / 60;
    const drift = -5 - 5 * Math.sin(hours * Math.PI / 12);
    flight.style.setProperty('--drift', drift + '%');
    moon(now);
    timer = setTimeout(update, 60000 - now.getSeconds() * 1000);
  }

  document.addEventListener('visibilitychange', update);
  update();
})();
