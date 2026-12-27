/* Optional physics for 6D Engine. Point masses with sphere or axis-aligned box colliders; optional spin, torque and world hinges (colliders do not rotate). */
(function (root) {
'use strict';
const cross = (a, b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const dot = (a, b) => a[0]*b[0] + a[1]*b[1] + a[2]*b[2];
/* Rodrigues rotation of v about unit axis e by t radians. */
const turn = (v, e, t) => { const c = Math.cos(t), s = Math.sin(t), x = cross(e, v), d = dot(e, v)*(1-c); return v.map((q, i) => q*c + x[i]*s + e[i]*d); };
/* Columns of the rotation matrix for the engine's X, then Y, then Z order. */
const columns = r => [[1,0,0],[0,1,0],[0,0,1]].map(v => [0,1,2].reduce((q, k) => turn(q, [+(k===0),+(k===1),+(k===2)], r[k]*Math.PI/180), v));
const angles = ([x, y, z]) => (Math.abs(x[2]) < .99999
  ? [Math.atan2(y[2], z[2]), Math.asin(-x[2]), Math.atan2(x[1], x[0])]
  : [Math.atan2(-z[1], y[1]), Math.asin(-Math.sign(x[2])), 0]).map(v => v*180/Math.PI);
function physics(scene, onCollision) {
  const world = scene.physics, gravity = world.gravity ?? -9.81, byId = new Map();
  const bodies = scene.bodies.map(a => {
    const node = scene.nodes.get(a.target), mesh = scene.meshes.find(m => m.node === node);
    if (!mesh || node.parent) throw new Error(`Physics body "${a.target}" must be a top-level shape`);
    const half = [0,1,2].map(k => mesh.data.pos.reduce((max, v, i) => i % 3 === k ? Math.max(max, Math.abs(v*node.scl[k])) : max, 0));
    const body = { node, half, sphere:a.collider ? a.collider === 'sphere' : node.type === 'sphere', inv:a.fixed ? 0 : 1/(a.mass ?? 1), v:a.fixed ? [0,0,0] : [...a.velocity ?? [0,0,0]], f:[0,0,0], bounce:a.bounce ?? .5, friction:a.friction ?? .3 };
    if (!a.fixed && (a.spin || a.torque || a.hinge)) {
      const m = a.mass ?? 1, sq = half.map(h => h*h);
      Object.assign(body, { m, w:(a.spin ?? [0,0,0]).map(v => v*Math.PI/180), torque:a.torque ?? [0,0,0], t:[0,0,0], I:body.sphere ? .4*m*sq[0] : 2*m*(sq[0]+sq[1]+sq[2])/9 });
      if (a.hinge) {
        const k = 'xyz'.indexOf(a.axis ?? 'z');
        if (k < 0 || (a.axis ?? 'z').length !== 1) throw new Error('A hinge axis must be x, y or z');
        const e = [0,1,2].map(i => +(i === k)), r = node.pos.map((v, i) => v - a.hinge[i]);
        const I = (body.sphere ? .4*m*sq[0] : m*(sq[0]+sq[1]+sq[2]-sq[k])/3) + m*(dot(r, r) - r[k]*r[k]);
        Object.assign(body, { hinge:a.hinge, e, I, w:e.map(v => v*dot(e, body.w)), inv:0, v:[0,0,0] });
      }
    }
    if (a.mount !== undefined && !body.hinge) throw new Error('A mounted body also needs a hinge');
    body.mountId = a.mount;
    byId.set(a.target, body); return body;
  });
  const springs = scene.springs.map(s => {
    const a = byId.get(s.a), b = byId.get(s.b);
    if (!a || !b) throw new Error('A spring must join two bodies');
    return { a, b, k:s.stiffness ?? 20, c:s.damping ?? .5, length:s.length ?? Math.hypot(...a.node.pos.map((v, i) => v - b.node.pos[i])) };
  });
  /* A mounted hinge rides along with another body. The mount feels no reaction. */
  const mounted = bodies.filter(b => b.mountId !== undefined);
  for (const b of mounted) {
    b.mount = byId.get(b.mountId);
    if (!b.mount || b.mount === b || b.mount.w) throw new Error('A hinge mount must be another body that does not spin or hinge');
    b.last = [...b.mount.node.pos];
  }
  function carry() {
    for (const b of mounted) {
      const d = b.mount.node.pos.map((v, i) => v - b.last[i]);
      b.hinge = b.hinge.map((v, i) => v + d[i]);
      b.node.pos = b.node.pos.map((v, i) => v + d[i]);
      b.last = [...b.mount.node.pos];
    }
  }
  /* A fixed joint keeps the starting offset between two bodies. Neither may rotate. */
  const joints = (scene.joints ?? []).map(j => {
    const a = byId.get(j.a), b = byId.get(j.b);
    if (!a || !b || a === b || a.w || b.w) throw new Error('A joint must join two different bodies that do not spin or hinge');
    return { a, b, rest:b.node.pos.map((v, i) => v - a.node.pos[i]) };
  });
  const joined = (x, y) => x.mount === y || y.mount === x || joints.some(j => (j.a === x && j.b === y) || (j.a === y && j.b === x));
  function weld() {
    for (const { a, b, rest } of joints) {
      const total = a.inv + b.inv;
      if (!total) continue;
      const off = b.node.pos.map((v, i) => v - a.node.pos[i] - rest[i]);
      /* Momentum-weighted shared velocity; a fixed body holds the pair still. */
      const v = a.v.map((x, i) => !a.inv || !b.inv ? 0 : (x*b.inv + b.v[i]*a.inv)/total);
      a.node.pos = a.node.pos.map((x, i) => x + off[i]*a.inv/total);
      b.node.pos = b.node.pos.map((x, i) => x - off[i]*b.inv/total);
      if (a.inv) a.v = [...v];
      if (b.inv) b.v = [...v];
    }
  }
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
  function rotate(b, H) {
    if (b.seen !== b.node.rot) b.R = columns(b.node.rot);
    const applied = b.torque.map((v, i) => v + b.t[i]);
    let net = applied;
    if (b.hinge) {
      const r = b.node.pos.map((v, i) => v - b.hinge[i]), pull = cross(r, b.f.map((v, i) => v + (i === 1 ? b.m*gravity : 0)));
      net = b.e.map(v => v*dot(b.e, pull.map((p, i) => p + applied[i])));
    }
    b.w = b.w.map((v, i) => v + net[i]/b.I*H);
    const speed = Math.hypot(...b.w);
    b.busy = speed > .001 || Math.hypot(...net) > .001;
    if (!speed) return;
    const axis = b.w.map(v => v/speed);
    b.R = b.R.map(c => turn(c, axis, speed*H));
    b.node.rot = b.seen = angles(b.R);
    if (b.hinge) { const r = turn(b.node.pos.map((v, i) => v - b.hinge[i]), axis, speed*H); b.node.pos = r.map((v, i) => v + b.hinge[i]); }
  }
  function substep(H) {
    for (const s of springs) {
      const d = [0,1,2].map(i => s.b.node.pos[i] - s.a.node.pos[i]), l = Math.hypot(...d) || 1, n = d.map(v => v/l);
      const rel = n.reduce((t, v, i) => t + v*(s.b.v[i] - s.a.v[i]), 0), force = s.k*(l - s.length) + s.c*rel;
      n.forEach((v, i) => { s.a.f[i] += v*force; s.b.f[i] -= v*force; });
    }
    for (const b of bodies) {
      if (b.w) rotate(b, H);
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
      const a = bodies[i], b = bodies[j], total = a.inv + b.inv, c = total && !joined(a, b) && contact(a, b);
      if (!c) continue;
      const [n, depth] = c, vn = n.reduce((t, v, k) => t + v*(a.v[k] - b.v[k]), 0);
      const push = vn < 0 ? -(1 + (vn < -.2 ? Math.min(a.bounce, b.bounce) : 0))*vn/total : 0;
      for (const [body, sign] of [[a, 1], [b, -1]]) {
        body.node.pos = body.node.pos.map((v, k) => v + sign*n[k]*depth*body.inv/total);
        body.v = body.v.map((v, k) => v + sign*n[k]*push*body.inv);
      }
      if (vn < -1) { onCollision(a.node); onCollision(b.node); }
    }
    /* Repeat so chains of joints settle. */
    for (let i = 0; i < 8; i++) weld();
    carry();
  }
  return {
    step(dt) {
      const n = Math.ceil(dt*120); for (let i = 0; i < n; i++) substep(dt/n);
      for (const b of bodies) { b.f = [0,0,0]; if (b.t) b.t = [0,0,0]; }
      return bodies.some(b => Math.hypot(...b.v) > .01 || b.busy) || springs.length > 0;
    },
    body(node) { return bodies.find(b => b.node === node); }
  };
}
if (typeof module !== 'undefined') module.exports = physics; else root.SixD.physics = physics;
})(typeof window !== 'undefined' ? window : globalThis);
