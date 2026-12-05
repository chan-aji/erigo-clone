const fs = require('fs');
const h = fs.readFileSync('src-home.html', 'utf8');
if (!fs.existsSync('sections')) fs.mkdirSync('sections');
const re = /<section id="shopify-section-([^"]+)"[^>]*>([\s\S]*?)<\/section>/g;
let m;
while ((m = re.exec(h))) {
  const name = m[1].replace(/^.*?__/, '');
  fs.writeFileSync('sections/' + name + '.html', m[0]);
  console.log(name, m[0].length);
}
