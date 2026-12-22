// Independent CPU + GPU sandbox. Never replace a user's build while previewing.
let demoCPU=8,demoGPU=12,demoRes=1
const demoIds=[0,2,3,4,17]
const activeOffer=(i,j)=>parts[i][j][1]!=null&&sources[i][j][1]===0
const searchMark='<svg viewBox="0 0 24 24" height="20" width="20" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>'
function home(){
 screenView=home
 show(`<div class="landing wrap">
 <section class="stage">
 <div class="lead">
 <div class="kicker">${tr('منصّة تجميع الكمبيوتر','PC CONFIGURATOR')}</div>
 <h1>${tr('جمّع جهازك','Build your PC')}<br><em>${tr('على طريقتك','your way')}.</em></h1>
 <p>${tr('اختر قطعك بنفسك أو خلّنا نقترح لك تجميعة أو لابتوب يناسب ميزانيتك. وشوف أداء ألعابك قبل ما تشتري.','Find a desktop or laptop that fits your budget, or pick every part yourself and preview your games’ performance.')}</p>
 <div class="heroActions"><button class="btn primary" onclick="devices()">${icon('sparkles')}${tr('ساعدني أختار','Help me choose')}</button><button class="btn secondary" onclick="manual()">${icon('sliders-horizontal')}${tr('بجمّع بنفسي','Build it myself')}</button></div>
 ${lighting()}
 </div>
 <div class="rig" dir="ltr">
 <div class="towerArt"><picture><img fetchpriority="high" src="assets/hero.png" alt="${tr('كمبيوتر ألعاب بإضاءة بنفسجية، صورة توضيحية','Illustrative gaming desktop with violet lighting')}"></picture>${towerFX()}</div>
 ${[0,1].map(i=>`<button class="pin pin${i}" onclick="browse(${i},'demo')" aria-label="${tr('تغيير ','Change ')+label(i)}"><i></i><span>${icon(symbols[i])}<b id="pin${i}"></b>${icon('chevron-down')}</span></button>`).join('')}
 ${exploreButton()}
 </div>
 </section>
 <section class="explore" id="components">
 <div class="row"><h2>${tr('تصفّح القطع','Explore components')}</h2>
 <button class="findAll" onclick="browse(-1,'start')">${searchMark}${tr('ابحث في '+parts.flat().length+' قطعة','Search '+parts.flat().length+' components')}</button></div>
 <div class="categories">${parts.map((a,i)=>`<button onclick="browse(${i},'start')">${partArt(i)}<b>${label(i)}</b><small>${a.length} ${tr('خيار','options')}</small></button>`).join('')}</div>
 </section>
 <section class="lab" id="lab"></section>
 <footer><span>PC Builder · ${tr('ريان الوهيبي','Rayan Al-Wohaibi')}</span><button onclick="about()">${tr('عن المشروع','About')}${icon('circle-help')}</button></footer></div>`,0)
 watchTower()
 renderLab()
 revealSteps('.categories button',47)
}
function renderLab(){
 const previous=Array.from(document.querySelectorAll('.labGames strong'),el=>parseInt(el.textContent))
 const cpu=parts[0][demoCPU],gpu=parts[1][demoGPU]
 document.querySelector('#pin0').textContent=cpu[0]
 document.querySelector('#pin1').textContent=gpu[0].replace('GeForce ','')
 document.querySelector('#lab').innerHTML=`
 <div class="row"><h2>${tr('جرّب أداء الألعاب','Explore game performance')}</h2><div class="resSwitch" dir="ltr">${['1080p','1440p','4K'].map((x,i)=>`<button aria-pressed="${demoRes===i}" onclick="demoRes=${i};renderLab()">${x}</button>`).join('')}</div></div>
 <div class="pair">${[cpu,gpu].map((p,i)=>`<button onclick="browse(${i},'demo')">${icon(symbols[i])}<bdi>${p[0]} ${i?'· '+p[2]+'GB':''}</bdi>${icon('chevron-down')}</button>`).join('')}<small>${tr('متوسط تقديري','Estimated average')} · High</small></div>
 <div class="labGames">${demoIds.map(i=>`<button onclick="quickGame(${i})"><img src="${gameCover(games[i][1])}" alt=""><bdi>${games[i][0]}</bdi><strong dir="ltr">${fps(cpu,gpu,demoRes,i)} <small>FPS</small></strong></button>`).join('')}</div>
 <button class="method" onclick="methodology()">${icon('circle-help')}${tr('كيف نحسب الإطارات؟','How do we estimate FPS?')}</button>`
 animateLab(previous)
}
function quickGame(id){
 const c=parts[0][demoCPU],g=parts[1][demoGPU]
 popup(games[id][0],`<img class="quickCover" src="${gameCover(games[id][1])}" alt=""><p dir="ltr">${c[0]} · ${g[0]} ${g[2]}GB</p><small>${tr('نطاق تقديري','Estimated range')} · High</small>${resolutions.map((r,j)=>`<div class="row spec" dir="ltr"><b>${r}</b><b>${fpsRange(c,g,j,id).join('–')} FPS</b></div>`).join('')}<button class="btn primary" onclick="startFromDemo()">${tr('ابدأ تجميعة بهالقطعتين','Start a build with this pair')}</button>`)
}
function startFromDemo(){
 modal.close();manual();build[0]=parts[0][demoCPU];build[1]=parts[1][demoGPU];editor()
}
function methodology(){
 popup(tr('من وين جت الأرقام؟','How estimates work'),`<p>${tr('نستخدم نتائج منشورة كنقاط مرجعية لبعض الألعاب، ونقدّر باقي الأجهزة والإعدادات حسب قوة المعالج والكرت وذاكرة الفيديو. الأرقام متوسطات متوقعة، وليست اختبارًا على جهازك.','Published tests anchor some games. Other configurations are modeled from CPU, GPU and VRAM. These estimates are not measurements of your device.')}</p>
 <p>${tr('الدقة أصلية بدون تتبع أشعة عتادي أو توليد إطارات. فورتنايت على DX11. النطاق يوضّح تفاوتًا افتراضيًا بين المشاهد، ويزيد للابتوب والكروت محدودة الذاكرة.','Native resolution without hardware ray tracing or frame generation. Fortnite uses DX11. The range illustrates possible variation, with wider margins for laptops and limited VRAM.')}</p>
 ${benchmarkSources.map(([n,url])=>`<a class="source" dir="ltr" href="${url}" rel="noopener noreferrer" target="_blank">${n} ↗</a>`).join('')}`)
}
function goLab(){
 if(screenView!==home)home()
 document.querySelector('#lab').scrollIntoView({block:'start'})
}
function brandOf(i,p){
 const n=p[0]
 if(i===0)return n.includes('Ryzen')?'AMD':'Intel'
 if(i===1)return n.includes('GeForce')?'NVIDIA':n.includes('Arc')?'Intel':'AMD'
 return n.split(' ')[0]
}
function storeLink(i,j){
 const [url,flag]=sources[i][j]
 const t=flag===2?tr('بحث أمازون','Search Amazon'):flag===0?'Amazon.sa':new URL(url).hostname.replace(/^www\./,'')
 return `<a dir="ltr" class="offer" href="${safe(url)}" target="_blank" rel="noopener noreferrer">${t} ↗</a>`
}
function browse(i,mode='edit'){
 const editMode=mode==='edit',demo=mode==='demo'
 const title=demo?tr('محاكي الأداء','Performance preview'):editMode?tr('تغيير القطعة','Choose a component'):tr('كتالوج القطع','Parts catalog')
 popup(title,`<div class="finder">
 <label>${searchMark}<input type="search" id="query" aria-label="${tr('بحث','Search')}" placeholder="${tr('اسم الموديل أو المواصفات','Name or specifications')}"></label>
 <select id="category" aria-label="${tr('الفئة','Category')}" ${i===-1?'':'hidden'}><option value="-1">${tr('كل القطع','All parts')}</option>${labels.map((_,k)=>`<option value="${k}">${label(k)}</option>`).join('')}</select>
 <select id="brand" aria-label="${tr('الشركة','Brand')}"></select>
 <select id="sort" aria-label="${tr('الترتيب','Sort')}">${tr(['السعر الأقل','السعر الأعلى','اسم القطعة'],['Price ↑','Price ↓','Name']).map((x,k)=>`<option value="${k}">${x}</option>`).join('')}</select></div>
 <div class="matchBar"><b></b><label><input id="priced" type="checkbox"> ${tr('بسعر','Priced')}</label><label ${editMode?'':'hidden'}><input id="fits" type="checkbox"> ${tr('المتوافق فقط','Compatible only')}</label>${editMode&&build[i]?`<button class="red" onclick="pick(${i},-1)">${tr('إزالة','Remove')}</button>`:''}</div>
 <small>${tr('صور توضيحية · أسعار 15–16 ديسمبر 2026 قبل الشحن. افتح رابط العرض لتتحقق من السعر الحالي.','Illustrative photos · Prices from 15–16 Dec 2026 before shipping. Open a listing to check the current price.')}</small>
 <div class="offers"></div>`)
 modal.classList.add('picker')
 const find=s=>modal.querySelector(s),category=find('#category'),brand=find('#brand'),q=find('#query'),out=find('.offers')
 category.value=i
 let records=[]
 function syncCategory(){
  const cat=+category.value,brands=new Set()
  records=[]
  parts.forEach((row,k)=>{
   if(cat!==-1&&k!==cat)return
   row.forEach((p,j)=>{
    
    const name=brandOf(k,p),next=build.slice()
    next[k]=p
    const warnings=editMode?checks(next).errors.filter(x=>!oldErrors.includes(x)):[]
    brands.add(name)
    records.push({k,j,p,name,warnings,text:[name,p[0],details(p,k),label(k),['CPU','GPU','Motherboard','RAM','SSD','PSU','Case','Cooler'][k]].join(' ').toLowerCase().replace(/[^a-z0-9ء-ي]/g,'')})
   })
  })
  brand.innerHTML='<option value="">'+tr('كل الشركات','All brands')+'</option>'+[...brands].sort().map(n=>'<option>'+safe(n)+'</option>').join('')
  draw()
 }
 function draw(){
  const tokens=q.value.toLowerCase().split(/[^a-z0-9ء-ي]+/).filter(Boolean),sort=+find('#sort').value,fit=find('#fits').checked,priced=find('#priced').checked
  const rows=records.filter(x=>(!priced||x.p[1]!=null)&&(!fit||!x.warnings.length)&&(!brand.value||x.name===brand.value)&&tokens.every(t=>x.text.includes(t)))
  rows.sort((a,b)=>Number(a.p[1]==null)-Number(b.p[1]==null)||(sort===2?a.p[0].localeCompare(b.p[0]):(sort?-1:1)*byPrice(a.p,b.p)))
  find('.matchBar b').textContent=(catName()+rows.length)
  out.innerHTML=rows.map(({k,j,p,warnings})=>{
   const chosen=editMode?build[k]===p:demo&&(k?demoGPU:demoCPU)===j
   return `<div class="offerRow ${chosen?'chosen':''}"><button data-index="${j}" data-cat="${k}" >${photo(k,p)}<span><bdi>${p[0]}</bdi><small dir="ltr">${details(p,k)}</small>${warnings.map(t=>'<small class="red">'+t+'</small>').join('')}</span><b>${money(p[1])}</b></button>${storeLink(k,j)}</div>`
  }).join('')||'<p>'+tr('ما لقينا نتيجة. جرّب تغيّر البحث أو الفلتر.','No matches. Try another filter.')+'</p>'
  out.scrollTop=0
 }
 function catName(){return (+category.value<0?tr('النتائج','Results'):label(+category.value))+' · '}
 const oldErrors=editMode?checks(build).errors:[]
 out.onclick=e=>{
  const el=e.target.closest('button[data-index]')
  if(!el||el.disabled)return
  const k=+el.dataset.cat,j=+el.dataset.index
  if(demo){if(k)demoGPU=j;else demoCPU=j;modal.close();renderLab();goLab();return}
  if(!editMode)manual()
  pick(k,j)
 }
 category.onchange=syncCategory
 brand.onchange=find('#priced').onchange=find('#sort').onchange=find('#fits').onchange=q.oninput=draw
 syncCategory()
 if(innerWidth>760)q.focus()
}
