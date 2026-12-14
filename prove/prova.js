// Prova automatica del sito: apre la pagina su computer e telefono, in tutte e 5 le lingue, scorre
// tutta la storia e il menù, e fallisce se compare un errore.
// Uso: node prove/prova.js   (serve Playwright con Chromium)
const { chromium } = require("playwright");
const path = require("path");
const url = "file://" + path.resolve(__dirname, "..", "index.html");
const schermi = { computer: { width: 1440, height: 900 }, telefono: { width: 390, height: 844 } };
(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  let errori = 0;
  for (const [nome, viewport] of Object.entries(schermi)) {
    for (const lingua of ["it-IT", "en-GB", "fr-FR", "de-DE", "es-ES"]) {
      const page = await browser.newPage({ viewport, locale: lingua });
      const problemi = [];
      page.on("pageerror", e => problemi.push(e.message));
      page.on("console", m => { if (m.type() === "error" && !/fonts\.g/.test(m.text())) problemi.push(m.text()); if (/3D spento/.test(m.text())) problemi.push(m.text()); });
      await page.goto(url);
      await page.waitForTimeout(1500);
      const altezza = await page.evaluate(() => document.body.scrollHeight);
      for (let y = 0; y < altezza; y += viewport.height / 2) {
        await page.evaluate(y => scrollTo(0, y), y);
        await page.waitForTimeout(40);
      }
      const controlli = await page.evaluate(() => ({
        schede: document.querySelectorAll("#binario .scheda").length,
        vini: document.querySelectorAll("#carta .vino").length,
        capitoli: document.querySelectorAll(".storia .capitolo").length,
        pizze: document.querySelectorAll("#anello .fetta").length,
        titolo: document.querySelector("h1")?.textContent.trim(),
        treD: !!(window.Scena3D && window.Scena3D.pronta),
        lingua: document.documentElement.lang
      }));
      const ok = problemi.length === 0 && controlli.schede === 7 && controlli.vini === 27 && controlli.capitoli === 6 && controlli.pizze === 10 && controlli.titolo === "Foro Vivo" && controlli.lingua === lingua.slice(0, 2);
      console.log(`${ok ? "✔" : "✘"} ${nome} ${lingua}`, JSON.stringify(controlli), problemi.join(" | "));
      if (!ok) errori++;
      await page.close();
    }
  }
  await browser.close();
  process.exit(errori ? 1 : 0);
})();
