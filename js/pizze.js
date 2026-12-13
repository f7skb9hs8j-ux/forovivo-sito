/* Foro Vivo · il pizzaiolo digitale
   Disegna ogni pizza vista dall'alto, con i suoi ingredienti veri.
   disegnaPizzaFV(ctx, lato, ricetta, seme) → ricetta = { base, ingr: [...] }
   base: "rossa" (pomodoro), "bianca" (fior di latte fuso), "olio" (impasto e olio). */
(function () {
  const RICETTE = {
    // La Margherita è la regina: sempre prima, ovunque.
    "Regina Margherita": { base: "rossa", ingr: ["fior", "parmigiano", "basilico", "olio"] },
    "Prosciutto superior": { base: "bianca", ingr: ["fior", "cottoGrande", "cremaPistacchio", "granellaPistacchio", "olio"] },
    "Marinara": { base: "rossa", ingr: ["aglio", "origano", "olio"] },
    "Diavoletta": { base: "rossa", ingr: ["fior", "ventricina", "peperoncino", "basilico"] },
    "Capricciosa 2.0": { base: "rossa", ingr: ["fior", "polpaDatterino", "cotto", "carciofi", "funghi", "oliveNere", "basilico"] },
    "Quattro formaggi + 1": { base: "bianca", ingr: ["provola", "blu", "ricotta", "parmigiano", "taralli", "timo"] },
    "Pistacchio & Love": { base: "bianca", ingr: ["mortadella", "stracciata", "cremaPistacchio", "granellaPistacchio"] },
    "Batocchio": { base: "rossa", ingr: ["provola", "cicoli", "ricotta", "parmigiano", "pepe", "basilico"] },
    "Orto Evergreen": { base: "bianca", ingr: ["melanzane", "zucchine", "crusco", "oliveNere"] },
    "Tricolore": { base: "olio", ingr: ["rucola", "crudo", "datterini", "scaglie"] }
  };

  function disegnaPizzaFV(g, N, ric, seme0) {
    let seme = seme0 || 7;
    const rnd = () => (seme = (seme * 16807) % 2147483647) / 2147483647;
    const C = N / 2, s = N / 1000;
    const P = (r, a) => [C + Math.cos(a) * r * s, C + Math.sin(a) * r * s];
    const dentro = (max) => { const a = rnd() * 6.283, r = Math.sqrt(rnd()) * max; return [...P(r, a), a]; };
    const macchia = (x, y, R, irr, fill) => { const n = 9, q = []; for (let j = 0; j < n; j++) { const b = j / n * 6.283 + rnd() * .3, rr = R * (1 - irr / 2 + rnd() * irr); q.push([x + Math.cos(b) * rr, y + Math.sin(b) * rr]); } g.beginPath(); const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let st = m(q[n - 1], q[0]); g.moveTo(st[0], st[1]); for (let j = 0; j < n; j++) { const nx = m(q[j], q[(j + 1) % n]); g.quadraticCurveTo(q[j][0], q[j][1], nx[0], nx[1]); } g.closePath(); g.fillStyle = fill; g.fill(); };
    const bordo = (r, v, n) => { g.beginPath(); for (let i = 0; i <= n; i++) { const a = i / n * 6.283, rr = r * s * (1 + Math.sin(a * 5 + 1) * v * .5 + Math.sin(a * 13) * v * .3 + (rnd() - .5) * v * .4); g.lineTo(C + Math.cos(a) * rr, C + Math.sin(a) * rr); } g.closePath(); };

    // ombra e cornicione
    g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 40 * s; g.shadowOffsetY = 14 * s;
    bordo(488, .03, 90); g.fillStyle = "#c98a46"; g.fill(); g.restore();
    let gr = g.createRadialGradient(C, C, 330 * s, C, C, 495 * s);
    gr.addColorStop(0, "#d99a4e"); gr.addColorStop(.5, "#efc78c"); gr.addColorStop(.82, "#dca562"); gr.addColorStop(1, "#97602e");
    bordo(488, .03, 90); g.fillStyle = gr; g.fill();
    for (let i = 0; i < 150; i++) { const [x, y, a] = (() => { const a = rnd() * 6.28, r = 392 + rnd() * 92; return [...P(r, a), a]; })(); const k = (4 + rnd() * 16) * s; g.fillStyle = `rgba(${40 + rnd() * 30 | 0},${22 + rnd() * 15 | 0},12,${.4 + rnd() * .5})`; g.beginPath(); g.ellipse(x, y, k, k * (.5 + rnd() * .5), a, 0, 6.28); g.fill(); }
    for (let i = 0; i < 70; i++) { const a = rnd() * 6.28, r = 380 + rnd() * 95, [x, y] = P(r, a), k = (10 + rnd() * 26) * s; g.fillStyle = `rgba(255,230,180,${.1 + rnd() * .14})`; g.beginPath(); g.ellipse(x, y, k, k * .45, a + 1.57, 0, 6.28); g.fill(); }

    // base
    bordo(378, .05, 70);
    if (ric.base === "rossa") {
      gr = g.createRadialGradient(C - 60 * s, C - 60 * s, 40 * s, C, C, 380 * s); gr.addColorStop(0, "#d8432a"); gr.addColorStop(.7, "#b9301d"); gr.addColorStop(1, "#8f2414"); g.fillStyle = gr; g.fill();
      for (let i = 0; i < 260; i++) { const [x, y] = dentro(360); g.fillStyle = rnd() < .5 ? "rgba(120,20,10,.25)" : "rgba(240,110,60,.18)"; g.beginPath(); g.arc(x, y, (2 + rnd() * 7) * s, 0, 6.28); g.fill(); }
    } else if (ric.base === "bianca") {
      gr = g.createRadialGradient(C - 50 * s, C - 60 * s, 30 * s, C, C, 380 * s); gr.addColorStop(0, "#fff9ec"); gr.addColorStop(.75, "#f3e6cb"); gr.addColorStop(1, "#dcc095"); g.fillStyle = gr; g.fill();
      for (let i = 0; i < 70; i++) { const [x, y] = dentro(350); macchia(x, y, (8 + rnd() * 26) * s, .6, `rgba(${200 + rnd() * 30 | 0},${140 + rnd() * 30 | 0},70,${.18 + rnd() * .22})`); }
      for (let i = 0; i < 50; i++) { const [x, y] = dentro(340); macchia(x, y, (14 + rnd() * 30) * s, .5, "rgba(255,255,250,.55)"); }
    } else {
      gr = g.createRadialGradient(C, C, 20 * s, C, C, 380 * s); gr.addColorStop(0, "#f0cf98"); gr.addColorStop(1, "#d9a865"); g.fillStyle = gr; g.fill();
      for (let i = 0; i < 90; i++) { const [x, y] = dentro(350); macchia(x, y, (6 + rnd() * 18) * s, .6, `rgba(170,105,45,${.15 + rnd() * .2})`); }
    }

    const fette = (n, colore, bordoC, grasso, larg, lungo = 1) => {
      for (let i = 0; i < n; i++) {
        const [cx, cy] = dentro(230), a = rnd() * 6.28, L = (150 + rnd() * 70) * s * lungo, W = larg * s * (.8 + rnd() * .4);
        const pts = []; for (let k = 0; k <= 16; k++) { const t = k / 16 - .5; pts.push([t * L, Math.sin(t * 9 + rnd() * .4) * W * .35]); }
        g.save(); g.translate(cx, cy); g.rotate(a);
        g.beginPath(); pts.forEach(([x, y], k) => { const w = W * (.5 + .5 * Math.sin(Math.PI * k / 16)); k ? g.lineTo(x, y - w / 2) : g.moveTo(x, y - w / 2); });
        for (let k = 16; k >= 0; k--) { const [x, y] = pts[k], w = W * (.5 + .5 * Math.sin(Math.PI * k / 16)); g.lineTo(x, y + w / 2); } g.closePath();
        const lg = g.createLinearGradient(0, -W / 2, 0, W / 2); lg.addColorStop(0, bordoC); lg.addColorStop(.18, colore[0]); lg.addColorStop(.6, colore[1]); lg.addColorStop(.9, grasso || colore[1]); lg.addColorStop(1, grasso || bordoC);
        g.fillStyle = lg; g.shadowColor = "rgba(60,20,10,.35)"; g.shadowBlur = 10 * s; g.shadowOffsetY = 4 * s; g.fill(); g.shadowColor = "transparent";
        g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 2 * s; g.beginPath(); pts.forEach(([x, y], k) => k ? g.lineTo(x, y - W * .12) : g.moveTo(x, y - W * .12)); g.stroke();
        g.restore();
      }
    };
    const tondi = (n, R, max, fn) => { for (let i = 0; i < n; i++) { const [x, y, a] = dentro(max); fn(x, y, R * s * (.85 + rnd() * .3), a); } };
    const briciole = (n, max, cols, dim) => { for (let i = 0; i < n; i++) { const [x, y] = dentro(max); const k = dim * s * (.5 + rnd()); g.fillStyle = cols[(rnd() * cols.length) | 0]; g.beginPath(); for (let j = 0; j < 5; j++) { const b = j / 5 * 6.28 + rnd(); g.lineTo(x + Math.cos(b) * k, y + Math.sin(b) * k); } g.fill(); } };
    const foglia = (x, y, L, a, c1, c2) => { g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -L * .75, L, 0); g.quadraticCurveTo(0, L * .75, -L, 0); const lg = g.createLinearGradient(0, -L * .6, 0, L * .6); lg.addColorStop(0, c1); lg.addColorStop(1, c2); g.fillStyle = lg; g.fill(); g.strokeStyle = "rgba(220,255,200,.45)"; g.lineWidth = 1.6 * s; g.beginPath(); g.moveTo(-L * .8, 0); g.lineTo(L * .85, 0); g.stroke(); g.restore(); };

    const INGR = {
      fior: () => { for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + rnd() * .4, r = i < 2 ? rnd() * 90 : 140 + rnd() * 150, [x, y] = P(r, a), R = (55 + rnd() * 45) * s; const mg = g.createRadialGradient(x - R * .3, y - R * .3, 2, x, y, R * 1.1); mg.addColorStop(0, "#fffdf6"); mg.addColorStop(.7, "#f4ecdc"); mg.addColorStop(1, "#e3cfa9"); macchia(x, y, R, .45, mg); if (rnd() < .5) macchia(x + R * .2, y + R * .1, R * .2, .4, "rgba(170,100,40,.3)"); } },
      stracciata: () => { for (let i = 0; i < 6; i++) { const [x, y] = dentro(250), R = (80 + rnd() * 50) * s; macchia(x, y, R, .7, "rgba(255,253,246,.96)"); macchia(x + 10 * s, y - 8 * s, R * .6, .6, "rgba(255,255,255,.9)"); for (let k = 0; k < 8; k++) { g.strokeStyle = "rgba(255,252,242,.8)"; g.lineWidth = 4 * s; g.beginPath(); g.moveTo(x, y); const b = rnd() * 6.28; g.quadraticCurveTo(x + Math.cos(b) * R, y + Math.sin(b) * R * .5, x + Math.cos(b) * R * 1.3, y + Math.sin(b) * R * 1.3); g.stroke(); } } },
      ricotta: () => tondi(9, 34, 320, (x, y, R) => { macchia(x, y, R, .5, "#fbf8f1"); for (let k = 0; k < 6; k++) macchia(x + (rnd() - .5) * R, y + (rnd() - .5) * R, R * .25, .5, "rgba(230,225,212,.8)"); }),
      provola: () => tondi(9, 50, 320, (x, y, R) => { macchia(x, y, R * 1.08, .45, "#b77a3a"); macchia(x, y, R, .45, "#f5e2b3"); }),
      blu: () => tondi(7, 42, 320, (x, y, R) => { macchia(x, y, R, .45, "#f7f2e6"); for (let k = 0; k < 7; k++) { g.fillStyle = "rgba(70,95,110,.7)"; g.beginPath(); g.arc(x + (rnd() - .5) * R * 1.2, y + (rnd() - .5) * R * 1.2, (2 + rnd() * 4) * s, 0, 6.28); g.fill(); } }),
      parmigiano: () => briciole(180, 350, ["#f6e7b8", "#efdca0", "#fff3cf"], 4),
      scaglie: () => { for (let i = 0; i < 22; i++) { const [x, y, a] = dentro(320); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#f4e2a8"; g.fillRect(-18 * s, -6 * s, 36 * s, 12 * s); g.fillStyle = "rgba(255,255,255,.5)"; g.fillRect(-18 * s, -6 * s, 36 * s, 3 * s); g.restore(); } },
      basilico: () => { for (let i = 0; i < 7; i++) { const [x, y, a] = dentro(300); foglia(x, y, (32 + rnd() * 18) * s, a, "#5aa547", "#24661f"); } },
      rucola: () => { for (let i = 0; i < 60; i++) { const [x, y, a] = dentro(330); const L = (24 + rnd() * 26) * s; g.save(); g.translate(x, y); g.rotate(a); g.beginPath(); g.moveTo(-L, 0); for (let k = 0; k <= 8; k++) { const t = k / 8; g.lineTo(-L + 2 * L * t, (k % 2 ? -1 : -.5) * L * .32 * Math.sin(Math.PI * t)); } for (let k = 8; k >= 0; k--) { const t = k / 8; g.lineTo(-L + 2 * L * t, (k % 2 ? 1 : .5) * L * .32 * Math.sin(Math.PI * t)); } g.fillStyle = rnd() < .5 ? "#2f6b23" : "#3f8530"; g.fill(); g.restore(); } },
      cottoGrande: () => fette(6, ["#f2aaa2", "#e9958d"], "#b0614c", "#fbe2d9", 105, 1.5),
      cotto: () => fette(7, ["#f4b5ad", "#eea39b"], "#b86b55", "#fbe6de", 62),
      crudo: () => fette(8, ["#d9595a", "#c84448"], "#9e2f35", "#fff1ea", 56),
      mortadella: () => tondi(6, 95, 250, (x, y, R, a) => { g.save(); g.translate(x, y); g.rotate(a); g.scale(1, .62); g.beginPath(); g.arc(0, 0, R, 0, 6.28); g.fillStyle = "#e98f8a"; g.shadowColor = "rgba(80,30,20,.3)"; g.shadowBlur = 8 * s; g.fill(); g.shadowColor = "transparent"; for (let k = 0; k < 9; k++) { g.fillStyle = "#fff5ef"; g.beginPath(); g.arc((rnd() - .5) * R * 1.3, (rnd() - .5) * R * 1.3, (4 + rnd() * 6) * s, 0, 6.28); g.fill(); } g.fillStyle = "rgba(120,160,70,.9)"; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc((rnd() - .5) * R, (rnd() - .5) * R, 4 * s, 0, 6.28); g.fill(); } g.restore(); }),
      ventricina: () => tondi(12, 40, 330, (x, y, R) => { g.beginPath(); g.arc(x, y, R, 0, 6.28); g.fillStyle = "#8f2a1e"; g.fill(); g.beginPath(); g.arc(x, y, R * .86, 0, 6.28); g.fillStyle = "#b8402c"; g.fill(); for (let k = 0; k < 8; k++) { g.fillStyle = "#f6d9c6"; g.beginPath(); g.arc(x + (rnd() - .5) * R * 1.3, y + (rnd() - .5) * R * 1.3, 3 * s, 0, 6.28); g.fill(); } g.fillStyle = "rgba(255,180,120,.35)"; g.beginPath(); g.arc(x - R * .3, y - R * .3, R * .3, 0, 6.28); g.fill(); }),
      peperoncino: () => { g.strokeStyle = "#c81e16"; g.lineWidth = 2 * s; for (let i = 0; i < 40; i++) { const [x, y, a] = dentro(330); g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * 18 * s, y + Math.sin(a + 1) * 18 * s, x + Math.cos(a) * 34 * s, y + Math.sin(a) * 34 * s); g.stroke(); } },
      polpaDatterino: () => tondi(16, 22, 330, (x, y, R) => macchia(x, y, R, .6, "#d3361f")),
      datterini: () => tondi(18, 24, 320, (x, y, R) => { const giallo = rnd() < .5; macchia(x, y, R, .2, giallo ? "#f2b632" : "#d8301f"); macchia(x, y, R * .7, .3, giallo ? "#ffd46a" : "#f2654c"); for (let k = 0; k < 4; k++) { g.fillStyle = "rgba(255,240,200,.8)"; g.beginPath(); g.arc(x + (rnd() - .5) * R, y + (rnd() - .5) * R, 2.2 * s, 0, 6.28); g.fill(); } }),
      carciofi: () => tondi(9, 34, 300, (x, y, R, a) => { g.save(); g.translate(x, y); g.rotate(a); for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? "#a7a65a" : "#c7c07a"; g.beginPath(); g.ellipse(0, -k * R * .18, R * (1 - k * .12), R * .5, 0, 0, Math.PI, true); g.fill(); } g.restore(); }),
      funghi: () => tondi(11, 30, 320, (x, y, R, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#8a6a4a"; g.beginPath(); g.ellipse(0, 0, R, R * .62, 0, Math.PI, 0); g.fill(); g.fillStyle = "#d6c0a0"; g.beginPath(); g.ellipse(0, 0, R * .88, R * .5, 0, Math.PI, 0); g.fill(); g.fillRect(-R * .2, 0, R * .4, R * .7); g.restore(); }),
      oliveNere: () => tondi(14, 14, 330, (x, y, R) => { g.beginPath(); g.arc(x, y, R, 0, 6.28); g.arc(x, y, R * .45, 0, 6.28, true); g.fillStyle = "#1b1310"; g.fill("evenodd"); g.fillStyle = "rgba(255,255,255,.25)"; g.beginPath(); g.arc(x - R * .4, y - R * .4, R * .25, 0, 6.28); g.fill(); }),
      melanzane: () => tondi(8, 52, 300, (x, y, R) => { g.beginPath(); g.arc(x, y, R, 0, 6.28); g.fillStyle = "#3e1f3a"; g.fill(); g.beginPath(); g.arc(x, y, R * .88, 0, 6.28); const mg = g.createRadialGradient(x, y, 0, x, y, R); mg.addColorStop(0, "#e2c08a"); mg.addColorStop(1, "#a8743f"); g.fillStyle = mg; g.fill(); }),
      zucchine: () => tondi(14, 30, 320, (x, y, R) => { g.beginPath(); g.arc(x, y, R, 0, 6.28); g.fillStyle = "#2d6a2a"; g.fill(); g.beginPath(); g.arc(x, y, R * .82, 0, 6.28); g.fillStyle = "#e8e2b0"; g.fill(); for (let k = 0; k < 6; k++) { const b = k / 6 * 6.28; g.fillStyle = "rgba(180,170,110,.8)"; g.beginPath(); g.arc(x + Math.cos(b) * R * .35, y + Math.sin(b) * R * .35, 2.5 * s, 0, 6.28); g.fill(); } }),
      crusco: () => { for (let i = 0; i < 14; i++) { const [x, y, a] = dentro(320); g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#9e1a10"; g.beginPath(); g.moveTo(-26 * s, 0); g.bezierCurveTo(-10 * s, -22 * s, 12 * s, 18 * s, 28 * s, -4 * s); g.bezierCurveTo(14 * s, 8 * s, -8 * s, -6 * s, -26 * s, 0); g.fill(); g.restore(); } },
      cicoli: () => briciole(55, 320, ["#7a4520", "#9a5a2a", "#5e3418"], 13),
      taralli: () => briciole(70, 330, ["#d9b47a", "#c89a5a", "#e8c890"], 9),
      timo: () => briciole(120, 340, ["#4f7a3a", "#6a9450"], 2.4),
      origano: () => briciole(160, 350, ["#5b6b2a", "#7a7f3a", "#4a3a20"], 2.2),
      pepe: () => briciole(120, 350, ["#1a1410", "#3a2a20"], 2.2),
      aglio: () => tondi(16, 12, 320, (x, y, R, a) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = "#f7efd8"; g.beginPath(); g.ellipse(0, 0, R, R * .6, 0, 0, 6.28); g.fill(); g.restore(); }),
      granellaPistacchio: () => { briciole(420, 330, ["#7fa34a", "#a5c160", "#5d7f2f", "#93b552", "#8a5a6a"], 5.5); },
      cremaPistacchio: () => { for (let i = 0; i < 9; i++) { const [x, y] = dentro(300), R = (16 + rnd() * 14) * s; macchia(x, y + 3 * s, R, .3, "rgba(60,80,20,.35)"); macchia(x, y, R, .3, "#8fb33f"); macchia(x - R * .25, y - R * .3, R * .45, .3, "rgba(225,250,180,.6)"); }
        for (let i = 0; i < 3; i++) { const [x, y, a] = dentro(240); const L = (90 + rnd() * 70) * s; g.save(); g.translate(x, y); g.rotate(a); g.lineCap = "round"; g.strokeStyle = "#6f8f2c"; g.lineWidth = 15 * s; g.beginPath(); g.moveTo(-L, 0); g.bezierCurveTo(-L * .3, -30 * s, L * .3, 30 * s, L, 0); g.stroke(); g.strokeStyle = "#9cbf4a"; g.lineWidth = 10 * s; g.stroke(); g.strokeStyle = "rgba(230,255,190,.55)"; g.lineWidth = 3 * s; g.beginPath(); g.moveTo(-L * .8, -4 * s); g.bezierCurveTo(-L * .3, -32 * s, L * .3, 26 * s, L * .8, -4 * s); g.stroke(); g.restore(); } },
      olio: () => { for (let i = 0; i < 26; i++) { const [x, y, a] = dentro(340); g.fillStyle = "rgba(255,215,130,.32)"; g.beginPath(); g.ellipse(x, y, (3 + rnd() * 6) * s, 2 * s, a, 0, 6.28); g.fill(); } }
    };
    ric.ingr.forEach(k => INGR[k] && INGR[k]());
  }

  window.RICETTE_FV = RICETTE;
  window.disegnaPizzaFV = disegnaPizzaFV;
})();
