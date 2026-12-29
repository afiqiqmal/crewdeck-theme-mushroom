// The mushroom: its shape, its skeleton of named parts, and the things it holds.
// Units: about 1.6 high, feet on y = 0, looking towards +Z. "L" is the left of the picture (-X), "R" the right.
import {
  Bone, BufferAttribute, CapsuleGeometry, Color, CylinderGeometry, Float32BufferAttribute, Group, LatheGeometry, Mesh, MeshStandardMaterial,
  Skeleton, SkinnedMesh, SphereGeometry, TorusGeometry, Uint16BufferAttribute, Vector2, Vector3, Quaternion, Matrix4, Euler
} from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const HEAD_Y = 0.84
export const FACE_Y = 0.56
export const SHOULDER = [0.33, 0.43, 0.08]
export const ARM = 0.26 // length of an arm at rest
export const FOOT = [0.17, 0.075, 0.07]
const PI = Math.PI

const mat = (name, color, more = {}) => new MeshStandardMaterial({ name, color, roughness: 1, ...more })
const ball = (r, w = 14, h = 10) => new SphereGeometry(r, w, h)
const box = (x, y, z, r = 0.02) => new RoundedBoxGeometry(x, y, z, 1, Math.min(r, x / 2.1, y / 2.1, z / 2.1))
const rod = (r, l, r2 = r) => new CylinderGeometry(r2, r, l, 12)
const ring = (r, tube, arc = PI * 2) => new TorusGeometry(r, tube, 8, Math.max(8, Math.round(24 * arc / (PI * 2))), arc)

/** One mesh out of many coloured pieces: [geometry, colour, place, turn, scale]. */
function pieces(list) {
  return mergeGeometries(list.map(([geo, color, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]]) => {
    let g = geo.clone()
    g.deleteAttribute('uv')
    if (!g.index) g = mergeVertices(g)
    g.applyMatrix4(new Matrix4().compose(new Vector3(...p), new Quaternion().setFromEuler(new Euler(...r)), new Vector3(...s)))
    const c = new Color(color), n = g.attributes.position.count, a = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3)
    return g.setAttribute('color', new BufferAttribute(a, 3))
  }))
}

const STEEL = '#aab2bd', DARK = '#4b5563', WOOD = '#c98645', WHITE = '#fffaf0', INK = '#2b211c', GOLD = '#fbbf24', RED = '#e23b3b', BLUE = '#3b82f6', GREEN = '#22c55e', PINK = '#f472b6'

const zed = s => [[box(s, s * 0.24, 0.05), WHITE, [0, s * 0.38, 0]], [box(s * 1.1, s * 0.24, 0.05), WHITE, [0, 0, 0], [0, 0, 0.85]], [box(s, s * 0.24, 0.05), WHITE, [0, -s * 0.38, 0]]]
const star = color => [0, 1, 2, 3, 4].map(i => [rod(0.045, 0.1, 0.004), color, [-Math.sin(i * PI * 0.4) * 0.06, Math.cos(i * PI * 0.4) * 0.06, 0], [0, 0, i * PI * 0.4], [1, 1, 0.6]]).concat([[ball(0.052, 10, 8), color, [0, 0, 0], [0, 0, 0], [1, 1, 0.6]]])

