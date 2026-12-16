function landscape() {
  const c = sky.getContext("2d"),
    W = (sky.width = 1800),
    H = (sky.height = 1100);
  let seed = 79;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function gradient(y, end, ...colors) {
    let g = c.createLinearGradient(0, y, 0, end);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    c.fillStyle = g;
    c.fillRect(0, y, W, end - y);
  }
  gradient(0, H, "#192964", "#4469af", "#c09ec6", "#ffb88d", "#ffdcac");
  for (let i = 0; i < 460; i++) {
    c.fillStyle = "rgba(255,255,255," + rand() + ")";
    c.fillRect(rand() * W, rand() * 430, 2, 2);
  }
  const sun = c.createRadialGradient(1360, 575, 61, 1360, 575, 390);
  ["#fffbd9", "#ffca8877", "#ffc08500"].forEach((a, i) =>
    sun.addColorStop([0, 0.01, 1][i], a),
  );
  c.fillStyle = sun;
  c.fillRect(0, 0, W, H);
  for (let i = 0; i < 50; i++) {
    c.fillStyle = "#ffcccc19";
    c.beginPath();
    c.ellipse(
      rand() * W,
      390 + rand() * 300,
      rand() * 220,
      rand() * 6,
      0,
      0,
      7,
    );
    c.fill();
  }
  function ridge(base, amp, color) {
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(0, H);
    let n = 0;
    for (let x = 0; x <= W; x += 3) {
      n = n * 0.97 + rand() * 10 - 5;
      c.lineTo(
        x,
        base +
          amp *
            (Math.sin(x / 107 + base) * 0.36 +
              Math.sin(x / 240 + base) * 0.55 +
              Math.sin(x / 39) * 0.12) +
          n,
      );
    }
    c.lineTo(W, H);
    c.fill();
  }
  ridge(652, 105, "#9879a1");
  ridge(713, 73, "#685f92");
  ridge(765, 50, "#494f81");
  gradient(787, H, "#f8b5a0", "#867fae", "#264477");
  for (let i = 0; i < 3000; i++) {
    let y = rand() * 310,
      x = rand() * W;
    c.fillStyle =
      Math.abs(x - 1360) < rand() * (40 + y * 0.6) ? "#fff4bd99" : "#48377127";
    c.fillRect(x, 787 + y, rand() * 65, rand() * 3);
  }
  function tree(x, y, h) {
    c.beginPath();
    c.moveTo(x, y - h);
    for (let s of [1, -1]) {
      for (let j = 1; j <= 24; j++) {
        let t = s > 0 ? j : 25 - j;
        c.lineTo(
          x + s * h * t * (0.003 + rand() * 0.004),
          y - h + (t * h) / 26,
        );
        c.lineTo(x + s * h * t * 0.002, y - h + (t * h) / 26);
      }
      c.lineTo(x, s > 0 ? y : y - h);
    }
    c.fill();
  }
  for (let i = 0; i < 3; i++) {
    c.fillStyle = ["#303e71", "#182c57", "#0b1c3c"][i];
    for (let x = 0; x < W; x += 3) {
      let y =
        815 +
        i * 132 +
        Math.sin(x / 88) * 17 +
        Math.min(x, W - x) * (0.19 + i * 0.29);
      if (y > H + 30 || (x > 790 && x < 1480)) continue;
      c.fillRect(x, y, 4, H);
      tree(x, y, 20 + rand() * (45 + i * 83));
    }
  }
  for (let x of [10, 92, 180, 1670, 1770]) tree(x, 1150, 260 + rand() * 330);
}
landscape();
