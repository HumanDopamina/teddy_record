import fs from "fs";
import path from "path";

const outDir = path.resolve("public/images/seed");
fs.mkdirSync(outDir, { recursive: true });

async function download(url, file) {
  const res = await fetch(url, { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(path.join(outDir, file), buf);
  console.log("ok", file, buf.length);
}

async function deezerCover(query) {
  const url = "https://api.deezer.com/search/album?q=" + encodeURIComponent(query) + "&limit=5";
  const res = await fetch(url);
  const json = await res.json();
  const item = (json.data || [])[0];
  if (!item) throw new Error("No deezer result for " + query);
  // get 1000x1000 if possible
  return item.cover_xl || item.cover_big || item.cover_medium;
}

const vinyls = [
  ["rumours-fleetwood-mac","Fleetwood Mac Rumours"],
  ["dark-side-of-the-moon-pink-floyd","Pink Floyd The Dark Side of the Moon"],
  ["ok-computer-radiohead","Radiohead OK Computer"],
  ["nevermind-nirvana","Nirvana Nevermind"],
  ["abbey-road-the-beatles","The Beatles Abbey Road"],
  ["discovery-daft-punk","Daft Punk Discovery"],
  ["good-kid-maad-city-kendrick-lamar","Kendrick Lamar good kid mAAd city"],
  ["am-arctic-monkeys","Arctic Monkeys AM"],
  ["thriller-michael-jackson","Michael Jackson Thriller"],
  ["currents-tame-impala","Tame Impala Currents"],
];

const cds = [
  ["random-access-memories-daft-punk","Daft Punk Random Access Memories"],
  ["in-rainbows-radiohead","Radiohead In Rainbows"],
  ["after-hours-the-weeknd","The Weeknd After Hours"],
  ["demon-days-gorillaz","Gorillaz Demon Days"],
  ["igor-tyler-the-creator","Tyler The Creator IGOR"],
  ["hit-me-hard-and-soft-billie-eilish","Billie Eilish HIT ME HARD AND SOFT"],
  ["cross-justice","Justice Cross"],
  ["motomami-rosalia","Rosalia Motomami"],
  ["cancion-animal-soda-stereo","Soda Stereo Cancion Animal"],
  ["hybrid-theory-linkin-park","Linkin Park Hybrid Theory"],
];

const merch = [
  ["merch-tee-negra","https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-tee-blanca","https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-hoodie-negra","https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-hoodie-gris","https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-gorra-negra","https://images.unsplash.com/photo-1588850561407-ed78c282e89b?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-gorra-clara","https://images.unsplash.com/photo-1521369909029-2afed882baee?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-tote","https://images.unsplash.com/photo-1544816155-12df9643f363?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-tee-vintage","https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-sudadera","https://images.unsplash.com/photo-1578768079052-aa76e52ff62e?w=800&h=800&fit=crop&auto=format&q=80"],
  ["merch-tee-oversize","https://images.unsplash.com/photo-1618354691373-d851c5c3a990?w=800&h=800&fit=crop&auto=format&q=80"],
];

const accesorios = [
  ["acc-tocadiscos","https://images.unsplash.com/photo-1461360370896-922624d12aa1?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-vinilos-stack","https://images.unsplash.com/photo-1619983081563-430f63602796?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-audifonos","https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-parlante","https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-tornamesa","https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-cassette","https://images.unsplash.com/photo-1603048588665-791ca8aea617?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-radio","https://images.unsplash.com/photo-1593078165899-c7d2ac0d6aea?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-audio","https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-reproductor","https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=800&fit=crop&auto=format&q=80"],
  ["acc-estuche","https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&h=800&fit=crop&auto=format&q=80"],
];

for (const [slug, q] of vinyls) {
  try {
    const cover = await deezerCover(q);
    await download(cover, `vinyl-${slug}.jpg`);
  } catch (e) {
    console.error("ERR vinyl", slug, e.message);
  }
}

for (const [slug, q] of cds) {
  try {
    const cover = await deezerCover(q);
    await download(cover, `cd-${slug}.jpg`);
  } catch (e) {
    console.error("ERR cd", slug, e.message);
  }
}

for (const [slug, url] of merch) {
  try {
    await download(url, `${slug}.jpg`);
  } catch (e) {
    console.error("ERR merch", slug, e.message);
  }
}

for (const [slug, url] of accesorios) {
  try {
    await download(url, `${slug}.jpg`);
  } catch (e) {
    console.error("ERR acc", slug, e.message);
  }
}
