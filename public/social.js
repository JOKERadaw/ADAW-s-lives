// Fictional local contacts. Nothing written here is sent over the network.
const social = (() => {
  const people = [
    {
      name: "Maya Chen",
      job: "Graduate researcher",
      color: "#086f79",
      intro:
        "I’m teaching a computer to sort photos. It’s surprisingly good at spotting the background instead of the animal.",
      responses: [
        "I’d like to try a small experiment. What would count as a failure?",
        "Can it work outside the examples we picked? That’s the test I’d want to see.",
        "I’m writing down the assumptions before I look at the results. Which one worries you most?",
      ],
      research:
        "Here’s a puzzle from my lab. Our classifier gets 96% on a set of wolf and dog photos. Most wolves are in snow. I have time for one more test. Which one?",
      options: [
        "More photos from the same collection",
        "Dogs in snow and wolves on grass",
      ],
      outcomes: [
        "97% this time. The team was ready to celebrate. Then someone sent a picture of their terrier in snow. The model called it a wolf. We repeated the conditions that hid the problem.",
        "Accuracy fell to 34%. Moving the same dogs onto snowy backgrounds changed most of the predictions. We’ve put the demo on hold. What other shortcuts could our test be rewarding?",
      ],
      network: "research group",
      reach: 18,
    },
    {
      name: "Leo Grant",
      job: "Market analyst",
      color: "#494f9c",
      intro:
        "My New Year’s resolution is to write down my market calls before the numbers come in. Who’s willing to go on the record?",
      responses: [
        "What’s the time frame? I’d like to compare this with the price a month from now.",
        "Interesting. How much of that do you think the market has already priced in?",
        "Let’s keep the losing calls in the record too. Otherwise the winners won’t tell us much.",
      ],
      research:
        "I’m comparing two forecasters for the club. One sent me ten winning calls. The other showed me a whole year of trades, including losses. How should we choose?",
      options: ["Pick the ten winners", "Record both sets of future calls"],
      outcomes: [
        "The first forecaster later showed us the full ledger. Those ten winners came out of fifty tries. We chose based on the part we could see.",
        "We agreed to write down every call before the prices move. That gives us a fair comparison. Try it yourself with a 30-day forecast on Social.",
      ],
      network: "investing club",
      reach: 35,
    },
    {
      name: "Nora Reyes",
      job: "Local reporter",
      color: "#a34732",
      intro:
        "Looking for a story for tomorrow’s paper. What’s happening right now that everyone else is missing?",
      responses: [
        "Who would be affected first? I’d like to hear their side of the story.",
        "I’m curious about the part that isn’t in the headline. Where would you start digging?",
        "Would someone who disagrees with you describe this the same way?",
      ],
      research:
        "I’m following up on a rumor that a factory is closing. Three blogs agree, but nobody at the plant has called me back. The editor wants a story tonight. What would you do?",
      options: ["Publish with three citations", "Trace the original source"],
      outcomes: [
        "All three blogs copied one anonymous post. The factory is closing for repairs, just for a weekend. We ran a correction, but a lot of readers only saw the first version.",
        "All three blogs led back to one post. We reached the shift manager before deadline. The factory is only closing for a weekend of repairs. Three links, one source.",
      ],
      network: "newsletter",
      reach: 80,
    },
  ];
  const initial = () => ({
    followers: 0,
    posts: [],
    draft: { text: "", prediction: "" },
    threads: people.map(() => ({ messages: [], draft: "", unread: false })),
  });
  const state = () => (s.social ??= initial());
  const plus = (d, n) =>
    new Date(Date.parse(d) + n * 86400000).toISOString().slice(0, 10);
  // Only strings escaped here or trusted constants go into view templates.
  const esc = (text) =>
    String(text).replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  let contact = -1;
  function choose(post) {
    if (post.call) return 1;
    const text = post.text + " " + (post.story?.body || "");
    if (
      /\b(ai|robots?|alignment|machines?|technology|science|intelligence|research|computers?|algorithms?|software|openai|deepmind)\b/i.test(
        text,
      )
    )
      return 0;
    if (
      /\b(bitcoin|apple|microsoft|starbucks|ibm|stocks?|markets?|invest\w*|prices?|finance|btc|aapl|msft)\b/i.test(
        text,
      )
    )
      return 1;
    return { Science: 0, Health: 0, Business: 1 }[post.story?.topic] ?? 2;
  }
  function incoming(id, day, text) {
    const thread = state().threads[id];
    thread.messages.push({ day, text });
    thread.unread = true;
  }
  function react(post, day) {
    const id = post.who,
      person = people[id],
      net = state();
    const earlier = net.posts.filter((p) => p.who === id && p.comment).length;
    const repeated = net.posts.some(
      (p) =>
        p.comment &&
        p.text.toLowerCase() === post.text.toLowerCase() &&
        p.story?.body === post.story?.body,
    );
    post.gain = repeated ? 0 : post.story ? 5 : post.call ? 3 : 1;
    net.followers += post.gain;
    let reply = person.responses[earlier % person.responses.length];
    if (repeated)
      reply = "I saw this earlier. Has something changed since then?";
    else if (post.call)
      reply =
        "You’re on the record. I’ll check " +
        symbols[post.call.i] +
        " on " +
        date(post.call.due) +
        ".";
    else if (id === 0 && /align|safety|risk|danger|control/i.test(post.text))
      reply =
        "Suppose the system does well on every test we give it. How would we know if it learned the goal we actually meant?";
    else if (post.story)
      reply = "I read the " + date(post.story.day) + " brief. " + reply;
    else if (id === 2 && !earlier)
      reply =
        "Is there a source I can check? You can attach a story from News.";
    post.comment = reply;
    const thread = net.threads[id];
    if (!thread.introduced) {
      thread.introduced = true;
      incoming(
        id,
        day,
        "I saw your post about “" +
          excerpt(post.text) +
          "”. " +
          reply +
          " Drop me a line here if you’d like to work on this.",
      );
    }
  }
  function settle(post, day) {
    const c = post.call,
      net = state();
    const stamp = Object.keys(prices).findLast((k) => k <= day);
    c.close = prices[stamp][c.i];
    c.result = Math.sign(c.close - c.open) * c.direction;
    const change =
      c.result > 0 ? 12 : c.result < 0 ? -Math.min(4, net.followers) : 0;
    net.followers += change;
    c.gain = change;
    incoming(
      1,
      day,
      symbols[c.i] +
        " went from " +
        money(c.open) +
        " to " +
        money(c.close) +
        " over 30 days. " +
        (c.result > 0
          ? "You called it. I passed your forecast along to a few friends."
          : c.result < 0
            ? "That went the other way. What would you change about your reasoning?"
            : "A flat finish. Let’s call this one a draw."),
    );
  }
  function answer(id, day, request) {
    const thread = state().threads[id],
      person = people[id];
    let text;
    if (request.kind === "share") {
      if (thread.shared)
        text =
          "I’ve introduced you to my " +
          person.network +
          " already. They’re following your posts.";
      else if (!request.proof)
        text =
          "I need something I can stand behind first. Share a news brief on Social or get a market forecast right, then ask me again.";
      else {
        thread.shared = true;
        state().followers += person.reach;
        text =
          "I sent your " +
          request.proof +
          " to my " +
          person.network +
          ". " +
          person.reach +
          " people signed up to follow you.";
      }
    } else if (request.kind === "research") {
      if (thread.completed)
        text =
          "I’m keeping our earlier experiment in mind. " + person.responses[2];
      else {
        thread.question = true;
        text = person.research;
      }
    } else if (request.kind === "choice") {
      thread.completed = true;
      text = person.outcomes[request.choice];
    } else {
      const turns = thread.messages.filter((m) => m.mine).length;
      const topic = choose({ text: request.text });
      const thoughts = [
        [
          "I’d start with a test the designers didn’t pick. If we only measure the target score, a shortcut can look like progress.",
          "What would it cost to fix a mistake after the product ships? That matters as much as the price.",
          "I’d ask the people in the dataset whether the labels actually describe them.",
        ],
        [
          "I’d watch who gets paid for releasing early, and who pays when things go wrong.",
          "A rising price can reflect expectations. Can you name a date and a direction before you see the result?",
          "How could we tell if this is a pattern or a run of good luck?",
        ],
        [
          "I’d interview someone whose work will be judged by the system. Can they challenge a mistake?",
          "I’d ask whether the person making that prediction owns the stock.",
          "What’s your strongest source? I want to check where the story began.",
        ],
      ];
      if (/^(hello|hi|hey)\b.{0,18}$/i.test(request.text))
        text = "Hi! " + person.intro;
      else
        text =
          "On “" +
          excerpt(request.text) +
          "” — " +
          (turns % 2
            ? thoughts[id][topic]
            : person.responses[turns % person.responses.length]);
    }
    incoming(id, day, text);
    delete thread.pending;
  }
  // Sorting keeps a year jump equivalent to advancing a day at a time.
  function tick() {
    if (!s.social) return;
    const net = state(),
      events = [];
    for (const post of net.posts) {
      if (!post.comment)
        events.push([plus(post.day, 1), (d) => react(post, d)]);
      if (post.call && post.call.close == null)
        events.push([post.call.due, (d) => settle(post, d)]);
    }
    net.threads.forEach((thread, i) => {
      if (thread.pending)
        events.push([thread.pending.due, (d) => answer(i, d, thread.pending)]);
    });
    events.sort(([a], [b]) => a.localeCompare(b));
    for (const [day, run] of events) if (day <= s.d) run(day);
  }
  function excerpt(text) {
    return text.length > 85 ? text.slice(0, 82) + "…" : text;
  }
  function badge(i) {
    if (i !== 0 || !s.social) return "";
    const count = state().threads.filter((t) => t.unread).length;
    return count ? '<sup class="unread">' + count + "</sup>" : "";
  }
  function identity(i) {
    const p = people[i];
    return `<span class="portrait" style="background-color:${p.color}">${p.name
      .split(" ")
      .map((w) => w[0])
      .join(
        "",
      )}</span><div><b>${p.name}</b><div class="sub">${p.job}</div></div>`;
  }
  function storyView(story) {
    if (story?.fiction)
      return `<blockquote><b>Fiction · ${date(story.day)}</b><br>${esc(story.body)}</blockquote>`;
    return story
      ? `<blockquote><b>${esc(story.topic)} · ${date(story.day)}</b><br>${esc(story.body)}<br><a href="${esc(story.link)}" target="_blank" rel="noopener noreferrer">${story.editor ? "Editor’s source" : "Wikipedia contributors · CC BY-SA 4.0"} ↗</a></blockquote>`
      : "";
  }
  function attach(story, link) {
    const draft = state().draft;
    if (
      draft.story &&
      draft.story.body !== story.body &&
      !confirm("Replace the attached brief? Your writing will stay.")
    )
      return;
    draft.story = {
      body: story.body,
      topic: story.topic,
      day: story.day,
      link,
      editor: !!story.url,
      fiction: !!story.fiction,
    };
    openApp(6);
  }
  function forecastView(c) {
    if (!c) return "";
    const result =
      c.close == null
        ? "Check on " + date(c.due)
        : money(c.close) +
          " · " +
          (c.result > 0
            ? "Correct +12"
            : c.result < 0
              ? "Missed " + c.gain
              : "Flat") +
          " followers";
    return `<div class="forecast">${symbols[c.i]} ${c.direction === 1 ? "higher" : "lower"} in 30 days · ${money(c.open)} → ${result}</div>`;
  }
  function postView(p) {
    return `<div class="entry"><div class="row"><b>You</b><span class="sub">${date(p.day)}</span></div>
      <p>${esc(p.text)}</p>${storyView(p.story)}${forecastView(p.call)}
      ${p.comment ? `<div class="response"><div class="person">${identity(p.who)}<button onclick="social.write(${p.who})">Reply in Mail</button></div><p>${esc(p.comment)}</p><span class="sub">${date(plus(p.day, 1))} · +${p.gain} followers</span></div>` : '<div class="sub">Posted · Advance one day for reactions.</div>'}</div>`;
  }
  function feed() {
    const net = state(),
      draft = net.draft;
    const calls = net.posts.filter((p) => p.call?.close != null);
    const choices =
      plus(s.d, 30) <= end
        ? symbols
            .flatMap((ticker, i) =>
              quote[i] &&
              !net.posts.some((p) => p.day === s.d && p.call?.i === i)
                ? [1, -1].map(
                    (n) =>
                      `<option value="${i},${n}">${ticker} ${n === 1 ? "higher" : "lower"} in 30 days</option>`,
                  )
                : [],
            )
            .join("")
        : "";
    return `<div class="network">
      <div class="socialHead"><div><h1>Common Room</h1><span>Simulated social network</span></div><div><b>${net.followers} followers</b><br>${calls.filter((p) => p.call.result > 0).length} of ${calls.length} forecasts correct</div></div>
      ${
        s.d === end
          ? '<div class="bar">This life’s archive has ended. Your posts are available to read.</div>'
          : `
      <form class="compose">
        <textarea aria-label="Write a post" placeholder="What do you think happens next?" maxlength="500" required>${esc(draft.text)}</textarea>
        ${storyView(draft.story)}
        <div class="composerRow"><button type="button" class="attach">${draft.story ? "Remove brief" : "+ News"}</button>
        <select aria-label="Forecast"><option value="">${choices ? "Add a forecast…" : "No forecasts available"}</option>${choices}</select>
        <button class="primary">Post</button></div>
      </form>`
      }
      <div class="stream">${net.posts.slice().reverse().map(postView).join("")}
      ${people.map((p, i) => `<div class="entry"><div class="person">${identity(i)}<button onclick="social.write(${i})">Message</button></div><p>${p.intro}</p><div class="sub">Jan 1, 2010</div></div>`).join("")}</div></div>`;
  }
  function bindFeed() {
    const form = $(".compose");
    if (!form) return;
    const net = state(),
      draft = net.draft;
    const text = form.querySelector("textarea"),
      select = form.querySelector("select");
    select.value = draft.prediction;
    form.oninput = () => {
      draft.text = text.value;
      draft.prediction = select.value;
      text.setCustomValidity("");
      localStorage.setItem(key, JSON.stringify(s));
    };
    form.querySelector(".attach").onclick = () => {
      if (draft.story) {
        delete draft.story;
        draw();
      } else openApp(3);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      if (!text.value.trim()) {
        text.setCustomValidity("Write a few words first.");
        text.reportValidity();
        return;
      }
      const post = { day: s.d, text: text.value.trim(), story: draft.story };
      if (select.value) {
        const [i, direction] = select.value.split(",").map(Number);
        post.call = { i, direction, open: quote[i], due: plus(s.d, 30) };
      }
      post.who = choose(post);
      net.posts.push(post);
      net.draft = { text: "", prediction: "" };
      draw();
    };
  }
  function write(i) {
    contact = i;
    openApp(0);
  }
  function inbox() {
    contact = -2;
    openApp(0);
  }
  function mail(letter) {
    const net = state();
    if (contact === -1 && !s.read) {
      contact = -3;
      return letter;
    }
    if (contact === -1) contact = -2;
    if (contact === -2)
      return `<div class="network"><div class="bar row"><b>Inbox · Simulated mail</b><button onclick="openApp(6)">Open Social</button></div>${net.threads.map((t, i) => `<button class="mailRow" onclick="social.write(${i})"><span class="person">${identity(i)}${t.unread ? "<strong>New</strong>" : ""}</span><span class="snippet">${t.messages.length ? esc(excerpt(t.messages.at(-1).text)) : "Start a conversation"}</span></button>`).join("")}<button class="mailRow" onclick="social.letter()">FutureMe · A letter to myself</button></div>`;
    if (contact === -3) return letter;
    const t = net.threads[contact];
    t.unread = false;
    const messages = t.messages
      .map(
        (m) =>
          `<div class="message ${m.mine ? "mine" : ""}"><b>${m.mine ? "You" : people[contact].name} · ${date(m.day)}</b><p>${esc(m.text)}</p></div>`,
      )
      .join("");
    return `<div class="network"><div class="bar person"><button onclick="social.inbox()">← Inbox</button>${identity(contact)}</div>
      <div class="dialogue">${messages || "<p>Start a private conversation with this fictional contact.</p>"}</div>
      ${
        s.d === end
          ? '<div class="bar">The archive has ended.</div>'
          : t.pending
            ? `<div class="bar">Sent · Check back on ${date(t.pending.due)}.</div>`
            : t.question
              ? `<div class="bar decisions"><b>Choose a reply</b>${people[contact].options.map((option, i) => `<button onclick="social.respond(${i})">${option}</button>`).join("")}</div>`
              : `
      <form class="compose private"><textarea aria-label="Write a message" maxlength="600" required placeholder="Write to ${people[contact].name}…">${esc(t.draft)}</textarea>
      <div class="composerRow"><select aria-label="Purpose"><option value="opinion">Ask for feedback</option><option value="research">Suggest research</option><option value="share">Ask for an introduction</option></select>
      <button class="primary">Send</button></div></form>`
      }</div>`;
  }
  function respond(choice) {
    const t = state().threads[contact];
    if (!t?.question || t.pending || s.d === end) return;
    t.question = false;
    t.messages.push({
      day: s.d,
      mine: true,
      text: people[contact].options[choice],
    });
    t.pending = { due: plus(s.d, 1), kind: "choice", choice };
    draw();
  }
  function bindMail() {
    const box = $(".dialogue");
    if (!box) return;
    box.scrollTop = box.scrollHeight;
    const form = $(".private");
    if (!form) return;
    const thread = state().threads[contact],
      text = form.querySelector("textarea"),
      select = form.querySelector("select");
    select.value = thread.kind || "opinion";
    form.oninput = () => {
      thread.draft = text.value;
      thread.kind = select.value;
      text.setCustomValidity("");
      localStorage.setItem(key, JSON.stringify(s));
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      const body = text.value.trim();
      if (!body) {
        text.setCustomValidity("Write a message first.");
        text.reportValidity();
        return;
      }
      const proof = state().posts.some((p) => p.call?.result > 0)
        ? "successful forecast"
        : state().posts.some((p) => p.story)
          ? "news post"
          : "";
      thread.messages.push({
        mine: true,
        day: s.d,
        text: select.selectedOptions[0].text + " — " + body,
      });
      thread.pending = {
        due: plus(s.d, 1),
        kind: select.value,
        text: body,
        proof,
      };
      thread.draft = "";
      thread.kind = "";
      draw();
    };
  }
  return {
    respond,
    feed,
    bindFeed,
    attach,
    mail,
    bindMail,
    write,
    inbox,
    badge,
    tick,
    letter: () => write(-3),
    reset: () => {
      contact = -1;
    },
  };
})();
