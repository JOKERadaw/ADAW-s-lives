const $ = (s) => document.querySelector(s),
  main = $("main");
const apps = ["Mail", "Exchange", "Bank", "News", "Notebook", "Calendar"];
const symbols = ["AAPL", "MSFT", "SBUX", "IBM", "BTC"];
const names = ["Apple", "Microsoft", "Starbucks", "IBM", "Bitcoin"];
const pictures = [
  '<rect x="3" y="12" width="50" height="34" rx="4" fill="url(#blue)"/><path d="M4 44L28 23 52 44M4 14L28 33 52 14" fill="#ecf8ff" stroke="#679acc" stroke-width="2"/>',
  '<rect x="4" y="5" width="48" height="45" rx="6" fill="url(#blue)"/><path d="M14 42V32M25 42V26M36 42V19" stroke="#c1fbff" stroke-width="7"/><path d="M6 32L19 19 26 22 46 7M34 7H46V19" stroke="#a8ff63" stroke-width="5" fill="none"/>',
  '<path d="M7 43H49V48H53V52H3V48H7ZM9 20H16V42H9ZM24 20H31V42H24ZM39 20H46V42H39ZM2 18V14L28 2 54 14V18Z" fill="#ffdf87" stroke="#ae772d"/><circle cx="28" cy="12" r="4" fill="white"/>',
  '<rect x="5" y="9" width="46" height="39" rx="3" fill="#fcfcfc"/><path stroke="#6984a2" stroke-width="4" d="M10 16H46M30 25H46M30 32H46M10 40H46"/><path fill="url(#blue)" d="M10 22H26V35H10Z"/>',
  '<rect x="9" y="4" width="39" height="48" rx="4" fill="#ffc549"/><path stroke="#fff4b7" stroke-width="3" d="M18 17H41M18 25H41M18 33H41"/><path stroke="#46516b" stroke-width="4" stroke-dasharray="4 5" d="M9 10V49"/>',
  '<rect x="5" y="7" width="46" height="44" rx="5" fill="white"/><path fill="#ed5448" d="M5 8H51V21H5Z"/><text x="28" y="45" text-anchor="middle" fill="#21446b" font-size="24">1</text>',
];
function icon(i) {
  return (
    '<svg viewBox="0 0 56 56"><defs><linearGradient id="blue" x2="0" y2="1"><stop stop-color="#73dcff"/><stop offset="1" stop-color="#1459ad"/></linearGradient></defs>' +
    pictures[i] +
    "</svg>"
  );
}
const money = (n) =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: n > 0 && n < 1 ? 5 : 2,
  });
const date = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
const fresh = (life) => ({
  life,
  d: "2010-01-01",
  cash: 1000,
  units: [0, 0, 0, 0, 0],
  log: [],
  read: false,
});
const key = "adaw-v1";
let s = JSON.parse(localStorage.getItem(key)) || fresh(1),
  app = s.read ? 1 : 0,
  selected = 0,
  prices,
  days,
  quote;
