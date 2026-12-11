import fs from 'node:fs';
const manifest=JSON.parse(fs.readFileSync(new URL('image-manifest.json',import.meta.url),'utf8'));
const file=new URL('index.html',import.meta.url);
let html=fs.readFileSync(file,'utf8');
for(const asset of manifest)if(asset.status==='saved')html=html.split(asset.source).join('./public/'+asset.path);
fs.writeFileSync(file,html);
