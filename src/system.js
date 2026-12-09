// Accumulated Pressure: one fixed composition, measured in millimetres.
export function draw(pen, p, chance, page) {
  // Each presence is a small group of geometric parts: head, body and legs.
  const figures = [
    [ // Anxiety: a tilted head and an uneven, tense stance.
      [[91,105],[100,101],[108,106],[107,116],[98,120],[90,114]],
      [[96,120],[107,118],[118,130],[113,147],[101,150],[92,139]],
      [[101,149],[108,148],[105,172],[98,176],[96,171]],
      [[109,148],[114,145],[122,165],[120,172],[115,169]]
    ],
    [ // Stress: the shoulders and body are compressed together.
      [[351,174],[360,171],[369,174],[370,183],[363,188],[353,186]],
      [[348,188],[360,185],[372,188],[377,198],[372,208],[348,208],[343,199]],
      [[349,208],[360,208],[357,225],[347,228],[343,225]],
      [[362,208],[372,208],[378,224],[374,228],[364,225]]
    ],
    [ // Depression: a lowered head and a compact, withdrawn seated form.
      [[425,307],[433,305],[440,310],[440,318],[434,322],[426,319]],
      [[426,321],[438,321],[448,333],[450,346],[438,351],[423,345],[418,334]],
      [[438,348],[450,345],[462,354],[462,359],[446,359],[433,354]],
      [[423,344],[434,350],[438,360],[432,365],[421,356],[417,350]]
    ]
  ];
  const parts = figures.flat();

  function inside(x, y, polygon) {
    let hit = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[i], b = polygon[j];
      if ((a[1] > y) !== (b[1] > y) &&
          x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) hit = !hit;
    }
    return hit;
  }

  // Find exact crossings so that environmental marks stop at figure edges.
  function crossings(a, b, polygon) {
    const result = [];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    for (let i = 0; i < polygon.length; i++) {
      const c = polygon[i], d = polygon[(i + 1) % polygon.length];
      const ex = d[0] - c[0], ey = d[1] - c[1];
      const denominator = dx * ey - dy * ex;
      if (Math.abs(denominator) < 0.000001) continue;
      const t = ((c[0] - a[0]) * ey - (c[1] - a[1]) * ex) / denominator;
      const u = ((c[0] - a[0]) * dy - (c[1] - a[1]) * dx) / denominator;
      if (t > 0 && t < 1 && u >= 0 && u <= 1) result.push(t);
    }
    return result;
  }

  function outsideFigures(a, b) {
    const cuts = [0, 1];
    for (const polygon of parts) cuts.push(...crossings(a, b, polygon));
    cuts.sort((x, y) => x - y);
    for (let i = 0; i < cuts.length - 1; i++) {
      const t0 = cuts[i], t1 = cuts[i + 1], mid = (t0 + t1) / 2;
      const x = a[0] + (b[0] - a[0]) * mid;
      const y = a[1] + (b[1] - a[1]) * mid;
      if (!parts.some(polygon => inside(x, y, polygon))) {
        pen.line(a[0] + (b[0] - a[0]) * t0, a[1] + (b[1] - a[1]) * t0,
          a[0] + (b[0] - a[0]) * t1, a[1] + (b[1] - a[1]) * t1);
      }
    }
  }

  // All rings share one centre. Spacing and interruptions build pressure
  // without bending the field into a sense of motion.
  const cx = 205, cy = 135;
  let radius = 52, ring = 0;
  // The centre is crossed by the same repeated strokes rather than framed
  // as an empty hole. They are part of the surrounding field.
  pen.layer("blue-grey").stroke("#50515a").weight(1.25);
  for (let y = 94; y <= 177; y += 5.2) {
    const row = Math.round((y - 94) / 5.2);
    const left = 145 + [0, 14, 7, 20, 5][row % 5];
    outsideFigures([left, y], [252 - [0, 9, 3, 16][row % 4], y]);
  }
  while (radius < 540) {
    // Different bands carry longer related marks, roughly three to eight
    // times the earlier short units, without changing the paper size.
    const sizes = [45, 75, 90, 120, 75, 45, 120, 90];
    const markSize = sizes[Math.floor(ring / 5) % sizes.length];
    const count = Math.max(3, Math.round(2 * Math.PI * radius / markSize));
    const step = 2 * Math.PI / count;
    function point(angle, offset = 0) {
      // Rounded geometric corners give the formation quieter, flatter sides.
      // Every band still uses the same off-centre origin.
      const c = Math.cos(angle), s = Math.sin(angle);
      const scale = Math.pow(Math.abs(c) ** 4.3 + Math.abs(s) ** 4.3, -1 / 4.3);
      const r = radius + offset;
      return [cx + r * c * scale, cy + r * s * scale];
    }
    for (let i = 0; i < count; i++) {
      // Each row almost aligns with its neighbours, then quietly slips.
      const offsets = [0.06, 0.08, 0.11, 0.10, 0.17, 0.13, 0.16];
      const start = (i + offsets[ring % offsets.length] + 0.17 * Math.floor(ring / 6)) * step;
      const angle = start + step * 0.45;
      // Adjacent sections drift between muted tones, so some marks recede.
      const fade = Math.sin(angle + 0.5) + 0.45 * Math.cos(radius * 0.018);
      const pale = fade > 0.65;
      pen.layer(pale ? "faded-violet" : "blue-grey")
        .stroke(pale ? "#92909a" : "#55545e").weight(pale ? 1.05 : 1.35);
      // Each band interrupts the rings at a different angle. Some openings
      // overlap the next band; others stop, forcing the eye to turn.
      function angularDistance(a, b) {
        return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));
      }
      const band = Math.floor((radius - 25) / 42);
      const openings = [2.9, 1.8, 0.75, 2.2, 3.5, 4.65, 3.3, 1.95, 0.7, 2.1, 3.55, 4.8, 3.1];
      const opposite = [5.5, 4.3, 5.65, 4.8, 0.45, 5.8, 0.65, 5.15, 4.0, 5.35, 0.35, 1.25, 5.5];
      const shift = 0.10 * Math.sin(radius * 0.026);
      const openingA = angularDistance(angle, openings[band] + shift) < 0.14 + 0.05 * Math.sin(radius * 0.018);
      const openingB = radius > 95 && angularDistance(angle, opposite[band] - shift) < 0.12 + 0.04 * Math.cos(radius * 0.023);
      // Interrupt groups of neighbouring arcs in different places. The
      // remaining repeated bands have room between them and no sharp turns.
      const group = Math.floor(ring / 6);
      const interval = Math.sin(angle * 2 + group * 0.73) + 0.25 * Math.cos(angle - group * 0.41);
      const bandBreak = interval > 0.62 && group % 3 !== 0;
      if (openingA || openingB || bandBreak) continue;
      // Interrupted arcs repeat across the field with subtle changes in length.
      const lengths = [0.76, 0.78, 0.75, 0.79, 0.73, 0.77, 0.76];
      const length = lengths[(i + ring * 3) % lengths.length];
      const end = start + step * length;
      // Short connected sections retain the curvature of each elongated mark.
      for (let s = 0; s < 16; s++) {
        const a = point(start + (end - start) * s / 16);
        const b = point(start + (end - start) * (s + 1) / 16);
        if (Math.max(a[0], b[0]) < -2 || Math.min(a[0], b[0]) > page.width + 2 ||
            Math.max(a[1], b[1]) < -2 || Math.min(a[1], b[1]) > page.height + 2) continue;
        outsideFigures(a, b);
      }
    }
    // Broad bands alternate between closely packed and more open rings.
    radius += 4.1 + (ring % 9 === 8 ? 1.5 : 0) + (ring % 11 === 5 ? 0.35 : 0);
    ring++;
  }

  // Three circular presences express different states at different scales.
  // The original figure boundaries above remain solely to preserve the field.
  pen.layer("presences").fill("none").stroke("#56515e").weight(1.1);

  // Anxiety: a broken contour with soft, uneven bulges and indentations.
  pen.path("M 82 147 C 75 133 82 118 99 114 C 115 109 128 118 132 128");
  pen.path("M 128 125 C 139 136 137 150 126 160 C 117 168 102 167 92 160");
  pen.path("M 90 156 C 78 152 75 139 81 129 C 88 117 100 113 110 116");
  pen.path("M 104 112 C 118 111 131 121 133 134 M 131 145 C 128 158 114 166 102 164");

  // Stress: a faint circular trace holds the memory of a less compressed form.
  pen.stroke("#a5a0a8").weight(0.7);
  pen.circle(519, 171, 29);
  pen.stroke("#56515e").weight(1.1);
  pen.path("M 499 158 C 505 148 517 147 526 151 C 522 155 517 159 516 166");
  pen.path("M 528 151 C 538 156 542 165 539 175 C 534 172 529 171 524 173");
  pen.path("M 539 178 C 535 189 524 195 513 192 C 517 186 518 181 516 177");
  pen.path("M 510 191 C 500 188 494 179 495 168 C 501 170 506 172 511 170");

  // Depression: several broken outer contours surround a vacant centre.
  pen.stroke("#625e69").weight(1.15);
  pen.path("M 407 338 C 405 320 418 307 438 309 C 457 307 472 316 476 333");
  pen.path("M 478 341 C 477 358 462 370 445 371 C 426 373 411 363 407 350");
  pen.path("M 411 333 C 414 319 425 313 440 314 C 455 312 466 320 470 331");
  pen.path("M 472 342 C 469 355 458 364 444 365 C 430 367 418 360 414 349");
  pen.path("M 403 336 C 402 315 417 302 438 304 C 458 302 476 313 480 329");
  pen.path("M 481 343 C 478 363 463 375 444 376 C 425 378 408 367 403 351");
  pen.path("M 418 332 C 422 322 430 318 441 319 C 452 317 461 323 465 333");
  pen.path("M 466 343 C 463 353 455 359 444 360 C 433 362 424 355 421 348");
}