const end = "2016-03-01";
const stories = [
  [
    "2010-01-01",
    "A new decade begins",
    "The US stock market is closed today. Exchange shows the previous close. You can trade at that price in this simulation.",
  ],
  [
    "2010-01-27",
    "Apple introduces the iPad",
    "The new tablet starts at $499. Will people find room for a third device between a phone and a laptop?",
  ],
  [
    "2010-07-18",
    "Bitcoin arrives on Exchange",
    "Our first recorded Bitcoin price is $0.08584. What would make you trust an online currency?",
  ],
  [
    "2011-02-16",
    "Watson wins Jeopardy!",
    "IBM’s computer beats two champions. What else can a machine that answers questions do?",
  ],
  [
    "2012-10-01",
    "A leap in image recognition",
    "AlexNet wins the ImageNet competition. Its researchers trained the network using graphics processors.",
  ],
  [
    "2014-01-27",
    "Google acquires DeepMind",
    "A London team working on learning algorithms joins Google. Who decides what these systems learn to do?",
  ],
  [
    "2015-12-11",
    "OpenAI launches",
    "A new research organization says its aim is to benefit humanity. How would you measure that?",
  ],
  [
    "2016-03-01",
    "The archive ends here",
    "Write down one prediction you got wrong. Try another life and change just one decision.",
  ],
];
function openApp(i) {
  app = i;
  main.style.cssText = "";
  draw();
}
function advance(months, days = 0) {
  let d = new Date(s.d),
    day = d.getUTCDate();
  if (months) {
    d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + months);
    d.setUTCDate(
      Math.min(
        day,
        new Date(
          Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0),
        ).getUTCDate(),
      ),
    );
  } else d.setUTCDate(day + days);
  let next = d.toISOString().slice(0, 10);
  if (next > end) next = end;
  const month = (x) => Number(x.slice(0, 4)) * 12 + Number(x.slice(5, 7));
  let pay = 500 * (month(next) - month(s.d));
  s.d = next;
  if (pay) {
    s.cash += pay;
    s.log.unshift(date(next) + " · Income +" + money(pay));
  }
  if (next === end) openApp(5);
  else draw();
}
function trade(sell) {
  const i = selected,
    p = quote[i],
    held = s.units[i] * p;
  let amount = sell ? held : Number($("#amount").value);
  if (
    !p ||
    !Number.isFinite(amount) ||
    (!sell && amount < 0.01) ||
    (!sell && amount > s.cash)
  )
    return ($("#status").textContent =
      "Enter an amount between $0.01 and your cash balance.");
  if (sell) s.units[i] = 0;
  else s.units[i] += amount / p;
  s.cash += sell ? amount : -amount;
  s.log.unshift(
    date(s.d) +
      " · " +
      (sell ? "Sold " : "Bought ") +
      symbols[i] +
      " · " +
      money(amount),
  );
  draw();
}
function market() {
  let i = selected,
    p = quote[i],
    points = days
      .slice(-65)
      .map((k) => prices[k][i])
      .filter(Boolean);
  let min = Math.min(...points),
    max = Math.max(...points);
  const line = points
    .map((v, j) =>
      [
        (j * 500) / (points.length - 1 || 1),
        86 - (78 * (v - min)) / (max - min || 1),
      ].join(","),
    )
    .join(" ");
  return `<div class="bar row">${symbols.map((a, j) => `<button class="${i === j ? "primary" : ""}" onclick="selected=${j};draw()">${a}</button>`).join("")}</div>
 <article><h1 class="row">${names[i]} <b>${p ? money(p) : "Unavailable"}</b></h1>
 ${
   p
     ? `<svg width="100%" height="95" viewBox="0 0 500 95" preserveAspectRatio="none"><polygon points="0,95 ${line} 500,95" fill="#ecf6ff"/><polyline points="${line}" stroke="#2977ca" stroke-width="3" fill="none"/></svg>
 <em>Last ${points.length} observations · ${i === 4 ? "USD" : "Adjusted series"} · Simulated trading</em>
 <p>Position &nbsp; ${s.units[i].toLocaleString("en-US", { maximumFractionDigits: 6 })} units · ${money(s.units[i] * p)}</p>
 <div class="row"><label>$ <input id="amount" type="number" step=".01" min=".01" value="${Math.min(100, Math.floor(s.cash))}"></label>
 <button class="primary" onclick="trade(false)">Buy</button><button onclick="trade(true)" ${s.units[i] ? "" : "disabled"}>Sell all</button></div><p id="status" role="status"></p>`
     : "Trading opens July 18, 2010."
 }</article><div class="bar">Available cash &nbsp; <b>${money(s.cash)}</b></div>`;
}
function content(total) {
  switch (app) {
    case 0:
      return `<div class="bar">Inbox &nbsp; › &nbsp; A letter to myself</div><article><h1>A letter to myself</h1><div class="row"><b>FutureMe</b><em>Jan 1, 2010</em></div><hr style="border-color:#dde5ef"><p>Hey,</p><p>It’s 2010 again. You’ve got $1,000 in the bank and you remember what happens next.</p><p>What’s the first thing you’d do differently?</p><p>There’s $500 coming in every month. I left the notebook on the desktop. Write down what you want to remember.</p><em>— You</em></article><div class="bar bottom"><button class="primary" onclick="openApp(1)">Open Exchange &nbsp; →</button></div>`;
    case 1:
      return market();
    case 2:
      return `<article><small>NET WORTH</small><h1>${money(total)}</h1>Cash &nbsp; ${money(s.cash)} · Investments &nbsp; ${money(total - s.cash)}<p>Monthly income &nbsp; +$500</p>${symbols.map((a, i) => (s.units[i] ? `<p>${a} · ${money(s.units[i] * quote[i])}</p>` : "")).join("")}<h3>Activity</h3>${s.log.join("<br>")}<br>Jan 1, 2010 · Opening balance $1,000</article>`;
    case 3:
      return (
        "<article>" +
        stories
          .filter((a) => a[0] <= s.d)
          .reverse()
          .map(([d, h, t]) => `<em>${date(d)}</em><h2>${h}</h2><p>${t}</p>`)
          .join("") +
        "</article>"
      );
    case 4:
      return '<article><h1>Notes across lives</h1><textarea placeholder="What would you do differently next time?"></textarea>Saved on this browser across every life.</article>';
    case 5:
      return `<article><h1>${date(s.d)}</h1>${s.d === end ? "<p>You reached the end of the prototype.</p>" : "<p>Advance time using the desktop clock.</p>"}<p>Life ${s.life} · Net worth ${money(total)}</p><p>Archive ends March 1, 2016. Only your notebook survives a restart.</p><button onclick="restart()">Begin another life</button></article>`;
  }
}
function restart() {
  if (confirm("Reset your money and date? Your notes will stay.")) {
    s = fresh(s.life + 1);
    selected = 0;
    openApp(0);
  }
}
function draw() {
  days = Object.keys(prices).filter((k) => k <= s.d);
  quote = prices[days.at(-1)];
  let total = s.units.reduce((a, n, i) => a + n * quote[i], s.cash);
  $("aside").innerHTML =
    `<small>LIFE ${String(s.life).padStart(2, "0")}</small><strong>${date(s.d)}</strong><div class="row">${["Day", "Week", "Month", "Year"].map((a, i) => `<button ${s.d === end ? "disabled" : ""} onclick="advance(${["0,1", "0,7", "1", "12"][i]})">+${a}</button>`).join("")}</div><hr><small>NET WORTH</small><strong style="margin:3px 0;font-size:21px">${money(total)}</strong>`;
  $("footer").innerHTML =
    '<button id="start" onclick="openApp(app<0?0:-1)">ADAW</button>' +
    apps
      .map(
        (a, i) =>
          `<button title="${a}" class="${app === i ? "active" : ""}" onclick="openApp(${i})">${icon(i)}<b>${a}</b></button>`,
      )
      .join("") +
    "<span>Life " +
    s.life +
    "<br>" +
    date(s.d) +
    "</span>";
  main.hidden = app < 0;
  if (app >= 0) {
    main.innerHTML = `<header>${icon(app)} ${apps[app]}<button aria-label="Minimize" onclick="openApp(-1)">−</button><button aria-label="Close" onclick="openApp(-1)">×</button></header><section>${content(total)}</section>`;
    if (app === 4) {
      let note = $("textarea");
      note.value = localStorage.notes || "";
      note.oninput = () => (localStorage.notes = note.value);
    }
    if (app === 0) s.read = true;
    $("header").onpointerdown = (e) => {
      if (e.target.closest("button")) return;
      let r = main.getBoundingClientRect(),
        h = e.currentTarget;
      h.setPointerCapture(e.pointerId);
      h.onpointermove = (m) =>
        Object.assign(main.style, {
          transform: "none",
          left:
            Math.max(
              0,
              Math.min(innerWidth - r.width, r.left + m.clientX - e.clientX),
            ) + "px",
          top:
            Math.max(
              0,
              Math.min(
                innerHeight - r.height - 52,
                r.top + m.clientY - e.clientY,
              ),
            ) + "px",
        });
      h.onlostpointercapture = () => (h.onpointermove = null);
    };
  }
  localStorage.setItem(key, JSON.stringify(s));
}
fetch("history.json")
  .then((r) => r.json())
  .then((data) => {
    prices = data;
    $("nav").innerHTML = apps
      .map((a, i) => `<button onclick="openApp(${i})">${icon(i)}${a}</button>`)
      .join("");
    draw();
  })
  .catch((e) => {
    main.textContent =
      "Could not start. Enable browser storage and serve this game over HTTP. " +
      e.message;
  });
