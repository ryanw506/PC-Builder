const gpuBrand=g=>g[0].includes('GeForce')?1:g[0].includes('Arc')?3:2
const weakBoard=(c,m)=>(c[5]>100&&/A[56]20/.test(m[0]))||(c[5]>125&&/H610|B760M-R/.test(m[0]))
const drives=[.5,1,2,4]
const psuFor=(c,g)=>parts[5].filter((p,i)=>activeOffer(5,i)&&p[2]>=power(c,g)).sort(byPrice)[0]
let cpuPreference=0,offers=[]
function preferCPU(i){
 cpuPreference=i
 document.querySelectorAll('.cpuPref button').forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
}
function cpuChoice(){
 return `<div class="cpuPref"><p>${tr('تفضيل المعالج (اختياري)','CPU preference (optional)')}</p><div class="resSwitch">${[tr('ما يفرق','Any'),'AMD Ryzen','Intel'].map((t,i)=>`<button aria-pressed="${cpuPreference===i}" onclick="preferCPU(${i})">${t}</button>`).join('')}</div></div>`
}
// Shortlist compatible foundations once per CPU. Evaluate each CPU/GPU pair
// against the selected games, then compare only affordable combinations.
function recommend(){
 const [limit,use,task,res,level,space,brand,color,apps=[]]=answers
 const cap=budgets[limit], play=gaming(), work=working(),r=res===3?0:res
 const target=[60,120,165][level],render=apps.includes(1),edit=apps.includes(0)||use.includes(1)
 const office=!play&&!edit&&!render&&!apps.includes(2)
 const need=!play?[16,32,64][level]:render&&edit?64:32
 const options=parts.map((row,i)=>row.filter((p,j)=>activeOffer(i,j)).sort(byPrice))
 const disks=drives.slice(0,space+1).map(t=>options[4].find(p=>p[2]===t)).filter(Boolean)
 const chips=options[3].filter((p,j,a)=>[16,32,64].includes(p[3])&&a.findIndex(x=>p[2]===x[2]&&p[3]===x[3])===j)
 const picks=[]
 for(const c of options[0]){
  const cooler=options[7].find(p=>p[3]>=(c[5]>150?2:1))
  if(!cooler)continue
  const foundations=[]
  for(const ram of chips){
   const m=options[2].find(p=>p[2]===c[2]&&p[3]===ram[2]&&!weakBoard(c,p)&&!(cap>=5000&&/A520|H610|A620/.test(p[0])))
   if(!m)continue
   for(const paint of ['أسود','أبيض']){
    const box=options[6].find(p=>p[4]===paint&&(m[4]===p[2]||p[2]==='ATX')&&cooler[2]<=p[3])
    if(!box)continue
    for(const disk of disks){
     const subtotal=c[1]+cooler[1]+m[1]+ram[1]+disk[1]+box[1]
     if(subtotal>cap)continue
     const fit=(color===(paint==='أبيض'?1:2)?12:0)+Math.min(need,ram[3])/need*(work?46:29)+
      Math.log2(disk[2]*2)*16+(disk[2]===drives[space]?9:0)+(m[3]===5?4:0)
     foundations.push({m,ram,disk,box,subtotal,fit})
    }
   }
  }
  if(!foundations.length)continue
  const minCost=Math.min(...foundations.map(f=>f.subtotal))
  for(const g of options[1]){
   if(minCost+g[1]>cap)break
   const ps=options[5].find(p=>p[2]>=power(c,g)&&!(g[5]>225&&p[2]<650))
   if(!ps||minCost+g[1]+ps[1]>cap)continue
   const scores=play?task.map(id=>{
    const goal=Math.min(target,games[id][4]??Infinity)
    return fps(c,g,r,id)/goal
   }):[]
   const reserve=play?Math.min(210,g[3])*.095+Math.min(180,c[4])*.09:0
   const balance=play?Math.max(0,g[3]*(r===2?.54:.72)-c[4])*.65:0
   const legacy=play&&/GTX 10|RX 580/.test(g[0])?12:0
   const gameScore=play?scores.reduce((a,v)=>a+Math.min(1,v)*143+Math.min(1.6,v)*14,0)/scores.length+
    48*Math.min(1,...scores)+scores.filter(t=>t>=1).length/scores.length*21+Math.min(g[2],r===2?16:10)*1.6:0
   const cores=c[3]*(c[2].startsWith('LGA')&&c[3]>8?.78:1)
   const cpuScore=Math.min(c[4],office?110:190)*.47+Math.min(cores,office?6:18)*(apps.includes(2)?5:3.4)
   const workScore=cpuScore+Math.min(g[3],190)*(render?.61:edit?.44:.01)+(render&&gpuBrand(g)===1?13:0)+Math.min(g[2],16)*(render||edit?1.3:0)
   const base=(play?work?.66*gameScore+.34*workScore:gameScore:workScore)+
    (gpuBrand(g)===brand?23:0)+(cpuPreference===(c[2].startsWith('AM')?1:2)?16:0)
   let top
   for(const f of foundations){
    const cost=f.subtotal+ps[1]+g[1]
    if(cost>cap)continue
    const score=base+f.fit+reserve-legacy-balance-cost*(office?.018:.0035)
    if(!top||score>top.score)top={score,cost,b:[c,g,f.m,f.ram,f.disk,ps,f.box,cooler]}
   }
   if(top)picks.push(top)
  }
 }
 picks.sort((a,b)=>b.score-a.score||a.cost-b.cost)
 const primary=picks[0]
 if(!primary){offers=[];return null}
 const value=picks.filter(p=>p.cost<=primary.cost*.94&&p.score>=primary.score-18).sort((a,b)=>a.cost-b.cost)[0]
 const other=picks.find(p=>p.b[1][0]!==primary.b[1][0]&&p!==value&&p.score>primary.score-28)
 offers=[primary,value,other].map((p,type)=>p&&{...p,type}).filter(Boolean)
 return primary.b.slice()
}
function selectOffer(i){
 historyParts.push(build.slice())
 build=offers[i].b.slice()
 editor()
}
function choices(){
 if(!guided||!offers.length)return ''
 const names=tr(['ترشيحنا','خيار أوفر','كرت بديل'],['Top pick','Lower price','Different GPU'])
 return `<div class="shortlist">${offers.map(({type,cost,b},i)=>`<button class="${b.every((p,j)=>build[j]===p)?'current':''}" onclick="selectOffer(${i})"><span>${names[type]} <b>${money(cost)}</b></span><bdi>${b[0][0]} · ${b[1][0]} ${b[1][2]}GB</bdi><small dir="ltr">${b[3][3]} GB RAM · ${b[4][2]<1?'500 GB':b[4][2]+' TB'} SSD</small></button>`).join('')}</div>`
}

