import * as T from "three";

// Each ring describes the silhouette in portrait pixels and its depth in 3D.
type Ring = [number, number, number, number, number?, number?];
export function curator(loader: T.TextureLoader, visitor = -1) {
  const root = new T.Group(),
    hip = new T.Group(),
    chest = new T.Group();
  root.add(hip);
  hip.add(chest);
  const portrait =
    visitor < 0 ? loader.load("/abu-bakar-portrait.png") : new T.Texture();
  portrait.colorSpace = T.SRGBColorSpace;
  portrait.anisotropy = 8;
  const cloth = new T.MeshStandardMaterial({
    map: portrait,
    roughness: 0.94,
    side: T.DoubleSide,
    emissiveMap: portrait,
    emissive: 0xffffff,
    emissiveIntensity: 0.26,
  });
  const scale = 1.79 / 1395;
  hip.scale.setScalar(scale);
  function part(parent: T.Group, x: number, y: number, z = 0) {
    const g = new T.Group();
    g.position.set(x, y, z);
    parent.add(g);
    return g;
  }
  function form(
    g: T.Group,
    origin: number,
    rows: Ring[],
    back: string,
    face = false,
  ) {
    const p: number[] = [],
      uv: number[] = [],
      ind: number[] = [],
      N = visitor < 0 ? 48 : 14;
    const geo = new T.BufferGeometry();
    for (let side = 0; side < 2; side++) {
      const start = ind.length,
        base = p.length / 3;
      rows.forEach(([y, l, r, d, c = 0, z = 0], j) => {
        for (let i = 0; i <= N; i++) {
          const angle = (i / N - 0.5 + side) * Math.PI,
            cos = Math.cos(angle),
            sin = Math.sin(angle);
          const x = (r - l) * 0.5 * sin;
          let depth = d * cos;
          if (face && cos > 0)
            depth += 17 * Math.exp(-((x / 15) ** 2) - ((y - 233) / 18) ** 2);
          p.push(x + c, origin - y, z + depth);
          // Sample the uninterrupted fabric on the straight sleeve across both forearms.
          const sleeve = back === "#363529";
          const u = sleeve ? 395 + x * 0.55 : (l + r) * 0.5 + x;
          uv.push(u / 1024, 1 - y / 1536);
          const k = base + j * (N + 1) + i;
          if (i && j) ind.push(k - N - 2, k - 1, k, k - N - 2, k, k - N - 1);
        }
      });
      geo.addGroup(start, ind.length - start, side);
    }
    geo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(ind);
    geo.computeVertexNormals();

    if (visitor >= 0) {
      const skin = ["#b57853", "#77452e", "#cc9676", "#955739"][visitor % 4];
      const color =
        face || back === "#a8694c" || back === "#bd805b"
          ? skin
          : back.startsWith("#2")
            ? ["#292539", "#463f39", "#253e54"][visitor % 3]
            : back === "#f1ebe0"
              ? back
              : [
                  "#91502d",
                  "#275c68",
                  "#6d3547",
                  "#b69967",
                  "#33423d",
                  "#514f72",
                ][visitor % 6];
      const outfit = new T.MeshStandardMaterial({ color, side: T.DoubleSide });
      g.add(new T.Mesh(geo, outfit));
      if (face) {
        const hair = ["#301e19", "#231a18", "#56382a", "#302926"][visitor % 4];
        function feature(
          color: string,
          x: number,
          y: number,
          z: number,
          w: number,
          h: number,
          d: number,
        ) {
          const m = new T.Mesh(
            new T.SphereGeometry(1, 12, 8),
            new T.MeshStandardMaterial({ color }),
          );
          m.scale.set(w, h, d);
          m.position.set(x, y, z);
          g.add(m);
        }
        feature(hair, 0, 163, -16, 80, 58, 100);
        feature(hair, 0, 118, -51, 78, 79, 65);
        if (visitor % 2)
          feature(hair, 0, 108, -99, 51, visitor % 3 ? 99 : 52, 57);
        for (const sign of [-1, 1]) {
          feature(skin, sign * 70, 91, 0, 11, 23, 12);
          feature(hair, sign * 30, 96, 85, 6, 4, 4);
          feature(hair, sign * 30, 109, 85, 17, 3, 5);
        }
        feature("#753c36", 0, 44, 81, 14, 2, 4);
      }
      return;
    }
    const m = new T.Mesh(geo, [
      cloth,
      new T.MeshStandardMaterial({ color: back, side: T.DoubleSide }),
    ]);
    m.castShadow = true;
    g.add(m);
  }
  const head = part(chest, 0, 815 - 308, 6);
  form(
    head,
    308,
    [
      [97, 534, 538, 3],
      [103, 508, 563, 38],
      [115, 492, 581, 58],
      [135, 476, 595, 76],
      [156, 467, 604, 87],
      [183, 464, 606, 92],
      [206, 465, 606, 94],
      [223, 466, 605, 92],
      [238, 469, 602, 90],
      [257, 477, 595, 86],
      [278, 488, 584, 73],
      [295, 504, 569, 54],
      [306, 521, 552, 30],
      [309, 534, 538, 3],
    ],
    "#251e1c",
    true,
  );
  form(
    chest,
    815,
    [
      [255, 504, 565, 41],
      [322, 494, 575, 51],
      [384, 483, 595, 64],
    ],
    "#a8694c",
  );
  form(
    chest,
    815,
    [
      [307, 495, 580, 58],
      [325, 493, 601, 82],
      [353, 478, 622, 99],
      [390, 420, 654, 117],
      [440, 390, 680, 123],
      [534, 407, 666, 110],
      [647, 415, 656, 107],
      [715, 425, 652, 110],
      [765, 427, 650, 112],
      [789, 427, 651, 103],
      [813, 431, 647, 81],
      [822, 441, 646, 46],
    ],
    "#333124",
  );
  const limbs = [-1, 1].map((s) => {
    const left = s < 0;
    const arm = part(chest, s * 137, 408, 0),
      elbow = part(arm, s * 39, -193, 0);
    const leg = part(hip, s * 75, 0),
      knee = part(leg, 0, -305, 0),
      foot = part(knee, 0, -282, 0);
    form(
      arm,
      407,
      left
        ? [
            [371, 642, 676, 26, 17],
            [399, 641, 692, 46, 12],
            [440, 645, 711, 55, -3],
            [514, 659, 733, 51, -22],
            [594, 684, 764, 48, -39],
            [622, 682, 759, 43, -39],
          ]
        : [
            [368, 647, 673, 14, 22],
            [393, 644, 694, 41, 15],
            [440, 643, 719, 53, 4],
            [509, 654, 751, 52, 20],
            [574, 680, 776, 50, 36],
            [622, 685, 773, 46, 39],
          ],
      "#353325",
    );
    form(
      elbow,
      600,
      left
        ? [
            [575, 685, 764, 43],
            [615, 682, 757, 47],
            [656, 679, 746, 50],
            [704, 364, 421, 43],
            [780, 362, 421, 39],
            [793, 371, 418, 35],
            [835, 371, 420, 34],
          ]
        : [
            [580, 686, 766, 45],
            [628, 683, 765, 48],
            [683, 666, 737, 44],
            [725, 369, 421, 41],
            [793, 370, 423, 38],
            [835, 372, 420, 34],
          ],
      "#363529",
    );
    form(
      elbow,
      600,
      [
        [826, 380, 410, 25],
        [856, 371, 426, 30],
        [890, 375, 425, 25],
        [916, 387, 422, 16],
        [925, 403, 419, 7],
      ],
      "#bd805b",
    );
    form(
      leg,
      815,
      left
        ? [
            [752, 440, 547, 78],
            [805, 427, 554, 103],
            [862, 436, 563, 99],
            [951, 420, 545, 90],
            [1065, 404, 512, 71],
            [1140, 404, 509, 68],
            [1163, 408, 506, 60],
          ]
        : [
            [752, 553, 645, 74],
            [805, 552, 653, 104],
            [864, 553, 674, 100],
            [954, 557, 668, 87],
            [1062, 568, 664, 74],
            [1144, 565, 671, 67],
            [1160, 570, 669, 62],
          ],
      "#211f1d",
    );
    form(
      knee,
      1120,
      left
        ? [
            [1090, 410, 509, 65],
            [1130, 405, 508, 71],
            [1220, 388, 502, 68],
            [1330, 368, 480, 64],
            [1374, 365, 472, 74],
            [1402, 389, 470, 62],
          ]
        : [
            [1090, 567, 662, 65],
            [1130, 564, 670, 70],
            [1230, 562, 668, 68],
            [1330, 549, 651, 67],
            [1364, 551, 649, 70],
            [1382, 565, 634, 60],
          ],
      "#23211e",
    );
    form(
      foot,
      1402,
      [
        [1360, 570, 632, 54, 0, 2],
        [1388, 559, 644, 74, 0, 15],
        [1425, 556, 651, 101, 0, 41],
        [1446, 556, 653, 107, 0, 46],
        [1461, 559, 649, 104, 0, 46],
        [1464, 569, 638, 90, 0, 46],
      ],
      "#f1ebe0",
    );
    return { arm, elbow, leg, knee, foot, s };
  });
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const c = canvas.getContext("2d")!,
    rad = c.createRadialGradient(64, 64, 2, 64, 64, 64);
  rad.addColorStop(0, "#1e0e05ac");
  rad.addColorStop(1, "#1e0e0500");
  c.fillStyle = rad;
  c.fillRect(0, 0, 128, 128);
  const shadow = new T.Mesh(
    new T.PlaneGeometry(1.1, 0.7),
    new T.MeshBasicMaterial({
      map: new T.CanvasTexture(canvas),
      transparent: true,
      depthWrite: false,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.049;
  root.add(shadow);
  let phase = visitor < 0 ? 0 : visitor * 1.83,
    weight = 0;
  return {
    root,
    walk(distance: number, dt: number, now: number) {
      phase += (distance * 2 * Math.PI) / 1.22;
      weight = T.MathUtils.damp(weight, Math.min(1, distance / dt), 12, dt);
      const sway = Math.sin(phase) * weight;
      hip.position.set(
        0.026 * sway,
        0.048 + 649 * scale - 0.034 * weight * Math.cos(phase) ** 2,
        0,
      );
      hip.rotation.y = 0.075 * sway;
      chest.rotation.y = -0.145 * sway;
      chest.rotation.z = 0.026 * sway;
      chest.position.y = 2 * Math.sin(now * 0.002);
      head.rotation.y = 0.1 * sway;
      head.rotation.x = 0.025 * Math.sin(now * 0.0023);
      limbs.forEach(({ arm, leg, knee, foot, elbow, s }) => {
        const a = phase + (s === 1 ? Math.PI : 0),
          bend = weight * (0.08 + 0.88 * Math.max(0, Math.sin(a + 0.39)) ** 2);
        leg.rotation.x = weight * 0.39 * Math.cos(a) - bend * 0.48;
        knee.rotation.x = bend;
        foot.rotation.x = -leg.rotation.x - bend + 0.23 * weight * Math.sin(a);
        arm.rotation.x = -0.24 * Math.cos(a - 0.17) * weight + 0.015;
        elbow.rotation.x = -0.145 - weight * 0.13 * (1 + Math.cos(a));
      });
    },
  };
}
