export default function Header({title='UFM'}){
  return (<header style={{background:'#0A3D62',color:'#fff',padding:12,display:'flex',alignItems:'center',justifyContent:'space-between'}}>
    <div style={{fontWeight:700,fontSize:18}}>{title}</div>
  </header>)
}
