import { group, ball, cyl, box, tube, ring, geom, solid, batch, sin, cos, TAU } from './art'
import { contact } from './light'
// Small all-terrain karts with sun hats, two-tone bodywork and a pennant.
export function kart(scene, id) {
  const root = group(scene),
    suspension = group(root)
  const paint = ['ee4335', '7b48dc', 'fe7622', 'e53557'][id % 4]
  const black = '29243a',
    trim = 'ffda59',
    glass = '164357'
  const car = group(suspension)
  box(car, black, 0, 0.41, 0, 1.32, 0.48, 2.14, 0.13)
  box(car, paint, 0, 0.67, 0, 1.58, 0.45, 2.27, 0.13)
  box(car, paint, 0, 0.97, 0.678, 1.34, 0.31, 0.86, 0.095)
  box(car, black, 0, 0.72, 1.15, 1.04, 0.29, 0.112, 0.03)
  box(car, black, 0, 0.53, 1.17, 1.7, 0.184, 0.185, 0.04)
  for (let k of [-1, 0, 1]) box(car, 'afa3ab', k * 0.123, 0.713, 1.222, 0.054, 0.153, 0.02, 0)
  for (let s of [-1, 1]) {
    box(car, 'fff4bf', s * 0.35, 1.125, 0.692, 0.105, 0.02, 0.74, 0)
    ball(car, 'fffca2', s * 0.595, 0.858, 1.094, 0.156, 0.146, 0.108, 10)
    box(car, 'f54428', s * 0.541, 0.763, -1.127, 0.27, 0.146, 0.12, 0.027)
    for (let a of [-1, 1]) {
      const wheel = group(car, s * 0.804, 0.418, a * 0.711)
      cyl(wheel, black, 0, 0, 0, 0.415, 0.402, 0.415, 12).rotation.z = Math.PI / 2
      cyl(wheel, '5a4a55', s * 0.198, 0, 0, 0.273, 0.066, 0.273, 12).rotation.z = Math.PI / 2
      cyl(wheel, trim, s * 0.238, 0, 0, 0.143, 0.04, 0.143, 8).rotation.z = Math.PI / 2
      box(car, paint, s * 0.743, 0.885, a * 0.7, 0.344, 0.12, 0.754, 0.047)
    }
  }
  box(car, glass, 0, 1.014, -0.22, 1.15, 0.417, 1.03, 0.09)
  tube(
    car,
    black,
    [
      [-0.642, 0.967, -0.648],
      [-0.659, 1.67, -0.684],
      [0, 1.76, -0.674],
      [0.659, 1.67, -0.684],
      [0.642, 0.967, -0.648],
    ],
    0.068,
    12,
  )
  box(car, 'ffb222', 0, 1.385, -0.1, 0.673, 0.615, 0.55, 0.13)
  for (const k of [-1, 1]) ball(car, 'ffb473', k * 0.316, 1.281, 0.211, 0.121, 0.137, 0.19)
  ball(car, 'd37b45', 0, 1.735, -0.062, 0.405, 0.415, 0.38)
  box(car, black, 0, 1.77, 0.251, 0.727, 0.22, 0.145, 0.063)
  for (let k of [-1, 1]) box(car, '5ddfee', k * 0.162, 1.786, 0.333, 0.234, 0.11, 0.035, 0.027)
  cyl(car, 'f8bc55', 0, 2.021, -0.127, 0.611, 0.101, 0.544, 14)
  cyl(car, 'fddb84', 0, 2.158, -0.127, 0.33, 0.193, 0.406, 12)
  cyl(car, paint, 0, 2.098, -0.127, 0.39, 0.111, 0.419, 12)
  for (let i = 0; i < 4; i++) box(car, black, (i - 1.5) * 0.25, 1.013, -0.916, 0.154, 0.159, 0.32, 0.019)
  cyl(car, black, 0.656, 1.74, -0.859, 0.024, 1.803, 0.035, 5)
  solid(car, paintGeo(), paint, 0.656, 2.652, -0.86)
  function paintGeo() {
    return geom([0, 0, 0, 0, -0.421, 0, 0.165, -0.31, -0.834], [0, 1, 2, 0, 2, 1])
  }
  batch(car)
  contact(root, 0, 0, 0, 1.55, 1.78, 0.52)
  const stars = group(root, 0, 2.42, 0)
  for (let i = 0; i < 3; i++) {
    const t = (i * TAU) / 3
    for (let j = 0; j < 2; j++)
      box(stars, 'ffe02c', 0.674 * sin(t), 0, 0.674 * cos(t), 0.32, 0.13, 0.32, 0.038).rotation.y =
        j * 0.785
  }
  batch(stars)
  return function sync(c, t) {
    root.visible = c.live
    if (!c.live) return
    root.position.set(c.x, 0, c.z)
    root.rotation.y = c.angle
    suspension.rotation.z = c.stun ? 0.117 * sin(18 * t + c.idx) : 0.035 * sin(t * 8 + c.idx)
    suspension.position.y = 0.023 * sin(t * 22 + c.idx)
    stars.visible = c.stun > 0
    stars.rotation.y = t * 5
  }
}
