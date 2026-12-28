import { curator } from "./Curator";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import * as T from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rooms, projects, skills, jobs, certs } from "../content";

type Group = T.Object3D;
type Paint = string | T.Material;
export function museum(
  canvas: HTMLCanvasElement,
  notify: (location: number, near: boolean, index: number) => void,
  loading: (v: boolean) => void,
) {
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: false });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  const camera = new T.PerspectiveCamera(46, 1, 0.05, 110),
    scene = new T.Scene();
  const outside = new T.Group(),
    inside = new T.Group();
  scene.add(outside, inside);
  inside.visible = false;
  const materials = new Map<string, T.Material>(),
    loader = new T.TextureLoader();
  const stone = "#ebcaa2",
    cream = "#fff1ce",
    gold = "#c39348",
    dark = "#163330",
    red = "#b92e22";
  const grain = document.createElement("canvas");
  grain.width = grain.height = 512;
  const ctx = grain.getContext("2d")!,
    pixels = ctx.createImageData(512, 512);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const tone = 220 + Math.random() * 35;
    pixels.data.set([tone, tone, tone, 255], i);
  }
  ctx.putImageData(pixels, 0, 0);
  const finish = new T.CanvasTexture(grain);
  const surfaces = [
    "marble_01",
    "white_sandstone_blocks_02",
    "white_plaster_02",
  ].map((name) => {
    const map = loader.load("/" + name + "-Diffuse.jpg"),
      normalMap = loader.load("/" + name + "-nor_gl.jpg");
    map.colorSpace = T.SRGBColorSpace;
    for (const m of [map, normalMap]) {
      m.wrapS = m.wrapT = T.RepeatWrapping;
      m.anisotropy = 8;
    }
    return { map, normalMap, normalScale: new T.Vector2(0.43, 0.43) };
  });
  function mesh(
    g: Group,
    geo: T.BufferGeometry,
    c: Paint,
    x: number,
    y: number,
    z: number,
  ) {
    if (typeof c === "string") {
      const floor = ["#dfc6aa", "#e9d2b6", "#e2c9aa"].includes(c);
      const type = floor
        ? 0
        : c === stone
          ? 1
          : c === cream || c === "#164542" || c === "#732b21" || c === "#ecd6b3"
            ? 2
            : -1;
      if (type >= 0 && geo instanceof T.BoxGeometry) {
        const { width, height, depth } = geo.parameters,
          uv = geo.attributes.uv;
        for (let i = 0; i < uv.count; i++) {
          const side = Math.floor(i / 8);
          uv.setXY(
            i,
            (uv.getX(i) * (side === 0 ? depth : width)) / 3,
            (uv.getY(i) * (side === 1 ? depth : height)) / 3,
          );
        }
      }
      if (!materials.has(c))
        materials.set(
          c,
          new T.MeshStandardMaterial({
            color: c,
            metalness: c === gold ? 0.86 : 0,
            roughness:
              c === gold ? 0.23 : floor ? 0.28 : c === dark ? 0.32 : 0.79,
            map: finish,
            ...(type >= 0 ? surfaces[type] : {}),
          }),
        );
      c = materials.get(c)!;
    }
    const m = new T.Mesh(geo, c);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    g.add(m);
    return m;
  }
  const box = (
    g: Group,
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) => mesh(g, new T.BoxGeometry(w, h, d), c, x, y, z);
  const cylinder = (
    g: Group,
    c: Paint,
    x: number,
    y: number,
    z: number,
    r: number,
    h: number,
    b = r,
  ) => mesh(g, new T.CylinderGeometry(r, b, h, 24), c, x, y, z);
  function ball(
    g: Group,
    c: Paint,
    x: number,
    y: number,
    z: number,
    w: number,
    h = w,
    d = w,
  ) {
    let m = mesh(g, new T.SphereGeometry(1, 16, 12), c, x, y, z);
    m.scale.set(w, h, d);
    return m;
  }
  function panel(
    g: Group,
    t: T.Texture,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
  ) {
    t.colorSpace = T.SRGBColorSpace;
    t.anisotropy = 4;
    const m = mesh(
      g,
      new T.PlaneGeometry(w, h),
      new T.MeshBasicMaterial({ map: t, transparent: true }),
      x,
      y,
      z,
    );
    m.castShadow = m.receiveShadow = false;
    return m;
  }
  function label(
    g: Group,
    s: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    color = "#34261b",
    sans = false,
  ) {
    const el = document.createElement("canvas");
    el.width = 1024;
    el.height = Math.max(48, Math.round((1024 * h) / w));
    const ctx = el.getContext("2d")!;
    ctx.fillStyle = color;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font =
      (sans ? "bold " : "") +
      el.height * 0.79 +
      (sans ? "px Arial" : "px Georgia");
    ctx.fillText(s, 512, el.height * 0.52, 1000);
    return panel(g, new T.CanvasTexture(el), x, y, z, w, h);
  }
  function frame(x: number, y: number, w: number, h: number, path: string) {
    box(inside, dark, x, y, 0.095, w + 0.17, h + 0.17, 0.19);
    box(inside, gold, x, y, 0.197, w + 0.1, h + 0.1, 0.035);
    panel(inside, loader.load(path), x, y, 0.22, w, h);
  }

  function tree(g: Group, x: number, z: number, size: number) {
    cylinder(g, dark, x, 0.39, z, 0.47, 0.78, 0.32);
    cylinder(g, gold, x, 0.78, z, 0.48, 0.045);
    cylinder(g, "#58402a", x, 1.14, z, 0.055, 0.88);
    const leaf = new T.SphereGeometry(1, 5, 4);
    for (let k = 0; k < 440; k++) {
      const t = (k + 0.5) / 440,
        a = k * 2.39996,
        r =
          (0.34 + 0.31 * Math.sin(k * 46) ** 2) * Math.sin(Math.PI * t) ** 0.48;
      const m = mesh(
        g,
        leaf.clone(),
        ["#1e3921", "#385727", "#647732", "#3d5e35"][k % 4],
        x + r * Math.sin(a),
        1.1 + t * size * 0.85,
        z + r * Math.cos(a),
      );
      m.scale.set(0.11, 0.19, 0.068);
      m.rotation.set(Math.sin(k) * 1.2, a, k);
    }
    leaf.dispose();
  }
  function carpet(g: Group, x: number, z: number, w: number, d: number) {
    box(g, red, x, 0.022, z, w, 0.04, d);
    for (const sign of [-1, 1])
      box(g, gold, x + sign * (w / 2 - 0.1), 0.046, z, 0.035, 0.01, d);
  }
  function paving(g: Group, start: number, end: number, depth: number) {
    box(
      g,
      "#b49b82",
      (start + end) / 2,
      -0.15,
      depth / 2,
      end - start,
      0.24,
      depth,
    );
    for (let i = start; i < end; i += 2)
      for (let j = 0; j < depth; j += 2)
        box(
          g,
          ["#dfc6aa", "#e9d2b6", "#e2c9aa"][Math.abs(i + j * 2) % 3],
          i + 1,
          -0.06,
          j + 1,
          1.985,
          0.12,
          1.985,
        );
  }
  paving(outside, -22, 22, 22);
  carpet(outside, 0, 7, 3.6, 14);
  box(outside, stone, 0, 4, -1, 32, 8, 2);
  for (const sign of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x = sign * (2.8 + 2.75 * i);
      box(outside, "#936745", x, 3, 0.02, 2.15, 5.6, 0.14);
      box(outside, dark, x, 3, 0.1, 1.92, 5.4, 0.08);
      for (let j = 0; j < 4; j++)
        box(outside, gold, x, 1.5 + j * 1.13, 0.18, 1.95, 0.05, 0.07);
      box(outside, gold, x, 3, 0.16, 0.06, 5.4, 0.08);
      cylinder(outside, cream, x, 3.52, 1.8, 0.37, 6.4, 0.49);
      for (const y of [0.18, 0.45, 6.42, 6.65])
        box(outside, y === 6.42 ? gold : cream, x, y, 1.8, 1.2, 0.22, 1.2);
    }
    tree(outside, sign * 4.35, 3.3, 2.6);
    tree(outside, sign * 8, 6, 3.5);
    for (const z of [3.4, 5.5, 7.6, 9.7, 11.8]) {
      cylinder(outside, gold, sign * 2.04, 0.42, z, 0.046, 0.8);
      cylinder(outside, gold, sign * 2.04, 0.06, z, 0.19, 0.1);
      ball(outside, gold, sign * 2.04, 0.86, z, 0.105);
      if (z < 11)
        mesh(
          outside,
          new T.TubeGeometry(
            new T.CatmullRomCurve3(
              Array.from(
                { length: 15 },
                (_, k) =>
                  new T.Vector3(
                    sign * 2.04,
                    0.8 - 0.21 * Math.sin((Math.PI * k) / 14),
                    z + k * 0.15,
                  ),
              ),
            ),
            24,
            0.036,
            10,
            false,
          ),
          "#79241e",
          0,
          0,
          0,
        );
    }
  }
  box(outside, cream, 0, 7.44, 1, 31, 1.55, 3.6);
  for (const y of [6.79, 8.13, 8.38])
    box(outside, y === 8.13 ? gold : stone, 0, y, 1, 32, 0.15, 4.15);
  label(outside, "M U S E U M", 0, 7.45, 2.82, 7.3, 1.13);
  for (const [r, c, z] of [
    [2.26, cream, 0.2],
    [2.07, gold, 0.27],
    [2, "#162929", 0.32],
  ] as const) {
    box(outside, c, 0, 2, z, 2 * r, 4, 0.1);
    mesh(outside, new T.CircleGeometry(r, 48), c, 0, 4, z + 0.06);
  }
  for (let i = -3; i <= 3; i++)
    box(outside, gold, i * 0.5, 2, 0.46, 0.032, 4, 0.03);
  box(outside, gold, 0, 4, 0.46, 4, 0.055, 0.03);
  for (let i = 0; i < 9; i++) {
    const a = (i * Math.PI) / 8;
    box(
      outside,
      gold,
      Math.cos(a),
      4 + Math.sin(a),
      0.46,
      2,
      0.04,
      0.03,
    ).rotation.z = a;
  }
  for (const side of [-1, 1]) {
    const x = 2.8 * side;
    cylinder(outside, gold, x, 3.38, 2.31, 0.17, 1.29);
    cylinder(
      outside,
      new T.MeshBasicMaterial({ color: 0xffedba }),
      x,
      3.38,
      2.4,
      0.145,
      1.14,
    );
  }
  const doors = [-1, 1].map((s) => {
    const door = new T.Group();
    door.position.set(2 * s, 0, 0.6);
    outside.add(door);
    box(door, dark, -s, 2, 0, 2, 4, 0.13);
    for (const x of [0.12, 1.88])
      box(door, gold, -s * x, 2, 0.09, 0.045, 3.86, 0.04);
    for (const y of [0.1, 1.15, 3.9])
      box(door, gold, -s, y, 0.09, 1.8, 0.05, 0.04);
    cylinder(door, gold, -s * 1.72, 1.8, 0.18, 0.045, 0.7);
    return door;
  });
  box(
    outside,
    new T.MeshBasicMaterial({ color: 0xffedbe }),
    0,
    2,
    0.52,
    3.94,
    3.96,
    0.04,
  );

  const collections = [[], projects, skills, jobs, certs];
  const colors = [stone, "#164542", "#ecd6b3", "#732b21", "#294052"];
  const bay = 8,
    depth = (i: number) => bay * collections[i].length + 3;
  const bright = new T.MeshBasicMaterial({ color: 0xfff3d2 });
  const exhibits: T.Group[][] = rooms.map(() => []);
  paving(inside, -6, 54, 12);
  box(inside, "#a33828", 24, 0.01, 4.5, 60, 0.05, 2.5);
  for (const z of [3.38, 5.62]) box(inside, gold, 24, 0.04, z, 60, 0.012, 0.04);
  rooms.forEach((name, i) => {
    const x = i * 12,
      ink = i === 2 ? "#382719" : "#fff3d1",
      color = colors[i];
    if (!i) box(inside, stone, 0, 3.7, -0.28, 12, 7.4, 0.55);
    else {
      const length = depth(i);
      for (const side of [-1, 1]) {
        box(inside, color, x + side * 4.5, 3.5, -0.25, 3, 7, 0.5);
        box(inside, gold, x + side * 3.03, 2.45, 0.025, 0.12, 4.9, 0.12);
        box(inside, cream, x + side * 3.3, 2.4, 0.09, 0.38, 4.8, 0.32);
      }
      box(inside, color, x, 5.9, -0.25, 6, 2.2, 0.5);
      box(inside, gold, x, 4.82, 0.03, 6.8, 0.09, 0.11);
      label(inside, name, x, 5.61, 0.05, 5.9, 0.91, ink);
      label(
        inside,
        collections[i].length + "   E X H I B I T S",
        x,
        6.31,
        0.05,
        3,
        0.23,
        ink,
        true,
      );
      // The runner connects each entrance to the central promenade.
      box(inside, color, x, 0.025, 1.65, 3, 0.036, 3.34);
      for (const side of [-1, 1])
        box(inside, gold, x + side * 1.41, 0.05, 1.65, 0.045, 0.013, 3.34);
      box(inside, color, x, 3.5, -length, 10.4, 7, 0.35);
      label(inside, name, x, 3.4, -length + 0.2, 7, 1.1, ink);
      label(
        inside,
        "RETURN TO THE ATRIUM   ·   G",
        x,
        2.34,
        -length + 0.2,
        6,
        0.32,
        ink,
        true,
      );
      for (const side of [-1, 1])
        box(inside, color, x + side * 4, 3.5, -0.45, 2, 7, 0.32);
      box(inside, cream, x, 6.99, -length / 2, 10, 0.2, length);
      box(inside, color, x, 0.014, -length / 2, 2.7, 0.04, length);
      for (const sign of [-1, 1])
        box(
          inside,
          gold,
          x + sign * 1.25,
          0.04,
          -length / 2,
          0.036,
          0.014,
          length,
        );
      for (let k = 0; k < length; k += 2)
        for (let col = -4; col <= 4; col += 2)
          box(inside, "#e9d2b6", x + col, -0.065, -1 - k, 1.986, 0.12, 1.985);
      box(inside, stone, x + 5.15, 3.5, -length / 2, 0.3, 7, length);
      box(inside, color, x - 5.15, 3.5, -length / 2, 0.3, 7, length);
      collections[i].forEach(([title, desc, src], k) => {
        const z = -5 - k * bay;
        for (const side of [-1, 1]) {
          const a = x + side * 4.84;
          box(inside, cream, a, 3.5, z + 4, 0.54, 7, 0.46);
          box(inside, gold, a, 0.26, z + 4, 0.73, 0.52, 0.66);
          box(inside, gold, a, 6.55, z + 4, 0.78, 0.25, 0.8);
        }
        box(inside, dark, x, 6.64, z + 4, 10, 0.38, 0.42);
        box(inside, gold, x, 6.41, z + 4, 10, 0.065, 0.45);
        box(inside, bright, x, 6.87, z, 3.8, 0.04, 6.65);
        for (const n of [-1, 1]) {
          const b = z + n * 1.65;
          box(inside, dark, x + 4.95, 3.4, b, 0.14, 5.6, 3.12);
          box(inside, bright, x + 4.84, 3.4, b, 0.09, 5.35, 2.89);
          box(inside, gold, x + 4.77, 3.4, b, 0.08, 5.34, 0.041);
          for (const y of [2.2, 4.6])
            box(inside, gold, x + 4.77, y, b, 0.08, 0.045, 2.91);
        }
        const wall = new T.Group();
        wall.rotation.y = Math.PI / 2;
        wall.position.set(x - 5, 0, z);
        inside.add(wall);
        exhibits[i].push(wall);
        const num = String(k + 1).padStart(2, "0");
        box(wall, color, 0, 3.26, 0.08, 7.38, 5.97, 0.15);
        for (const sign of [-1, 1]) {
          box(wall, gold, sign * 3.48, 3.25, 0.17, 0.026, 5.56, 0.04);
          box(wall, gold, 0, 3.25 + sign * 2.78, 0.17, 6.98, 0.026, 0.04);
        }
        label(
          wall,
          name.toUpperCase() +
            "    /    " +
            num +
            "   OF   " +
            collections[i].length,
          0,
          5.38,
          0.19,
          4.3,
          0.25,
          ink,
          true,
        );
        if (i === 4) {
          box(wall, gold, 0, 3.38, 0.26, 4.53, 3.04, 0.15);
          box(wall, cream, 0, 3.38, 0.35, 4.43, 2.96, 0.05);
          panel(wall, loader.load(src), 0, 3.38, 0.39, 4.27, 2.81);
          label(wall, title, 0, 1.41, 0.2, 6, 0.44, ink);
          label(wall, desc, 0, 0.9, 0.2, 3, 0.24, ink, true);
        } else {
          if (i === 2)
            panel(
              wall,
              loader.load("/" + src + ".svg"),
              0,
              3.88,
              0.21,
              1.65,
              1.65,
            );
          if (i === 1) {
            const knot = mesh(
              wall,
              new T.TorusKnotGeometry(
                0.54,
                0.092,
                112,
                12,
                2 + (k % 3),
                3 + 2 * (k % 4),
              ),
              gold,
              0,
              3.85,
              0.89,
            );
            knot.rotation.set(0.28 + k * 0.3, 0.4 + k * 0.5, k * 0.7);
          }
          if (i === 3) label(wall, num, 0, 3.95, 0.19, 3.1, 1.93, "#e6be81");
          label(wall, i === 3 ? desc : title, 0, 2.41, 0.19, 6.24, 0.82, ink);
          const words = (i === 3 ? title : desc).split(" "),
            lines = [""];
          for (const word of words) {
            if (lines[lines.length - 1].length + word.length > 41)
              lines.push("");
            lines[lines.length - 1] += word + " ";
          }
          lines.forEach((line, j) =>
            label(
              wall,
              line.trim(),
              0,
              1.61 - j * 0.37,
              0.19,
              6.02,
              0.325,
              ink,
              true,
            ),
          );
        }
      });
    }
    for (const sign of [-1, 1]) {
      box(inside, cream, x + sign * 5.74, 3.4, 0.27, 0.48, 6.8, 0.72);
      box(inside, gold, x + sign * 5.74, 0.27, 0.27, 0.64, 0.54, 0.9);
    }
    tree(inside, x - 5, 1.28, 1.8);
    for (const side of [-1, 1]) {
      const sx = x + 5.72 * side;
      box(inside, dark, sx, 3.35, 0.72, 0.36, 1.7, 0.21);
      cylinder(
        inside,
        new T.MeshBasicMaterial({ color: 0xffebaf }),
        sx,
        3.35,
        0.93,
        0.116,
        1.32,
      );
      for (const y of [2.66, 4.04])
        cylinder(inside, gold, sx, y, 0.93, 0.15, 0.11);
    }

    if (!i) {
      // Three panels of one continuous mountain landscape.
      for (let k = -1; k <= 1; k++) {
        const art = document.createElement("canvas");
        art.width = 640;
        art.height = 850;
        const c = art.getContext("2d")!;
        c.fillStyle = "#e2d1ac";
        c.fillRect(0, 0, 640, 850);
        c.translate(-640 * k, 0);
        c.fillStyle = "#b94b2c";
        c.beginPath();
        c.arc(390, 243, 141, 0, Math.PI * 2);
        c.fill();
        ["#b6a07a", "#778b80", "#3d635e", "#193f41", "#102c32"].forEach(
          (color, j) => {
            c.fillStyle = color;
            c.beginPath();
            c.moveTo(-650, 860);
            for (let u = -650; u <= 1300; u += 3)
              c.lineTo(
                u,
                381 +
                  j * 93 +
                  74 * Math.sin(u * 0.005 + j * 4) +
                  31 * Math.sin(u * 0.014 + j) +
                  8 * Math.sin(u * 0.062) +
                  Math.random() * 6,
              );
            c.lineTo(1300, 860);
            c.fill();
          },
        );
        box(inside, dark, k * 2.63, 3.09, 0.12, 2.54, 3.34, 0.22);
        box(inside, gold, k * 2.63, 3.09, 0.24, 2.49, 3.29, 0.04);
        panel(
          inside,
          new T.CanvasTexture(art),
          k * 2.63,
          3.09,
          0.27,
          2.42,
          3.22,
        );
      }
    }
  });
  box(inside, cream, 24, 7, 4, 64, 0.25, 10);
  for (let x = -6; x < 55; x += 3) {
    box(inside, gold, x, 6.76, 4, 0.1, 0.25, 9);
    box(
      inside,
      new T.MeshBasicMaterial({ color: 0xfff4da }),
      x + 1.5,
      6.85,
      4,
      2.75,
      0.05,
      6,
    );
  }
  // Batch the architectural meshes by surface to keep the gallery light on mobile.
  for (const g of [outside, inside])
    for (const mat of materials.values()) {
      const items = g.children.filter(
        (m): m is T.Mesh => m instanceof T.Mesh && m.material === mat,
      );
      if (items.length < 2) continue;
      const shapes = items.map((m) => {
        m.updateMatrix();
        m.removeFromParent();
        const geo = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
        geo.applyMatrix4(m.matrix);
        return geo;
      });
      const geo = mergeGeometries(shapes);
      mesh(g, geo, mat, 0, 0, 0);
      shapes.forEach((s) => s.dispose());
    }

  const visitors = Array.from({ length: 7 }, (_, i) => {
    const npc = curator(loader, i),
      base = i * 7.15 + 2;
    npc.root.scale.setScalar([0.94, 1.02, 0.99, 0.91, 1.06][i % 5]);
    inside.add(npc.root);
    const lane = [2.15, 8.4, 3.16, 7.8, 2.6, 8.6, 3][i];
    const left = i === 0 ? -3 : base - 5,
      right = base + 6;
    let direction = i % 2 ? -1 : 1,
      wait = 0,
      speed = 0;
    npc.root.position.set(i === 0 ? -2.9 : base, 0, lane);
    npc.root.rotation.y = (direction * Math.PI) / 2;
    return (dt: number, now: number) => {
      const p = npc.root.position;
      wait -= dt;
      const stop = direction > 0 ? right : left;
      const blocked =
        Math.abs(p.z - pos.z) < 0.58 &&
        (pos.x - p.x) * direction > 0 &&
        Math.abs(p.x - pos.x) < 1;
      const pace =
        wait > 0 || blocked
          ? 0
          : Math.min(0.89 + (i % 4) * 0.1, Math.abs(stop - p.x) * 3);
      speed = T.MathUtils.damp(speed, pace, 9, dt);
      const dx = Math.min(Math.abs(stop - p.x), speed * dt);
      p.x += direction * dx;
      if (Math.abs(p.x - stop) < 0.025) {
        direction *= -1;
        wait = 2.4 + i * 0.31;
        speed = 0;
      }
      const view = wait > 0.42 ? Math.PI : (direction * Math.PI) / 2;
      const delta = view - npc.root.rotation.y;
      npc.root.rotation.y +=
        Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-6 * dt));
      npc.root.visible = Math.abs(pos.x - p.x) < 21;
      if (npc.root.visible) npc.walk(dx, dt, now);
    };
  });

  const walkers = rooms.slice(1).map((_, idx) => {
    const i = idx + 1,
      npc = curator(loader, i + 8),
      p = npc.root.position;
    inside.add(npc.root);
    p.set(i * 12 + 2.7, 0, -9 - i);
    let dir = -1,
      wait = 0;
    return (dt: number, now: number) => {
      npc.root.visible =
        Math.abs(pos.x - p.x) < 10 && Math.abs(pos.z - p.z) < 28;
      if (!npc.root.visible) return;
      wait -= dt;
      const d = wait > 0 ? 0 : dt * (0.83 + i * 0.06);
      if (
        Math.abs(pos.x - p.x) < 0.68 &&
        Math.abs(pos.z - p.z) < 1.1 &&
        (pos.z - p.z) * dir > 0
      ) {
        npc.walk(0, dt, now);
        return;
      }
      p.z += dir * d;
      if (p.z < -depth(i) + 2 || p.z > -1.9) {
        dir *= -1;
        p.z = T.MathUtils.clamp(p.z, -depth(i) + 2, -1.9);
        wait = 1.9;
      }
      const a =
        (wait > 0.4 ? -Math.PI / 2 : dir > 0 ? 0 : Math.PI) -
        npc.root.rotation.y;
      npc.root.rotation.y +=
        Math.atan2(Math.sin(a), Math.cos(a)) * (1 - Math.exp(-dt * 5));
      npc.walk(d, dt, now);
    };
  });
  const host = curator(loader);
  scene.add(host.root);
  host.root.visible = false;
  const pos = new T.Vector3(0, 0, 12);
  const daylight = new HDRLoader().load("/kloppenheim_06-hdri.hdr", (map) => {
    map.mapping = T.EquirectangularReflectionMapping;
    scene.environment = map;
    scene.environmentIntensity = 0.35;
    if (!inside.visible) scene.background = map;
  });
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  const sun = new T.DirectionalLight(0xffe2b6, 3.45);
  scene.add(new T.HemisphereLight(0xf4f6ff, 0xffdbba, 1.08), sun, sun.target);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, {
    left: -13,
    right: 13,
    top: 13,
    bottom: -13,
    near: 0.2,
    far: 56,
  });
  sun.shadow.camera.updateProjectionMatrix();
  sun.shadow.normalBias = 0.023;
  scene.background = new T.Color("#97c9e6");
  scene.fog = new T.FogExp2("#ffecd8", 0.014);

  // A return wall and end walls keep the gallery enclosed when looking around.
  box(inside, stone, 24, 3.5, 12.5, 62, 7, 0.5);
  for (const x of [-6, 54]) box(inside, cream, x, 3.5, 6, 0.3, 7, 13);
  for (let x = -6; x <= 54; x += 3) {
    box(inside, dark, x, 3.5, 12.17, 2.83, 6, 0.24);
    box(
      inside,
      new T.MeshBasicMaterial({ color: 0xffe8c8 }),
      x,
      3.5,
      12,
      2.6,
      5.8,
      0.08,
    );
    for (const y of [1.6, 3.6, 5.6])
      box(inside, gold, x, y, 11.93, 2.65, 0.05, 0.08);
    box(inside, dark, x, 3.5, 11.92, 0.06, 5.8, 0.09);
    box(inside, cream, x, 6.98, 10, 3, 0.16, 4);
  }
  const spots = [-1, 1].map(() => {
    const l = new T.SpotLight(0xffe3bc, 52, 11, 0.62, 0.85);
    inside.add(l, l.target);
    return l;
  });
  let yaw = 0,
    pitch = 0.195,
    drag = false,
    px = 0,
    py = 0,
    stride = 0,
    motion = 0;
  const velocity = new T.Vector2(),
    desired = new T.Vector2(),
    zero = new T.Vector2();
  let travelSpeed = 0;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");

  function down(e: PointerEvent) {
    if (e.pointerType === "mouse" || paused) return;
    canvas.setPointerCapture(e.pointerId);
    drag = true;
    px = e.clientX;
    py = e.clientY;
  }
  function rotate(dx: number, dy: number, s: number) {
    if (paused || stage === 1) return;
    yaw -= dx * s;
    pitch = T.MathUtils.clamp(pitch - dy * s, -1.3, 1.3);
  }
  function mouse(e: MouseEvent) {
    if (document.pointerLockElement === canvas)
      rotate(e.movementX, e.movementY, 0.0021);
  }
  function look(e: PointerEvent) {
    if (!drag || e.pointerType === "mouse") return;
    rotate(e.clientX - px, e.clientY - py, 0.004);
    px = e.clientX;
    py = e.clientY;
  }
  function up() {
    drag = false;
  }
  document.addEventListener("mousemove", mouse);
  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", look);
  canvas.addEventListener("lostpointercapture", up);
  const keys = new Set<string>(),
    v = new T.Vector2();
  let stage = 0,
    paused = false,
    target: number | null = null,
    last = performance.now(),
    timer = 0,
    raf = 0,
    previous = "",
    wheel = 0,
    disposed = false;
  function size() {
    gl.setPixelRatio(Math.min(devicePixelRatio, 1.65));
    gl.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
  }
  function reset() {
    keys.clear();
    velocity.set(0, 0);
    travelSpeed = 0;
    v.set(0, 0);
    wheel = 0;
  }
  function key(e: KeyboardEvent) {
    if (paused || stage === 1) return;
    if (e.type === "keydown") {
      keys.add(e.code);
      if (
        [
          "KeyW",
          "KeyA",
          "KeyS",
          "KeyD",
          "ArrowUp",
          "ArrowDown",
          "ArrowLeft",
          "ArrowRight",
        ].includes(e.code)
      )
        target = null;
    } else keys.delete(e.code);
  }
  function scroll(e: WheelEvent) {
    if (paused || stage === 1) return;
    target = null;
    wheel = T.MathUtils.clamp(wheel + e.deltaY * 0.009, -7, 7);
  }
  function enter() {
    stage = 1;
    loading(true);
    reset();
    timer = window.setTimeout(() => {
      stage = 2;
      outside.visible = false;
      inside.visible = true;
      host.root.visible = true;
      host.root.position.set(1.65, 0, 1.22);
      yaw = 0;
      pitch = -0.04;
      velocity.set(0, 0);
      pos.set(0, 0, 6.75);
      sun.castShadow = false;
      sun.intensity = 0.82;
      scene.background = new T.Color(0xe8cfae);
      loading(false);
      reset();
    }, 1250);
  }
  function render(now: number) {
    const dt = Math.min(0.075, (now - last) / 1000);
    last = now;
    raf = requestAnimationFrame(render);
    if (stage === 1 || paused) return;
    if (stage === 2) {
      visitors.forEach((tick) => tick(dt, now));
      walkers.forEach((tick) => tick(dt, now));
    }
    const horizontal =
      Number(keys.has("KeyD") || keys.has("ArrowRight")) -
      Number(keys.has("KeyA") || keys.has("ArrowLeft")) +
      v.x;
    const forward =
      Number(keys.has("KeyW") || keys.has("ArrowUp")) -
      Number(keys.has("KeyS") || keys.has("ArrowDown")) -
      v.y;

    desired.set(horizontal, forward).clampLength(0, 1).rotateAround(zero, yaw);
    const maxSpeed =
      keys.has("ShiftLeft") || keys.has("ShiftRight") ? 3.65 : 2.06;
    velocity.lerp(
      desired.multiplyScalar(maxSpeed),
      1 - Math.exp(-dt * (desired.lengthSq() ? 8 : 12)),
    );
    const distanceLeft =
      target === null
        ? 0
        : stage === 0
          ? pos.z - 0.7
          : Math.hypot(target * 12 - pos.x, 6.75 - pos.z);
    travelSpeed = T.MathUtils.damp(
      travelSpeed,
      Math.min(stage ? 4.6 : 3.3, Math.sqrt(12 * Math.max(0, distanceLeft))),
      8,
      dt,
    );
    const step = dt,
      autoStep = Math.max(0.25, travelSpeed) * dt,
      oldX = pos.x,
      oldZ = pos.z;
    const approach = (a: number, b: number, d: number) =>
      a + T.MathUtils.clamp(b - a, -d, d);
    if (!stage) {
      pos.x =
        target === null
          ? T.MathUtils.clamp(pos.x + velocity.x * step, -1.52, 1.52)
          : approach(pos.x, 0, autoStep);
      pos.z =
        target === null
          ? T.MathUtils.clamp(
              pos.z - velocity.y * step - wheel * dt * 2,
              0.75,
              13,
            )
          : approach(pos.z, 0.7, autoStep);
      const angle = T.MathUtils.clamp((4 - pos.z) * 0.65, 0, 1.5);
      doors[0].rotation.y = -angle;
      doors[1].rotation.y = angle;
      if (pos.z < 1) {
        enter();
        return;
      }
    } else {
      const wing = Math.round(pos.x / 12);
      const limit =
        pos.z >= 1.25
          ? [-4.8, 52.8]
          : [
              wing * 12 - (pos.z < -1.35 ? 3.72 : 2.56),
              wing * 12 + (pos.z < -1.35 ? 3.72 : 2.56),
            ];
      pos.x = T.MathUtils.clamp(
        pos.x + velocity.x * dt + (pos.z > 1.25 ? wheel * dt * 2 : 0),
        limit[0],
        limit[1],
      );
      const corridor = Math.round(pos.x / 12);
      const aligned = corridor > 0 && Math.abs(pos.x - corridor * 12) < 2.56;
      const min = aligned || pos.z < -1.35 ? -depth(corridor) + 1.2 : 1.25;
      const max = !aligned && pos.z < -1.35 ? -1.38 : 10.8;
      pos.z = T.MathUtils.clamp(
        pos.z - velocity.y * dt - (pos.z <= 1.25 ? wheel * dt * 2 : 0),
        min,
        max,
      );
      const h = host.root.position,
        speed = Math.min(1.23, Math.max(0, 4.13 - h.z) * 3),
        dz = Math.min(4.13 - h.z, speed * dt);
      h.z += dz;
      h.x -= dz * 0.41;
      host.walk(Math.hypot(dz * 0.41, dz), dt, now);
      const angle = Math.atan2(pos.x - h.x, pos.z - h.z) - host.root.rotation.y;
      host.root.rotation.y +=
        Math.atan2(Math.sin(angle), Math.cos(angle)) * Math.min(1, dt * 6);
      if (pos.distanceTo(h) < 0.88) {
        const a = Math.atan2(pos.x - h.x, pos.z - h.z);
        pos.x = h.x + 0.88 * Math.sin(a);
        pos.z = h.z + 0.88 * Math.cos(a);
      }
      spots.forEach((l, i) => {
        const x = Math.round(pos.x / 12) * 12;
        if (pos.z < 0) {
          const z =
            -5 -
            bay * Math.max(0, Math.round((-pos.z - 5) / bay)) +
            (i ? 1.9 : -1.9);
          l.position.set(x - 2, 6.35, z);
          l.target.position.set(x - 5, 2.5, z);
        } else {
          l.position.set(x + (i ? 3 : -3), 6.63, 2.2);
          l.target.position.set(x + (i ? 3 : -3), 2.4, 0);
        }
      });
    }
    wheel *= Math.exp(-dt * 3.6);
    const dist = Math.hypot(pos.x - oldX, pos.z - oldZ);
    stride += dist * Math.min(4.15, 9.4 / Math.max(0.01, dist / dt));
    motion = T.MathUtils.damp(
      motion,
      reduced.matches ? 0 : Math.min(1, dist / dt / 1.9),
      9,
      dt,
    );
    camera.position.set(
      pos.x + 0.014 * motion * Math.sin(stride),
      1.62 + 0.015 * motion * Math.cos(stride * 2),
      pos.z,
    );
    camera.rotation.set(
      pitch + 0.0025 * motion * Math.sin(stride * 2),
      yaw,
      0.002 * motion * Math.sin(stride),
      "YXZ",
    );
    camera.fov = camera.aspect < 0.95 ? 88 : 68;
    camera.updateProjectionMatrix();
    sun.position.set(pos.x - 9, 15, 17);
    sun.target.position.set(pos.x, 0, 3);

    const area = stage ? Math.round(pos.x / 12) : -1;
    const index =
      area > 0 && pos.z < -0.72
        ? T.MathUtils.clamp(
            Math.round((-pos.z - 5) / bay),
            0,
            collections[area].length - 1,
          )
        : -1;
    const near =
      area === 0 ? pos.distanceTo(host.root.position) < 3.05 : index >= 0;
    const state = [area, index, near].join("/");
    if (previous !== state) {
      previous = state;
      notify(area, near, index);
    }
    exhibits.forEach((walls, i) =>
      walls.forEach((w, k) => {
        w.visible =
          Math.abs(pos.x - i * 12) < 13 && Math.abs(pos.z + 5 + k * bay) < 28;
      }),
    );
    if (!disposed) gl.render(scene, camera);
  }
  size();
  addEventListener("resize", size);
  addEventListener("keydown", key);
  addEventListener("keyup", key);
  addEventListener("blur", reset);
  canvas.addEventListener("wheel", scroll);
  raf = requestAnimationFrame(render);
  return {
    go(i: number, index = 0) {
      reset();
      if (!stage) {
        target = 0;
        yaw = 0;
        pitch = 0.1;
        return;
      }
      if (stage !== 2) return;
      target = null;
      const inHall = i > 0 && index >= 0;
      pos.set(
        i * 12 + (inHall ? (camera.aspect < 0.95 ? 1.85 : 1.25) : 0),
        0,
        inHall ? -5 - index * bay : 6.75,
      );
      previous = "";
      notify(i, inHall || i === 0, inHall ? index : -1);
      yaw = inHall ? Math.PI / 2 : 0;
      pitch = i === 0 ? -0.04 : inHall ? 0.21 : 0.22;
      motion = 0;
      wheel = 0;
      canvas.animate([{ opacity: 0.1 }, { opacity: 1 }], {
        duration: reduced.matches ? 0 : 370,
      });
    },
    stick(x: number, y: number) {
      target = null;
      v.set(x, y);
    },
    pause(b: boolean) {
      if (paused === b) return;
      paused = b;
      reset();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      removeEventListener("resize", size);
      removeEventListener("keydown", key);
      removeEventListener("keyup", key);
      removeEventListener("blur", reset);
      canvas.removeEventListener("wheel", scroll);
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          o.material.map?.dispose();
          o.material.dispose();
        }
      });
      sun.shadow.dispose();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", look);
      canvas.removeEventListener("lostpointercapture", up);
      document.removeEventListener("mousemove", mouse);
      daylight.dispose();
      surfaces.forEach((m) => m.normalMap.dispose());
      gl.dispose();
    },
  };
}
