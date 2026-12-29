// Writes captain.glb, helper.glb, theme.json and the sounds:  npm install && npm run build
import { writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { AnimationClip, Euler, NumberKeyframeTrack, Object3D, Quaternion, QuaternionKeyframeTrack, Vector3, VectorKeyframeTrack } from 'three'
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js'
import { ARM, FOOT, HEAD_Y, mushroom, PROP_NAMES, SHOULDER } from './mushroom.mjs'
import { MOVES, ONCE, STATES } from './moves.mjs'

globalThis.FileReader = class { readAsArrayBuffer(b) { b.arrayBuffer().then((r) => { this.result = r; this.onloadend() }) } }
const out = resolve(import.meta.dirname, '..'), FPS = 30
const REST = {
  root: [0, 0, 0], turn: 0, pitch: 0, roll: 0, size: 1, b: [0, 0, 0], lean: 0, twist: 0, tilt: 0, sq: 0, fL: [0, 0, 0, 0], fR: [0, 0, 0, 0], look: [0, 0], head: [0, 0, 0], hat: [0, 0, 0], hatS: 1,
  hL: null, hR: null, rL: [-0.46, 0.22, 0.14], rR: [0.46, 0.22, 0.14], eye: 1, happy: 0, cross: 0, brow: [0, 0], smile: 1, mouth: 0, big: 1, big2: 1, sprout: 0, noSprout: 0, p: {}
}
const quat = (x, y, z) => new Quaternion().setFromEuler(new Euler(x, y, z, 'YXZ'))
const DOWN = new Vector3(0, -1, 0), clamp = (x, a, b) => Math.max(a, Math.min(b, x))

function clip(o, top, name, length, fn) {
  const n = Math.round(length * FPS), once = ONCE.includes(name), tracks = {}
  const add = (key, v) => (tracks[key] ??= []).push(...v)
  const root = new Object3D(), body = new Object3D(), head = new Object3D(), tip = new Object3D()
  root.add(body); body.add(head); head.add(tip); tip.position.y = top - HEAD_Y + 0.3
  const at = (i) => {
    const t = once ? i / FPS : (i % n) / FPS, p = { ...REST, ...fn(t, t / length) }
    root.position.set(...p.root); root.quaternion.copy(quat(p.pitch, p.turn, p.roll)); root.scale.setScalar(p.size)
    body.position.set(...p.b); body.quaternion.copy(quat(p.lean, p.twist, p.tilt)); body.scale.set(1 - p.sq * 0.55, 1 + p.sq, 1 - p.sq * 0.55)
    head.position.set(p.hat[0], HEAD_Y + p.hat[1], p.hat[2]); head.quaternion.copy(quat(...p.head)); head.scale.setScalar(p.hatS)
    root.updateMatrixWorld(true)
    return p
  }
  // What follows a moment later: the sprout is a weight on a spring, and the hat lifts a little when the body drops.
  const goal = new Vector3(), pos = new Vector3(), v = new Vector3(), bends = []
  at(0); pos.copy(tip.getWorldPosition(goal))
  const rounds = once ? 1 : 3
  for (let r = 0; r < rounds; r++) for (let i = 0; i <= n; i++) {
    if (i === n && !once && r < rounds - 1) continue
    at(i); tip.getWorldPosition(goal)
    for (let s = 0; s < 4; s++) { const d = 1 / FPS / 4; v.addScaledVector(goal.clone().sub(pos), 330 * d).multiplyScalar(1 - 7 * d); pos.addScaledVector(v, d) }
    const away = pos.clone().sub(goal).applyQuaternion(tip.getWorldQuaternion(new Quaternion()).invert())
    if (r === rounds - 1) bends[i] = away
  }
  for (let i = 0; i <= n; i++) {
    const p = at(i), late = bends[i]
    add('Root.position', p.root); add('Root.quaternion', root.quaternion.toArray()); add('Root.scale', Array(3).fill(p.size))
    add('Body.position', p.b); add('Body.quaternion', body.quaternion.toArray()); add('Body.scale', body.scale.toArray())
    for (const [f, s, foot] of [['FootL', -1, p.fL], ['FootR', 1, p.fR]]) {
      const [x, y, z, up = 0] = foot
      add(`${f}.position`, [s * FOOT[0] + x, FOOT[1] + y + Math.abs(up) * 0.06, FOOT[2] + z]); add(`${f}.quaternion`, quat(-up, s * 0.25, 0).toArray())
    }
    add('Hat.quaternion', head.quaternion.toArray()); add('Hat.position', [p.hat[0], p.hat[1] + clamp(late.y * 0.5, -0.03, 0.09), p.hat[2]]); add('Hat.scale', Array(3).fill(p.hatS))
    const bx = clamp(late.z * 2.2, -0.8, 0.8), bz = clamp(-late.x * 2.2, -0.8, 0.8) + p.sprout + 0.05 * Math.sin(i / n * Math.PI * 4) * (once ? 0 : 1)
    add('Sprout0.quaternion', quat(bx * 0.3, 0, bz * 0.3).toArray()); add('Sprout0.scale', Array(3).fill(1 - p.noSprout * 0.99)); add('Sprout1.quaternion', quat(bx * 0.6, 0, bz * 0.6).toArray()); add('Sprout2.quaternion', quat(bx * 0.6, 0, bz * 0.6).toArray())

    // Under a hat that dropped, the stem has to be shorter than the hat.
    const room = p.hat[1] < -0.02 && Math.abs(p.head[0]) < 1 ? Math.min(1, (HEAD_Y + p.hat[1] + (top - HEAD_Y) * p.hatS * 0.8) / 1.01) : 1
    add('Stem.scale', [1, room, 1])

    // The face
    add('Face.quaternion', quat(-p.look[1], p.look[0], 0).toArray())
    const shut = p.happy > 0.5 || p.cross > 0.5
    for (const s of ['L', 'R']) {
      const d = s === 'L' ? -1 : 1, e = shut ? 0 : p.eye * (p[`eye${s}`] ?? 1)
      add(`Eye${s}.scale`, shut ? [0, 0, 0] : [1 + Math.max(0, e - 1) * 0.6 + (e < 0.2 ? 0.15 : 0), 1.35 * Math.max(e, 0.17), 0.5])
      add(`Happy${s}.scale`, Array(3).fill(p.happy > 0.5 && !(p.cross > 0.5) ? 1 : 0)); add(`Cross${s}.scale`, Array(3).fill(p.cross > 0.5 ? 1 : 0))
      const show = Math.min(1, (Math.abs(p.brow[0]) + Math.abs(p.brow[1])) * 4)
      add(`Brow${s}.scale`, Array(3).fill(show)); add(`Brow${s}.position`, [d * 0.135, 0.175 + 0.035 * p.brow[0] - 0.012 * Math.abs(p.brow[1]), 0.335]); add(`Brow${s}.quaternion`, quat(0, 0, d * 0.45 * p.brow[1]).toArray())
    }
    const m = clamp(p.mouth, 0, 1), sm = m > 0.08 ? 0 : p.smile
    add('Mouth.scale', m > 0.08 ? [0.65 + 0.35 * m, 0.45 + 0.85 * m, 0.45] : [0, 0, 0])
    add('Smile.scale', m > 0.08 ? [0, 0, 0] : [Math.max(0.55, Math.min(1.35, Math.abs(sm))), Math.abs(sm) < 0.15 ? 0.15 : sm, 1])

    // Rubber arms: each hand goes to its place, and the arm stretches to it.
    body.updateMatrixWorld(true)
    let spy = null
    if (p.spy) spy = [0.14, 0.61, 0.42]
    for (const [s, d] of [['L', -1], ['R', 1]]) {
      let to = p[`h${s}`] ? body.worldToLocal(root.localToWorld(new Vector3(...p[`h${s}`]))) : new Vector3(...p[`r${s}`])
      if (spy) to = new Vector3(spy[0] + (d > 0 ? 0.03 : -0.0), spy[1] - 0.08, spy[2] + (d > 0 ? 0.08 : 0.3))
      to.sub(new Vector3(d * SHOULDER[0], SHOULDER[1], SHOULDER[2]))
      const l = Math.max(0.05, to.length())
      add(`Arm${s}.quaternion`, new Quaternion().setFromUnitVectors(DOWN, to.clone().normalize()).toArray())
      const thin = clamp(Math.sqrt(ARM / l), 0.8, 1.1)
      add(`Limb${s}.scale`, [thin, l / ARM, thin]); add(`Hand${s}.position`, [0, -l, 0]); add(`Hand${s}.scale`, Array(3).fill(s === 'R' ? p.big : p.big2))
    }
    if (spy) {
      const w = body.localToWorld(new Vector3(...spy)), q = body.quaternion
      p.p = { ...p.p, spyglass: [...w.toArray(), 1.15, 0, 0, 0, q] }
    }
    for (const name of [...PROP_NAMES, 'bubble']) {
      const [x, y, z, size = 1, rx = 0, ry = 0, rz = 0, q] = p.p[name] ?? [0, 0, 0, 0]
      const home = p.p[name] ? [x, y, z] : o[name].position.toArray()
      add(`${name}.position`, home); add(`${name}.quaternion`, (q ?? quat(rx, ry, rz)).toArray()); add(`${name}.scale`, Array(3).fill(size > 0.02 ? size : 0))
    }
  }
  const times = [...Array(n + 1)].map((_, i) => i / FPS), made = []
  for (const [key, all] of Object.entries(tracks)) {
    const [node, what] = key.split('.'), size = all.length / times.length, rest = o[node][what].toArray().slice(0, size)
    const sign = what === 'quaternion' && all.slice(0, 4).reduce((s, x, i) => s + x * rest[i], 0) < 0 ? -1 : 1
    if (all.every((x, i) => Math.abs(x * sign - rest[i % size]) < 1e-5)) continue // as at rest: nothing to say
    if (what === 'quaternion') for (let i = 4; i < all.length; i += 4) if (all[i] * all[i - 4] + all[i + 1] * all[i - 3] + all[i + 2] * all[i - 2] + all[i + 3] * all[i - 1] < 0) for (let j = 0; j < 4; j++) all[i + j] *= -1
    const tidy = all.map(x => Math.round(x * 1e4) / 1e4)
    made.push(slim(new (what === 'quaternion' ? QuaternionKeyframeTrack : VectorKeyframeTrack)(key, times, tidy), size))
  }
  return new AnimationClip(name, n / FPS, made)
}
/** Leaves out keys that lie on the line between their neighbours. */
function slim(track, size, within = 0.0012) {
  const { times, values } = track, keep = [0]
  for (let a = 0, i = 2; i < times.length; i++) {
    let ok = true
    for (let j = a + 1; j < i && ok; j++) { const f = (times[j] - times[a]) / (times[i] - times[a]); for (let c = 0; c < size; c++) if (Math.abs(values[a * size + c] * (1 - f) + values[i * size + c] * f - values[j * size + c]) > within) { ok = false; break } }
    if (!ok) { a = i - 1; keep.push(a) }
  }
  keep.push(times.length - 1)
  track.times = new Float32Array(keep.map(i => times[i])); track.values = new Float32Array(keep.flatMap(i => [...values.slice(i * size, (i + 1) * size)]))
  return track
}

const only = new Set(Object.values(STATES).flat())
for (const name of only) if (!MOVES[name]) throw new Error(`No move called ${name}`)
for (const name of Object.keys(MOVES)) if (!only.has(name)) throw new Error(`${name} is used by no status`)
for (const [file, helper] of [['captain.glb', false], ['helper.glb', true]]) {
  const { all, o, top } = mushroom(helper)
  const clips = Object.entries(MOVES).map(([name, [length, fn]]) => clip(o, top, name, length, fn))
  const data = Buffer.from(await new GLTFExporter().parseAsync(all, { binary: true, animations: clips }))
  writeFileSync(join(out, file), data)
  console.log(file, `${(data.length / 1e6).toFixed(1)} MB, ${clips.length} animations, ${clips.reduce((s, c) => s + c.tracks.length, 0)} tracks`)
}

// Sounds: short notes on a soft wooden bar, made here.
function sound(file, notes) {
  const rate = 22050, n = Math.round(rate * (Math.max(...notes.map(q => q[1])) + 0.45)), b = Buffer.alloc(44 + n * 2)
  b.write('RIFF'); b.writeUInt32LE(36 + n * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(rate, 24); b.writeUInt32LE(rate * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 2, 40)
  for (let i = 0; i < n; i++) {
    let x = 0
    for (const [hz, from] of notes) { const t = i / rate - from; if (t >= 0) x += Math.min(1, t * 400) * (Math.sin(t * hz * 2 * Math.PI) * Math.exp(-t * 9) + 0.25 * Math.sin(t * hz * 8 * Math.PI) * Math.exp(-t * 30)) }
    b.writeInt16LE(Math.round(8000 * clamp(x * Math.min(1, (n - i) / 400), -2, 2)), 44 + i * 2)
  }
  writeFileSync(join(out, file), b)
}
sound('ask.wav', [[784, 0], [1047, 0.12], [784, 0.3], [1047, 0.42]])
sound('done.wav', [[523, 0], [659, 0.1], [784, 0.2], [1047, 0.32]])
sound('oh-no.wav', [[392, 0], [330, 0.18], [262, 0.38]])

writeFileSync(join(out, 'theme.json'), JSON.stringify({
  format: 1, name: 'Mushroom', author: 'afiqiqmal', licence: 'MIT', description: 'A red mushroom with a loose hat, with small ones as subagents.',
  captain: 'captain.glb', helper: 'helper.glb', style: 'cartoon', view: { zoom: 0.94, x: 0, y: -0.02 }, helperView: { zoom: 0.94, x: 0, y: -0.02 },
  sounds: { needs_approval: 'ask.wav', your_turn: 'done.wav', failed: 'oh-no.wav' }, once: ONCE, animations: STATES, helperAnimations: STATES
}, null, 2) + '\n')
