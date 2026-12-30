(() => {
  "use strict";
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
  const phone = () => innerWidth <= 820 || innerWidth / innerHeight < .9;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const money = n => "$" + Math.round(n).toLocaleString("en-CA");
  const num = s => parseFloat(String(s).replace(/[^\d.]/g, "")) || 0;
  const { days, total } = window.TRIP;
  const slug = d => d.toLowerCase().replace(/\s+/g, "-");
  const LABEL = { exact: "Exact spot", area: "Same area", stand: "Re-enactment" };
  const ring = (t) => `<span class="ring">${t}<svg viewBox="0 0 200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M22 36C10 10 90 2 140 6c52 4 60 34 20 44-46 11-140 8-150-14C2 16 70 4 128 9"/></svg></span>`;

  /* ---------- build the days from the plan ---------- */
  let spent = 0;
  const when = t => t === "or" ? "Or" : t || "Then";
  const sceneHTML = (d, s, c, at) => {
    const extra = num(s.extra), w = c.watch;
    const price = s.cost ? money(s.cost) + " each" : c.cost != null ? c.cost.replace("{x}", money(extra)) : extra ? "Optional, +" + money(extra) : "Free";
    const facts = [s.note && s.note !== price && `<dt>What</dt><dd>${esc(s.note)}</dd>`,
      price && `<dt>Cost</dt><dd>${esc(price)}</dd>`,
      s.hard && `<dt>Cutoff</dt><dd class="hot">${esc(when(s.time))}, no later</dd>`].filter(Boolean).join("");
    const film = `<img class="still" loading="lazy" src="media/${c.clip}.jpg" alt=""><video muted playsinline preload="none" tabindex="-1" aria-hidden="true"></video>`;
    return `<section class="scene shot${c.tall ? " up" : ""}${c.night ? " night" : ""}" data-clip="${c.clip}" data-day="${d.date}" data-time="${esc(s.time === "or" ? "Or" : s.time)}" data-name="${esc(c.name || s.title)}" data-spent="${at}">
      <div class="stage">${c.tall ? `<div class="frame">${film}</div>` : film}
        <span class="stamp ${c.spot}">${LABEL[c.spot]}</span>
        <div class="slip"><span class="time">${esc(when(s.time))}</span><h3>${esc(c.name || s.title)}</h3>
          <div class="card"><p class="say">${esc(c.say)}</p><dl>${facts}</dl>
          ${w ? `<a class="real" href="https://www.youtube.com/watch?v=${w[0]}&t=${w[1]}s" target="_blank" rel="noopener noreferrer">See ${esc(w[3] || "the real thing")} &#8599;</a>` : c.quiet ? "" : `<p class="none">No good video of this exact spot yet.</p>`}</div></div>
      </div></section>`;
  };
  const logHTML = (list, night) => list.length ? `<div class="log${night ? " night" : ""}"><ul>${list.map(s => `<li class="${s.hard ? "hot" : ""}"><time>${s.hard ? ring(esc(when(s.time))) : esc(when(s.time))}</time><div><b>${esc(s.title)}</b>${s.note ? `<p>${esc(s.note)}</p>` : ""}</div>${s.cost || s.extra ? `<em>${s.cost ? money(s.cost) : "optional +" + money(num(s.extra))}</em>` : ""}</li>`).join("")}</ul></div>` : "";

  const MAPS = { "Jan 5": ["st-maarten/", "Open the Jeep map"] }; // days with their own interactive map
  $("#days").innerHTML = days.filter(d => d.stops.length).map(d => {
    const n = d.date.split(" ")[1], pics = (window.COVERS[d.date] || []).map(k => `<figure><img loading="lazy" src="media/${k}.jpg" alt=""></figure>`).join("");
    let html = `<section class="day" id="${slug(d.date)}" data-day="${d.date}" data-name="${esc(d.place)}" data-spent="${spent}"><div class="big" aria-hidden="true">${n}</div>
      <div class="folder"><span class="tab">${d.weekday} ${d.date}</span><div class="body"><div><h2>${esc(d.place.replace(/, board$/, ""))}</h2><p class="line">${esc(d.headline)}</p>
      <div class="nums"><span>Budget<b>${money(d.cost)}</b></span>${d.aboard ? `<span>All aboard<b>${ring(d.aboard + " PM")}</b></span>` : ""}</div></div><div class="pics">${pics}</div></div>${MAPS[d.date] ? `<a class="tomap" href="${MAPS[d.date][0]}"><img loading="lazy" src="${MAPS[d.date][0]}cover.jpg" alt=""><span>${MAPS[d.date][1]}</span></a>` : ""}</div></section>`;
    let buf = [], night = false;
    const flush = () => { html += logHTML(buf, night); buf = []; };
    d.stops.forEach(s => {
      const c = window.SCENES[`${d.date}|${s.title}`];
      if (!c) { buf.push(s); spent += s.cost; return; }
      flush(); spent += s.cost; html += sceneHTML(d, s, c, spent); night = !!c.night;
    });
    flush();
    if (d.date === "Jan 4") html += `<div class="tape t2" aria-hidden="true"><p></p></div>`;
    return html;
  }).join("");

  $("#dayList").innerHTML = days.filter(d => d.stops.length).map(d => `<li><a href="#${slug(d.date)}"><small>${d.date}</small><b>${esc(d.place.replace(/, board$/, ""))}</b></a></li>`).join("");
  $("#receipt").innerHTML = days.filter(d => d.cost).map(d => `<li><span>${d.date}, ${esc(d.place.replace(/, board$/, ""))}</span><span>${money(d.cost)}</span></li>`).join("");
  $("#total").textContent = money(total);
  $("#extras").innerHTML = days.flatMap(d => d.stops.filter(s => num(s.extra)).map(s => `<li><span>${esc((window.SCENES[`${d.date}|${s.title}`] || {}).name || s.title)}</span><span>+${money(num(s.extra))}</span></li>`)).join("");
  $("#credits ul").innerHTML = (window.CREDITS || []).map(c => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener noreferrer">${esc(c.what)}</a>, ${esc(c.by)}</li>`).join("");
  $(".t1 p").textContent = "DO NOT MISS THE SHIP  ////  IT WILL NOT WAIT  ////  ".repeat(9);
  $(".t2 p").textContent = "PORTS START HERE  ////  ALL ABOARD MEANS ALL EIGHT  ////  ".repeat(8);

  /* ---------- eight doodles ---------- */
  const legs = `<path d="M43 118l-5 34h-9M57 118l5 34h9"/>`, face = `<circle class="k" cx="43" cy="33" r="1.6"/><circle class="k" cx="57" cy="33" r="1.6"/>`;
  const smile = `<path d="M42 42q8 8 16 0"/>`, head = `<circle class="w" cx="50" cy="35" r="19"/>`, torso = `<path class="w" d="M34 60q16-9 32 0l3 58H31z"/>`;
  const crew = [
    `${legs}${torso}<path d="M34 66L14 86M66 66l22-28"/>${head}<path class="k" d="M27 27q23-9 46 0l-4-6q-6-15-19-15t-19 15z"/>${face}${smile}`,
    `${legs}${torso}<path d="M34 66q-20 20 4 30M66 66q20 20-4 30"/><rect class="k" x="38" y="84" width="24" height="16" rx="2"/><circle class="w" cx="50" cy="92" r="5"/>${head}<path class="k" d="M31 26q2-13 19-13t19 13h14v5H31z"/>${face}${smile}`,
    `${legs}<path d="M38 152l-16 4M62 152l16 4"/>${torso}<path d="M34 66L18 96M66 66l16 30"/>${head}<rect class="w" x="33" y="25" width="34" height="15" rx="7"/><path d="M50 25v15"/><path class="r" d="M70 10v28" style="fill:none;stroke-width:6"/><path d="M44 47h12"/>`,
    `${legs}${torso}<path d="M34 66L18 92M66 66l20 24"/><circle class="k" cx="88" cy="100" r="12"/>${head}<path d="M30 27q8-16 20-16t20 16"/><path class="k" d="M34 29h14v7q-7 5-14 0zM52 29h14v7q-7 5-14 0z"/>${smile}`,
    `${legs}${torso}<ellipse class="w" cx="50" cy="100" rx="35" ry="14"/><path d="M22 92l8 16M44 87l-2 26M66 88l4 24"/><path d="M34 66L12 60M66 66l22-6"/>${head}<path class="k" d="M32 28q-2-18 18-18t18 18q-18-8-36 0z"/>${face}${smile}`,
    `${legs}${torso}<path d="M34 66L22 98M66 66l18-30"/><path class="w" d="M76 22h18l-5 18h-8z"/><path class="r" d="M88 22l7-14" style="fill:none"/>${head}<path d="M31 32q3-20 19-20t19 20M36 17l-4-8M50 12V2M64 17l5-8"/>${face}${smile}`,
    `${legs}${torso}<path class="k" d="M26 64h10v40H26z"/><path d="M34 66l-6 36M66 66l18 14v74"/>${head}<path class="r" d="M31 27q19-9 38 0l-1-6q-18-9-36 0z"/>${face}${smile}`,
    `${legs}${torso}<path d="M34 66L12 44M66 66l22-22"/><path d="M40 70l6 10 8-10 6 10"/>${head}<path class="k" d="M31 24h38v6H31zM36 24q0-14 14-14t14 14z"/>${face}<circle class="w" cx="50" cy="44" r="4"/>`
  ];
  $("#crew").innerHTML = crew.map((g, i) => `<svg viewBox="0 0 100 160" style="animation-delay:-${i * .37}s">${g}</svg>`).join("");

  /* ---------- map with the red string ---------- */
  const X = lon => (lon + 87) * 30, Y = lat => (46 - lat) * 32.4, P = ([a, b]) => `${X(a).toFixed(1)} ${Y(b).toFixed(1)}`;
  const LAND = [
    [[-87, 46], [-84.7, 45.8], [-83.4, 45], [-83.3, 43.9], [-82.4, 43], [-83.1, 42.1], [-83.4, 41.7], [-82.5, 41.5], [-80, 42.2], [-78.9, 42.9], [-79.8, 43.3], [-76.3, 43.5], [-76.4, 44.2], [-79.4, 43.7], [-79.9, 43.35], [-79.1, 42.95], [-80.5, 42.6], [-82.4, 42], [-82.5, 42.6], [-82.4, 43], [-81.7, 43.3], [-81.7, 44.2], [-80, 44.6], [-81.5, 45.9], [-81, 46], [-66, 46], [-67, 44.8], [-70, 43.7], [-70.9, 42.8], [-70, 41.7], [-74, 40.6], [-74.9, 38.9], [-76, 37], [-75.5, 35.2], [-78, 33.9], [-81, 32], [-81.4, 30.5], [-80.6, 28.5], [-80.03, 26.8], [-80.3, 25.3], [-81.1, 25.1], [-81.8, 26.1], [-82.7, 27.8], [-82.8, 29], [-84, 30.1], [-85.4, 29.7], [-87, 30.4]],
    [[-84.9, 21.9], [-83, 23], [-81, 23.15], [-79, 22.5], [-77, 21.6], [-75.6, 21], [-74.2, 20.2], [-75.5, 19.9], [-77.7, 19.85], [-77.2, 20.6], [-78.5, 21], [-80.5, 22], [-82, 22.4], [-83.5, 22.2]],
    [[-74.4, 18.6], [-73.4, 19.9], [-71.7, 19.85], [-70.7, 19.8], [-69.9, 19.65], [-69.2, 19.3], [-68.35, 18.6], [-68.7, 18.2], [-70.5, 18.2], [-71.4, 17.65], [-72, 18.2], [-73.8, 18.1]],
    [[-67.2, 18.5], [-65.6, 18.4], [-65.9, 18], [-67.2, 17.95]], [[-78.3, 25.1], [-77.8, 24.4], [-77.9, 23.8], [-78.4, 24.5]], [[-78.3, 18.4], [-76.9, 18.4], [-76.3, 18], [-77.8, 17.8]],
    [[-65.1, 18.45], [-64.8, 18.45], [-64.8, 18.2], [-65.1, 18.25]], [[-63.2, 18.15], [-62.95, 18.15], [-62.95, 17.95], [-63.2, 17.98]], [[-62.95, 17.5], [-62.5, 17.3], [-62.45, 17.1], [-62.8, 17.25]]];
  const STOPS = [ // label, lon, lat, day, still, spot of the photo on the map (percent): wide, phone
    ["The GTA", -79.4, 43.7, "Jan 1", null], ["Detroit", -83.2, 42.25, "Jan 1", "bridge", [-16, 20], [16, -13]],
    ["Miami", -80.2, 25.8, "Jan 2", "southbeach", [-12, 62], [47, 34]], ["St Maarten", -63.05, 18.05, "Jan 5", "maho", [114, 60], [86, 62]],
    ["St Kitts", -62.7, 17.3, "Jan 6", "liamuiga", [116, 92], [84, 116]], ["St Thomas", -64.93, 18.34, "Jan 7", "magens", [80, 44], [59, 61]],
    ["Amber Cove", -70.85, 19.85, "Jan 8", "ambercove", [56, 64], [47, 116]], ["Miami again", -80.2, 25.8, "Jan 10", "havana", [44, 42], [81, 27]]];
  const pt = s => [X(s[1]), Y(s[2])], q = (a, b, bend) => { const [x, y] = pt(a), [u, v] = pt(b), mx = (x + u) / 2 + (v - y) * bend, my = (y + v) / 2 - (u - x) * bend; return `M${x} ${y}Q${mx} ${my} ${u} ${v}`; };
  const LEGS = [q(STOPS[0], STOPS[1], -.2), q(STOPS[1], STOPS[2], .12), q(STOPS[2], STOPS[3], -.13), q(STOPS[3], STOPS[4], .3), q(STOPS[4], STOPS[5], .5), q(STOPS[5], STOPS[6], .22), q(STOPS[6], STOPS[7], .16)];
  const map = $("#map");
  map.innerHTML = `<svg viewBox="0 0 900 1004" aria-hidden="true">${LAND.map(l => `<path class="land" d="M${l.map(P).join("L")}Z"/>`).join("")}<g id="threads"></g>${LEGS.map(d => `<path class="route" d="${d}"/>`).join("")}${STOPS.map((s, i) => i === 7 ? "" : `<g class="pin" data-i="${i}"><circle cx="${pt(s)[0]}" cy="${pt(s)[1]}" r="10"/></g>`).join("")}</svg>` +
    STOPS.map((s, i) => s[4] ? `<a class="pol" data-i="${i}" href="#${slug(s[3])}"><img src="media/${s[4]}.jpg" alt=""><span>${s[0]}</span></a>` : "").join("");
  const routes = $$(".route", map), lens = routes.map(r => { const l = r.getTotalLength(); r.style.strokeDasharray = l; r.style.strokeDashoffset = l; return l; });
  const placeMap = () => {
    const wide = innerWidth > innerHeight * 1.15, k = wide ? 5 : 6;
    $$(".pol", map).forEach((el, n) => { const s = STOPS[el.dataset.i]; el.style.left = s[k][0] + "%"; el.style.top = s[k][1] + "%"; el.style.rotate = (n % 2 ? 4 : -5) + "deg"; });
    $("#threads").innerHTML = STOPS.map((s, i) => s[4] ? `<line class="thread" data-i="${i}" x1="${pt(s)[0]}" y1="${pt(s)[1]}" x2="${s[k][0] * 9}" y2="${s[k][1] * 10.04}"/>` : "").join("");
  };
  placeMap();
  const drawMap = p => {
    const t = clamp(p * 1.12) * LEGS.length;
    routes.forEach((r, i) => r.style.strokeDashoffset = lens[i] * (1 - clamp(t - i)));
    $$("[data-i]", map).forEach(e => e.classList.toggle("on", t >= +e.dataset.i - (+e.dataset.i ? .06 : 1)));
  };

  /* ---------- footage that rolls with the scroll ---------- */
  const scenes = $$(".scene").map(el => ({ el, v: $("video", el), clip: el.dataset.clip, state: 0, cur: 0, tall: phone() }));
  scenes.forEach(s => { if (s.el.dataset.len) s.el.style.setProperty("--len", s.el.dataset.len); });
  const load = async s => {
    if (s.state || calm) return; s.state = 1; s.tall = phone();
    try {
      const r = await fetch(`media/${s.clip}-${s.tall ? "tall" : "wide"}.mp4`); if (!r.ok) throw r.status;
      const url = URL.createObjectURL(await r.blob());
      if (s.state !== 1) return URL.revokeObjectURL(url);
      s.url = url; s.v.src = url; s.v.preload = "auto"; s.v.load();
      s.v.onloadeddata = () => { s.state = 2; s.v.play().then(() => s.v.pause()).catch(() => {}).finally(() => { s.v.currentTime = Math.max(.001, s.cur); }); };
      s.v.onseeked = () => { if (s.state === 2) s.v.classList.add("on"); };
    } catch { s.state = 0; s.failed = (s.failed || 0) + 1; }
  };
  const drop = s => { if (!s.state) return; s.state = 0; s.v.classList.remove("on"); s.v.onloadeddata = null; s.v.removeAttribute("src"); s.v.load(); if (s.url) URL.revokeObjectURL(s.url); s.url = null; };

  const hud = $("#hud"), marks = $$("[data-day]"), board = $("#board"), tapes = $$(".tape"); let vh = innerHeight, lastDay = "";
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add("seen")), { threshold: .25 });
  $$(".day,.log li").forEach(e => seen.observe(e));
  const setHud = m => {
    const key = m.dataset.day + m.dataset.name; if (key === lastDay) return; lastDay = key;
    $("#hudDay").textContent = m.dataset.day; $("#hudPlace").textContent = [m.dataset.time, m.dataset.name].filter(Boolean).join(" ");
    $("#hudSpend").textContent = money(+m.dataset.spent);
  };
  const frame = () => {
    vh = innerHeight; let here = null;
    for (const s of scenes) {
      const r = s.el.getBoundingClientRect();
      if (r.top < vh * 2.6 && r.bottom > -vh * 1.6) load(s); else if (r.top > vh * 6 || r.bottom < -vh * 5) drop(s);
      if (r.top < vh && r.bottom > 0) {
        s.el.classList.toggle("in", r.top < vh * .45);
        if (s.state === 2 && s.v.duration) {
          const p = clamp((vh * .35 - r.top) / (r.height - vh * .5)), want = p * (s.v.duration - .06);
          s.cur += (want - s.cur) * .22; if (Math.abs(want - s.cur) < .012) s.cur = want;
          if (!s.v.seeking && Math.abs(s.v.currentTime - s.cur) > .02) s.v.currentTime = s.cur;
        }
      }
    }
    for (const m of marks) if (m.getBoundingClientRect().top < vh * .5) here = m; else break;
    const end = $("#end").getBoundingClientRect().top < vh * .5; hud.hidden = !here;
    if (end) { $("#hudDay").textContent = "Home"; $("#hudPlace").textContent = ""; $("#hudSpend").textContent = money(total); lastDay = ""; } else if (here) setHud(here);
    const b = board.getBoundingClientRect(); if (b.top < vh && b.bottom > 0) drawMap(calm ? 1 : clamp(-b.top / (b.height - vh)));
    for (const t of tapes) { const r = t.getBoundingClientRect(); if (r.top < vh && r.bottom > 0) t.firstElementChild.style.transform = `translateX(${(r.top - vh) * .45}px)`; }
    requestAnimationFrame(frame);
  };
  if (calm) { scenes.forEach(s => s.el.classList.add("in")); drawMap(1); }
  let w0 = innerWidth;
  addEventListener("resize", () => { if (innerWidth === w0) return; w0 = innerWidth; placeMap(); scenes.forEach(s => { if (s.state && s.tall !== phone()) drop(s); }); });

  /* ---------- day list ---------- */
  const idx = $("#index"), toggle = o => { idx.hidden = !o; document.documentElement.style.overflow = o ? "hidden" : ""; (o ? $("#closeIndex") : $("#where")).focus({ preventScroll: true }); };
  $("#where").onclick = () => toggle(true); $("#closeIndex").onclick = () => toggle(false);
  $("#dayList").onclick = e => e.target.closest("a") && toggle(false);
  addEventListener("keydown", e => e.key === "Escape" && !idx.hidden && toggle(false));

  /* ---------- opening count ---------- */
  const pct = $("#pct"), first = [document.fonts.ready, load(scenes[0]), new Promise(r => setTimeout(r, 900))]; let done = 0, shown = 0;
  first.forEach(p => Promise.resolve(p).finally(() => done++));
  const t0 = performance.now(), open = () => { $("#loader").classList.add("gone"); setTimeout(() => $("#loader").remove(), 900); };
  const tick = () => { const goal = performance.now() - t0 > 4500 ? 100 : done / first.length * 100; shown = Math.min(goal, shown + Math.max(1, (goal - shown) * .12)); pct.textContent = Math.round(shown); shown >= 100 ? open() : setTimeout(tick, 16); };
  tick(); requestAnimationFrame(frame);
  if (location.hostname === "localhost") window.__scenes = scenes; // for checks while editing
})();
