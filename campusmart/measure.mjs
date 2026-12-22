import postgres from 'postgres'
let count=0
const db=postgres(process.env.DATABASE_URL,{debug:()=>count++})
await db`select 1`
count=0
const rows=await db`select id,vendor_id from products where status='published' order by id limit 12`
for(const p of rows)await db`select name from vendors where id=${p.vendor_id}`
console.log('Separate calls',count)
count=0
await db`select id,shop from catalogue order by id limit 12`
console.log('View calls',count)
await db.end()