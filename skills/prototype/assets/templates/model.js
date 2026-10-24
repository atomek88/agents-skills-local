/* The exploration's model: pure functions, no DOM. Loaded by gedanken.html and runnable in Node for a quick check:
 *   node -e 'const M=require("./model.js"); const m=M.init(M.defaults); for (let i=0;i<10;i++) M.step(m, M.defaults, i); console.log(m)'
 * Kit.rand is not available in Node, so the same seeded generator lives here (identical streams in both).
 */
const Model = {
  defaults: { seed: 1 },                       // every parameter the page declares with P.param, with its default
  rand(m) { let t = (m.__seed = (m.__seed + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; },
  init(p) { return { __seed: p.seed >>> 0, t: 0 }; },  // the world at step 0; candidates share one seeded draw per event (common random numbers)
  step(m, p, i) { m.t = i + 1; },                      // advance one step in place; keep it deterministic (Model.rand only, no Date/Math.random)
};
if (typeof module !== "undefined") module.exports = Model;
