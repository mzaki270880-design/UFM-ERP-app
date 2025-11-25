import {useState} from 'react'; import Header from '../../components/Header'; import axios from 'axios';
export default function Planner(){ const [assignments,setAssignments]=useState([]); const [msg,setMsg]=useState('');
  const run=async()=>{ try{ const r=await axios.post(process.env.NEXT_PUBLIC_API_BASE + '/api/scheduler/run', {}); setAssignments(r.data.assignments || []); }catch(e){ setMsg('Err') } }
  return (<div><Header title='Planner' /><main className='container'><div className='card'><button onClick={run}>Run Scheduler</button></div><div className='card'><h4>Assignments</h4><ul>{assignments.map(a=>(<li key={a.op_id}>{a.op_id} => {a.resource_code || a.resource_id} [{a.scheduled_start}]</li>))}</ul></div></main></div>); }
