// Archive data is local to the static site. Never send queries to a search provider.
const journal = (() => {
  const cache = new Map();
  const topics = [
    "Business",
    "Science",
    "World",
    "Politics",
    "Culture",
    "Sport",
    "Health",
    "Law",
    "Disasters",
  ];
  const pageSize = 12;
  let filters;
  function defaults(query = "") {
    return {
      query,
      topic: "",
      start: "",
      finish: "",
      order: "new",
      page: 0,
      followToday: false,
      asOf: "",
    };
  }
  function reset(query) {
    filters = defaults(query);
  }
  reset();

  function normalize(text) {
    return text
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, " ")
      .trim();
  }
  function terms(text) {
    return (text.match(/"[^"]+"|[^\s"]+/g) || [])
      .map(normalize)
      .filter(Boolean)
      .map(
        (term) =>
          ({
            __proto__: null,
            aapl: "apple",
            msft: "microsoft",
            sbux: "starbucks",
            btc: "bitcoin",
          })[term] || term,
      );
  }
  function yearData(year) {
    if (!cache.has(year)) {
      const job = fetch("news/" + year + ".json")
        .then((response) => {
          if (!response.ok) throw Error("Archive unavailable");
          return response.json();
        })
        .then((rows) =>
          rows.map(([day, topic, body, labels, url]) => {
            const text = " " + normalize([body, ...labels].join(" ")) + " ";
            const index = text.includes(" artificial intelligence ")
              ? text + "ai "
              : text;
            return {
              day,
              topic,
              body,
              labels,
              url,
              index,
              fiction: day > historicalThrough,
            };
          }),
        )
        .catch((error) => {
          cache.delete(year);
          throw error;
        });
      cache.set(year, job);
    }
    return cache.get(year);
  }
  function source(story) {
    if (story.url) return story.url;
    const [year, , day] = story.day.split("-");
    const name = new Date(story.day).toLocaleString("en-US", {
      month: "long",
      timeZone: "UTC",
    });
    return (
      "https://en.wikipedia.org/wiki/Portal:Current_events/" +
      year +
      "_" +
      name +
      "_" +
      Number(day)
    );
  }
  function renderStory(item) {
    const row = document.createElement("div");
    row.className = "brief";
    row.innerHTML =
      '<div class="dateline"><strong></strong><time></time></div><p></p><div class="credit"><a target="_blank" rel="noopener noreferrer"></a><span></span><button>+ Notebook</button></div>';
    row.querySelector("strong").textContent = item.fiction
      ? "Fiction · " + item.topic
      : item.topic;
    const time = row.querySelector("time");
    time.dateTime = item.day;
    time.textContent = date(item.day);
    row.querySelector("p").textContent = item.body;
    const a = row.querySelector("a");
    const credit = row.querySelector("span");
    let citation;
    if (item.fiction) {
      a.remove();
      citation = "ADAW’s Lives · Fictional scenario";
      credit.textContent = citation;
    } else {
      a.href = source(item);
      a.textContent = item.url ? "Source" : "Wikipedia";
      a.title = "Open external source in a new tab. May contain later updates.";
      credit.textContent =
        (item.url ? "Editor’s brief · " : "") + item.labels.join(", ");
      citation =
        (item.url ? item.labels[0] : "Wikipedia contributors · CC BY-SA 4.0") +
        " · " +
        a.href;
    }
    const clipping = item.day + " · " + item.body + "\n" + citation;
    const save = row.querySelector("button");
    function saved() {
      save.textContent = "✓ Saved";
      save.disabled = true;
    }
    if (localStorage.notes?.includes(clipping)) saved();
    save.onclick = () => {
      try {
        localStorage.notes = [localStorage.notes, clipping]
          .filter(Boolean)
          .join("\n\n");
        saved();
      } catch {
        save.textContent = "Storage full";
      }
    };
    const share = document.createElement("button");
    share.textContent = "Share";
    share.className = "share";
    share.onclick = () => social.attach(item, item.fiction ? "" : a.href);
    if (s.d < end) row.querySelector(".credit").append(share);
    return row;
  }

  async function mount(root, today) {
    const local = (sel) => root.querySelector(sel);
    const f = filters;
    if (f.asOf !== today) {
      f.asOf = today;
      f.page = 0;
      if (f.followToday) f.start = f.finish = today;
    }
    const last = Number(today.slice(0, 4));
    root.innerHTML = `
    <div class="mast"><div><small>ADAW &nbsp; / &nbsp; NEWS</small><h1>The Desktop Journal</h1></div><time>${date(today)}</time></div>
    <form role="search">
      <div class="searchline"><input type="search" name="query" aria-label="Search archive" maxlength="160" placeholder="Search past news, people or companies…" autocomplete="off">
      <button class="primary">Search</button></div>
      <div class="tools">
        <select name="topic" aria-label="Topic"><option value="">All topics</option>${topics.map((t) => "<option>" + t + "</option>").join("")}</select>
        <button type="button" class="range" aria-expanded="false">Dates ▾</button>
        <select name="order" aria-label="Sort"><option value="new">Newest first</option><option value="old">Oldest first</option></select>
        <button type="reset">Clear</button>
      </div>
      <div class="dates" hidden><label>From <input name="start" type="date" min="2009-01-01" max="${today}"></label>
      <label>To <input name="finish" type="date" min="2009-01-01" max="${today}"></label>
      <button type="button" class="today">Today</button></div>
    </form>
    <div class="count" role="status">Opening the archive…</div>
    <div class="results" tabindex="0" aria-label="News results"></div>
    <div class="attribution">Adapted from Wikipedia contributors · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a> · Entries and links may include later edits.</div>`;
    const form = local("form"),
      controls = form.elements,
      list = local(".results"),
      status = local(".count");
    const keys = ["query", "start", "finish", "topic", "order"];
    const toggle = (open) => {
      local(".dates").hidden = !open;
      local(".range").setAttribute("aria-expanded", open);
      local(".range").textContent =
        (f.start || f.finish ? "Filtered dates" : "Dates") +
        (open ? " ▴" : " ▾");
    };
    function sync() {
      for (const k of keys) controls[k].value = f[k];
      toggle(Boolean(f.start || f.finish));
    }
    sync();
    let rows;
    function refresh() {
      if (!rows) return;
      list.replaceChildren();
      list.scrollTop = 0;
      if (
        !form.checkValidity() ||
        (f.start && f.finish && f.start > f.finish)
      ) {
        status.textContent =
          "Choose dates in order from Jan 1, 2009 through " + date(today) + ".";
        return;
      }
      const words = terms(f.query);
      const hits = rows.filter(
        (r) =>
          (!f.start || r.day >= f.start) &&
          (!f.finish || r.day <= f.finish) &&
          (!f.topic || r.topic === f.topic) &&
          words.every((word) =>
            word.length <= 2
              ? r.index.includes(" " + word + " ")
              : r.index.includes(word),
          ),
      );
      if (f.order === "old") hits.reverse();
      const pages = Math.ceil(hits.length / pageSize);
      f.page = Math.max(0, Math.min(f.page, pages - 1));
      status.textContent =
        hits.length.toLocaleString("en-US") +
        " " +
        (hits.length === 1 ? "brief" : "briefs") +
        " through " +
        date(f.finish || today) +
        (today > historicalThrough ? " · Fiction after May 23, 2026" : "");
      if (!hits.length) {
        list.innerHTML =
          "<div class='empty'>No matches in this part of the archive. Try fewer words or clear the filters.</div>";
        return;
      }
      for (const row of hits.slice(f.page * pageSize, (f.page + 1) * pageSize))
        list.append(renderStory(row));
      if (pages > 1) {
        const pager = document.createElement("div");
        pager.className = "pager";
        pager.innerHTML =
          "<button>← Previous</button><span>Page " +
          (f.page + 1) +
          " of " +
          pages +
          "</span><button>Next →</button>";
        for (const [i, button] of pager.querySelectorAll("button").entries()) {
          button.disabled = i ? f.page === pages - 1 : !f.page;
          button.onclick = () => {
            f.page += i ? 1 : -1;
            refresh();
            list.focus();
          };
        }
        list.append(pager);
      }
    }
    function apply() {
      for (const k of keys) f[k] = controls[k].value;
      f.page = 0;
      toggle(!local(".dates").hidden);
      refresh();
    }
    local(".range").onclick = () => toggle(local(".dates").hidden);
    local(".today").onclick = () => {
      f.followToday = true;
      controls.start.value = controls.finish.value = today;
      apply();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      apply();
    };
    form.oninput = (e) => {
      if (["start", "finish"].includes(e.target.name)) f.followToday = false;
      apply();
    };
    form.onreset = (e) => {
      e.preventDefault();
      Object.assign(f, defaults());
      sync();
      refresh();
      controls.query.focus();
    };
    try {
      const data = await Promise.all(
        Array.from({ length: last - 2008 }, (_, i) => yearData(i + 2009)),
      );
      if (!root.isConnected) return;
      // Apply the life boundary before any full-text matching, counts or paging.
      rows = data
        .flat()
        .filter((r) => r.day <= today)
        .reverse();
      refresh();
    } catch (error) {
      console.error(error);
      status.innerHTML = "Archive unavailable. <button>Retry</button>";
      status.querySelector("button").onclick = () => mount(root, today);
    }
  }
  return { mount, reset };
})();
