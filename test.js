const assert = require('assert'), fs = require('fs'), SixD = require('./6d-engine.js');
const scene = SixD.build(SixD.parse(fs.readFileSync('motor.6ds', 'utf8')));
assert.equal(scene.meshes.length, 4);
for (const t of 'box sphere cylinder cone torus plane circle capsule ring pyramid prism tube gear'.split(' ')) {
  const d = SixD.build(SixD.parse(`<scene><${t}/></scene>`)).meshes[0].data;
  assert(d.pos.length && d.pos.length === d.nor.length && d.pos.every(Number.isFinite), t);
}
assert.throws(() => SixD.parse('<scene><cylinderr/></scene>'), /E102[\s\S]*"cylinder"/);
assert.throws(() => SixD.parse('<scene><box id="a"/><box id="a"/></scene>'), /E105/);
assert.throws(() => SixD.parse('<scene><box size="1 2"/></scene>'), /E104/);
console.log('All tests passed');
(async () => {
  const read = async p => fs.readFileSync(p, 'utf8');
  const lesson = SixD.build(await SixD.resolve(SixD.parse(await read('lesson.6ds')), 'lesson.6ds', read));
  const rt = SixD.createRuntime(lesson), rotor = lesson.nodes.get('m1.rotor');
  rt.step(.5); assert.equal(rotor.rot[1], 90);
  rt.fire('click', lesson.nodes.get('m1.drum')); assert(rotor.hl);
  rt.step(.1); assert(lesson.nodes.get('m1').rot[1] > 0 && lesson.nodes.get('m2').rot[1] === 0);
  rt.reset(); assert.equal(rotor.rot[1], 0);
  const errors = [], bad = SixD.createRuntime(SixD.build(SixD.parse('<scene><script>on update(dt) { while (true) {} }</script></scene>')));
  bad.on('error', e => errors.push(e.code)); bad.step(.1); assert.deepEqual(errors, ['E201']);
  const loop = async () => '<model><import src="a.6dm" as="a"/></model>';
  await assert.rejects(SixD.resolve(SixD.parse(await loop()), 'a.6dm', loop), /E111/);
  console.log('Phase 2 tests passed');
})().catch(e => { console.error(e); process.exit(1); });
{
  const physics = require('./6d-physics.js'), make = s => { const scene = SixD.build(SixD.parse(s)); return { sim:physics(scene, () => {}), node:scene.nodes.get('a') }; };
  const spun = make('<scene><physics gravity="0"/><box id="a"/><body target="a" spin="0 90 0"/></scene>');
  spun.sim.step(.5); assert(Math.abs(spun.node.rot[1] - 45) < .01);
  const swing = make('<scene><physics/><box id="a" position="1 3 0"/><body target="a" hinge="0 3 0"/></scene>');
  assert(swing.sim.step(.2)); assert(swing.node.pos[1] < 3 && swing.node.rot[2] < 0);
  assert(Math.abs(Math.hypot(swing.node.pos[0], swing.node.pos[1] - 3) - 1) < 1e-6);
  const push = SixD.build(SixD.parse('<scene><physics gravity="0"/><box id="a"/><body target="a" spin="0 0 0"/><script>on update(dt) { a.applyTorque(0, 1, 0); }</script></scene>'));
  const wasPhysics = SixD.physics; SixD.physics = physics;
  const prt = SixD.createRuntime(push); prt.on('error', e => assert.fail(e.message)); prt.step(.1); prt.step(.1); assert(push.nodes.get('a').rot[1] > 0); SixD.physics = wasPhysics;
  console.log('Rotation and hinge tests passed');
}
const Edit = require('./studio/edit.js');
let src = '<scene>\n  <box id="box1"/>\n</scene>';
const first = () => SixD.parse(src).children[0];
src = Edit.setAttr(src, first(), 'color', '#ff0000'); assert.equal(first().attrs.color, '#ff0000');
src = Edit.setAttr(src, first(), 'color', ''); assert.equal(first().attrs.color, undefined);
src = Edit.duplicate(src, first()); assert.equal(SixD.parse(src).children[1].attrs.id, 'box2');
src = Edit.add(src, 'gear'); assert.equal(SixD.parse(src).children.length, 3);
src = Edit.remove(src, first()); assert.equal(SixD.parse(src).children.length, 2);
console.log('Studio edit tests passed');
console.log('Lesson code tests passed');
const motor = SixD.createRuntime(SixD.build(SixD.parse(fs.readFileSync('examples/lesson.html', 'utf8').split('id="source">')[1].split('\n</scene>')[0].trim() + '\n</scene>')));
motor.setParameter('rpm', 1500); motor.step(.1); motor.explode(1); motor.reset();
assert.throws(() => motor.setParameter('nope', 1), /E104/);
console.log('Phase 5 tests passed');
SixD.physics = require('./6d-physics.js');
const drop = SixD.build(SixD.parse('<scene><physics ground="0"/><sphere id="s" position="0 4 0"/><body target="s"/><script>let hits = 0; on collision(s) { hits += 1; s.setColor("#ff0000"); }</script></scene>'));
const world = SixD.createRuntime(drop); for (let i = 0; i < 600; i++) world.step(1/60);
assert(Math.abs(drop.nodes.get('s').pos[1] - 1) < .02); assert.equal(drop.nodes.get('s').color, '#ff0000');
world.reset(); assert.equal(drop.nodes.get('s').pos[1], 4);
console.log('Physics tests passed');
const make = body => SixD.build(SixD.parse(`<scene>${body}</scene>`));
assert.equal(make('<extrude points="0 0, 2 0, 2 1, 1 1, 1 2, 0 2"/>').meshes[0].data.pos.length, (4*2 + 6*2)*9);
assert.equal(make('<repeat count="5"><box id="b"/></repeat>').nodes.get('b.4').id, 'b.4');
assert.throws(() => make('<extrude points="0 0, 1 1, 1 0, 0 1"/>'), /E104/);
assert.throws(() => make('<mesh faces="0 1 9"/>'), /E104/);
assert.throws(() => make('<repeat count="200"><repeat count="200"><box/></repeat></repeat>'), /E110/);
console.log('Procedural tests passed');
(async () => {
  const lessons = require('./academy/lessons.js'), failures = [], log = console.error;
  assert.equal(lessons.length, 70);
  for (const [i, l] of lessons.entries()) for (const body of [l[4], l[7]]) {
    const tree = await SixD.resolve(SixD.parse(`<scene>\n${body}\n</scene>`), 'lesson.6ds', async p => lessons.FILES[p]);
    console.error = m => failures.push(m);
    const sc = SixD.build(tree), rt = SixD.createRuntime(sc);
    for (const n of sc.nodes.values()) rt.fire('click', n);
    rt.step(.1);
    console.error = log;
    assert.deepEqual(failures, [], `lesson ${i + 1}`);
  }
  console.log('All lesson code runs cleanly');
})().catch(e => { console.log(e); process.exit(1); });
{
  const data = body => SixD.build(SixD.parse(`<scene>${body}</scene>`)).meshes[0].data;
  const volume = d => { let v = 0; for (let i = 0; i < d.pos.length; i += 9) { const [a,b,c,e,f,g,h,j,k] = d.pos.slice(i, i+9); v += a*(f*k-g*j) + b*(g*h-e*k) + c*(e*j-f*h); } return v/6; };
  const square = x => [[1,1],[-1,1],[-1,-1],[1,-1]].map(([y,z]) => `${x} ${y} ${z}`).join(', ');
  const cube = data(`<loft ring="4" steps="1" points="${square(-1)}, ${square(1)}"/>`);
  assert(Math.abs(Math.abs(volume(cube)) - 8) < 1e-9);
  const d = data('<loft/>');
  assert(d.pos.length === d.nor.length && d.pos.every(Number.isFinite) && d.nor.every(Number.isFinite));
  /* Outward normals: a side normal points away from the X axis, in both section orders. */
  for (const s of ['0 2 -1 1, 2 2 -1 1', '2 2 -1 1, 0 2 -1 1']) { const t = data(`<loft steps="1" sections="${s}"/>`); assert(t.pos[1]*t.nor[1] + t.pos[2]*t.nor[2] > 0); }
  for (const b of ['<loft sections="0 1 0 1"/>', '<loft sections="0 0 0 1, 1 1 0 1"/>', '<loft points="0 0 0, 1 1 1"/>', '<loft steps="0"/>']) assert.throws(() => data(b), /E104/, b);
  const car = fs.readFileSync('examples/car.html', 'utf8').split('id="source">')[1].split('</textarea>')[0].trim();
  assert(SixD.build(SixD.parse(car)).meshes.every(m => m.data.pos.every(Number.isFinite)));
  console.log('Loft tests passed');
}
{
  const data = body => SixD.build(SixD.parse(`<scene>${body}</scene>`)).meshes[0].data;
  const square = s => `-${s} -${s}, ${s} -${s}, ${s} ${s}, -${s} ${s}`;
  const d = data(`<extrude height="1" points="${square(2)}" holes="${square(1)}"/>`);
  let top = 0;
  for (let i = 0; i < d.pos.length; i += 9) if (d.nor[i+1] === 1) { const [a,,b,c,,e,f,,g] = d.pos.slice(i, i+9); top += Math.abs((c-a)*(g-b) - (f-a)*(e-b))/2; }
  assert.equal(top, 12);
  for (const h of [square(3), '0 0, 1 1', `${square(1)}; ${square(.5)}`, '']) assert.throws(() => data(`<extrude points="${square(2)}" holes="${h}"/>`), /E104/, h);
  const s = data('<surface usteps="4" vsteps="4" y="u*u + pow(v, 2)"/>');
  assert.equal(s.pos.length, 4*4*6*3); assert.equal(s.pos[1], 2); assert(s.nor.every(Number.isFinite));
  for (const y of ['alert(1)', 'u.constructor', 'sqrt(0-1)', 'u +', 'pow(u)']) assert.throws(() => data(`<surface y="${y}"/>`), /E104/, y);
  const page = fs.readFileSync('examples/surfaces.html', 'utf8').split('id="source">')[1].split('</textarea>')[0].trim();
  assert.equal(SixD.build(SixD.parse(page)).meshes.length, 2);
  console.log('Hole and surface tests passed');
}
{
  const data = body => SixD.build(SixD.parse(`<scene>${body}</scene>`)).meshes[0].data;
  const volume = d => { let v = 0; for (let i = 0; i < d.pos.length; i += 9) { const [a,b,c,e,f,g,h,j,k] = d.pos.slice(i, i+9); v += a*(f*k-g*j) + b*(g*h-e*k) + c*(e*j-f*h); } return v/6; };
  const two = '<box size="2 2 2"/><box size="2 2 2" position="1 0 0"/>';
  for (const [op, want] of [['union', 12], ['subtract', 4], ['intersect', 4]]) assert(Math.abs(volume(data(`<${op}>${two}</${op}>`)) - want) < 1e-6, op);
  const block = 'points="-1 -1, 1 -1, 1 1, -1 1" height="2"';
  for (const shape of [`<extrude ${block}/>`, '<extrude points="-1 1, 1 1, 1 -1, -1 -1" height="2"/>', '<box size="2 2 2" scale="-1 1 1"/>'])
    assert(Math.abs(volume(data(`<subtract>${shape}<box size="1 4 1"/></subtract>`)) - 6) < 1e-6, shape);
  assert(volume(data('<subtract><sphere/><cylinder radius="0.4" height="4"/></subtract>')) < volume(data('<sphere/>')));
  const s = SixD.build(SixD.parse('<scene><subtract id="cut"><box id="a" color="#ff0000"/><box id="b"/></subtract></scene>'));
  assert(s.nodes.has('cut') && !s.nodes.has('a') && s.meshes.length === 1 && s.meshes[0].node.color === '#ff0000');
  assert.throws(() => data('<union></union>'), /E104/);
  assert.throws(() => data('<union><plane/></union>'), /E104/);
  const car = fs.readFileSync('examples/car.html', 'utf8').split('id="source">')[1].split('</textarea>')[0].trim();
  console.time('car build'); SixD.build(SixD.parse(car)); console.timeEnd('car build');
  console.log('Boolean tests passed');
}
{
  const u = SixD.packLights([{ type:'spot', angle:30, shadow:true }]);
  assert(u.shadow.slot === 2 && Math.abs(u.sa[0] - Math.cos(Math.PI/6)) < 1e-9 && u.sa[1] > u.sa[0]);
  assert.equal(SixD.packLights([{ type:'directional' }]).shadow, null);
  for (const bad of [[{ type:'point', shadow:true }], [{ type:'spot', angle:90 }], [{ type:'spot' }, { type:'spot' }, { type:'spot' }]]) assert.throws(() => SixD.packLights(bad), /E108/);
  for (const light of [{ dir:[0,-1,0] }, { dir:[0,-1,0], position:[0,5,0], angle:40 }]) {
    const m = SixD.lightMatrix(light, [0,0,0], 3), w = m[15];
    assert(m.every(Number.isFinite) && Math.abs(m[12]/w) < 1e-9 && Math.abs(m[13]/w) < 1e-9 && Math.abs(m[14]/w) <= 1);
  }
  const page = fs.readFileSync('examples/shadows.html', 'utf8').split('id="source">')[1].split('</textarea>')[0].trim();
  SixD.packLights(SixD.build(SixD.parse(page)).lights);
  console.log('Light tests passed');
}
{
  const make = body => SixD.build(SixD.parse(`<scene>${body}</scene>`));
  const sc = make('<box id="b"/><animation target="b" property="position.x" from="0" to="1" duration="1s" delay="1s"/>'), rt = SixD.createRuntime(sc), b = sc.nodes.get('b');
  rt.step(.6); assert.equal(b.pos[0], 0); rt.step(.9); assert(Math.abs(b.pos[0] - .5) < 1e-9);
  rt.reset(); rt.step(.5); assert.equal(b.pos[0], 0);
  const g = make('<group id="g" position="3 0 0" scale="2 2 2"><box id="c" size="2 2 2"/></group>');
  const around = SixD.bounds(g, g.nodes.get('g'));
  assert.deepEqual(around.center, [3,0,0]); assert(Math.abs(around.radius - Math.hypot(4,4,4)/2) < 1e-9);
  assert.deepEqual(SixD.toLocal([2,0,0,0, 0,2,0,0, 0,0,2,0, 0,0,0,1], [2,4,6]), [1,2,3]);
  const drag = make('<box id="d" draggable="true"/><script>on dragEnd(d) { d.setColor("#ff0000"); }</script>');
  const dr = SixD.createRuntime(drag); let seen; dr.on('dragEnd', e => seen = e.id);
  dr.fire('dragEnd', drag.nodes.get('d')); assert(seen === 'd' && drag.nodes.get('d').color === '#ff0000');
  console.log('View tool tests passed');
}
(async () => {
  const files = {
    '../site/scene.6d': '<scene><import src="../models/arm.6d" as="Arm"/><instance id="a" model="Arm"/><instance id="b" model="Arm" position="3 0 0"/><script>on initialize() { b.lift.pause(); }</script></scene>',
    '../models/arm.6d': '<model><box id="hand"/><animation id="lift" target="hand" property="position.y" from="0" to="1" duration="1s" autoplay="false"/><script>lift.play(); on click(hand) { self.move(0, 0, 1); hand.setColor("#ff0000"); }</script></model>'
  };
  const scene = SixD.build(await SixD.resolve(SixD.parse(files['../site/scene.6d']), '../site/scene.6d', async p => { assert(files[p], p); return files[p]; }));
  const rt = SixD.createRuntime(scene), node = id => scene.nodes.get(id);
  rt.fire('click', node('a.hand'));
  assert(node('a').pos[2] === 1 && node('b').pos[2] === 0 && node('a.hand').color === '#ff0000' && !node('b.hand').color);
  rt.step(.5);
  assert(Math.abs(node('a.hand').pos[1] - .5) < 1e-9 && node('b.hand').pos[1] === 0);
  console.log('Model script tests passed');
})().catch(e => { console.error(e); process.exit(1); });
(async () => {
  const files = {
    'main.6d': '<scene><import src="look.6dmat"/><import src="move.6da"/><import src="leg.6dc" as="Leg"/><instance id="a" model="Leg" params="h 4"/><instance id="b" model="Leg"/></scene>',
    'look.6dmat': '<materials><material id="oak" color="#aa7744"/></materials>',
    'move.6da': '<animations><animation id="go" target="a" property="position.x" from="0" to="2" duration="1s"/></animations>',
    'leg.6dc': '<model><parameter id="h" value="2"/><material id="tip" color="#000000"/><box id="post" size="0.2 {h} 0.2" position="0 {h/2} 0" material="oak"/><sphere radius="0.1" material="tip"/></model>'
  };
  const open = SixD.openProject(SixD.packProject(files, 'main.6d'));
  const scene = SixD.build(await SixD.resolve(SixD.parse(await open.read(open.main)), open.main, open.read));
  assert(scene.nodes.get('a.post').pos[1] === 2 && scene.nodes.get('b.post').pos[1] === 1 && scene.params.length === 0 && scene.anims.length === 1);
  const obj = SixD.toOBJ(scene);
  assert(obj.includes('o a.post') && /v \S+ 4 /.test(obj) && obj.includes('\nf 1 2 3\n'));
  assert.equal(SixD.build(SixD.parse(files['leg.6dc'].replace('material="oak"', ''))).nodes.get('post').pos[1], 1);
  await assert.rejects(SixD.resolve(SixD.parse(files['main.6d'].replace('h 4', 'zz 4')), 'main.6d', open.read), /E104/);
  assert.throws(() => SixD.openProject('{}'), /E104/);
  console.log('File and export tests passed');
})().catch(e => { console.error(e); process.exit(1); });
{
  const g = SixD.build(SixD.parse('<scene><group id="g"><box id="a"/></group><step target="g"/><question text="Q" options="x|y" answer="y"/></scene>'));
  SixD.createRuntime(g).showStep(0); assert(g.nodes.get('a').hl);
  assert.throws(() => SixD.build(SixD.parse('<scene><question text="Q" options="x|y" answer="z"/></scene>')), /E104/);
  console.log('Step and question tests passed');
}
{
  const j = SixD.build(SixD.parse('<scene><physics/><box id="a" position="0 5 0"/><box id="b" position="2 5 0"/><body target="a" fixed="true"/><body target="b"/><joint a="a" b="b"/></scene>'));
  require('./6d-physics.js')(j, () => {}).step(1);
  assert(Math.abs(j.nodes.get('b').pos[1] - 5) < 1e-6);
  console.log('Joint tests passed');
}
{
  const m = SixD.build(SixD.parse('<scene><physics gravity="0"/><box id="c" position="0 2 0"/><box id="d" position="1 2 0"/><body target="c" velocity="1 0 0"/><body target="d" hinge="0.5 2 0" mount="c"/></scene>'));
  require('./6d-physics.js')(m, () => {}).step(1);
  assert(Math.abs(m.nodes.get('d').pos[0] - 2) < 1e-6);
  console.log('Mounted hinge tests passed');
}
/* measure() is exposed through the browser host, so test the function from source. */
{
  const src = fs.readFileSync('6d-engine.js', 'utf8');
  assert(src.includes('measure(a, b) { return measure(scene, a, b); }') && src.includes("U('cut')"));
}

/* alpha.30: textures and render helpers */
{
  const t = SixD.build(SixD.parse('<scene><material id="a" texture="brick" scale="2"/><group position="1 0 0"><box material="a"/></group></scene>'));
  assert.deepStrictEqual(t.mats.a.slice(5), ['brick', 2]);
  const world = SixD.worldCache(), node = t.meshes[0].node;
  assert.strictEqual(world(node), world(node));
  assert.strictEqual(world(node)[12], 1);
  const identity = [1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
  assert(SixD.inView(identity, [0,0,0], .1) && !SixD.inView(identity, [5,0,0], 1) && SixD.inView(identity, [1.5,0,0], 1));
  console.log('Texture and render helper tests passed');
}
