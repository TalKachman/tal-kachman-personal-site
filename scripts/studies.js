// Time advances by explicit steps so a study can be paused and replayed.
const Studies = (() => {
  function market(random) {
    const orders = [];
    const model = { orders, price: 100, trades: 0, step };
    function quote(bid, price, size) {
      // Match in price/time order; a remainder rests in the book.
      while (size > 0) {
        let best;
        for (const order of orders) {
          if (order.bid === bid) continue;
          if (bid ? order.price > price : order.price < price) continue;
          if (!best || (bid ? order.price < best.price : order.price > best.price)) best = order;
        }
        if (!best) break;
        const volume = Math.min(size, best.size);
        size -= volume;
        best.size -= volume;
        model.price = best.price;
        model.trades++;
        if (!best.size) orders.splice(orders.indexOf(best), 1);
      }
      if (size) orders.push({bid, price, size});
    }
    function step(buyers) {
      for (let i = 0; i < 5; i++) {
        if (orders.length > 80) orders.splice(Math.floor(random() * orders.length), 1);
        const bid = random() * 100 < buyers;
        const offset = Math.floor(random() * 21) - 3;
        quote(bid, 100 + (bid ? -offset : offset), 1 + Math.floor(random() * 8));
      }
    }
    for (let i = 0; i < 30; i++) step(50);
    return model;
  }

  function machines(random) {
    let guessA = .5, guessB = .5;
    const model = { history: [], matches: 0, rounds: 0, step };
    function step(memory) {
      // Simultaneous actions. Each learner sees only completed rounds.
      const a = random() < (guessB > .5 ? .93 : .07);
      const b = random() < (guessA > .5 ? .07 : .93);
      guessA += (Number(a) - guessA) / memory;
      guessB += (Number(b) - guessB) / memory;
      if (a === b) model.matches++;
      model.rounds++;
      model.history.push([a, b]);
      if (model.history.length > 42) model.history.shift();
    }
    for (let i = 0; i < 42; i++) step(6);
    return model;
  }

  function walk(random) {
    const paths = Array.from({length: 96}, () => [[0, 0]]);
    const model = { paths, steps: 0, extent: 18, step };
    function step() {
      for (const path of paths) {
        const [x, y] = path.at(-1);
        const angle = 2 * Math.PI * random();
        path.push([x + Math.cos(angle), y + Math.sin(angle)]);
        model.extent = Math.max(model.extent, ...path.at(-1).map(Math.abs));
      }
      model.steps++;
    }
    for (let i = 0; i < 35; i++) step();
    return model;
  }

  return { market, machines, walk };
})();
