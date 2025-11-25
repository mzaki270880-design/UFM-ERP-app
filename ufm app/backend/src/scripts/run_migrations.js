require('dotenv').config();
const fs = require('fs');
const { Pool } = require('pg');
const path = require('path');
const pool = new Pool({ connectionString: process.env.DATABASE_URL });
async function run(){
  const files = fs.readdirSync(path.join(__dirname,'..','migrations')).filter(f=>f.endsWith('.sql')).sort();
  for(const f of files){
    const sql = fs.readFileSync(path.join(__dirname,'..','migrations',f),'utf8');
    console.log('Running',f);
    await pool.query(sql);
  }
  console.log('Migrations complete');
  process.exit(0);
}
run().catch(e=>{console.error(e); process.exit(1)});
