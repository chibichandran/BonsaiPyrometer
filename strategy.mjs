// Prefer short vertical links. A destination can be empty, a heat source cannot.
export function plan(s) {
  const tasks=[]
  for(const k of s.kilns){
    if(!k.loaded) continue
    const n=k.temp
    let color, rank
    if(n>=600 && n<=750 && (k.mode!=='STABILIZING'||k.left<10)){
      color=3; rank=k.mode==='STABILIZING'? 20-k.left:100
    } else if(n<600 && k.mode==='IDLE'){
      color=1; rank=30
    } else continue
    const a=s.nodes.find(p=>p.id===k.id+color)
    if(a.cooldown>0) continue
    const b=s.nodes.find(p=>p.id!==a.id&&p.x===a.x&&p.id.endsWith(String(color))&&!p.cooldown)
    if(b)tasks.push({a,b,priority:rank-Math.hypot(s.x-a.x,s.y-a.y)/150})
  }
  return tasks.sort((a,b)=>b.priority-a.priority)[0]
}
