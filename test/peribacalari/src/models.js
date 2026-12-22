  // Blender assets share the same vertex colors, flat normals and axes as the GLBs.
  const rpCache = new Map();
  function rpModel(name) {
    if (rpCache.has(name)) return rpCache.get(name);
    const [n, b64] = rpPacked[name],
      bytes = Uint8Array.from(atob(b64), q => q.charCodeAt(0));
    const d = new DataView(bytes.buffer),
      geo = new ow(),
      p = new Float32Array(n * 3),
      c = new Float32Array(n * 3),
      norm = new Float32Array(n * 3);
    for (let j = 0; j < n; j++) for (let axis = 0; axis < 3; axis++) {
      p[j * 3 + axis] = d.getInt16(j * 12 + axis * 2, true) / 3000;
      norm[j * 3 + axis] = d.getInt8(j * 12 + 6 + axis) / 127;
      c[j * 3 + axis] = bytes[j * 12 + 9 + axis] / 255;
    }
    geo.setAttribute('position', new jw(p, 3));
    geo.setAttribute('normal', new jw(norm, 3));
    geo.setAttribute('color', new jw(c, 3));
    geo.setIndex(new jw(new Uint16Array(bytes.buffer, n * 12), 1));
    geo.computeBoundingSphere();
    rpCache.set(name, geo);
    delete rpPacked[name];
    return geo;
  }
  function rpPlace(parent, name, x, y, z, size = 1, a = 0) {
    let mesh = ew(parent, rpModel(name), null, x, y, z);
    mesh.scale.setScalar(size);
    mesh.rotation.y = a;
    return mesh;
  }
  function qs(parent, kind) {
    let key = {
      urn: "Urn",
      amber: "Amber",
      shield: "Shield",
      haste: "Dash",
      triple: "Triple"
    }[kind];
    let geo = rpModel(key).clone();
    if (kind === 'amber') geo.translate(0, -.58, 0);
    if (kind !== 'urn' && kind !== 'amber') {
      geo.translate(0, -1, 0);
      geo.rotateX(-.89);
    }
    return geo;
  }
  function _E(parent) {
    const gate = hA(parent);
    rpPlace(gate, 'SunGateOpen', 0, 0, 0, 1.06);
    pw(gate, '58fff0', 0, .096, 0, 2.17, .13, 40, 6).rotation.x = Math.PI / 2;
    pw(gate, 'ffde85', 0, .106, 0, 1.85, .043, 40, 5).rotation.x = Math.PI / 2;
    sw(gate);
    gate.visible = false;
    return gate;
  }
