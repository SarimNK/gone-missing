/* St Maarten Jeep map. Times and notes come from ../data/trip.js; clips from ../data/scenes.js.
   Units: 1 = 100 m. x is east, z is south, y is up (heights are exaggerated by EX). */
import * as T from "./three.js";

const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches, phone = () => innerWidth <= 820, touch = matchMedia("(pointer:coarse)").matches;
const EX = 2.1;

/* ---------- the day, read from the plan ---------- */
const day = window.TRIP?.days?.find(d => d.date === "Jan 5"), planned = Object.fromEntries((day?.stops || []).map(s => [s.title, s]));
const hour = s => { const [h, m] = s.split(":").map(Number); return (h < 7 ? h + 12 : h) + (m || 0) / 60; };
const at = (title, fallback) => hour(planned[title]?.time || fallback);
const clock = h => { const m = Math.round(h * 60), H = Math.floor(m / 60); return `${H % 12 || 12}:${String(m % 60).padStart(2, "0")} ${H < 12 ? "AM" : "PM"}`; };
const gmap = (to, via = "") => `https://www.google.com/maps/dir/?api=1&destination=${to}&travelmode=driving${via ? "&waypoints=" + encodeURIComponent(via) : ""}`;

const ICON = {
  jeep: "M3 15v-4l2-1 1-4h9l2 4 4 1v4h-2a3 3 0 0 0-6 0h-3a3 3 0 0 0-6 0zM7.6 7.5 7 10h3.500V7.500zM12 7.500V10h3l-1.100-2.500zM6.500 13.300a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM16.500 13.300a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
  peak: "M2 19 9 6l4 7 2-3 7 9zM9 9.500 7 13l2 1 1.500-1.500z",
  eat: "M6 3h1.300v5h1V3h1.400v5h1V3H12v6c0 1.500-.8 2.300-1.900 2.600V21H7.900v-9.400C6.800 11.300 6 10.500 6 9zM15 3c2 .5 3 3 3 6s-.6 3.800-1.300 4.200V21H15z",
  plane: "M21 4c-1-1-2.500-.7-3.500.3L14.300 7.500 5 5.300 3.600 6.700l7.400 4.100-3.300 3.300-2.500-.3L4 15l3.300 1.700L9 20l1.200-1.200-.3-2.500 3.300-3.300 4.100 7.400 1.400-1.400-2.200-9.300 3.200-3.200c1-1 1.300-1.500 1.300-2.500z",
  walk: "M13 2.500a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM10.500 7.500 14 8l1.500 3 3 1-.6 1.700-3.700-1.200-.7-1.200-.7 3 2.700 2.700V22H13.700v-4.300l-3-2.700-1 3.300L6.500 22 5 20.700l2.900-3.300L9.300 10l-1.500.9V14H6V9.900z",
  fuel: "M5 3h8v8h1.500c1 0 1.500.7 1.500 1.500V17a1 1 0 0 0 2 0V9.500l-2.500-2.300 1.100-1.300L20 9v8a2.700 2.700 0 0 1-5.500 0v-4.300H13V21H5zM7 5v4h4V5z",
  gate: "M3 8h18v2.500h-2V19h-2.500v-5a4.500 4.500 0 0 0-9 0v5H5v-8.500H3z",
  cliff: "M2 3.500h9.500l-1 3.500 1.600 3-1.100 3 1.500 3.500H2zM13.800 14c1.200-1 2.500-1 3.900 0s2.700 1 4.300 0v2.200c-1.700 1.100-3 1.100-4.300 0s-2.600-1.100-3.900 0zM2 18.300h20v2.200H2z",
  eye: "M12 6c5 0 8.500 4 10 6-1.500 2-5 6-10 6S3.500 14 2 12c1.500-2 5-6 10-6zm0 2.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z",
};
const svg = k => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${ICON[k]}"/></svg>`;

/* leg: km and minutes with an empty road (OSRM). The plan leaves more time than that on purpose. */
const LEG = {
  d1: { km: "19 km", min: 26, name: "Up the east coast" }, d2: { km: "5.7 km", min: 9, name: "Down to the sea" },
  d3: { km: "14 km", min: 18, name: "Marigot, then the west coast" }, d3b: { km: "2.5 km", min: 3, name: "Around the runway" }, d4: { km: "15 km", min: 19, name: "South coast to the port" },
};
const STOPS = [
  { id: "pickup", pin: "port", icon: "jeep", title: "Pick up the Jeeps", t: at("Pick up the Jeeps", "9:00"), scene: "Drive to Pic Paradis", next: "d1", via: "18.0880,-63.0240",
    todo: ["SAX meets you at the cruise port main gate.", "One soft top, one hard top. Four in each.", "Film every scratch and the fuel gauge before you move.", "Ask SAX if cars can cross Sandy Ground bridge.", "!Drive on the right."] },
  { id: "peak", pin: "peak", icon: "peak", title: "Pic Paradis", t: at("Pic Paradis hike", "10:15"), scene: "Pic Paradis hike", next: "d2", view: { d: 23, el: .62, az: -.75 },
    todo: ["The highest point on the island, 424 m.", "Take the steep concrete road most of the way up. Park on the side and don't block it.", "Walk the loop: 1.5 km, about 40 minutes, two viewpoints.", "!Ask SAX first if the Jeeps are allowed up there.", "If they say no: Loterie Farm at the bottom has an hour-long trail, \u20ac10 each."] },
  { id: "case", pin: "case", icon: "eat", title: "Grand Case", t: at("Grand Case lunch", "11:35"), scene: "Grand Case lunch", next: "d3", via: "18.0625,-63.0934", view: { d: 15, el: .7, az: .5 },
    todo: ["Swim first. The beach is right behind the restaurants.", "Lunch at the lolos, the beach grills: snapper, johnny cakes.", "Pork shares the grills, so ask first.", "Swap Jeeps here so everyone gets the soft top.", `!Leave by ${clock(at("Cupecoy Beach", "1:05") - 35 / 60)}.`] },
  { id: "cove", pin: "cove", icon: "cliff", title: "Cupecoy Beach", t: at("Cupecoy Beach", "1:05"), scene: "Cupecoy Beach", next: "d3b", view: { d: 7, el: .34, az: -.62 },
    todo: ["Pale limestone cliffs and caves, right over the sand.", "Park at Blue Mall. It's a 5-minute walk, then steps down.", "Swim only if the sea is calm. No lifeguard.", "Parts are clothing-optional, so check what's in your shot.", "If Sandy Ground bridge is shut to cars, take the causeway and come here from the Maho side.", "!The rock is slippery. No climbing or jumping."] },
  { id: "maho", pin: "maho", icon: "plane", title: "Maho Beach", t: at("Maho Beach", "1:45"), scene: "Maho Beach", next: "d4", view: { d: 13, el: .46, az: -1.0 },
    todo: ["Jets land right over your heads, mostly 12 to 3.", "Arrival times are on the board at Sunset Bar.", "Stay off the fence when one takes off. The blast throws people.", "Running late? Cut this stop short, not Cupecoy.", `!Leave by ${clock(at("Leave Maho", "2:30"))}.`] },
  { id: "return", pin: "port", icon: "jeep", title: "Hand back the Jeeps", t: at("Hand back the Jeeps", "3:30"), next: "walk",
    todo: ["Cross Simpson Bay Bridge before 3:00. When it opens for boats, traffic stops.", "Fill both tanks at SOL, 1 km before the port.", "!Back at the port gate by " + clock(at("Hand back the Jeeps", "3:30")) + "."] },
  { id: "town", pin: "town", icon: "walk", title: "Philipsburg", t: at("Town walk", "3:45"), scene: "Town walk", view: { d: 13, el: .72, az: .15 },
    todo: ["On foot from the port, about 25 minutes along the bay.", "Front Street, the 1793 Courthouse, Old Street, the Boardwalk."] },
  { id: "kebab", pin: "kebab", icon: "eat", title: "Istanbul Kebab", t: at("Istanbul Kebab", "4:10"), scene: "Istanbul Kebab", next: "back", view: { d: 11, el: .72, az: .15 },
    todo: ["On the Boardwalk. Staff say the chicken is halal.", "The pin is a rough spot. Look for the sign.", `!Leave by ${clock(at("Back at the ship", "5:00") - 25 / 60)}.`] },
  { id: "ship", pin: "port", icon: "jeep", title: "Back on the ship", t: at("Back at the ship", "5:00"), todo: ["Walk back along the bay.", `!Be on board by ${day?.aboard || "5:30"} PM. The ship sails at 6.`] },
];
const S = Object.fromEntries(STOPS.map((s, i) => [s.id, Object.assign(s, { i })]));
const PINS = { port: { ll: [18.0139, -63.0466], icon: "jeep", name: "Cruise port" }, peak: { leg: "d1", f: 1, icon: "peak", name: "Pic Paradis" }, case: { leg: "d2", f: 1, icon: "eat", name: "Grand Case" }, cove: { leg: "cove", f: 1, icon: "cliff", name: "Cupecoy cliffs" }, maho: { leg: "d3b", f: 1, icon: "plane", name: "Maho Beach" }, town: { leg: "walk", f: .8505, icon: "walk", name: "Philipsburg", left: 0 }, kebab: { leg: "walk", f: 1, icon: "eat", name: "Istanbul Kebab", left: 1 } };
const LL = { port: "18.0146,-63.0446", peak: "18.0798,-63.0533", case: "18.1031,-63.0555", cove: "18.0514,-63.1351", maho: "18.0390,-63.1202", town: "18.0238,-63.0455", kebab: "18.0232,-63.0480" };
const DRIVE_START = at("Drive to Pic Paradis", "9:30"), LEAVE = at("Leave Maho", "2:30"), WEST = S.cove.t - 35 / 60;
/* what happens when: [from, to, seconds on screen, stop or leg, part of the leg] */
const SEG = [
  { a: S.pickup.t, b: DRIVE_START, s: 2.4, stop: "pickup" }, { a: DRIVE_START, b: S.peak.t, s: 17, leg: "d1", f: [0, 1] },
  { a: S.peak.t, b: S.case.t - 1 / 3, s: 8, stop: "peak", leg: "hike", f: [0, 1], foot: 1 }, { a: S.case.t - 1 / 3, b: S.case.t, s: 7, leg: "d2", f: [0, 1] },
  { a: S.case.t, b: WEST, s: 3.4, stop: "case" }, { a: WEST, b: S.cove.t, s: 14, leg: "d3", f: [0, 1] },
  { a: S.cove.t, b: S.maho.t - .25, s: 6, stop: "cove", leg: "cove", f: [0, 1], foot: 1 }, { a: S.maho.t - .25, b: S.maho.t, s: 4, leg: "d3b", f: [0, 1] },
  { a: S.maho.t, b: LEAVE, s: 7, stop: "maho" }, { a: LEAVE, b: S.return.t - .17, s: 15, leg: "d4", f: [0, 1] },
  { a: S.return.t - .17, b: S.town.t, s: 2.6, stop: "return" }, { a: S.town.t, b: S.kebab.t - .15, s: 6, stop: "town", leg: "walk", f: [0, .8505], foot: 1 },
  { a: S.kebab.t - .15, b: S.kebab.t, s: 1.6, leg: "walk", f: [.8505, 1], foot: 1, stop: "town" }, { a: S.kebab.t, b: S.ship.t - .42, s: 2.8, stop: "kebab" },
  { a: S.ship.t - .42, b: S.ship.t, s: 4.5, leg: "walk", f: [1, 0], foot: 1 }, { a: S.ship.t, b: S.ship.t + .25, s: 2, stop: "ship" },
];
const T0 = SEG[0].a, T1 = SEG[SEG.length - 1].b;

