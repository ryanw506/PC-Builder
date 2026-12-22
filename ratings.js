// A fixed reference keeps the same machine's score stable across questionnaires.
// The selected games and personal FPS target are evaluated separately.
function ratingProfile(device,mobile){
 const [cpu,gpu]=mobile?hardware(device):device
 return {
  cpu,gpu,mobile,res:mobile?0:1,
  ram:mobile?device.ram:device[3][3],
  disk:mobile?device.ssd/1024:device[4][2],
  price:mobile?device.price:total(device)
 }
}

function performanceScores({cpu,gpu,res,ram,disk}){
 const fraction=games.reduce((sum,game,i)=>{
  const goal=Math.min(120,game[4]??Infinity)
  return sum+Math.min(1,fps(cpu,gpu,res,i,2)/goal)
 },0)/games.length
 const play=Math.round(100*fraction)
 const work=Math.round(50*Math.min(1,cpu[4]/150)+30*Math.min(1,ram/32)+20*Math.min(1,disk))
 return {play,work,overall:Math.round((play+work)/2)}
}

function deviceRating(profile){
 const scores=performanceScores(profile)
 if(!Number.isFinite(profile.price)||profile.price<=0)return {...scores,efficiency:null}
 const peers=profile.mobile?laptops:presets.map(p=>decode(p[3]))
 const best=peers.reduce((high,peer)=>{
  const p=ratingProfile(peer,profile.mobile)
  return Number.isFinite(p.price)&&p.price>0?Math.max(high,performanceScores(p).overall/p.price):high
 },0)
 const efficiency=best?Math.min(100,Math.round(100*scores.overall/profile.price/best)):null
 return {...scores,efficiency}
}
function rigRating(b){return deviceRating(ratingProfile(b,false))}
function laptopRating(p){return deviceRating(ratingProfile(p,true))}
function ratingPanel(b){return renderRating(ratingProfile(b,false),b[5][2])}
function laptopRatingPanel(p){return renderRating(ratingProfile(p,true))}

function ratingDial(score){
 const title=tr('تقييم الأداء','Performance')
 // The arc is centered at (90,90). The starting point leaves the opening below the label.
 const mark=i=>{
  const rad=(138+i*2.64)*Math.PI/180
  return [90+70*Math.cos(rad),90+70*Math.sin(rad)].map(n=>n.toFixed(2))
 }
 const [x,y]=mark(score)
 const d='M'+mark(0)+' A70 70 0 1 1 '+mark(100)
 return `<div class="rt-dial" role="img" aria-label="${title} ${score} / 100">
 <svg viewBox="0 0 180 168" fill="none" aria-hidden="true">
  <defs><linearGradient id="rtSpectrum" x1="18" y1="110" x2="165" y2="110" gradientUnits="userSpaceOnUse">
  <stop stop-color="#7041ef"/><stop offset=".58" stop-color="#b58cff"/><stop offset="1" stop-color="var(--rt-cyan)"/>
  </linearGradient></defs>
  <path d="${d}" stroke="var(--rt-track)" stroke-width="10" stroke-linecap="round"/>
  <path d="${d}" stroke="currentColor" pathLength="200" stroke-dasharray=".7 4.3" opacity=".33" transform="translate(-18 -18) scale(1.2)" stroke-width="5"/>
  <path d="${d}" class="rt-arc" pathLength="100" stroke-width="10" stroke-linecap="round" stroke="url(#rtSpectrum)" stroke-dasharray="100" stroke-dashoffset="${100-score}"/>
  <circle class="rt-knot" cx="${x}" cy="${y}" r="4" fill="white" stroke="#402478" stroke-width="1.5"/>
 </svg>
 <strong dir="ltr">${score}<span>/100</span></strong>
 <div>${title}</div>
 </div>`
}

function ratingLine(title,value,tone){
 return `<div class="rt-line" style="--tint:var(--rt-${tone})">
 <div class="rt-line-header"><span>${title}</span><b dir="ltr">${value??'—'}</b></div>
 <div class="rt-bar"><i style="width:${value??0}%"></i></div>
 </div>`
}

