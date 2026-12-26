// Shared by the print and the mountain study. A seed identifies one set of
// Gaussian draws, so changing H does not also change the random sample.
const Terrain = (() => {
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return (seed + .5) / 4294967296;
    };
  }

  function bridge(seed, h, n) {
    const rand = random(seed);
    const noise = Array.from({length: n}, () =>
      Math.sqrt(-2 * Math.log(rand())) * Math.cos(2 * Math.PI * rand()));
    const power = Array.from({length: n + 1}, (_, i) => i ** (2 * h));
    const cov = (i, j) => (power[i] + power[j] - power[Math.abs(i - j)]) / 2;

    // Factor the fBm covariance, then condition the far endpoint to be zero.
    const lower = Array.from({length: n}, () => new Float64Array(n));
    const path = [0];
    for (let i = 0; i < n; i++) {
      let value = 0;
      for (let j = 0; j <= i; j++) {
        let c = cov(i + 1, j + 1);
        for (let k = 0; k < j; k++) c -= lower[i][k] * lower[j][k];
        lower[i][j] = i === j ? Math.sqrt(c) : c / lower[j][j];
        value += lower[i][j] * noise[j];
      }
      path.push(value);
    }
    return path.map((y, i) => y - cov(i, n) * path[n] / power[n]);
  }

  function ridge(seed, h, n = 132) {
    const y = bridge(seed, h, n);
    const peak = y.reduce((a, b) => Math.abs(a) > Math.abs(b) ? a : b);
    // Lift the bridge into a hill without moving its foothills.
    return y.map((v, i) => {
      const rise = Math.sin(Math.PI * i / n);
      return rise * (.47 + .53 * v / peak);
    });
  }

  function today(date) {
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  }

  return { random, ridge, today };
})();
