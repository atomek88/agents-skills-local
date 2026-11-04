/* The explanation's tiny model (worked example for explain.html): one morning at a bank, two floor layouts, same customers.
 * Pure functions, no DOM; runs in Node: node -e 'const M=require("./model.js"); console.log(M.compare(M.defaults))' */
const Model = {
  defaults: { slow: 9, seed: 3 },
  rand(m) { let t = (m.__seed = (m.__seed + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  // the same 40 customers for both floors: arrival minute and service minutes, drawn once
  customers(p) {
    const m = { __seed: (p.seed ?? 3) >>> 0 }, out = [];
    for (let i = 0, t = 0; i < 40; i++) { t += 0.4 + Model.rand(m) * 0.6; out.push({ n: i + 1, at: Math.round(t * 10) / 10, svc: 1 + Math.floor(Model.rand(m) * 4), slow: i === 13 }); }
    out[13].svc = p.slow;   // the slow customer, arriving 14th (10:14)
    return out;
  },
  /* simulate one floor. single: one queue, next free teller takes the next person. lines: shortest line on arrival, stay in it. */
  floor(cs, single, tellers = 3) {
    const free = Array(tellers).fill(0), lines = Array.from({ length: tellers }, () => []), waits = [];
    for (const c of cs) {
      let k;
      if (single) k = free.indexOf(Math.min(...free));
      else { const len = lines.map((l) => l.filter((w) => w.end > c.at).length); k = len.indexOf(Math.min(...len)); }   // the shortest-looking line; nobody knows service times
      const start = Math.max(free[k], c.at); waits.push({ n: c.n, wait: Math.round((start - c.at) * 10) / 10, slow: c.slow, teller: k + 1, start, end: start + c.svc });
      free[k] = start + c.svc; lines[k].push({ ...c, end: start + c.svc });
    }
    return waits;
  },
  /* who waited longest on each floor (the caption's numbers come from here, never typed) */
  longest(p) {
    const cs = Model.customers(p), top = (ws) => ws.reduce((a, w) => (w.wait > a.wait ? w : a), ws[0]);
    return { single: top(Model.floor(cs, true)), lines: top(Model.floor(cs, false)) };
  },
  perCustomer(p) {
    const cs = Model.customers(p);
    return [...Model.floor(cs, true).map((w) => ({ ...w, floor: "one queue" })), ...Model.floor(cs, false).map((w) => ({ ...w, floor: "a line per teller" }))];
  },
  compare(p) {
    const cs = Model.customers(p), a = Model.floor(cs, true), b = Model.floor(cs, false);
    const mean = (ws) => Math.round((ws.reduce((s, w) => s + w.wait, 0) / ws.length) * 10) / 10;
    return { single: mean(a), perLine: mean(b), worst: Math.max(...b.map((w) => w.wait)), worstSingle: Math.max(...a.map((w) => w.wait)) };
  },
  /* the walk-through: a model with a clock, stepped by hand through four moments */
  init(p) { return { __seed: 1, t: 0, moment: 0, single: Model.floor(Model.customers(p), true), lines: Model.floor(Model.customers(p), false) }; },
  step(m, p, i) { const next = structuredClone(m); next.moment = i + 1; next.t = [14, 15, 20, 23][i]; return next; },
  floorView(m) {
    const at = (ws) => ws.filter((w) => w.start <= m.t + 0.01 && w.end > m.t).map((w) => `#${w.n}${w.slow ? " (slow)" : ""} at teller ${w.teller}`).join(", ") || "nobody at a counter";
    const waiting = (ws) => ws.filter((w) => w.n <= 17 && w.start > m.t).map((w) => `#${w.n}`).join(", ") || "nobody";
    return `<h3>10:${String(m.t).padStart(2, "0")}</h3><p><b>One queue:</b> ${at(m.single)}. Waiting: ${waiting(m.single)}.</p><p><b>A line per teller:</b> ${at(m.lines)}. Waiting: ${waiting(m.lines)}.</p>`;
  },
};
if (typeof module !== "undefined") module.exports = Model;
