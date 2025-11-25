require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { Pool } = require('pg');
const uuid = require('uuid').v4;

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATABASE_URL = process.env.DATABASE_URL || null;
let db = null;
if(DATABASE_URL){
  const pool = new Pool({ connectionString: DATABASE_URL });
  db = {
    query: (text, params) => pool.query(text, params)
  };
  console.log('Connected to Postgres');
} else {
  console.log('No DATABASE_URL found - using in-memory fallback (not for production)');
}

// small helper for JSON responses
const ok = (res,data)=>res.json(data);

// Health
app.get('/health', (req,res)=> ok(res,{status:'ok', env: process.env.NODE_ENV || 'dev'}));

// --- Posting queue (common) ---
app.post('/api/posting-queue', async (req,res)=>{
  const id = uuid();
  const payload = req.body;
  if(db){
    await db.query('INSERT INTO ufm_posting_queue(posting_id,type,payload,status) VALUES($1,$2,$3,$4)', [id,payload.type||'GEN', JSON.stringify(payload), 'pending']);
  }
  return ok(res,{posting_id:id});
});

// --- Warehouse basic endpoints (GRPO/Transfer/Cycle/QC) ---
app.post('/api/warehouse/grpo', async (req,res)=>{
  const id = uuid(); const {po,lines} = req.body;
  const rec = {id,po,lines,created_at:new Date().toISOString()};
  if(db){ await db.query('INSERT INTO ufm_posting_queue(posting_id,type,payload,status) VALUES($1,$2,$3,$4)', [id,'GRPO', JSON.stringify(rec),'pending']); }
  return ok(res,{id});
});

app.post('/api/warehouse/transfer', async (req,res)=>{
  const id = uuid(); const rec = {id,...req.body,created_at:new Date().toISOString()};
  if(db){ await db.query('INSERT INTO ufm_posting_queue(posting_id,type,payload,status) VALUES($1,$2,$3,$4)', [id,'TRANSFER', JSON.stringify(rec),'pending']); }
  return ok(res,{id});
});

app.post('/api/warehouse/cycle-count', async (req,res)=>{
  const id = uuid(); const rec = {id,...req.body,created_at:new Date().toISOString()};
  return ok(res,{id});
});

app.post('/api/warehouse/qc', async (req,res)=>{
  const id = uuid(); const rec = {id,...req.body,created_at:new Date().toISOString()};
  return ok(res,{id});
});

// --- Production: orders, operations, resources ---
// Create production order
app.post('/api/production/orders', async (req,res)=>{
  const id = uuid(); const body = req.body;
  if(db){
    await db.query('INSERT INTO production_order(prod_id,prod_number,qty_plan,due_date,priority,status,created_at) VALUES($1,$2,$3,$4,$5,$6,$7)', [id, body.prod_number||null, body.qty_plan||0, body.due_date||null, body.priority||5, 'planned', new Date()]);
  }
  return ok(res,{prod_id:id});
});

// List orders (simple)
app.get('/api/production/orders', async (req,res)=>{
  if(db){ const r = await db.query('SELECT prod_id,prod_number,qty_plan,due_date,priority,status,created_at FROM production_order ORDER BY created_at DESC'); return ok(res,r.rows); }
  return ok(res,[]);
});

// Add operation to production order
app.post('/api/production/:prod_id/operations', async (req,res)=>{
  const id = uuid(); const prod_id = req.params.prod_id; const body = req.body;
  if(db){
    await db.query('INSERT INTO production_operation(op_id,prod_id,op_seq,op_code,description,required_resource_type,est_time_minutes,qty_planned,status) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)', [id, prod_id, body.op_seq||0, body.op_code||'', body.description||'', body.required_resource_type||'', body.est_time_minutes||60, body.qty_planned||0, 'ready']);
  }
  return ok(res,{op_id:id});
});

// Create resource (machine/operator)
app.post('/api/resources', async (req,res)=>{
  const id = uuid(); const body = req.body;
  if(db){
    await db.query('INSERT INTO resource(resource_id,code,type,subtype,status,created_at) VALUES($1,$2,$3,$4,$5,$6)', [id, body.code||('R-'+id.slice(0,6)), body.type||'machine', body.subtype||'', body.status||'active', new Date()]);
  }
  return ok(res,{resource_id:id});
});

// Scheduler run endpoint (uses simple greedy scheduler module)
const scheduler = require('./modules/scheduler');
app.post('/api/scheduler/run', async (req,res)=>{
  // read ready operations and active resources from DB
  let ops = []; let resList = [];
  if(db){
    const ro = await db.query("SELECT op_id,prod_id,op_seq,op_code,description,required_resource_type,est_time_minutes FROM production_operation WHERE status='ready'"); ops = ro.rows;
    const rr = await db.query("SELECT resource_id,code,type,subtype FROM resource WHERE status='active'"); resList = rr.rows;
  }
  const result = scheduler.schedule({operations: ops, resources: resList, horizon_hours: req.body.horizon_hours || 72});
  if(db){
    await db.query('INSERT INTO scheduler_run(run_id,params,result_summary) VALUES($1,$2,$3)', [uuid(), JSON.stringify(req.body), JSON.stringify(result)]);
  }
  return ok(res,result);
});

// Worker process trigger (manual)
app.post('/api/worker/process-postings', async (req,res)=>{
  if(db){
    const r = await db.query("SELECT posting_id, payload FROM ufm_posting_queue WHERE status='pending' LIMIT 50");
    const items = r.rows;
    for(const it of items){
      // simulate processing - mark as done
      await db.query("UPDATE ufm_posting_queue SET status='done' WHERE posting_id=$1", [it.posting_id]);
    }
    return ok(res,{processed: items.length});
  }
  return ok(res,{processed:0});
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, ()=> console.log('UFM optimized backend listening on', PORT));
