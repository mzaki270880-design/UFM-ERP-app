import {useState,useEffect} from 'react'; import Header from '../../components/Header'; import axios from 'axios';
export default function Orders(){ const [orders,setOrders]=useState([]); const [num,setNum]=useState('P-100'); const [msg,setMsg]=useState('');
  useEffect(()=>{ fetchList() },[]);
  const fetchList=async()=>{ try{ const r=await axios.get(process.env.NEXT_PUBLIC_API_BASE + '/api/production/orders'); setOrders(r.data); }catch(e){ setOrders([]) } }
  const create=async()=>{ try{ const r=await axios.post(process.env.NEXT_PUBLIC_API_BASE + '/api/production/orders', {prod_number:num,qty_plan:10}); setMsg('Created'); fetchList(); }catch(e){ setMsg('Err') } }
  return (<div><Header title='Production Orders' /><main className='container'><div className='card'><label>Order #</label><input value={num} onChange={e=>setNum(e.target.value)} /><div style={{marginTop:12}}><button onClick={create}>Create Order</button></div></div><div className='card'><h4>Orders</h4><ul>{orders.map(o=>(<li key={o.prod_id}>{o.prod_number || o.prod_id} - {o.qty_plan}</li>))}</ul></div></main></div>); }