/** What it can hold or meet. Each is one mesh, scaled to nothing until a move shows it. */
const PROPS = {
  laptop: () => [[box(0.62, 0.04, 0.34), DARK], [box(0.62, 0.36, 0.035), STEEL, [0, 0.18, 0.18], [0.2, 0, 0]], [ball(0.05), WHITE, [0, 0.2, 0.205], [0.2, 0, 0], [1, 1, 0.3]]],
  hammer: () => [[rod(0.032, 0.42), WOOD, [0, 0.17, 0]], [box(0.3, 0.15, 0.15, 0.04), DARK, [0, 0.4, 0]]],
  block: () => [[box(0.44, 0.16, 0.3, 0.03), WOOD, [0, 0.08, 0]]],
  nail: () => [[rod(0.018, 0.2), STEEL, [0, 0.1, 0]], [rod(0.05, 0.03), STEEL, [0, 0.2, 0]]],
  saw: () => [[box(0.6, 0.15, 0.025, 0.01), STEEL, [-0.28, 0, 0]], [box(0.16, 0.2, 0.07, 0.04), RED, [0.08, 0, 0]]],
  sign: () => [[rod(0.03, 0.6), WOOD, [0, 0.1, 0]], [box(0.52, 0.44, 0.06, 0.05), WHITE, [0, 0.58, 0]], [box(0.09, 0.2, 0.04, 0.03), RED, [0, 0.64, 0.035]], [ball(0.052), RED, [0, 0.46, 0.035], [0, 0, 0], [1, 1, 0.6]]],
  bell: () => [[rod(0.03, 0.18), WOOD, [0, 0.02, 0]], [new LatheGeometry([[0.2, -0.32], [0.17, -0.27], [0.125, -0.16], [0.1, -0.08], [0, -0.05]].map(p => new Vector2(...p)), 18), GOLD], [ball(0.05), DARK, [0, -0.32, 0]]],
  lens: () => [[ring(0.17, 0.035), DARK, [0, 0.3, 0]], [rod(0.035, 0.24), WOOD, [0, 0.02, 0]]],
  spyglass: () => [[rod(0.1, 0.2), GOLD, [0, 0, 0.36], [PI / 2, 0, 0]], [rod(0.08, 0.2), WOOD, [0, 0, 0.2], [PI / 2, 0, 0]], [rod(0.06, 0.18), GOLD, [0, 0, 0.05], [PI / 2, 0, 0]], [rod(0.075, 0.01), '#7dd3fc', [0, 0, 0.465], [PI / 2, 0, 0]]],
  mug: () => [[rod(0.11, 0.2, 0.12), BLUE], [rod(0.1, 0.01), '#7c4a21', [0, 0.1, 0]], [ring(0.06, 0.022), BLUE, [0.14, 0, 0]]],
  bulb: () => [[ball(0.15), '#fde047', [0, 0.06, 0]], [rod(0.07, 0.12), STEEL, [0, -0.11, 0]]],
  question: () => [[ring(0.1, 0.038, PI * 1.35), WHITE, [0, 0.12, 0], [0, 0, -PI * 0.42]], [new CapsuleGeometry(0.038, 0.06, 3, 8), WHITE, [0.0, -0.04, 0]], [ball(0.047), WHITE, [0, -0.16, 0]]],
  plan: () => [[box(0.74, 0.46, 0.025, 0.01), BLUE], [ring(0.09, 0.012), WHITE, [-0.18, -0.03, 0.016]], [box(0.2, 0.18, 0.012), WHITE, [0.17, 0.02, 0.012]], [box(0.16, 0.14, 0.014), BLUE, [0.17, 0.02, 0.014]], [box(0.26, 0.02, 0.012), WHITE, [-0.04, 0.15, 0.012]]],
  list: () => [[box(0.42, 0.54, 0.04, 0.03), WOOD], [box(0.36, 0.45, 0.02, 0.01), WHITE, [0, -0.02, 0.02]], [box(0.16, 0.06, 0.05), STEEL, [0, 0.25, 0.02]], ...[0.11, -0.03, -0.17].map(y => [box(0.17, 0.028, 0.012), '#9ca3af', [0.05, y, 0.033]])],
  tick1: () => tick(0.5), tick2: () => tick(0.5), tick3: () => tick(0.5),
  check: () => tick(2),
  pencil: () => [[rod(0.03, 0.26), GOLD, [0, 0.17, 0]], [rod(0.004, 0.07, 0.03), '#f5d0a9', [0, 0.01, 0]], [rod(0.034, 0.05), PINK, [0, 0.32, 0]]],
  cloud: () => [[ball(0.2), '#cbd5e1'], [ball(0.16), '#cbd5e1', [-0.22, -0.03, 0]], [ball(0.17), '#cbd5e1', [0.21, -0.02, 0]], [ball(0.14), '#cbd5e1', [0.08, 0.1, 0]]],
  barbell: () => [[rod(0.028, 1.36), STEEL, [0, 0, 0], [0, 0, PI / 2]], ...[-1, 1].flatMap(s => [[rod(0.2, 0.09), DARK, [s * 0.62, 0, 0], [0, 0, PI / 2]], [rod(0.14, 0.07), RED, [s * 0.72, 0, 0], [0, 0, PI / 2]]])],
  snail: () => [[new CapsuleGeometry(0.055, 0.26, 4, 10), '#e9c46a', [0.03, 0.055, 0], [0, 0, PI / 2]], [ball(0.13), '#b45309', [-0.04, 0.18, 0], [0, 0, 0], [1, 1, 0.7]], [ring(0.065, 0.018), '#fcd9a5', [-0.04, 0.18, 0.09]], ...[-0.03, 0.04].flatMap(z => [[rod(0.014, 0.13), '#e9c46a', [0.19, 0.14, z], [0, 0, -0.3]], [ball(0.028, 8, 6), INK, [0.21, 0.21, z]]])],
  pot: () => [[new LatheGeometry([[0, 0], [0.24, 0.02], [0.32, 0.14], [0.29, 0.3], [0.33, 0.33], [0.27, 0.33]].map(p => new Vector2(...p)), 20), DARK], [rod(0.27, 0.01), GREEN, [0, 0.29, 0]]],
  spoon: () => [[rod(0.028, 0.56), WOOD, [0, 0.2, 0]]],
  watch: () => [[ring(0.085, 0.025), DARK, [0, 0, 0], [PI / 2, 0, 0]], [rod(0.085, 0.035), GOLD, [0, 0, 0.1], [PI / 2, 0, 0]], [rod(0.066, 0.01), WHITE, [0, 0, 0.12], [PI / 2, 0, 0]], [box(0.014, 0.05, 0.008), INK, [0, 0.02, 0.127]]],
  bloom: () => [...[0, 1, 2, 3, 4].map(i => [ball(0.085, 10, 8), PINK, [Math.sin(i * PI * 0.4) * 0.1, Math.cos(i * PI * 0.4) * 0.1, 0], [0, 0, 0], [1, 1, 0.45]]), [ball(0.07, 10, 8), GOLD, [0, 0, 0.03]]],
  flower: () => [[rod(0.022, 0.36), '#5cb544', [0, -0.16, 0]], [ball(0.07, 10, 8), '#5cb544', [0.07, -0.2, 0], [0, 0, 0.5], [1, 0.4, 0.4]], ...[0, 1, 2, 3, 4].map(i => [ball(0.085, 10, 8), PINK, [Math.sin(i * PI * 0.4) * 0.1, 0.06 + Math.cos(i * PI * 0.4) * 0.1, 0], [0, 0, 0], [1, 1, 0.45]]), [ball(0.07, 10, 8), GOLD, [0, 0.06, 0.03]]],
  note1: () => note(), note2: () => note(),
  zed1: () => zed(0.17), zed2: () => zed(0.12),
  star1: () => star(GOLD), star2: () => star(GOLD), star3: () => star(GOLD), star4: () => star(GOLD),
  ball1: () => [[ball(0.095), GOLD]], ball2: () => [[ball(0.095), BLUE]], ball3: () => [[ball(0.095), GREEN]],
  spore1: () => spore('#fef3c7'), spore2: () => spore('#fde68a'), spore3: () => spore('#fef3c7'), spore4: () => spore('#fde68a'), spore5: () => spore('#fef3c7'), spore6: () => spore('#fde68a'),
  drop1: () => drop(), drop2: () => drop(), drop3: () => drop()
}
const spore = c => [[ball(0.055, 10, 8), c]]
const drop = () => [[ball(0.045, 10, 8), '#7dd3fc'], [rod(0.04, 0.09, 0.003), '#7dd3fc', [0, 0.055, 0]]]
const note = () => [[ball(0.055, 10, 8), WHITE, [0, 0, 0], [0, 0, 0.3], [1.2, 0.9, 0.7]], [rod(0.016, 0.2), WHITE, [0.05, 0.1, 0]], [box(0.1, 0.045, 0.03), WHITE, [0.09, 0.18, 0], [0, 0, -0.4]]]
const tick = k => [[box(0.05 * k, 0.12 * k, 0.05), GREEN, [-0.05 * k, -0.01 * k, 0], [0, 0, 0.75]], [box(0.05 * k, 0.22 * k, 0.05), GREEN, [0.05 * k, 0.04 * k, 0], [0, 0, -0.6]]]
export const PROP_NAMES = Object.keys(PROPS)

