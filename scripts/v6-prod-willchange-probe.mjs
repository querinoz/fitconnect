#!/usr/bin/env node
async function probe() {
  const html = await (await fetch("https://fitconnect-phi.vercel.app/")).text();
  const urls = [...html.matchAll(/\/_next\/static\/css\/[^"']+\.css/g)].map((m) => m[0]);
  const uniq = [...new Set(urls)];
  let hits = 0;
  for (const u of uniq) {
    const css = await (await fetch(`https://fitconnect-phi.vercel.app${u}`)).text();
    hits += (css.match(/will-change/g) || []).length;
  }
  // Hero scaleX signal: look for scaleX in landing markup/css chunks referenced
  const hasScaleX = /scaleX\(/.test(html);
  console.log(
    JSON.stringify({
      at: new Date().toISOString(),
      cssFiles: uniq.length,
      willChangeHits: hits,
      htmlMentionsScaleX: hasScaleX
    })
  );
}

(async () => {
  await probe();
  for (const wait of [120, 180, 180]) {
    console.log(`wait ${wait}s`);
    await new Promise((r) => setTimeout(r, wait * 1000));
    await probe();
  }
})();
