import fs from "node:fs";
import postgres from "postgres";
const db = postgres(process.env.DATABASE_URL);
const rows =
  await db`select id,title,category,path,price_cents,description,shop,slug from catalogue where id<=2000 order by id`;
await db.end();
const dir = ".vercel/output/static/";
fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(".vercel/output/config.json", JSON.stringify({ version: 3 }));
for (const name of ["hero", ...Array.from({ length: 8 }, (_, i) => "item" + i)])
  fs.copyFileSync("public/" + name + ".png", dir + name + ".png");
fs.copyFileSync("src/app/globals.css", dir + "app.css");
fs.writeFileSync(dir + "catalogue.json", JSON.stringify(rows));
fs.writeFileSync(
  dir + "index.html",
  `<!doctype html><html lang="en"><head><title>CampusMart · Student marketplace</title><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="stylesheet" href="/app.css"><style>body{font-family:Arial,sans-serif}#status{padding:9px 15px;text-align:center;background:#e1f0ca;font-size:14px}.row{margin:20px 0}dialog{border:none;background:#fffef8;color:#16483f;width:min(92vw,530px);padding:24px;border-radius:22px}dialog img{width:100%;max-height:35vh;object-fit:contain}dialog::backdrop{background:#102328a6}button.pill{background:#fff;color:#16483f;border:1px solid #aac3ba}button.pill[aria-pressed=true]{background:#16483f;color:white}.card{text-align:left;border:0;background:none;color:#16483f;padding:0;display:flex;flex-direction:column}button.card:hover{color:#ad421e;background:none}.card small{font-weight:400}#list{scroll-margin-top:20px}footer{flex-wrap:wrap}</style></head><body>
<div id="status">Read-only course preview · Sign-in and reservations are unavailable</div>
<header><a href="/" class="brand">Campus<span>Mart</span></a><a href="#list">Browse listings ↓</a></header>
<main><section class="hero"><div><small>THE STUDENT MARKETPLACE</small><h1>Find it on campus.</h1><p>Explore books, tech and supplies from student shops.</p><a href="#list" class="btn">Explore listings →</a></div><img width="1080" height="810" alt="Books and headphones" src="/hero.png"></section>
<section id="list"><h2>Campus listings</h2><div id="categories" class="row"></div><div class="row"><input type="search" aria-label="Search" id="q" placeholder="Search campus…"><select id="shops" aria-label="Shops"><option value="">All shops</option></select><input type="number" min="0" id="max" aria-label="Maximum price" placeholder="Max $"><select id="sort" aria-label="Sort"><option value="0">Featured</option><option value="1">Price ↑</option><option value="-1">Price ↓</option></select></div><small id="summary" aria-live="polite"></small><section class="grid" id="cards"></section><button id="more">Show more</button></section></main>
<dialog id="item"><form method="dialog"><button>Close ×</button></form><div id="detail"></div></dialog><footer>CampusMart · CSC337 <a href="#list">Back to listings ↑</a></footer><script src="preview.js"></script></body></html>`,
);
fs.writeFileSync(
  dir + "preview.js",
  `const el=id=>document.getElementById(id)
function node(tag,label){const n=document.createElement(tag);n.textContent=label;return n}
let category='',limit=12
function show(p){const img=node('img','');img.src='/item'+((p.id-1)%8)+'.png';img.alt=p.title;img.loading='lazy';const button=node('button','');button.className='card';button.append(img,node('small',p.shop+' · '+p.category),node('strong',p.title),node('b','$'+(p.price_cents/100).toFixed(2)));button.onclick=()=>{el('detail').replaceChildren(img.cloneNode(),node('h2',p.title),node('strong',p.shop+' · $'+(p.price_cents/100).toFixed(2)),node('p',p.description),node('small','Preview only. Reservations are disabled.'));el('item').showModal()};return button}
fetch('catalogue.json').then(r=>r.json()).then(data=>{
const shops=new Set(data.map(x=>x.shop));for(const name of [...shops].sort())el('shops').add(new Option(name,name))
function render(){const q=el('q').value.toLowerCase().trim(),s=el('shops').value,m=el('max').value,k=+el('sort').value;const a=data.filter(p=>p.title.toLowerCase().includes(q)&&(!category||p.path.split('/')[0]===category)&&(!s||p.shop===s)&&(!m||p.price_cents<=m*100));if(k)a.sort((a,b)=>k*(a.price_cents-b.price_cents));el('summary').textContent=a.length+' matching listings';el('cards').replaceChildren(...a.slice(0,limit).map(show));el('more').hidden=limit>=a.length;for(const b of el('categories').children)b.setAttribute('aria-pressed',String(b.value===category))}
for(const x of ['','books','tech','art','gear']){const b=node('button',x||'All');b.className='pill';b.value=x;b.onclick=()=>{category=x;limit=12;render()};el('categories').append(b)}
for(const id of ['q','shops','max','sort'])el(id).oninput=()=>{limit=12;render()}
el('more').onclick=()=>{limit+=12;render()};render()})`,
);
console.log("Public product count", rows.length);