/* ---------- words on the page ---------- */
const panel = $("#panel"), LABEL = { exact: "Exact spot", area: "Same area", stand: "Re-enactment" };
const legLine = k => LEG[k] ? `${LEG[k].km}, ${LEG[k].min} min on an empty road` : k === "walk" ? "2 km on foot" : k === "back" ? "2 km on foot" : "";
const loopLink = `https://www.google.com/maps/dir/?api=1&origin=${LL.port}&destination=${LL.port}&waypoints=${encodeURIComponent([LL.peak, LL.case, S.case.via, LL.cove, LL.maho].join("|"))}&travelmode=driving`;
function showList() {
  panel.className = "";
  panel.innerHTML = `<div class="sum"><b>One loop, two Jeeps</b><p>57 km around the whole island. You cross into France and back.</p></div><ol class="list">${STOPS.map(s => `<li><button type="button" data-go="${s.i}"><time>${clock(s.t)}</time><span class="n">${esc(s.title)}</span></button>${s.next ? `<p class="g${LEG[s.next] ? "" : " foot"}">${legLine(s.next)}</p>` : ""}</li>`).join("")}</ol><div class="act"><a class="btn" href="${esc(loopLink)}" target="_blank" rel="noopener noreferrer">Open the drive in Google Maps</a></div><p class="src">Map data \u00a9 <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors. Imagery: <a href="https://cloudless.eox.at" target="_blank" rel="noopener noreferrer">EOxCloudless</a> by EOX, contains modified Copernicus Sentinel data 2016, CC BY 4.0, colours edited. Heights: <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener noreferrer">Terrain Tiles</a>. Maho clip: RCraig09, CC BY-SA 4.0.</p>`;
  panel.scrollTop = 0;
}
function showStop(i) {
  const s = STOPS[i], sc = s.scene && window.SCENES?.[`Jan 5|${s.scene}`], n = STOPS[i + 1], drive = LEG[s.next];
  const src = sc && `../media/${sc.clip}-wide.mp4`;
  panel.className = sc ? "" : "nofilm";
  panel.innerHTML = `${sc ? `<div class="film"><img src="../media/${sc.clip}.jpg" alt=""><video muted loop playsinline preload="none" ${calm ? "" : "autoplay"} src="${src}" aria-hidden="true" tabindex="-1"></video><small>${LABEL[sc.spot]}</small></div>` : ""}
    <div class="hd"><time>${clock(s.t)}</time><h2>${esc(s.title)}</h2></div>
    <ul class="todo">${s.todo.map(x => x[0] === "!" ? `<li class="hot">${esc(x.slice(1))}</li>` : `<li>${esc(x)}</li>`).join("")}</ul>
    ${drive ? `<p class="next">Then <b>${esc(drive.name.toLowerCase().replace("marigot", "Marigot"))}</b>: ${legLine(s.next)}. <a href="${esc(gmap(LL[n.pin], s.via))}" target="_blank" rel="noopener noreferrer">Directions</a></p>` : ""}
    <div class="nav"><button class="btn" type="button" data-list>All stops</button>${i ? `<button class="btn" type="button" data-go="${i - 1}">Back</button>` : ""}${n ? `<button class="btn hot" type="button" data-go="${i + 1}">Next</button>` : ""}</div>`;
  panel.scrollTop = 0;
  if (navigator.connection?.saveData) panel.querySelector("video")?.remove();
}

/* ---------- fallback when 3D is not available ---------- */
const giveUp = () => { document.documentElement.classList.add("flat"); document.body.classList.remove("loading"); showList(); panel.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) showStop(+b.dataset.go); else if (e.target.closest("[data-list]")) showList(); }); };

/* ---------- load ---------- */
let done = 0; const tick = () => { $("#bar").style.width = 4 + 96 * ++done / 8 + "%"; };
const grab = (u, kind) => fetch("data/" + u).then(r => { if (!r.ok) throw Error(u); return r[kind](); }).then(v => (tick(), v));
const tex = u => new Promise((ok, no) => new T.TextureLoader().load("data/" + u, t => { t.colorSpace = T.NoColorSpace; tick(); ok(t); }, undefined, no));

let renderer;
try { renderer = new T.WebGLRenderer({ canvas: $("#gl"), antialias: true, powerPreference: "high-performance" }); } catch { renderer = null; }
if (!renderer) giveUp();
else Promise.all([grab("map.json", "json"), grab("height.bin", "arrayBuffer"), grab("buildings.bin", "arrayBuffer"), grab("trees.bin", "arrayBuffer"), tex("land.jpg"), tex("field.png"), grab("reveal.bin", "arrayBuffer"), document.fonts.ready.then(tick)]).then(start).catch(e => { console.error(e); giveUp(); });

