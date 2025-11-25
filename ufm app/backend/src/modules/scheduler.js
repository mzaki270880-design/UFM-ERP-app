module.exports = {
  schedule({operations, resources, horizon_hours}){
    const now = Date.now();
    const assignments = [];
    if(!resources || resources.length===0){
      return { summary:{assigned:0,total: operations.length}, assignments: operations.map(o=>({op_id:o.op_id, assigned:false, reason:'no_resource'})) };
    }
    operations.forEach((op, idx) => {
      const res = resources[idx % resources.length];
      const dur = (op.est_time_minutes || 60) * 60000;
      assignments.push({
        op_id: op.op_id,
        resource_id: res.resource_id,
        resource_code: res.code,
        scheduled_start: new Date(now + idx * 60000).toISOString(),
        scheduled_end: new Date(now + idx * 60000 + dur).toISOString(),
        assigned: true
      });
    });
    return { summary:{assigned: assignments.length, total: operations.length}, assignments };
  }
};
