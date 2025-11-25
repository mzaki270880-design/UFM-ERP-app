const fetch = require('node-fetch');
const BACKEND = process.env.BACKEND_URL || 'http://localhost:3001';

async function runOnce(){
  try{
    const r = await fetch(BACKEND + '/api/worker/process-postings', { method: 'POST' });
    const j = await r.json();
    console.log('Worker processed', j);
    return j;
  }catch(e){ console.error('Worker error', e); return {error: String(e)}; }
}

module.exports = { runOnce };