export function mushroom(helper) {
  const M = {
    cap: helper ? mat('TypeColor', '#7dd3fc') : mat('Cap', '#dc3545'), spot: mat('NoOutline Spot', '#fff6e0'), gills: mat('Gills', '#f3d9b5'),
    skin: mat('Skin', '#fdebd0'), limb: mat('Limb', '#f8dfbd'), foot: mat('Foot', helper ? '#d9a066' : '#b97a4b'), ink: mat('NoOutline Ink', INK), shine: mat('NoOutline Shine', '#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.4 }),
    cheek: mat('NoOutline Cheek', '#ff9d9d'), status: mat('StatusColor', '#ffffff'), sprout: mat('Sprout', '#5cb544'), prop: mat('Prop', '#ffffff', { vertexColors: true })
  }
  const o = {}, all = new Group(), root = new Group(), things = new Group()
  all.name = 'Mushroom'; root.name = 'Root'; things.name = 'Things'
  all.add(root, things)
  o.Root = root
  const put = (name, parent, geo, m, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]) => {
    const x = geo ? new Mesh(geo, m) : new Group()
    geo?.deleteAttribute('uv')
    x.name = name; x.position.set(...p); x.rotation.set(...r); x.scale.set(...sc); parent.add(x); o[name] = x
    return x
  }
  const lathe = (pts, n = 28) => new LatheGeometry(pts.map(p => new Vector2(...p)), n)
  for (const [n, s] of [['FootL', -1], ['FootR', 1]]) put(n, root, new SphereGeometry(1, 14, 10), M.foot, [s * FOOT[0], FOOT[1], FOOT[2]], [0, 0, 0], [0.14, 0.09, 0.19])
  put('Body', root)
  put('Stem', o.Body, lathe([[0, 0.09], [0.2, 0.1], [0.33, 0.16], [0.395, 0.27], [0.4, 0.38], [0.375, 0.52], [0.345, 0.66], [0.32, 0.8], [0.29, 0.9], [0.2, 0.98], [0, 1.01]]), M.skin)

  // The face turns round the stem, so that it can look somewhere.
  put('Face', o.Body, null, null, [0, FACE_Y, 0])
  const k = helper ? 1.14 : 1
  for (const [s, x] of [['L', -0.135], ['R', 0.135]]) {
    put(`Eye${s}`, o.Face, ball(0.083 * k, 16, 12), M.ink, [x, 0.045, 0.335], [0, 0, 0], [1, 1.35, 0.5])
    const shine = new Mesh(ball(0.03 * k, 10, 8), M.shine); shine.name = `Shine${s}`; shine.position.set(-0.025, 0.035, 0.07); shine.scale.set(1, 0.8, 0.8); o[`Eye${s}`].add(shine)
    put(`Happy${s}`, o.Face, ring(0.075 * k, 0.024, PI), M.ink, [x, 0.02, 0.345], [0, 0, 0], [0, 0, 0])
    put(`Cross${s}`, o.Face, mergeGeometries([0.78, -0.78].map(a => new CapsuleGeometry(0.023, 0.13, 3, 8).rotateZ(a))), M.ink, [x, 0.04, 0.36], [0, 0, 0], [0, 0, 0])
    put(`Brow${s}`, o.Face, new CapsuleGeometry(0.02, 0.09, 3, 8).rotateZ(PI / 2), M.ink, [x, 0.2, 0.325], [0, 0, 0], [0, 0, 0])
    put(`Cheek${s}`, o.Face, ball(0.055, 12, 8), M.cheek, [x * 1.75, -0.07, 0.29], [0, x * 4, 0], [1.2, 0.75, 0.3])
  }
  put('Smile', o.Face, ring(0.058, 0.02, PI).rotateZ(PI), M.ink, [0, -0.08, 0.408], [-0.12, 0, 0])
  put('Mouth', o.Face, ball(0.08), M.ink, [0, -0.115, 0.385], [0, 0, 0], [0, 0, 0])
  const tongue = new Mesh(ball(0.05, 10, 8), M.cheek); tongue.name = 'Tongue'; tongue.position.set(0, -0.035, 0.05); tongue.scale.set(1, 0.6, 0.7); o.Mouth.add(tongue)

  // The hat: it can be lifted, spun and dropped. A helper's is higher and narrower.
  put('Head', o.Body, null, null, [0, HEAD_Y, 0])
  put('Hat', o.Head)
  const R = helper ? 0.56 : 0.64, H = helper ? 0.56 : 0.47
  const dome = a => (helper ? [R * Math.cos(a) ** 0.9, H * Math.sin(a) ** 1.12] : [R * Math.cos(a) ** 0.85, H * Math.sin(a)])
  put('Cap', o.Hat, lathe([...Array(13)].map((_, i) => dome(Math.min(i / 12, 0.9999) * PI / 2)).map(([x, y], i) => [i === 12 ? 0 : x, y]), 32), M.cap)
  put('Gills', o.Hat, lathe([[0, 0.1], [0.3, 0.08], [R * 0.8, 0.03], [R, 0]]), M.gills)
  o.Gills.material.side = 2
  put('Rim', o.Hat, new TorusGeometry(R, 0.045, 8, 36), M.status, [0, -0.005, 0], [PI / 2, 0, 0])
  const spots = [[90, 28, 0.135], [40, 33, 0.105], [140, 33, 0.105], [65, 60, 0.09], [118, 62, 0.08], [90, 5, 0.06], [58, 12, 0.055], [122, 12, 0.055], [0, 30, 0.12], [180, 30, 0.12], [270, 30, 0.14], [225, 28, 0.11], [315, 28, 0.11], [270, 62, 0.09]]
  put('Spots', o.Hat, mergeGeometries(spots.map(([az, el, r]) => {
    const a = el * PI / 180, b = az * PI / 180, e = 0.02
    const [r0, y0] = dome(a), [r1, y1] = dome(a + e)
    const normal = new Vector3((y1 - y0) * Math.cos(b), r0 - r1, (y1 - y0) * Math.sin(b)).normalize()
    return ball(1, 16, 8).applyMatrix4(new Matrix4().compose(new Vector3(r0 * Math.cos(b), y0, r0 * Math.sin(b)), new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), normal), new Vector3(r, r, 0.022)))
  })), M.spot)

  // A sprout on top, on three bones, that follows a moment later.
  const L = helper ? 0.16 : 0.26, half = L / 2
  let sg = mergeVertices(new CylinderGeometry(0.026, 0.045, L, 10, 6).translate(0, half, 0))
  const leaf = (side, y, s) => mergeVertices(ball(1, 12, 8).applyMatrix4(new Matrix4().compose(new Vector3(side * 0.1 * s, y + 0.05 * s, 0), new Quaternion().setFromEuler(new Euler(0, 0, side * 0.5)), new Vector3(0.115 * s, 0.05 * s, 0.035 * s))))
  sg = mergeGeometries([sg, leaf(1, L, helper ? 1.15 : 1), ...(helper ? [leaf(-1, L, 1.15)] : [leaf(-1, L * 0.55, 0.7)])])
  sg.deleteAttribute('uv')
  const idx = [], w = []
  for (let i = 0; i < sg.attributes.position.count; i++) { const y = Math.max(0, sg.attributes.position.getY(i) / half), b = Math.min(1, Math.floor(y)), f = Math.min(1, y - b); idx.push(b, b + 1, 0, 0); w.push(1 - f, f, 0, 0) }
  sg.setAttribute('skinIndex', new Uint16BufferAttribute(idx, 4)); sg.setAttribute('skinWeight', new Float32BufferAttribute(w, 4))
  const bones = [0, 1, 2].map((i) => { const b = new Bone(); b.name = `Sprout${i}`; b.position.y = i ? half : 0; o[b.name] = b; return b })
  bones[0].add(bones[1]); bones[1].add(bones[2])
  const sk = new SkinnedMesh(sg, M.sprout); sk.name = 'Sprout'; sk.position.y = H - 0.02; sk.add(bones[0]); o.Hat.add(sk)
  all.updateMatrixWorld(true); sk.bind(new Skeleton(bones))

  for (const [n, s] of [['L', -1], ['R', 1]]) {
    put(`Arm${n}`, o.Body, null, null, [s * SHOULDER[0], SHOULDER[1], SHOULDER[2]])
    put(`Limb${n}`, o[`Arm${n}`], new CylinderGeometry(0.062, 0.058, ARM, 12).translate(0, -ARM / 2, 0), M.limb)
    put(`Hand${n}`, o[`Arm${n}`], ball(0.105, 16, 12), M.skin, [0, -ARM, 0])
  }
  for (const n of PROP_NAMES) put(n, n === 'bloom' ? o.Sprout2 : things, pieces(PROPS[n]()), M.prop, n === 'bloom' ? [0, 0.05, 0.03] : [0, 0.5, 0], [0, 0, 0], [0, 0, 0])
  put('bubble', things, ball(0.12, 16, 12), mat('NoOutline Bubble', '#dbeafe', { transparent: true, opacity: 0.65 }), [0, 0.5, 0], [0, 0, 0], [0, 0, 0])
  return { all, o, top: HEAD_Y + H }
}
