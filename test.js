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
const Edit = require('./studio/edit.js');
let src = '<scene>\n  <box id="box1"/>\n</scene>';
const first = () => SixD.parse(src).children[0];
src = Edit.setAttr(src, first(), 'color', '#ff0000'); assert.equal(first().attrs.color, '#ff0000');
src = Edit.setAttr(src, first(), 'color', ''); assert.equal(first().attrs.color, undefined);
src = Edit.duplicate(src, first()); assert.equal(SixD.parse(src).children[1].attrs.id, 'box2');
src = Edit.add(src, 'gear'); assert.equal(SixD.parse(src).children.length, 3);
src = Edit.remove(src, first()); assert.equal(SixD.parse(src).children.length, 2);
console.log('Studio edit tests passed');
for (const [i, l] of require('./academy/lessons.js').entries()) for (const body of [l[4], l[7]]) assert.doesNotThrow(() => SixD.build(SixD.parse(`<scene>\n${body}\n</scene>`)), `lesson ${i + 1}`);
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
const failures = [], log = console.error;
console.error = m => failures.push(m);
for (const [i, l] of require('./academy/lessons.js').entries()) for (const body of [l[4], l[7]]) {
  const sc = SixD.build(SixD.parse(`<scene>\n${body}\n</scene>`)), rt = SixD.createRuntime(sc);
  for (const n of sc.nodes.values()) rt.fire('click', n);
  rt.step(.1);
  if (failures.length) { log(`lesson ${i + 1}`, failures); process.exit(1); }
}
console.error = log;
assert.equal(require('./academy/lessons.js').length, 29);
console.log('Lesson scripts run cleanly');
