/* Optional physics for 6D Engine. Point masses with sphere or axis-aligned box colliders; no rotation. */
(function (root) {
'use strict';
function physics(scene, onCollision) {
  const world = scene.physics, gravity = world.gravity ?? -9.81, H = 1/120, byId = new Map();
  const bodies = scene.bodies.map(a => {
    const node = scene.nodes.get(a.target), mesh = scene.meshes.find(m => m.node === node);
    if (!mesh || node.parent) throw new Error(`Physics body "${a.target}" must be a top-level shape`);
    const half = [0,1,2].map(k => mesh.data.pos.reduce((max, v, i) => i % 3 === k ? Math.max(max, Math.abs(v*node.scl[k])) : max, 0));
    const body = { node, half, sphere:a.collider ? a.collider === 'sphere' : node.type === 'sphere', inv:a.fixed ? 0 : 1/(a.mass ?? 1), v:a.fixed ? [0,0,0] : [...a.velocity ?? [0,0,0]], f:[0,0,0], bounce:a.bounce ?? .5, friction:a.friction ?? .3 };
    byId.set(a.target, body); return body;
  });
  const springs = scene.springs.map(s => {
    const a = byId.get(s.a), b = byId.get(s.b);
    if (!a || !b) throw new Error('A spring must join two bodies');
    return { a, b, k:s.stiffness ?? 20, c:s.damping ?? .5, length:s.length ?? Math.hypot(...a.node.pos.map((v, i) => v - b.node.pos[i])) };
  });
  /* Normal from b to a and overlap depth, or null when apart. */
  function contact(a, b) {
    if (!a.sphere && b.sphere) { const c = contact(b, a); return c && [c[0].map(v => -v), c[1]]; }
    const d = [0,1,2].map(i => a.node.pos[i] - b.node.pos[i]);
    if (a.sphere) {
      const near = b.sphere ? d : d.map((v, i) => v - Math.max(-b.half[i], Math.min(b.half[i], v)));
      const dist = Math.hypot(...near), depth = a.half[0] + (b.sphere ? b.half[0] : 0) - dist;
      return depth > 0 && dist > 0 ? [near.map(v => v/dist), depth] : null;
    }
    const over = d.map((v, i) => a.half[i] + b.half[i] - Math.abs(v));
    if (over.some(v => v <= 0)) return null;
    const k = over.indexOf(Math.min(...over)), n = [0,0,0]; n[k] = Math.sign(d[k]) || 1;
    return [n, over[k]];
  }
  function substep() {
    for (const s of springs) {
      const d = [0,1,2].map(i => s.b.node.pos[i] - s.a.node.pos[i]), l = Math.hypot(...d) || 1, n = d.map(v => v/l);
      const rel = n.reduce((t, v, i) => t + v*(s.b.v[i] - s.a.v[i]), 0), force = s.k*(l - s.length) + s.c*rel;
      n.forEach((v, i) => { s.a.f[i] += v*force; s.b.f[i] -= v*force; });
    }
    for (const b of bodies) {
      if (!b.inv) continue;
      b.v = b.v.map((v, i) => v + ((i === 1 ? gravity : 0) + b.f[i]*b.inv)*H);
      b.node.pos = b.node.pos.map((v, i) => v + b.v[i]*H);
      if (world.ground !== undefined && b.node.pos[1] - b.half[1] < world.ground) {
        b.node.pos[1] = world.ground + b.half[1];
        if (b.v[1] < 0) { if (b.v[1] < -1) onCollision(b.node); b.v[1] = b.v[1] < -.2 ? -b.v[1]*b.bounce : 0; }
        const speed = Math.hypot(b.v[0], b.v[2]), keep = speed ? Math.max(0, speed - b.friction*Math.abs(gravity)*H)/speed : 0;
        b.v[0] *= keep; b.v[2] *= keep;
      }
    }
    for (let i = 0; i < bodies.length; i++) for (let j = i+1; j < bodies.length; j++) {
      const a = bodies[i], b = bodies[j], total = a.inv + b.inv, c = total && contact(a, b);
      if (!c) continue;
      const [n, depth] = c, vn = n.reduce((t, v, k) => t + v*(a.v[k] - b.v[k]), 0);
      const push = vn < 0 ? -(1 + (vn < -.2 ? Math.min(a.bounce, b.bounce) : 0))*vn/total : 0;
      for (const [body, sign] of [[a, 1], [b, -1]]) {
        body.node.pos = body.node.pos.map((v, k) => v + sign*n[k]*depth*body.inv/total);
        body.v = body.v.map((v, k) => v + sign*n[k]*push*body.inv);
      }
      if (vn < -1) { onCollision(a.node); onCollision(b.node); }
    }
  }
  let acc = 0;
  return {
    step(dt) {
      for (acc += dt; acc >= H; acc -= H) { substep(); }
      for (const b of bodies) b.f = [0,0,0];
      return bodies.some(b => Math.hypot(...b.v) > .01) || springs.length > 0;
    },
    body(node) { return bodies.find(b => b.node === node); }
  };
}
if (typeof module !== 'undefined') module.exports = physics; else root.SixD.physics = physics;
})(typeof window !== 'undefined' ? window : globalThis);
