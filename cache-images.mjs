import fs from 'node:fs/promises';
const file=new URL('index.html',import.meta.url);
let html=await fs.readFile(file,'utf8');
const urls=[...new Set([...html.matchAll(/<img[^>]+src="(https:[^"]+)"/g)].map(m=>m[1]))];
await fs.mkdir(new URL('public/images/',import.meta.url),{recursive:true});
const manifest=await Promise.all(urls.map(async(url,i)=>{
 try{const response=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!response.ok)throw Error('HTTP '+response.status);
 const type=response.headers.get('content-type')||'';if(!type.startsWith('image/'))throw Error('Not an image');
 const name=url.includes('me.jpg')?'anish-lohani.jpg':`portfolio-${String(i).padStart(2,'0')}.${type.includes('png')?'png':type.includes('webp')?'webp':'jpg'}`;
 const path='images/'+name;await fs.writeFile(new URL('public/'+path,import.meta.url),Buffer.from(await response.arrayBuffer()));
 return {source:url,path,status:'saved'};
 }catch(e){return {source:url,status:'remote',reason:e.message};}
}));
await fs.writeFile(new URL('image-manifest.json',import.meta.url),JSON.stringify(manifest,null,2));
console.log(JSON.stringify(manifest,null,2));
