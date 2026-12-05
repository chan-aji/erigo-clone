const fs = require('fs');
const path = require('path');

const outDir = path.join(__dirname, 'assets', 'img');
fs.mkdirSync(outDir, { recursive: true });

const files = [
  // hero desktop
  'Desktop_Cargo.jpg','Desktop_Parka.jpg','Desktop_Chino_Pants_Flexi_Fit.jpg','Desktop_Chino_Short_Flexi_Fit.jpg',
  'Desktop_Jogger_Pants_Flexi_Fit.jpg','Desktop_-_Oxford.jpg','Desktop_-_Tshirt_Contrast.jpg','Desktop_Relax_Chino_Pants_rev.jpg',
  'Desktop_Short_Shirt_Pocket_1.jpg','Desktop_Movease_6dda4062-cc3d-4d26-89d8-f4de78a8a2ba.jpg',
].map(n => ({ n, w: 1800, dir: 'files' }));

files.push(
  // hero mobile
  ...['Mobile_Cargo.jpg','Mobile_Cargo_Parka.jpg','Mobile_Chino_Pants_Flexi_Fit.jpg','Mobile_Chino_Short_Flexi_Fit.jpg',
    'Mobile_Jogger_Pants_Flexi_Fit.jpg','Mobile_-_Oxford_Shirt.jpg','T-Shirt_Contrast_Mobile.jpg','Mobile_Relax_Chino_Pants_rev.jpg',
    'Mobile_Short_Shirt_Pocket_1.jpg','Banner_Movease_copy.jpg'].map(n => ({ n, w: 900, dir: 'files' })),
  // collage
  ...['Banner_Kelebihan_Beli_Di_Web_copy_dec41fd6-71c6-4775-97ef-5422b0bf18db.jpg','New_Arrival_-_Oxford.jpg','PickUp_in_Store_rev_2.jpg']
    .map(n => ({ n, w: 900, dir: 'files' })),
  // decorative
  { n: 'Union_2.png', w: 1753, dir: 'files' },
  { n: 'Group_35.png', dir: 'files' },
  { n: 'Pants_b0711958-49cb-49da-a5d1-32eb8e2ffda7.png', dir: 'files' },
  { n: 'a-cap.png', dir: 'files' },
  { n: 'Erigo_Black.png', dir: 'files' },
  { n: 'Erigo_White_Logo_3.png', dir: 'files' },
  // banners
  { n: 'Perfume_85c1fb46-26ed-4477-a21a-6b3c74c38887.png', w: 1200, dir: 'files' },
  { n: 'Accessories_copy.png', w: 1400, dir: 'files' },
  { n: 'Sign_Up_copy_6.png', w: 1800, dir: 'files' },
  // mega menu
  ...['BKT_-_Chino_Pants.jpg','BKT_-_T-shirt.jpg','BKT_-_Accessories.jpg','BKT_-_Short_Shirt.jpg',
    'BKT_-_JKT48_26cf46b2-43b2-4faa-b9f0-1b6e1bb9a415.jpg','BKT_-_MS_Glow.jpg',
    'BKT_-_MPL_ddce5aff-6836-4afc-8684-9998292931cb.jpg','BKT_-_Washed_T-shirt.jpg']
    .map(n => ({ n, w: 600, dir: 'files' })),
  // products
  ...['COVER_CHINO-PANTS-SIRIUS-BLACK.jpg','id-11134201-7r98t-lu4f2p0b2uvj75.jpg',
    'id-11134201-7rask-m5dzva3mtd3s9f.jpg','id-11134201-7rasb-m5dzvaku470i8f.jpg',
    'id-11134201-7rasb-m5dzvdwf96ww66.jpg','id-11134201-7rasf-m5dzve78tcpkbf.jpg',
    'id-11134201-7rase-m5dzvdqlhod941.jpg','id-11134201-7rasa-m5dzve6yv4ko7a.jpg',
    'COVER_RELAX-CHINO-PANTS-EGAN-KHAKY-05.jpg','id-11134201-7rasd-m5axeqi9ouso2d.jpg',
    'COVER_RELAX-CHINO-PANTS-ELVIN-MOCCA-11.jpg','id-11134201-7rasd-m5axev64v7a5b7.jpg',
    'COVER_RELAX-CHINO-PANTS-ELDON-PEBBLE-09.jpg','id-11134201-7rask-m5axev0v2yfn47.jpg',
    'COVER_RELAX-CHINO-PANTS-ERROL-BLACK-07.jpg','id-11134201-7rasb-m5axev290xfk4c.jpg',
    'COVER_RELAX-CHINO-PANTS-ERVEN-OLIVE-13.jpg','id-11134201-7rasl-m5axev78uzh215.jpg',
    'COVER_RELAX-CHINO-PANTS-EVGENI-OYSTER-GREY-03.jpg','id-11134201-7rasj-m5axezzjtgwjdb.jpg',
    'T-SHIRT-OVERSIZE-ANTELOPE-BLACK-100.jpg','2B1NqcBy-CHINO-PANTS-SIRIUS-BLACK-100.jpg',
    'SHORT-SHIRT-JAZLYN-BLACK-100.jpg','1ZApO4Cs-PAUL-LIGHT-GREY-100.jpg','mnMoBBDL-CHINO-PANTS-JACOB-DARK-GREY-100.jpg']
    .map(n => ({ n, w: 700, dir: 'files' })),
  // blog
  ...['Erigo_x_MPL_5.png','Erigo_x_Evos_3.jpg','Kolaborasi_Erigo_dan_ONIC_esports.jpg']
    .map(n => ({ n, w: 600, dir: 'articles' })),
);

async function one(item) {
  const dest = path.join(outDir, item.n);
  if (fs.existsSync(dest) && fs.statSync(dest).size > 1000) return 'skip';
  const base = `https://erigostore.co.id/cdn/shop/${item.dir}/${encodeURIComponent(item.n)}`;
  const url = item.w ? `${base}?width=${item.w}` : base;
  const res = await fetch(url);
  if (!res.ok) return `FAIL ${res.status} ${item.n}`;
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  return `${(buf.length/1024).toFixed(0)}K ${item.n}`;
}

(async () => {
  let i = 0;
  const results = [];
  async function worker() {
    while (i < files.length) {
      const item = files[i++];
      try { results.push(await one(item)); } catch (e) { results.push(`ERR ${item.n} ${e.message}`); }
    }
  }
  await Promise.all(Array.from({length: 6}, worker));
  console.log(results.filter(r => !r.startsWith('skip')).join('\n'));
  console.log('total files', files.length, 'bytes', fs.readdirSync(outDir).reduce((a,f)=>a+fs.statSync(path.join(outDir,f)).size,0));
})();
