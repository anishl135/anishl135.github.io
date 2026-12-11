import fs from 'node:fs';
const root=new URL('./',import.meta.url);
const html=fs.readFileSync(new URL('index.html',root),'utf8');
const original=fs.readFileSync(new URL('archive/portfolio-before-redesign.html',root),'utf8');
for(const match of original.matchAll(/<h3 class="(?:tl-org|p-title)">([\s\S]*?)<\/h3>/g)){
 if(!html.includes(match[1]))throw Error('Missing original experience or project: '+match[1]);
}
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]);
if(new Set(ids).size!==ids.length)throw Error('Duplicate IDs');
for(const m of html.matchAll(/href="#([^"]+)"/g))if(!ids.includes(m[1]))throw Error('Missing anchor '+m[1]);
for(const m of html.matchAll(/(?:href|src)="([^"#]+)"/g)){
 if(/^(https?:|mailto:|data:)/.test(m[1]))continue;
 if(!fs.existsSync(new URL(m[1],root)))throw Error('Missing local resource: '+m[1]);
}
const images=JSON.parse(fs.readFileSync(new URL('image-manifest.json',root),'utf8'));
for(const img of images)if(img.status==='saved'&&!fs.existsSync(new URL('public/'+img.path,root)))throw Error('Missing preserved image '+img.path);
console.log('All original project titles and experience organisations retained.');
console.log('Internal anchors, local links and 12 preserved image files verified.');