function start([M, hb, bb, tb, land, field, rb]) {
  const small = phone() || touch, [GW, GH] = M.grid, [SX, SZ] = M.size, HT = new Uint16Array(hb);
  const H = (x, z) => { const u = clamp((x / SX + .5) * (GW - 1), 0, GW - 1.001), v = clamp((z / SZ + .5) * (GH - 1), 0, GH - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GW + i; return ((HT[k] * (1 - a) + HT[k + 1] * a) * (1 - b) + (HT[k + GW] * (1 - a) + HT[k + GW + 1] * a) * b) / 1000 * EX; };
  const W = (lat, lon) => [(lon + 63.07) * 1058.3, (18.065 - lat) * 1107];

  let dpr = Math.min(devicePixelRatio || 1, small ? 1.75 : 1.6);
  renderer.setPixelRatio(dpr);
  const scene = new T.Scene(); scene.background = new T.Color(0x07222e);
  const cam = new T.PerspectiveCamera(36, 1, .5, 1400);
  scene.add(new T.HemisphereLight(0xdff2ff, 0x5a6b45, 2.1)); const sun = new T.DirectionalLight(0xfff0d2, 2.2); sun.position.set(-60, 90, -50); scene.add(sun);

  /* ---------- island and sea in one skin ---------- */
  const half = new Uint16Array(rb), lift = new T.DataTexture(half.map(v => T.DataUtils.toHalfFloat(v / 65535)), 256, 201, T.RedFormat, T.HalfFloatType); lift.minFilter = lift.magFilter = T.LinearFilter; lift.needsUpdate = true; // row 0 = north
  const U = { lift: { value: lift }, land: { value: land }, field: { value: field }, time: { value: 0 }, now: { value: 2 }, fog: { value: 0 }, haze: { value: 190 }, eye: { value: cam.position }, size: { value: new T.Vector2(SX, SZ) } };
  land.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy()); field.generateMipmaps = false; field.minFilter = T.LinearFilter;
  const NOISE = `float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
  const SHROUD = `uniform sampler2D lift;vec3 shroud(vec3 c,vec2 w){if(fog<.004)return c;vec2 q=vec2(w.x/size.x+.5,w.y/size.y+.5);float r=texture2D(lift,q).r;
      float edge=(noise(w*.35+time*.12)-.5)*.024;float seen=smoothstep(now+.022+edge,now-.008+edge,r);
      float g=dot(c,vec3(.3,.59,.11));vec3 dark=mix(vec3(g),vec3(.10,.24,.30),.72)*(.34+.2*noise(w*.09-time*.04));
      return mix(c,mix(dark,c,seen),fog);}`;
  const s = small ? 2 : 1, nx = Math.floor((GW - 1) / s) + 1, nz = Math.floor((GH - 1) / s) + 1, pos = new Float32Array(nx * nz * 3), uv = new Float32Array(nx * nz * 2);
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++, k++) { const u = i * s / (GW - 1), v = j * s / (GH - 1); pos[k * 3] = (u - .5) * SX; pos[k * 3 + 1] = HT[j * s * GW + i * s] / 1000 * EX; pos[k * 3 + 2] = (v - .5) * SZ; uv[k * 2] = u; uv[k * 2 + 1] = 1 - v; }
  const weave = q => { const c = Math.ceil((nx - 1) / q), d = Math.ceil((nz - 1) / q), ix = new Uint32Array(c * d * 6); for (let j = 0, k = 0; j < d; j++) for (let i = 0; i < c; i++) { const x0 = i * q, x1 = Math.min(nx - 1, x0 + q), y0 = j * q * nx, y1 = Math.min(nz - 1, j * q + q) * nx; ix[k++] = y0 + x0; ix[k++] = y1 + x0; ix[k++] = y0 + x1; ix[k++] = y0 + x1; ix[k++] = y1 + x0; ix[k++] = y1 + x1; } return new T.BufferAttribute(ix, 1); };
  const fine = weave(1), coarse = weave(small ? 2 : 3); // coarse for the far view
  const skin = new T.BufferGeometry(); skin.setAttribute("position", new T.BufferAttribute(pos, 3)); skin.setAttribute("uv", new T.BufferAttribute(uv, 2)); skin.setIndex(fine);
  const ground = new T.Mesh(skin, new T.ShaderMaterial({
    uniforms: U,
    vertexShader: `varying vec2 vUv;varying vec3 vW;void main(){vUv=uv;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `precision highp float;uniform sampler2D land,field;uniform float time,now,fog,haze;uniform vec3 eye;uniform vec2 size;varying vec2 vUv;varying vec3 vW;${NOISE}${SHROUD}
      void main(){
        vec4 f=texture2D(field,vUv);float sd=(f.r*255.-128.)/127.*160.;float dist=distance(eye,vW);
        vec3 ground=texture2D(land,vUv).rgb;
        float low=smoothstep(.45,.12,vW.y);
        ground=mix(ground,vec3(.93,.85,.68),low*smoothstep(38.,4.,sd)*.62);
        float near=smoothstep(150.,12.,dist),n=noise(vW.xz*.55+vec2(time*.11,-time*.07)),n2=near>0.?noise(vW.xz*2.6+vec2(-time*.32,time*.21)):.5;
        float deep=f.g+(n-.5)*.05;
        vec3 sea=mix(vec3(.36,.86,.80),vec3(.07,.60,.66),smoothstep(.03,.24,deep));
        sea=mix(sea,vec3(.03,.37,.50),smoothstep(.2,.55,deep));sea=mix(sea,vec3(.018,.20,.31),smoothstep(.5,1.,deep));
        sea+=(n2-.5)*.07*mix(.35,1.,near)+(n-.5)*.03;
        if(near>0.&&sd<4.){float close=smoothstep(70.,8.,dist);sea+=pow(noise(vW.xz*mix(7.,17.,close)+vec2(time*.9,time*.5))*noise(vW.xz*mix(6.1,14.,close)-vec2(time*.7,-time*.6)),4.)*.8*near;}
        float wave=sin(-sd*.115-time*1.15+n*5.);
        sea=mix(sea,vec3(.95,1.,.98),smoothstep(.72,.98,wave)*smoothstep(-95.,-12.,sd)*.55*near);
        sea=mix(sea,vec3(.97,1.,.98),smoothstep(-13.,-2.,sd)*.7);
        vec3 c=mix(sea,ground,smoothstep(-1.5,2.5,sd));
        vec2 e=smoothstep(vec2(0.),vec2(.07),vUv)*smoothstep(vec2(0.),vec2(.07),1.-vUv);
        c=mix(vec3(.018,.20,.31),c,e.x*e.y);
        c=shroud(c,vW.xz);
        c=mix(c,vec3(.027,.133,.18),smoothstep(haze,haze*2.6,dist)*.9);
        gl_FragColor=vec4(c,1.);
      }`,
  }));
  ground.renderOrder = -2; scene.add(ground);
  const far = new T.Mesh(new T.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new T.ShaderMaterial({ uniforms: U, vertexShader: `varying vec3 vW;void main(){vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fragmentShader: `precision highp float;uniform sampler2D field;uniform float time,now,fog,haze;uniform vec3 eye;uniform vec2 size;varying vec3 vW;${NOISE}
      void main(){vec3 c=vec3(.018,.20,.31);float g=dot(c,vec3(.3,.59,.11));vec3 d=mix(vec3(g),vec3(.10,.24,.30),.72)*(.34+.2*noise(vW.xz*.09-time*.04));c=mix(c,d,fog);c=mix(c,vec3(.027,.133,.18),smoothstep(haze,haze*2.6,distance(eye,vW))*.9);gl_FragColor=vec4(c,1.);}` }));
  far.renderOrder = -1; far.geometry.translate(0, -.12, 0); scene.add(far);

  /* everything standing on the island goes dark with it */
  const lit = (o = {}) => { const m = new T.MeshLambertMaterial(o); m.onBeforeCompile = p => { Object.assign(p.uniforms, { lift: U.lift, time: U.time, now: U.now, fog: U.fog, size: U.size });
    p.vertexShader = p.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vWs;").replace("#include <project_vertex>", `#include <project_vertex>\nvec4 wp=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nvWs=(modelMatrix*wp).xyz;`);
    p.fragmentShader = p.fragmentShader.replace("#include <common>", `#include <common>\nuniform float time,now,fog;uniform vec2 size;varying vec3 vWs;${NOISE}${SHROUD}`).replace("#include <dithering_fragment>", "#include <dithering_fragment>\ngl_FragColor.rgb=shroud(gl_FragColor.rgb,vWs.xz);"); }; return m; };
  const mx = new T.Matrix4(), q = new T.Quaternion(), P = new T.Vector3(), K = new T.Vector3(), UP = new T.Vector3(0, 1, 0), col = new T.Color();
  let seed = 9; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;

  /* the Cupecoy cliffs: a pale rock wall along the real shoreline, hollowed out at the bottom */
  { const C = M.cliff, n = C.length / 4, v = [], c = [], ix = [], rows = [[.28, 0, "#7d5a30"], [.33, .12, "#a87a3f"], [.17, .19, "#f0cd88"], [.2, .31, "#e0ae5e"], [.16, .42, "#f8e2ac"], [.21, .46, "#fff3d2"], [.62, 0, "#7f8a4c"]];
    for (let i = 0; i < n; i++) { const [x, z, a, b] = C.slice(i * 4, i * 4 + 4), end = Math.min(1, i / 5, (n - 1 - i) / 5), tall = (.9 + .12 * Math.sin(i * .61) + rnd() * .12) * end, jag = (rnd() - .5) * .08 + Math.sin(i * .5) * .03, cave = Math.max(0, Math.sin(i * .74)) * .12;
      rows.forEach(([o, y, k], j) => { const d = o + jag * (j < 6) + (j < 2 ? cave : 0), px = x + a * d, pz = z + b * d; v.push(px, j < 6 ? .02 + y * tall : H(px, pz) + .015, pz); col.set(k).multiplyScalar(.93 + rnd() * .1); c.push(col.r, col.g, col.b); }); }
    const w = rows.length; for (let i = 0; i < n - 1; i++) for (let j = 0; j < w - 1; j++) { const k = i * w + j; ix.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); g.setAttribute("color", new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); g.computeVertexNormals(); scene.add(new T.Mesh(g, lit({ vertexColors: true, flatShading: true, side: T.DoubleSide, emissive: 0x33240f }))); }

  /* buildings: real footprints, nearest the route first */
  const near = new T.Group(), wood = new T.Group(); scene.add(near, wood);
  { const dv = new DataView(bb), n = Math.min(bb.byteLength / 8, small ? 9000 : 32000), mesh = new T.InstancedMesh(new T.BoxGeometry(1, 1, 1).translate(0, .5, 0), lit(), n), tint = ["#f3efe6", "#e9dfcb", "#f7f4ee", "#d98f6c", "#c9c6bd", "#efe3b8", "#e8b9a4", "#b9d8d2"];
    for (let i = 0; i < n; i++) { const o = i * 8, x = (dv.getUint16(o, true) / 65535 - .5) * SX, z = (dv.getUint16(o + 2, true) / 65535 - .5) * SZ, w = dv.getUint8(o + 4) / 100, d = dv.getUint8(o + 5) / 100, l = dv.getUint8(o + 7), h = (l ? l * 3.3 : w * d > .14 ? 8 : 4 + rnd() * 3.5) / 100 * EX * .8;
      mesh.setMatrixAt(i, mx.compose(P.set(x, H(x, z) - .03, z), q.setFromAxisAngle(UP, -dv.getUint8(o + 6) / 255 * Math.PI), K.set(w, h + .03, d))); mesh.setColorAt(i, col.set(tint[rnd() * rnd() * tint.length | 0])); }
    near.add(mesh); }
  { const a = new Uint16Array(tb), n = Math.min(a.length / 2, small ? 5500 : 15000), mesh = new T.InstancedMesh(new T.IcosahedronGeometry(1, 0), lit({ flatShading: true }), n);
    for (let i = 0; i < n; i++) { const x = (a[i * 2] / 65535 - .5) * SX, z = (a[i * 2 + 1] / 65535 - .5) * SZ, r = .055 + rnd() * .06; mesh.setMatrixAt(i, mx.compose(P.set(x, H(x, z) + r * .75, z), q.setFromAxisAngle(UP, rnd() * 6), K.set(r, r * 1.25, r))); mesh.setColorAt(i, col.setHSL(.27 + rnd() * .07, .55, .07 + rnd() * .07)); }
    wood.add(mesh); }
  { const n = M.palms.length / 2, trunk = new T.InstancedMesh(new T.CylinderGeometry(.05, .09, 1, 5).translate(0, .5, 0), lit({ color: 0x8a6d49 }), n), leaf = new T.BufferGeometry(), v = [];
    for (let k = 0; k < 7; k++) { const a = k / 7 * Math.PI * 2, c = Math.cos(a), d = Math.sin(a), e = .11; v.push(0, 0, 0, c * .32 - d * e, .1, d * .32 + c * e, c * .32 + d * e, .1, d * .32 - c * e, c * .32 - d * e, .1, d * .32 + c * e, c * .68, -.2, d * .68, c * .32 + d * e, .1, d * .32 - c * e); }
    leaf.setAttribute("position", new T.Float32BufferAttribute(v, 3)); leaf.computeVertexNormals(); const crown = new T.InstancedMesh(leaf, lit({ color: 0x3f8a3c, side: T.DoubleSide }), n);
    for (let i = 0; i < n; i++) { const x = M.palms[i * 2], z = M.palms[i * 2 + 1], h = .2 + rnd() * .12, y = H(x, z); q.setFromAxisAngle(UP, rnd() * 6); trunk.setMatrixAt(i, mx.compose(P.set(x, y - .01, z), q, K.set(.12, h, .12))); crown.setMatrixAt(i, mx.compose(P.set(x, y + h - .01, z), q, K.setScalar(.22))); }
    near.add(trunk, crown); }

  /* roads and the border */
  const thread = (lines, material, up) => { const v = []; lines.forEach(l => { for (let i = 0; i + 3 < l.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(l[i + 2] - l[i], l[i + 3] - l[i + 1]) / .7)); for (let k = 0; k < n; k++) for (const t of [k / n, (k + 1) / n]) { const x = mix(l[i], l[i + 2], t), z = mix(l[i + 1], l[i + 3], t); v.push(x, H(x, z) + up, z); } } }); const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(v, 3)); return new T.LineSegments(g, material); };
  scene.add(thread(M.roads.a, new T.LineBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: .5 }), .05), thread(M.roads.b, new T.LineBasicMaterial({ color: 0xfff3d6, transparent: true, opacity: .24 }), .05));

  /* ---------- the route ---------- */
  const lineMats = [], mat = o => { const m = new T.LineMaterial({ transparent: true, depthWrite: false, ...o }); lineMats.push(m); return m; };
  const legs = {};
  M.legs.forEach(l => {
    const foot = ["hike", "walk", "cove"].includes(l.id), n = l.p.length / 2, xyz = [], L = { n, m: l.m, p: l.p, foot };
    for (let i = 0; i < n; i++) xyz.push(l.p[i * 2], H(l.p[i * 2], l.p[i * 2 + 1]) + (foot ? .07 : .13), l.p[i * 2 + 1]);
    const geo = new T.LineGeometry().setPositions(xyz), add = (o, order) => { const g = o.own ? new T.LineGeometry().setPositions(xyz) : geo; delete o.own; const line = new T.Line2(g, mat(o)); line.renderOrder = order; line.computeLineDistances(); scene.add(line); return line; };
    if (foot) { L.case = add({ color: 0x0a1a22, linewidth: 6, opacity: .55 }, 1); L.base = add({ color: 0xffffff, linewidth: 3.4, dashed: true, dashSize: .16, gapSize: .13 }, 2); }
    else { L.ghost = add({ color: 0xffc629, linewidth: 3, opacity: .3, depthTest: false }, 1); L.case = add({ color: 0x0a1a22, linewidth: 9, opacity: .7 }, 2); L.base = add({ color: 0xffc629, linewidth: 5 }, 3); L.go = add({ color: 0xffc629, linewidth: 5, own: 1 }, 4); L.flow = add({ color: 0x5a3c00, linewidth: 2, dashed: true, dashSize: .55, gapSize: 1.9, opacity: .85 }, 5); L.go.visible = false; }
    legs[l.id] = L;
  });
  { const v = []; M.border.forEach(b => { for (let i = 0; i + 3 < b.length; i += 2) { const n = Math.max(1, Math.ceil(Math.hypot(b[i + 2] - b[i], b[i + 3] - b[i + 1]) / .8)); for (let k = i ? 1 : 0; k <= n; k++) { const x = mix(b[i], b[i + 2], k / n), z = mix(b[i + 1], b[i + 3], k / n); v.push(x, H(x, z) + .1, z); } }
      const line = new T.Line2(new T.LineGeometry().setPositions(v.splice(0)), mat({ color: 0xffffff, linewidth: 1.8, dashed: true, dashSize: .8, gapSize: .8, opacity: .6 })); line.computeLineDistances(); scene.add(line); }); }
  const along = (id, f, off = 0) => { const L = legs[id], u = clamp(f, 0, 1) * (L.n - 1), i = Math.min(L.n - 2, Math.max(0, u | 0)), t = u - i, x = mix(L.p[i * 2], L.p[i * 2 + 2], t), z = mix(L.p[i * 2 + 1], L.p[i * 2 + 3], t), j = Math.max(0, i - 2), k = Math.min(L.n - 1, i + 3), dx = L.p[k * 2] - L.p[j * 2], dz = L.p[k * 2 + 1] - L.p[j * 2 + 1], d = Math.hypot(dx, dz) || 1; return { x: x - dz / d * off, z: z + dx / d * off, dx: dx / d, dz: dz / d }; };

  /* ---------- props ---------- */
  const solid = (c, o = {}) => new T.MeshLambertMaterial({ color: c, ...o }), part = (g, geo, m, x = 0, y = 0, z = 0) => { const a = new T.Mesh(geo, m); a.position.set(x, y, z); g.add(a); return a; };
  const jeep = (paint, hard) => { const g = new T.Group(), body = solid(paint), dark = solid(0x14181a), glass = solid(0x7fb2c4), B = (w, h, d) => new T.BoxGeometry(w, h, d);
    part(g, B(4, .85, 1.8), body, 0, 1.05); part(g, B(1.35, .28, 1.55), body, 1.15, 1.6); part(g, B(.12, .85, 1.6), glass, .42, 1.9); part(g, B(.14, .5, 1.5), dark, 2.03, 1.1); part(g, B(4.2, .2, 2.15), dark, 0, .72);
    part(g, B(2.35, .22, 1.7), hard ? body : dark, -.8, 2.42); part(g, B(2.3, .7, 1.62), hard ? glass : solid(0x23282a), -.82, 1.95); part(g, B(.35, .14, .35), solid(0xfff2b0, { emissive: 0xffd860 }), 1.95, 1.35, .5); part(g, B(.35, .14, .35), solid(0xfff2b0, { emissive: 0xffd860 }), 1.95, 1.35, -.5);
    const w = new T.CylinderGeometry(.55, .55, .38, 12).rotateX(Math.PI / 2); [[1.25, .92], [1.25, -.92], [-1.3, .92], [-1.3, -.92]].forEach(([x, z]) => part(g, w, dark, x, .55, z)); part(g, new T.CylinderGeometry(.5, .5, .3, 12).rotateZ(Math.PI / 2), dark, -2.15, 1.35); g.children.forEach(c => c.renderOrder = 8); scene.add(g); return g; };
  const jeeps = [jeep(0xd7261e, false), jeep(0xf1efea, true)];
  const people = new T.InstancedMesh(new T.CapsuleGeometry(.32, .9, 3, 8).translate(0, .8, 0), solid(0xffffff), 8); ["#d7261e", "#ffc629", "#ffffff", "#2aa7a1", "#ff8a3c", "#f1efea", "#d7261e", "#ffc629"].forEach((c, i) => people.setColorAt(i, col.set(c))); people.frustumCulled = false; people.renderOrder = 8; scene.add(people);
  /* the ship, at the real pier */
  { const [x0, z0, x1, z1] = M.pier, g = new T.Group(), white = solid(0xffffff), navy = solid(0x16324a), win = solid(0x2d4a5c), hull = new T.Shape(); hull.moveTo(-1.55, -.2); hull.lineTo(1.1, -.2); hull.quadraticCurveTo(1.5, -.14, 1.75, 0); hull.quadraticCurveTo(1.5, .14, 1.1, .2); hull.lineTo(-1.55, .2);
    const up = (shape, h) => new T.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }).rotateX(-Math.PI / 2); part(g, up(hull, .12), navy); part(g, up(hull, .16), white, 0, .12); const B = (w, h, d) => new T.BoxGeometry(w, h, d);
    part(g, B(2.55, .34, .36), white, -.2, .44); [.34, .42, .5].forEach(y => part(g, B(2.45, .025, .37), win, -.2, y)); part(g, B(2.1, .1, .3), white, -.25, .66); part(g, B(.3, .22, .16), navy, -.85, .8); part(g, B(.16, .14, .34), white, .85, .72);
    const len = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / len, uz = (z1 - z0) / len; g.scale.setScalar(1.25); g.position.set((x0 + x1) / 2 - uz * -.42 - ux * .3, .0, (z0 + z1) / 2 + ux * -.42 - uz * .3); g.rotation.y = -Math.atan2(uz, ux); scene.add(g);
    const pier = part(new T.Group(), new T.BoxGeometry(len, .06, .16), solid(0xcfcac0), (x0 + x1) / 2, .04, (z0 + z1) / 2); pier.rotation.y = g.rotation.y; scene.add(pier.parent); }
  /* sails at anchor */
  { const cloth = lit({ color: 0xffffff }), spots = [[18.018, -63.056], [18.0165, -63.053], [18.0205, -63.0525], [18.0305, -63.101], [18.028, -63.106], [18.031, -63.109], [18.071, -63.092], [18.073, -63.096], [18.069, -63.098], [18.106, -63.0615], [18.1085, -63.059], [18.045, -63.101], [18.049, -63.099], [18.053, -63.103], [18.047, -63.107], [18.088, -63.012], [18.083, -63.010]];
    spots.forEach(([a, b], i) => { const [x, z] = W(a, b), g = new T.Group(); part(g, new T.BoxGeometry(.26, .05, .08), cloth, 0, .03); part(g, new T.ConeGeometry(.09, .34, 3), cloth, 0, .24).scale.z = .2; g.position.set(x, 0, z); g.rotation.y = i * 1.7; g.scale.setScalar(1.2); near.add(g); }); }
  /* the jet that comes in over Maho */
  const jet = new T.Group(), JX = M.runway, jl = Math.hypot(JX[2] - JX[0], JX[3] - JX[1]), jx = (JX[2] - JX[0]) / jl, jz = (JX[3] - JX[1]) / jl;
  { const w = solid(0xffffff), r = solid(0xd7261e), wing = (span, root, tip, sweep) => { const a = new T.Shape(); a.moveTo(root / 2, 0); a.lineTo(-sweep + tip / 2, span); a.lineTo(-sweep - tip / 2, span); a.lineTo(-root / 2, 0); return new T.ExtrudeGeometry(a, { depth: .03, bevelEnabled: false }).rotateX(Math.PI / 2); };
    part(jet, new T.CapsuleGeometry(.1, 1.15, 4, 10).rotateZ(Math.PI / 2), w); part(jet, wing(.72, .36, .12, .3), w, .1, -.02); part(jet, wing(.72, .36, .12, .3).scale(1, 1, -1), new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), .1, -.02); part(jet, wing(.28, .18, .08, .13), w, -.58, .04); part(jet, wing(.28, .18, .08, .13).scale(1, 1, -1), new T.MeshLambertMaterial({ color: 0xffffff, side: T.DoubleSide }), -.58, .04);
    part(jet, wing(.3, .26, .12, .2).rotateX(-Math.PI / 2), r, -.55, .06, .015); [.3, -.3].forEach(z => part(jet, new T.CylinderGeometry(.05, .045, .2, 10).rotateZ(Math.PI / 2), solid(0x8d989c), .16, -.09, z)); jet.scale.setScalar(1.15); jet.rotation.order = "YXZ"; scene.add(jet); }

  /* ---------- pins and names ---------- */
  const holder = $("#pins"), marks = [];
  const mark = (cls, tag, html, x, z, up, rank, r) => { const el = document.createElement(tag); el.className = cls; el.innerHTML = html; holder.append(el); const m = { el, x, z, y: H(x, z) + up, rank, ...r }; marks.push(m); return m; };
  const legAt = (id, f) => { const a = along(id, f); return [a.x, a.z]; };
  Object.entries(PINS).forEach(([k, p]) => { const [x, z] = p.ll ? W(...p.ll) : legAt(p.leg, p.f), times = STOPS.filter(v => v.pin === k); p.x = x; p.z = z;
    const m = mark("pin" + (p.left ? " left" : "") + (k === "port" ? " low" : k === "cove" ? " high" : ""), "button", `<span class="s"></span><span class="d">${svg(p.icon)}</span><span class="l"><time>${times.map(v => clock(v.t).replace(/ [AP]M/, "")).join(", ")}</time>${p.name}</span>`, x, z, .05, 0, { pin: k }); m.el.type = "button"; p.m = m;
    m.el.onclick = () => { const all = times.map(v => v.i), n = all.find(i => i > cur); go(cur >= 0 && all.includes(cur) && all.length > 1 ? (n ?? all[0]) : all.find(i => i >= cur) ?? all[0]); }; });
  const road = (icon, name, id, f) => { const [x, z] = legAt(id, f); mark("road", "div", `<i>${svg(icon)}</i><span>${name}</span>`, x, z, .1, 1, { max: 140 }); };
  road("gate", "Simpson Bay Bridge", "d4", M.marks.bridge); road("fuel", "Last fuel", "d4", M.marks.fuel); road("gate", "Sandy Ground Bridge", "d3", M.marks.sandy); road("eye", "Orient Bay", "d1", M.marks.orient);
  [["Marigot", 18.0685, -63.0845, 230], ["Cole Bay", 18.0335, -63.0815, 90], ["Simpson Bay", 18.0318, -63.1035, 110], ["Airport", 18.0408, -63.1095, 80], ["Quartier d'Orl\u00e9ans", 18.0695, -63.0335, 100], ["Baie Nettle", 18.0655, -63.1080, 110], ["Mullet Bay", 18.0440, -63.1262, 60], ["Loterie Farm", 18.0780, -63.0612, 60], ["Front Street", 18.0243, -63.0505, 32], ["Courthouse", 18.0241, -63.0457, 20], ["Great Salt Pond", 18.0300, -63.0520, 90], ["Simpson Bay Lagoon", 18.0540, -63.1010, 200], ["Great Bay", 18.0185, -63.0530, 90]].forEach(([n, a, b, max]) => { const [x, z] = W(a, b); mark("town", "div", `<span>${n}</span>`, x, z, .1, 2, { max }); });
  { let [x, z] = W(18.0725, -63.0415); mark("side", "div", `<span>Saint-Martin<small>French side, euros</small></span>`, x, z, 1, 1.5, { min: 95 }); [x, z] = W(18.0475, -63.0545); mark("side", "div", `<span>Sint Maarten<small>Dutch side, dollars</small></span>`, x, z, 1, 1.5, { min: 95 }); }

  /* ---------- camera ---------- */
  const ctl = new T.MapControls(cam, $("#gl")); Object.assign(ctl, { enableDamping: true, dampingFactor: .09, maxPolarAngle: 1.24, minPolarAngle: 0, minDistance: 4, maxDistance: 520, zoomToCursor: !small, screenSpacePanning: false, rotateSpeed: .55, zoomSpeed: 1.1 });
  let fly = null, follow = true, top = false, vw = 0, vh = 0;
  const off = () => { if (!phone()) return [panel.classList.contains("away") ? 0 : 390, 0]; return [0, panel.classList.contains("away") ? 0 : Math.min(panel.offsetHeight, innerHeight * .44)]; };
  const resize = () => { vw = innerWidth; vh = innerHeight; renderer.setSize(vw, vh, false); cam.aspect = vw / vh; frame(); lineMats.forEach(m => m.resolution.set(vw * dpr, vh * dpr)); };
  let ox = 0, oy = 0; const frame = () => { const [r, b] = off(); ox = mix(ox, r / 2, fly || follow ? .12 : 1); oy = mix(oy, (b + 60) / 2, .12); cam.setViewOffset(vw, vh, ox, oy, vw, vh); cam.updateProjectionMatrix(); };
  addEventListener("resize", resize);
  const place = (x, y, z, d, el, az) => { ctl.target.set(x, y, z); cam.position.set(x + d * Math.cos(el) * Math.sin(az), y + d * Math.sin(el), z + d * Math.cos(el) * Math.cos(az)); };
  const now3 = () => { const v = cam.position.clone().sub(ctl.target), d = v.length(); return { x: ctl.target.x, y: ctl.target.y, z: ctl.target.z, d, el: Math.asin(clamp(v.y / d, -1, 1)), az: Math.atan2(v.x, v.z) }; };
  const flyTo = (to, ms = 1500) => { const a = now3(), b = { y: Math.max(0, H(to.x, to.z)), ...to }; if (top) { b.el = 1.565; b.az = 0; } while (b.az - a.az > Math.PI) b.az -= 2 * Math.PI; while (b.az - a.az < -Math.PI) b.az += 2 * Math.PI; if (calm) { place(b.x, b.y, b.z, b.d, b.el, b.az); fly = null; return; } fly = { a, b, t: 0, ms, hop: Math.min(1, Math.hypot(a.x - b.x, a.z - b.z) / 90) }; };
  const wholeView = () => { const [r, b] = off(), w = (vw - r) / vh * .92, h = (vh - b - 60) / vh, t = Math.tan(18 * Math.PI / 180); return { x: -7, z: phone() ? 0 : top ? 5 : 9, y: 0, d: clamp(Math.max(65 / (t * w), (top ? 63 : 50) / (t * h)), 120, 500), el: phone() ? 1.12 : 1.02, az: -.12 }; };
  ctl.addEventListener("start", () => { fly = null; follow = false; });
  ctl.addEventListener("change", () => { ctl.target.x = clamp(ctl.target.x, -95, 95); ctl.target.z = clamp(ctl.target.z, -75, 80); });

  /* ---------- playing the day ---------- */
  let t = T0, mode = "look", playing = false, cur = -1, seg = SEG[0], heading = 0, said = "";
  const toast = $("#toast"), say = (txt, hot) => { const k = txt || ""; if (k === said) return; said = k; toast.classList.toggle("on", !!k); toast.classList.toggle("hot", !!hot); if (k) toast.textContent = k; };
  const CALLS = { d1: [[0, "To Pic Paradis: 19 km up the east coast"], [.18, "Drive on the right", 1], [M.marks.b1[0] - .015, "You're in France now. No border check"], [M.marks.orient - .06, "Orient Bay on your right"], [.72, ""], [.88, "The steep part. First gear, no stopping", 1]], d2: [[0, "To Grand Case: back down, 5.7 km"], [.8, ""]],
    d3: [[0, "To Cupecoy: 14 km down the west coast"], [M.marks.marigot - .06, "Marigot, the French capital"], [M.marks.sandy - .035, "Sandy Ground bridge"], [M.marks.sandy + .05, "Sea on one side, lagoon on the other"], [.8, ""], [M.marks.b3[0] - .02, "Back on the Dutch side"]], d3b: [[0, "To Maho: 2.5 km around the runway"], [.85, ""]], d4: [[0, "To the port: 15 km, leave an hour"], [M.marks.bridge - .1, "Simpson Bay Bridge: cross before 3:00", 1], [M.marks.bridge + .08, "Stop-and-go traffic from here"], [M.marks.fuel - .12, "Fill both tanks at SOL", 1], [.985, ""]] };
  const pinOn = k => Object.entries(PINS).forEach(([n, p]) => p.m.el.classList.toggle("on", n === k));
  const legLook = active => Object.entries(legs).forEach(([k, L]) => { const drive = mode === "drive"; if (L.foot) { L.base.material.opacity = 1; return; }
    const dim = !drive && active && active !== k; L.base.material.color.set(drive ? 0xffffff : 0xffc629); L.base.material.opacity = drive ? .5 : dim ? .4 : 1; L.base.material.linewidth = drive ? 3 : 5; L.case.material.opacity = dim ? .35 : .7; L.flow.visible = !drive && !dim; L.go.visible = drive; });
  const rail = v => clamp((v - T0) / (T1 - T0));
  $("#track").innerHTML = SEG.filter(v => v.leg).map(v => `<i class="${v.foot ? "foot" : ""}" style="left:${rail(v.a) * 100}%;width:${(rail(v.b) - rail(v.a)) * 100}%"></i>`).join("") + `<u></u>` + STOPS.map(v => `<b style="left:${rail(v.t) * 100}%"></b>`).join("") + ["pickup", "peak", "case", "cove", "maho", "return", "kebab", "ship"].map((k, i, a) => `<span class="${i === a.length - 1 ? "end" : ""}" style="left:${rail(S[k].t) * 100}%">${{ pickup: "Port", peak: "Pic Paradis", case: "Grand Case", cove: "Cupecoy", maho: "Maho", return: "Port", kebab: "Kebab", ship: "Ship" }[k]}</span>`).join("");
  const bar = $("#track u"), scrub = $("#scrub"), out = $("#clock");

  function setTime(v, quiet) {
    t = clamp(v, T0, T1); seg = SEG.find(g => t < g.b) || SEG[SEG.length - 1];
    const f = clamp((t - seg.a) / (seg.b - seg.a)), r = rail(t); scrub.value = Math.round(r * 1000); scrub.setAttribute("aria-valuetext", clock(t)); bar.style.width = r * 100 + "%"; out.textContent = clock(Math.floor(t * 60 + .01) / 60);
    const lf = seg.leg ? mix(seg.f[0], seg.f[1], seg.foot || !seg.leg ? f : clamp(f * 1.0)) : 0;
    let spot; // where the Jeeps are
    if (seg.leg && !seg.foot) spot = [seg.leg, lf]; else if (t < S.peak.t) spot = ["d1", 0]; else if (t < S.case.t) spot = ["d1", 1]; else if (t < S.cove.t) spot = ["d2", 1]; else if (t < S.maho.t) spot = ["d3", 1]; else if (t < S.return.t - .2) spot = ["d3b", 1]; else spot = ["d4", 1];
    state.jeep = spot; state.gone = t >= S.town.t; state.walk = seg.foot ? [seg.leg, lf, seg.f[1] < seg.f[0]] : null;
    Object.entries(legs).forEach(([k, L]) => { if (L.foot) return; const g = SEG.find(x => x.leg === k), p = clamp((t - g.a) / (g.b - g.a)); L.go.geometry.instanceCount = Math.round(p * (L.n - 1)); });
    if (mode === "drive" && !quiet) {
      const drive = seg.leg && !seg.foot; if (drive) { const c = CALLS[seg.leg].filter(x => lf >= x[0]).pop(); say(c?.[1], c?.[2]); } else say("");
      const want = seg.stop ? S[seg.stop].i : -1; if (want !== shown) { shown = want; cur = want; if (want < 0) panel.classList.add("away"); else showStop(want); pinOn(want < 0 ? null : STOPS[want].pin); }
    }
  }
  const state = { jeep: ["d1", 0], walk: null, gone: false }; let shown = -2;
  const setMode = m => { if (m === mode) return; mode = m; shown = -2; legLook(); if (m === "look") say(""); };
  const setPlay = p => { playing = p; document.body.classList.toggle("playing", p); $("#play span").textContent = p ? "Pause" : "Drive it"; if (p) { document.body.classList.remove("home"); setMode("drive"); follow = true; fly = null; if (t >= T1 - .01) setTime(T0); setTime(t); } };
  function overview(ms) { document.body.classList.add("home"); setPlay(false); setMode("look"); cur = -1; pinOn(null); showList(); legLook(); flyTo(wholeView(), ms); setTime(T0, true); }
  function go(i) { document.body.classList.remove("home"); setPlay(false); setMode("look"); cur = i; const v = STOPS[i], p = PINS[v.pin], w = v.view || { d: 21, el: .6, az: -.55 }; showStop(i); pinOn(v.pin); legLook(v.next && LEG[v.next] ? v.next : null); setTime(v.t + .001, true); follow = false; flyTo({ x: p.x, z: p.z, ...w, d: w.d * (phone() ? 1.35 : 1) }); }

  panel.addEventListener("click", e => { const b = e.target.closest("[data-go]"); if (b) go(+b.dataset.go); else if (e.target.closest("[data-list]")) overview(); });
  $("#play").onclick = () => setPlay(!playing);
  $("#whole").onclick = () => overview();
  $("#tilt").onclick = e => { top = !top; e.currentTarget.setAttribute("aria-pressed", top); follow = mode === "drive"; const a = now3(); flyTo({ ...a, el: top ? 1.565 : .9, az: top ? 0 : -.12 }, 900); };
  scrub.addEventListener("input", () => { document.body.classList.remove("home"); setPlay(false); setMode("drive"); follow = true; fly = null; setTime(T0 + scrub.value / 1000 * (T1 - T0)); });
  addEventListener("keydown", e => { if (e.metaKey || e.ctrlKey || e.altKey) return; const on = e.target.closest?.("button,a,input"); if (e.key === " " && !on) { e.preventDefault(); setPlay(!playing); } else if (e.key === "Escape") overview(); else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && e.target !== scrub) { const n = clamp(cur + (e.key === "ArrowRight" ? 1 : -1), 0, STOPS.length - 1); go(n); } });

  /* ---------- every frame ---------- */
  const v3 = new T.Vector3(), aim = { x: 0, z: 0, d: 26, el: .8, az: 0, set: false }; let last = performance.now(), slow = 0, seen = 0, count = 0;
  const up3 = new T.Vector3(), fw = new T.Vector3(), rt = new T.Vector3();
  const sit = (o, a, size) => { const y = H(a.x, a.z) + .06, e = .25, sy = (H(a.x + a.dx * e, a.z + a.dz * e) - H(a.x - a.dx * e, a.z - a.dz * e)) / (2 * e); fw.set(a.dx, sy * .8, a.dz).normalize(); rt.crossVectors(fw, UP).normalize(); up3.crossVectors(rt, fw); mx.makeBasis(fw, up3, rt); o.quaternion.setFromRotationMatrix(mx); o.position.set(a.x, y, a.z); o.scale.setScalar(size); };
  const heads = [$("#back"), $("h1")];
  function layout() {
    const pan = panel.classList.contains("away") ? null : panel.getBoundingClientRect(), boxes = [...(pan ? [pan] : []), ...heads.filter(h => h.id === "back" || document.body.classList.contains("home")).map(h => h.getBoundingClientRect())].map(b => [b.left, b.top, b.right, b.bottom]), dist = cam.position.distanceTo(ctl.target);
    marks.forEach(m => { v3.set(m.x, m.y, m.z).project(cam); m.sx = (v3.x + 1) / 2 * vw; m.sy = (1 - v3.y) / 2 * vh; m.ok = v3.z < 1 && m.sx > -40 && m.sx < vw + 40 && m.sy > 10 && m.sy < vh && !(pan && m.sx > pan.left - 14 && m.sx < pan.right && m.sy > pan.top && m.sy < pan.bottom + 40); m.el.style.transform = `translate(${m.sx.toFixed(1)}px,${m.sy.toFixed(1)}px)`; });
    if (count++ % 8) return;
    marks.sort((a, b) => a.rank - b.rank || (b.pin === STOPS[cur]?.pin) - (a.pin === STOPS[cur]?.pin));
    const hit = (b, pad = 3) => boxes.some(o => b[0] < o[2] + pad && b[2] > o[0] - pad && b[1] < o[3] + 2 && b[3] > o[1] - 2), size = m => { const l = m.el.querySelector(".l,span:last-of-type"); m.w ||= l.offsetWidth; m.h ||= l.offsetHeight; };
    const pins = marks.filter(m => m.pin), sits = m => [m.sx - 20, m.sy - 52, m.sx + 20, m.sy - 8];
    pins.forEach(m => { size(m); m.el.classList.toggle("off", !m.ok); m.el.tabIndex = m.ok ? 0 : -1; });
    pins.forEach(m => { if (!m.ok) return; const low = m.pin === "port" ? 15 : m.pin === "cove" ? -17 : 0, y0 = m.sy - 47 + low, spot = side => side ? [m.sx - 27 - m.w, y0, m.sx - 22, y0 + m.h] : [m.sx + 22, y0, m.sx + 27 + m.w, y0 + m.h], free = b => b[0] > 4 && b[2] < vw - 4 && !hit(b, 0) && !pins.some(o => o !== m && o.ok && b[0] < o.sx + 19 && b[2] > o.sx - 19 && b[1] < o.sy - 10 && b[3] > o.sy - 50);
      const first = PINS[m.pin].left ? 1 : 0, side = [m.side ?? first, 1 - (m.side ?? first)].find(k => free(spot(k))); m.el.classList.toggle("bare", side === undefined); if (side !== undefined) { m.side = side; m.el.classList.toggle("left", !!side); boxes.push(spot(side)); } });
    pins.forEach(m => m.ok && boxes.push(sits(m)));
    marks.forEach(m => { if (m.pin) return; let show = m.ok && !(m.max && dist > m.max) && !(m.min && dist < m.min); if (show) { size(m);
        const b = m.el.classList.contains("road") ? [m.sx - 13, m.sy - 13, m.sx + 18 + m.w, m.sy + 13] : [m.sx - m.w / 2, m.sy - m.h / 2, m.sx + m.w / 2, m.sy + m.h / 2]; if (b[0] < 2 || b[2] > vw - 2 || hit(b)) show = false; else boxes.push(b); }
      m.el.classList.toggle("off", !show); });
  }
  function loop(ts) { requestAnimationFrame(loop); if (!document.hidden) step(Math.min(.1, (ts - last) / 1000)); last = ts; }
  function step(dt) {
    U.time.value += dt;
    if (playing) { setTime(t + dt * (seg.b - seg.a) / seg.s); if (t >= T1) setPlay(false); }
    const dist = cam.position.distanceTo(ctl.target);
    /* fog lifts along the road while you play the day */
    U.fog.value = mix(U.fog.value, mode === "drive" ? 1 : 0, 1 - Math.exp(-dt * 3.5)); U.haze.value = Math.max(190, dist * 1.12); U.now.value = (t - 9) / 8.5 + .012;
    /* Jeeps, a car length apart, kept readable from any height */
    const size = clamp(dist * .0062, .03, .7), [id, f] = state.jeep, gap = size * 5.6 / (legs[id].m / 100);
    jeeps.forEach((j, i) => { j.visible = !state.gone; const parked = f <= 0 || f >= 1; sit(j, along(id, f <= 0 ? .001 + (1 - i) * gap : f - i * gap, parked ? size * 1.5 : 0), size); });
    people.visible = !!state.walk; if (state.walk) { const [w, wf, rev] = state.walk, ps = clamp(dist * .0085, .03, .3); for (let i = 0; i < 8; i++) { const a = along(w, wf + (rev ? 1 : -1) * i * ps * 1.7 / (legs[w].m / 100), (i % 2 - .5) * ps * 1.1); people.setMatrixAt(i, mx.compose(P.set(a.x, H(a.x, a.z) + .06 + Math.abs(Math.sin(U.time.value * 7 + i)) * ps * .18, a.z), q.identity(), K.setScalar(ps))); } people.instanceMatrix.needsUpdate = true; }
    /* one landing every 13 seconds */
    const c = (U.time.value % 13) / 13, run = mix(-52, 17, c < .8 ? c / .8 : 1 - (1 - (c - .8) / .2) ** 2 * 0), alt = Math.max(.12, (3.5 - run) * .052 * 1.25); jet.visible = c < .985; jet.position.set(JX[0] + jx * run, alt + H(JX[0], JX[1]), JX[1] + jz * run); jet.rotation.set(0, -Math.atan2(jz, jx), run < 3 ? .05 : 0);
    Object.values(legs).forEach(L => { if (L.flow) L.flow.material.dashOffset -= dt * 2.4; });

    if (fly) { fly.t += dt * 1000 / fly.ms; const e = ease(Math.min(1, fly.t)), { a, b } = fly; place(mix(a.x, b.x, e), mix(a.y, b.y, e), mix(a.z, b.z, e), mix(a.d, b.d, e) + Math.sin(e * Math.PI) * 55 * fly.hop, mix(a.el, b.el, e), mix(a.az, b.az, e)); if (fly.t >= 1) fly = null; aim.set = false; }
    else if (mode === "drive" && follow && !calm) {
      const a = state.walk ? along(state.walk[0], state.walk[1]) : along(...state.jeep), foot = !!state.walk, still = !seg.leg; if (!aim.set) { Object.assign(aim, now3(), { set: true }); }
      const k = 1 - Math.exp(-dt * 2.6), want = Math.atan2(-a.dx, -a.dz); let da = want - aim.az; da = Math.atan2(Math.sin(da), Math.cos(da));
      aim.x = mix(aim.x, a.x + (seg.stop === "maho" ? -1.5 : 0), k); aim.z = mix(aim.z, a.z, k); aim.y = mix(aim.y ?? 0, H(a.x, a.z), k); aim.d = mix(aim.d, (foot ? seg.leg === "hike" ? 13 : seg.leg === "cove" ? 11 : 16 : still ? seg.stop === "maho" ? 13 : 17 : 21) * (phone() ? 1.25 : 1), 1 - Math.exp(-dt * 1.3)); aim.el = mix(aim.el, top ? 1.565 : still && seg.stop === "maho" ? .42 : .72, 1 - Math.exp(-dt * 1.3)); aim.az += top ? -aim.az * k : da * (1 - Math.exp(-dt * (still ? 0 : .55))) + (still ? dt * .06 : 0);
      place(aim.x, aim.y, aim.z, aim.d, aim.el, aim.az);
    } else aim.set = false;
    if (!fly) ctl.update(); cam.lookAt(ctl.target);
    const floor = H(cam.position.x, cam.position.z) + .9; if (cam.position.y < floor) { cam.position.y = floor; cam.lookAt(ctl.target); }
    const net = dist > 130 ? coarse : fine; if (skin.index !== net) skin.setIndex(net); near.visible = dist < 125; wood.visible = dist < 85; frame(); layout(); renderer.render(scene, cam);
    /* ease off on slow phones */
    if (++seen > 40) { slow = mix(slow, dt, .05); if (slow > .027 && dpr > 1 && seen > 160) { dpr = Math.max(1, dpr - .35); renderer.setPixelRatio(dpr); resize(); seen = 41; slow = .02; } }
  }

  showList(); resize(); const w = wholeView(); place(w.x, 0, w.z, calm ? w.d : w.d * 1.5, calm ? w.el : 1.45, calm ? w.az : -.9); setTime(T0, true); legLook();
  renderer.compile(scene, cam); requestAnimationFrame(ts => { last = ts; loop(ts); document.body.classList.remove("loading"); const h = location.hash.slice(1); if (S[h]) go(S[h].i); else overview(2600); });
  if (location.hostname === "localhost") window.MAP = { look: (x, z, d, el, az) => { fly = null; follow = false; place(x, 0, z, d, el, az); }, cost: n => { const g = renderer.getContext(), px = new Uint8Array(4), a = performance.now(); for (let i = 0; i < n; i++) { step(1 / 60); g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); } return (performance.now() - a) / n; }, clean: () => { const st = document.createElement("style"); st.textContent = "#top,#panel,#dock,#toast{display:none!important}"; document.head.append(st); }, run: s => { for (let i = 0; i < s * 30; i++) step(1 / 30); count = 0; layout(); }, go, overview, setPlay, setTime: v => { setMode("drive"); setTime(v); }, info: () => ({ calls: renderer.info.render.calls, tris: renderer.info.render.triangles, slow, dpr, mode, t, cur, cam: now3(), fog: U.fog.value }), overviewNow: () => { const z = wholeView(); fly = null; place(z.x, 0, z.z, z.d, z.el, z.az); } };
}