// Suggest a concrete, tested preset or resolution when a selected game falls short.
function ratingTip(profile,ids,r,target,focus){
 const {cpu,gpu,ram,disk,mobile}=profile
 const weakest=ids.map(i=>({i,v:fps(cpu,gpu,r,i)})).sort((a,b)=>a.v-b.v)[0]
 const {i,v}=weakest
 const [name,,,,cap]=games[i]
 const title='<bdi>'+name+'</bdi>'
 if(focus&&v<target){
  if(cap<target&&v===cap)return tr(`${title} محدودة بـ ${cap} إطار. خفض الجودة ما يرفع السقف.`,`${title} is capped at ${cap} FPS. Lowering quality won’t lift the cap.`)
  const goal=Math.min(target,cap??Infinity)
  for(let res=r;res>=0;res--)for(let q=2;q>=0;q--){
   const n=fps(cpu,gpu,res,i,q)
   if(n<goal)continue
   const preset='<bdi>'+resolutions[res]+' · '+['Low','Medium','High'][q]+'</bdi>'
   return tr(`جرّب ${preset} في ${title} لرفع التقدير من ${v} إلى ${n} إطار.`,`Try ${preset} in ${title} to raise the estimate from ${v} to ${n} FPS.`)
  }
  return tr(`حتى على أقل إعدادات المحاكاة، ${title} دون هدفك. قارن بجهاز أقوى قبل الاختيار.`,`${title} falls short even at the lowest modeled settings. Compare a faster system.`)
 }
 if(ram<16)return tr('للتنقّل بين برامج كثيرة، قارن بخيار فيه 16 جيجابايت رام أو أكثر.','For multitasking, compare a model with at least 16 GB of memory.')
 if(disk<1)return tr('إذا تجمع ألعاب كبيرة أو ملفات فيديو، قارن بسعة تخزين 1 تيرابايت.','For a large game library or video files, consider a 1 TB drive.')
 if(!focus&&ram<32)return tr('للمشاريع الثقيلة، قارن بخيار فيه 32 جيجابايت رام.','For demanding projects, compare a configuration with 32 GB of memory.')
 if(focus&&r<2&&ids.every(j=>fps(cpu,gpu,r+1,j)>=target)){
  const next='<bdi>'+resolutions[r+1]+'</bdi>'
  return tr(`كل ألعابك تحقق الهدف حتى على ${next} إذا كانت شاشتك تدعمها.`,`All your games also reach the target at ${next} on a compatible display.`)
 }
 if(focus)return tr('كل ألعابك تحقق الهدف المتوقع. جرّب جودة أعلى في البنشمارك.','Your selected games meet the target. Try a higher quality preset in benchmarks.')
 if(!mobile&&v<target)return tr(`${title} تسجّل حوالي ${v} إطار. جرّب خفض جودة الرسوم قبل ترقية الجهاز.`,`${title} averages an estimated ${v} FPS. Try lowering quality before upgrading.`)
 return tr('راجع أداء البرامج أو الألعاب اللي تستخدمها قبل ما تختار جهاز أغلى.','Check your own workloads and games before spending more.')
}

