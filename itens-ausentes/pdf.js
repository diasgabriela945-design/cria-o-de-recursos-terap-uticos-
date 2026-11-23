// Converte material.html em PDF (um slide por página, 16:9)
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://' + path.join(__dirname, 'material.html'));
  await p.pdf({ path: path.join(__dirname, 'O-que-esta-faltando.pdf'), width: '1280px', height: '720px', printBackground: true });
  await b.close();
})();
