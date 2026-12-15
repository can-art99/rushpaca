import {
  group,
  ball,
  solid,
  box,
  loft,
  ring,
  tube,
  cyl,
  fromModel,
  batch,
  sin,
  cos,
  max,
  abs,
  mix,
  blend,
  tint,
  ease,
  clamp,
  V,
} from './art'
import { contact } from './light'
const wool = 'fff1d2',
  milk = 'fff8e9',
  dark = '321c29',
  cocoa = '80402c',
  caramel = 'd27a38',
  gold = 'ffb021',
  sea = '08c4bd',
  deep = '086275',
  coral = 'ef472d'
function disc(p, c, x, y, z, r, h, s = 22) {
  const o = cyl(p, c, x, y, z, r, h, r, s)
  o.rotation.x = 1.571
  return o
}
function ribbon(p, c, w, len, points) {
  const m = group(p)
  let [x, y, z] = points
  const part = box(m, c, x, y, z, w, len, 0.048, 0.023)
  for (let i of [-1, 1]) box(m, gold, x + i * (w / 2 - 0.019), y, z + 0.024, 0.011, len - 0.025, 0.007, 0)
  box(m, 'fff0a0', x, y - len * 0.28, z + 0.025, w * 0.61, 0.034, 0.008, 0)
  return m
}
export function mascot(parent) {
  const root = group(parent),
    body = group(root),
    hips = group(body)
  contact(root, 0, 0, -0.1, 0.84, 1.23, 0.37)
  const torso = fromModel('Llama', 2)
  const pt = torso.attributes.position
  for (let i = 0; i < pt.count; i++) {
    let y = pt.getY(i)
    if (y < 0.4) {
      let x = pt.getX(i),
        z = pt.getZ(i)
      let k = ease((0.4 - y) * 5)
      pt.setXYZ(i, mix(x, Math.sign(x) * 0.257, k), max(0.086, y), mix(z, z < -0.23 ? -0.551 : 0.166, k))
    }
  }
  torso.computeVertexNormals()
  solid(hips, torso, (x, y, z) => {
    let c = blend('b25828', 'f0aa52', ease(y * 0.98))
    if (z > 0.27) c = blend(c, wool, ease((z - 0.26) * 6))
    if (y < 0.61) c = blend(c, 'fff0cc', ease((0.61 - y) * 7))
    if (y > 0.34 && y < 0.98) c = blend(wool, c, ease((y - 0.56) * 4))
    return tint(c, 0.9 + 0.1 * clamp(y - 0.12) + 0.045 * sin(z * 10))
  })
  // Coat follows the original GLB's hips and shoulders.
  for (let end of [-1, 1]) {
    ball(hips, end < 0 ? 'e8a05a' : wool, 0, 0.905, end < 0 ? -0.555 : 0.205, 0.46, 0.402, 0.432, 20)
    for (let s of [-1, 1]) {
      let z = end < 0 ? -0.551 : 0.166,
        x = s * 0.257
      ball(hips, wool, x, 0.475, z, 0.16, 0.29, 0.16, 14)
      ball(hips, wool, x, 0.292, z, 0.108, 0.216, 0.113, 16)
      ball(hips, '60322a', x, 0.097, z + 0.022, 0.138, 0.106, 0.162, 18)
      ball(hips, '51262b', x, 0.061, z + 0.028, 0.139, 0.062, 0.164, 16)
      contact(root, x, 0, z, 0.28, 0.31, 0.58)
    }
  }
  ball(hips, wool, 0, 1.063, -0.932, 0.15, 0.245, 0.148).rotation.x = -0.7
  for (let s of [-1, 1]) {
    let panel = group(hips, s * 0.417, 0.932, -0.218)
    panel.rotation.z = s * -0.058
    box(panel, deep, 0, 0, 0, 0.068, 0.57, 0.72, 0.034)
    box(panel, coral, s * 0.031, 0.031, 0, 0.045, 0.442, 0.697, 0.02)
    for (let k = -1; k < 2; k++) {
      box(panel, gold, s * 0.064, 0, k * 0.207, 0.019, 0.139, 0.139, 0).rotation.x = 0.7854
      box(panel, deep, s * 0.075, 0, k * 0.207, 0.017, 0.071, 0.071, 0).rotation.x = 0.7854
    }
    for (let k = -2; k <= 2; k++)
      ball(panel, k % 2 === 0 ? gold : sea, 0, -0.301, k * 0.14, 0.043, 0.078, 0.044, 8)
    box(panel, gold, 0.051 * s, -0.19, 0, 0.019, 0.018, 0.67, 0)
  }
  ball(hips, 'ce3030', 0, 1.248, -0.22, 0.499, 0.134, 0.394)
  const rug = group(hips, 0, 1.334, -0.26)
  box(rug, deep, 0, 0, 0, 0.934, 0.124, 0.785, 0.061)
  box(rug, coral, 0, 0.056, 0, 0.87, 0.066, 0.706, 0.028)
  for (let s of [-1, 1]) {
    box(rug, gold, s * 0.355, 0.091, 0, 0.039, 0.019, 0.653, 0.005)
    box(rug, 'fff2ab', s * 0.236, 0.095, 0, 0.091, 0.025, 0.091, 0.006).rotation.y = 0.785
  }
  box(rug, 'ffe680', 0, 0.099, 0, 0.32, 0.031, 0.32, 0.006).rotation.y = 0.785
  box(rug, deep, 0, 0.118, 0, 0.207, 0.024, 0.207, 0.004).rotation.y = 0.785
  box(rug, sea, 0, 0.132, 0, 0.118, 0.016, 0.118, 0.004).rotation.y = 0.785
  const lower = batch(hips).geometry.attributes.position
  const still = lower.array.slice()
  const feet = []
  for (let i = 0; i < lower.count; i++) if (lower.getY(i) < 0.73) feet.push(i)
  let stepping = false
  const neck = group(body, 0, 1.038, 0.325),
    ruff = group(neck)
  loft(
    ruff,
    (x, y) => blend('edbb83', milk, ease(y * 1.7)),
    [
      [-0.34, 0.09, 0.09, 0, -0.05],
      [-0.26, 0.324, 0.317, 0, -0.04],
      [-0.095, 0.413, 0.401],
      [0.057, 0.402, 0.39, 0, 0.066],
      [0.27, 0.345, 0.335, 0, 0.145],
      [0.52, 0.313, 0.31, 0, 0.229],
      [0.85, 0.357, 0.36, 0, 0.28],
      [1, 0.32, 0.34, 0, 0.28],
      [1.1, 0.04, 0.12, 0, 0.28],
    ],
    28,
  )
  // Folded woven scarf & sun medallion
  const scarf = group(ruff, 0, 0.409, 0.201)
  scarf.rotation.x = 0.2
  for (let [y, r, h, c] of [
    [-0.106, 0.376, 0.079, deep],
    [-0.063, 0.402, 0.083, sea],
    [0.003, 0.41, 0.083, '007e94'],
    [0.065, 0.427, 0.085, '02bcbc'],
    [0.128, 0.409, 0.053, '47ead4'],
  ]) {
    let t = ring(scarf, c, 0, y, 0, r - 0.055, h, 34, 10)
    t.rotation.x = Math.PI / 2
    t.scale.z = 0.82
  }
  for (let j = -5; j <= 5; j++) {
    let a = j * 0.32,
      rad = 0.434,
      x = sin(a) * rad,
      z = cos(a) * rad
    let tag = group(scarf, x, -0.021, z)
    tag.rotation.y = a
    box(tag, j % 2 ? gold : 'fff1a6', 0, 0, 0, 0.063, 0.063, 0.013, 0.005).rotation.z = 0.785
  }
  disc(scarf, 'b05811', 0, -0.085, 0.449, 0.153, 0.066)
  disc(scarf, gold, 0, -0.086, 0.488, 0.146, 0.035)
  disc(scarf, 'ff7420', 0, -0.086, 0.509, 0.107, 0.024)
  ring(scarf, 'fff3a3', 0, -0.086, 0.523, 0.117, 0.012)
  box(scarf, 'fff5b0', 0, -0.086, 0.527, 0.104, 0.104, 0.02, 0.008).rotation.z = 0.785
  batch(ruff)
  const tails = group(neck, 0.294, 0.455, 0.125)
  for (let j = 0; j < 2; j++) {
    let t = ribbon(tails, j ? deep : sea, 0.15, j ? 0.33 : 0.47, [0, j ? -0.13 : -0.19, 0])
    t.rotation.z = j ? 1.62 : 1.04
    t.rotation.y = j ? 0.45 : 0.28
  }
  ball(tails, sea, 0.074, 0, 0, 0.121, 0.124, 0.147)
  batch(tails)
  const head = group(neck, 0, 0.952, 0.32),
    face = group(head)
  const grad = (x, y, z) => blend('f9cc94', 'fff6df', ease((y + 0.48) * 2.6))
  loft(
    face,
    grad,
    [
      [-0.482, 0.03, 0.02],
      [-0.473, 0.222, 0.22],
      [-0.445, 0.363, 0.329],
      [-0.39, 0.482, 0.415],
      [-0.299, 0.569, 0.483],
      [-0.18, 0.617, 0.519],
      [-0.027, 0.627, 0.535],
      [0.12, 0.606, 0.514],
      [0.252, 0.556, 0.465],
      [0.368, 0.457, 0.39],
      [0.447, 0.326, 0.278],
      [0.491, 0.17, 0.15],
      [0.502, 0.01, 0.012],
    ],
    40,
    0.92,
  )
  // Forelock, crown and cheek tufts
  for (let [x, y, z, a, b, d, angle] of [
    [-0.37, 0.347, 0.11, 0.21, 0.162, 0.22, 0.3],
    [0.369, 0.34, 0.119, 0.211, 0.18, 0.218, -0.25],
    [-0.22, 0.434, 0.14, 0.224, 0.161, 0.231, 0.23],
    [0.16, 0.46, 0.103, 0.252, 0.155, 0.23, -0.26],
    [-0.029, 0.506, 0.251, 0.214, 0.156, 0.19, -0.28],
    [0.04, 0.394, 0.375, 0.171, 0.172, 0.125, -0.53],
    [-0.202, 0.356, 0.332, 0.187, 0.13, 0.145, 0.33],
    [0.252, 0.354, 0.32, 0.143, 0.122, 0.112, -0.33],
  ])
    ball(face, milk, x, y, z, a, b, d, 18).rotation.z = angle
  const ears = [],
    eyes = [],
    cheeks = [],
    brows = []
  for (let s of [-1, 1]) {
    ball(face, 'fff2d8', 0.513 * s, -0.183, 0.111, 0.133, 0.13, 0.158, 16)
    const ear = group(head, s * 0.363, 0.344, -0.038)
    ears.push(ear)
    loft(
      ear,
      (x, y, z) => blend('c47537', wool, ease((y - 0.14) * 5.5)),
      [
        [-0.076, 0.065, 0.064],
        [0.013, 0.124, 0.094],
        [0.191, 0.151, 0.111, s * 0.012],
        [0.351, 0.14, 0.096, s * 0.022],
        [0.489, 0.101, 0.073, s * 0.033],
        [0.573, 0.057, 0.047, s * 0.026],
        [0.607, 0.014, 0.011, s * 0.014],
        [0.608, 0, 0, s * 0.01],
      ],
      18,
    )
    ball(ear, 'fc9f77', s * 0.021, 0.301, 0.078, 0.093, 0.226, 0.043, 20)
    ball(ear, 'ffb18d', s * 0.021, 0.283, 0.095, 0.077, 0.169, 0.034, 16)
    batch(ear)
    let hinge = group(head, s * 0.276, 0.019, 0.471)
    hinge.rotation.y = s * 0.37
    let eye = group(hinge)
    eyes.push(eye)
    ball(eye, 'b86b43', 0, -0.003, 0.002, 0.116, 0.147, 0.048, 24)
    ball(eye, '251526', 0, 0.002, 0.014, 0.109, 0.139, 0.062, 24)
    ball(eye, '834027', 0, -0.031, 0.035, 0.095, 0.103, 0.051, 20)
    ball(eye, '221629', 0, 0.019, 0.044, 0.093, 0.108, 0.049, 24)
    ball(eye, 'ffffff', -0.032, 0.058, 0.088, 0.036, 0.038, 0.014, 14)
    ball(eye, 'fffcd1', 0.036, -0.046, 0.087, 0.016, 0.016, 0.008)
    batch(eye)
    let brow = group(head, s * 0.307, 0.204, 0.425)
    brow.rotation.y = s * 0.44
    tube(
      brow,
      cocoa,
      [
        [-0.066, 0, 0],
        [0, 0.019, 0.013],
        [0.063, 0.003, 0],
      ],
      0.018,
      9,
    )
    for (let k of [-1, 1]) ball(brow, cocoa, k * 0.063, 0.001, 0, 0.018)
    brows.push(brow)
    batch(brow)
    let cheek = group(head, s * 0.383, -0.18, 0.358)
    cheek.rotation.y = s * 0.59
    ball(cheek, 'fff0d4', 0, -0.01, -0.015, 0.177, 0.136, 0.088, 18)
    ball(cheek, 'ff9b86', 0.006, -0.013, 0.069, 0.102, 0.05, 0.015, 18)
    for (let i = -1; i <= 1; i++)
      ball(cheek, 'ffd0af', i * 0.036, -0.013, 0.085, 0.008, 0.016, 0.004, 8).rotation.z = -0.28
    cheeks.push(cheek)
    batch(cheek)
  }
  ball(face, 'edb57c', 0, -0.2, 0.482, 0.306, 0.216, 0.162, 28)
  ball(face, 'ffe0ac', 0, -0.186, 0.508, 0.294, 0.201, 0.171, 28)
  // Soft triangular nose
  const nose = group(face, 0, -0.115, 0.671)
  nose.rotation.x = -0.17
  loft(
    nose,
    '55262b',
    [
      [-0.047, 0.014, 0.01],
      [-0.04, 0.037, 0.021],
      [-0.011, 0.078, 0.036],
      [0.022, 0.086, 0.035],
      [0.04, 0.06, 0.027],
      [0.046, 0.015, 0.012],
    ],
    18,
  )
  ball(nose, 'ab6854', -0.024, 0.022, 0.032, 0.022, 0.009, 0.005)
  batch(face)
  const smile = group(head, 0, -0.207, 0.685),
    lips = group(head, 0, -0.226, 0.671)
  tube(
    smile,
    dark,
    [
      [0, 0.063, 0],
      [0, 0.012, 0],
      [0, -0.018, 0],
    ],
    0.012,
  )
  for (let s of [-1, 1]) {
    tube(
      smile,
      dark,
      [
        [0, -0.013, 0],
        [s * 0.043, -0.043, -0.004],
        [s * 0.09, -0.038, -0.015],
        [s * 0.118, -0.006, -0.02],
      ],
      0.014,
    )
    ball(smile, dark, s * 0.118, -0.006, -0.02, 0.014)
  }
  batch(smile)
  ball(lips, 'c46a50', 0, 0, 0, 0.096, 0.089, 0.06)
  ball(lips, '461c2a', 0, 0, 0.043, 0.064, 0.06, 0.031)
  ring(lips, 'ef9b74', 0, 0, 0.055, 0.067, 0.018, 16)
  batch(lips)
  const muzzle = group(head, 0, -0.226, 0.779)
  let yaw = 0,
    pitch = 0,
    inflate = 0,
    step = 0,
    facing = -0.61,
    look = 0
  function animate(t, dt, play, aim, charge, kick, walk, wave) {
    const idle = 1 - play,
      breath = sin(2.95 * t)
    step += dt * abs(walk) * 17
    if (abs(walk) > 0.005 || stepping) {
      stepping = abs(walk) > 0.005
      for (let i of feet) {
        const j = i * 3,
          x = still[j],
          y = still[j + 1],
          z = still[j + 2]
        const w = ease((0.73 - y) * 2.13)
        let a = step + (x > 0 ? 0 : Math.PI) + (z < -0.22 ? Math.PI : 0)
        lower.setXYZ(
          i,
          x + 0.031 * walk * cos(a) * w,
          y + max(0, cos(a)) * 0.112 * abs(walk) * w,
          z + 0.204 * walk * sin(a) * w,
        )
      }
      lower.needsUpdate = true
    }
    const pace = sin(step)
    const m = 1 - Math.exp(-dt * 16)
    yaw = mix(yaw, aim.yaw * play, m)
    pitch = mix(pitch, aim.pitch * play, m)
    inflate = mix(inflate, charge, 1 - Math.exp(-dt * 21))
    facing = mix(-0.72, -Math.PI, play)
    root.rotation.y = facing + play * yaw * 0.25
    body.position.y = 0.015 * breath + 0.072 * abs(pace) * abs(walk) + wave * 0.09
    body.rotation.z = pace * walk * 0.027 + 0.02 * sin(t * 1.8) * idle
    hips.rotation.x = 0.013 * breath + 0.044 * walk * pace
    neck.rotation.order = 'YXZ'
    neck.rotation.y = idle * (0.37 + 0.073 * sin(t * 0.98)) + yaw * 0.39
    neck.rotation.x = idle * (-0.027 + 0.023 * breath) - pitch * 0.28 - 0.08 * inflate + 0.164 * kick
    neck.rotation.z = idle * 0.042 * sin(t * 1.3) + wave * 0.08 - yaw * 0.15
    head.rotation.order = 'YXZ'
    head.rotation.y = idle * (0.345 + sin(t * 1.23) * 0.096) + yaw * 0.36
    head.rotation.x =
      idle * (-0.009 + 0.04 * sin(t * 1.79)) - pitch * 0.72 - 0.048 * inflate - 0.17 * kick - 0.09 * wave
    head.rotation.z = 0.09 * sin(1.17 * t + 0.65) * idle + 0.025 * breath + wave * 0.13
    tails.rotation.y = 0.19 * sin(t * 3.7) + 0.036 * sin(t * 6.3)
    tails.rotation.z = 0.126 * breath + wave * 0.4
    let blink = 1 - 0.956 * max(0, cos(t * 2.19 + 2)) ** 120
    for (let i = 0; i < 2; i++) {
      let s = i * 2 - 1
      ears[i].rotation.z =
        -s *
        (0.19 +
          0.054 * sin(t * 2 + i) +
          0.13 * inflate +
          wave * 0.16 +
          0.11 * powPos(sin(t * 4.4 + i * 2.2), 12))
      ears[i].rotation.x = -0.049 + 0.074 * sin(2.5 * t + i) - kick * 0.3
      eyes[i].scale.y = blink * (1 - 0.115 * inflate)
      cheeks[i].scale.set(1 + 0.51 * inflate, 1 + 0.69 * inflate, 1 + inflate * 1.1)
      cheeks[i].position.z = 0.358 + 0.046 * inflate
      brows[i].position.y = 0.204 + 0.019 * sin(3 * t + i) + inflate * 0.019
      brows[i].rotation.z = s * (0.08 + inflate * 0.36)
    }
    lips.visible = inflate > 0.05 || kick > 0.05
    smile.visible = !lips.visible
    lips.scale.z = 1 + kick * 0.95 + inflate * 0.51
    muzzle.position.z = 0.754 + kick * 0.08 + inflate * 0.036
  }
  function powPos(a, n) {
    return max(0, a) ** n
  }
  return { root, head, animate, mouth: () => muzzle.getWorldPosition(V()) }
}