function ratingMethod(profile,scores){
 const {cpu,ram,disk,mobile,res}=profile
 const group=mobile?tr('لابتوبات الموقع','listed laptops'):tr('التجميعات الجاهزة','preset builds')
 const storage=disk<1?(disk*(mobile?1024:1000))+' GB':disk+' TB'
 return `<details class="rt-method">
 <summary>${icon('circle-help')}${tr('كيف حسبنا التقييم؟','How is this scored?')}${icon('chevron-down')}</summary>
 <div class="rt-notes">
  <p>${tr('التقييم تقديري، ونحسبه بالتساوي بين الألعاب والإنتاجية. سعر الجهاز واختياراتك ما يغيّرون هذا المؤشر.','The score averages gaming and productivity equally. Price and your selections do not change the performance score.')} <bdi>(${scores.play} + ${scores.work}) ÷ 2 ≈ ${scores.overall}</bdi></p>
  <p><b>${tr('الألعاب','Gaming')}</b> ${tr(`نحسب لكل لعبة من أصل ${games.length} كم حققت من 120 إطار على إعدادات High بدقة ${resolutions[res]}، أو من سقف اللعبة إذا كان أقل. نوقف عند 100٪ لكل لعبة ثم نأخذ المتوسط.`,`We average progress toward 120 FPS at ${resolutions[res]} High across all ${games.length} games. A lower game cap becomes its target. Each game contributes up to 100%.`)}</p>
  <p><b>${tr('الإنتاجية','Productivity')}</b> ${tr('المعالج له 50 نقطة، والرام 30، والتخزين 20. كل مكوّن يكسب نقاطه بالتناسب حتى الحد الموضح. هذي أوزان تقريبية للمقارنة.','CPU, memory and storage earn up to 50, 30 and 20 points respectively. Points scale up to each reference below. These are illustrative weights.')}</p>
  <div class="rt-references"><span>${tr('مؤشر المعالج','CPU index')} <bdi>${cpu[4]} / 150</bdi></span><span>RAM <bdi>${ram} GB / 32 GB</bdi></span><span>SSD <bdi>${storage} / 1 TB</bdi></span></div>
  <p><b>${tr('القيمة مقابل السعر','Value for money')}</b> ${tr(`نقسم التقييم على السعر ونقارن الناتج بأفضل نسبة بين ${group}. إذا ساويتها أو تجاوزتها تحصل على 100. تختلف القيمة إذا تغيّر السعر.`,`Performance per riyal is compared with the best ratio among ${group}. Matching or exceeding it earns 100. Value changes with price.`)}</p>
  <button type="button" onclick="methodology()">${tr('مراجع تقدير الإطارات','FPS model and test references')}</button>
 </div></details>`
}

function renderRating(profile,psu){
 const {cpu,gpu,mobile,price}=profile
 const scores=deviceRating(profile)
 const focus=guided&&gaming()&&answers[2]?.length>0
 const ids=focus?answers[2]:games.map((_,i)=>i)
 const res=focus&&!mobile&&answers[3]<3?answers[3]:0
 const target=focus?(mobile?[30,60,120]:[60,120,165])[answers[4]]:60
 const hits=coverage([cpu,gpu],ids,res,target)
 const capacity=mobile?limits[answers[0]]??price:psu
 const load=mobile?price:loadWatts([cpu,gpu])
 const metric=v=>mobile?money(v):v+' W'
 const left=mobile?tr('المتبقي','Left'):tr('الهامش','Headroom')
 const secondary=mobile?'':`<span>${tr('المزوّد المقترح','Suggested PSU')} <bdi>${psuFor(cpu,gpu)?.[2]??power(cpu,gpu)} W</bdi></span>`
 return `<section class="rt-panel" aria-label="${tr('تقييم الجهاز','Device rating')}">
 <div class="rt-body">
  ${ratingDial(scores.overall)}
  <div class="rt-scores">
   ${ratingLine(tr('الألعاب','Gaming'),scores.play,'violet')}
   ${ratingLine(tr('الإنتاجية','Productivity'),scores.work,'cyan')}
   ${ratingLine(tr('القيمة مقابل السعر','Value for money'),scores.efficiency,'ice')}
  </div>
  <div class="rt-context">
   <div class="rt-stat"><div>${icon('gamepad-2')}${focus?tr('ألعابك اللي تحقق الهدف','Your games on target'):tr('ألعاب تحقق الهدف','Games on target')}</div><bdi>${hits} / ${ids.length}</bdi></div>
   <div class="rt-note"><bdi>${resolutions[res]} · High · ${target} FPS</bdi><span>${tr('تقديري','Estimated')}</span></div>
   <div class="rt-stat"><div>${icon(mobile?'wallet':'zap')}${mobile?tr('الميزانية','Budget'):tr('الطاقة تحت الضغط','Estimated load')}</div><bdi>${metric(load)} / ${metric(capacity)}</bdi></div>
   <div class="rt-bar rt-load"><i style="width:${Math.min(100,100*load/capacity)}%"></i></div>
   <div class="rt-note"><span>${left} <bdi>${metric(capacity-load)}</bdi></span>${secondary}</div>
  </div>
 </div>
 <div class="rt-footer">
  <div class="rt-advice">${icon('sparkles')}<span>${ratingTip(profile,ids,res,target,focus)}</span></div>
  ${ratingMethod(profile,scores)}
 </div>
 </section>`
}
