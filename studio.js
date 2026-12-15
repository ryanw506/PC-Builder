const presets=[
 ['الدراسة','Student','blocks',[0,1,0,15,15,0,15,2]],
 ['اللاعب الاقتصادي','Budget gaming','gamepad-2',[2,10,0,2,2,0,11,2]],
 ['الألعاب التنافسية','Competitive gaming','gauge',[8,12,7,7,5,4,5,4]],
 ['صناعة المحتوى','Creator','monitor',[9,13,8,16,6,6,11,5]],
 ['تجميعة الأحلام','Dream build','sparkles',[14,14,9,16,9,8,3,5]]
]
const decode=ids=>ids.map((id,i)=>parts[i][id])
const safe=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const button=(t,fn,i)=>action(t,fn,i,'plain')
const valid=b=>b.length===8&&b.every(Boolean)&&!checks(b).errors.length
let saved=[],quality=2
try{saved=JSON.parse(localStorage.getItem('pcBuilds1')||'[]').filter(x=>Array.isArray(x.ids)&&valid(decode(x.ids)))}catch{saved=[]}
function persist(list){
 try{localStorage.setItem('pcBuilds1',JSON.stringify(list));saved=list;return true}
 catch{alert(tr('تعذر الحفظ. تحقق من إعدادات التخزين في المتصفح.','Storage unavailable. Check browser settings.'));return false}
}
function saveBuild(){
 popup(tr('حفظ التجميعة','Save build'),`<form onsubmit="event.preventDefault();storeBuild(this.elements.title.value)"><input required name="title" maxlength="40" aria-label="${tr('اسم التجميعة','Build name')}" value="${tr('تجميعتي','My build')} ${saved.length+1}"><button class="btn primary">${tr('حفظ على هذا الجهاز','Save on this device')}</button></form>`)
 modal.querySelector('input').select()
}
function storeBuild(name){
 if(!name.trim())return
 if(persist([...saved,{name:name.trim(),ids:build.map((p,i)=>parts[i].indexOf(p))}])){
 modal.close();popup(tr('تم الحفظ','Saved'),button(tr('تجميعاتي','My builds'),'modal.close();library()','layers'))
 }
}
function erase(i){
 if(confirm(tr('حذف التجميعة المحفوظة؟','Delete saved build?'))&&persist(saved.filter((_,j)=>j!==i)))library()
}
function collection(){
 return presets.map(([ar,en,i,ids])=>({name:tr(ar,en),ids,i})).concat(saved.map(s=>({...s,i:'pc-case'})))
}
function openBuild(i){
 build=decode(collection()[i].ids);guided=laptop=false;historyParts=[];game=0;editor()
}
function library(){
 screenView=library
 const items=collection()
 const tile=(x,i)=>{
 const b=decode(x.ids)
 return `<article class="panel tile"><div class="row">${badge(x.i)}<b>${money(total(b))}</b></div><h3>${safe(x.name)}</h3>
 <p dir="ltr">${b[0][0]}<br>${b[1][0]} · ${b[3][3]} GB RAM</p>
 <div class="row">${button(tr('فتح وتعديل','Customize'),'openBuild('+i+')','pencil')}${i>=5?'<button class="red" onclick="erase('+(i-5)+')">'+tr('حذف','Delete')+'</button>':''}</div></article>`
 }
 show(`<section class="wrap page"><div class="row heading"><h2>${tr('مكتبة التجميعات','Build library')}</h2>${button(tr('مقارنة','Compare'),'compare(false)','layers')}</div>
 ${!laptop&&build.some(Boolean)?button(tr('متابعة التجميعة الحالية','Resume current build'),'editor()','arrow-right'):''}
 <h3>${tr('تجميعاتي المحفوظة','Saved on this device')}</h3>${saved.length?'<div class="tiles">'+items.slice(5).map((x,j)=>tile(x,j+5)).join('')+'</div>':'<p>'+tr('اضغط «حفظ» بعد إكمال تجميعتك عشان ترجع لها هنا.','Save a complete build to find it here.')+'</p>'}
 <h3>${tr('تجميعات جاهزة','Ready-made builds')}</h3><div class="tiles">${items.slice(0,5).map(tile).join('')}</div></section>`,2)
}
const loadWatts=b=>b[0][5]+b[1][5]+65
const meanFPS=(b,ids=games.map((_,i)=>i),r=0)=>ids.reduce((s,i)=>s+fps(b[0],b[1],r,i),0)/ids.length
function ratings(b){
 const [c,g,,r]=b
 const perf=Math.min(100,Math.round(50*g[3]/224+35*c[4]/204+15*Math.min(1,r[3]/32)))
 const balance=Math.round(100*Math.min(1,c[4]/(.78*g[3]),1.65*g[3]/c[4]))
 const value=Math.min(100,Math.round(perf*6200/total(b)))
 return [Math.round(.55*perf+.25*balance+.2*value),perf,balance,value]
}
function stats(){
 const [s,p,b,v]=ratings(build),w=loadWatts(build),ps=build[5][2]
 return `<section class="metrics panel"><div class="meter" style="--rating:${s}%"><b>${s}<small>/ 100</small></b></div>
 <div><b>${tr('تقييم التجميعة','Build rating')}</b><small>${tr('الأداء','Performance')} ${p} · ${tr('التوازن','Balance')} ${b} · ${tr('القيمة','Value')} ${v}</small>
 <small>${tr('تقييم تعليمي بأوزان 55٪ و25٪ و20٪','Illustrative weights of 55%, 25% and 20%')}</small></div>
 <div><b>${tr('الطاقة تحت الضغط','Estimated load')} · ${w} W</b><div class="track"><div style="width:${100*w/ps}%"></div></div>
 <small>${tr('المزوّد المقترح','Suggested PSU')} ${parts[5].filter(x=>x[1]!=null&&sources[5][parts[5].indexOf(x)][1]===0&&x[2]>=power(...build)).sort((a,b)=>a[2]-b[2])[0][2]} W · ${tr('الهامش المتبقي','Headroom')} ${ps-w} W</small></div></section>`
}
function comparison(a,b){
 function row(t,x,y,dir=1){
 return '<tr><td>'+t+'</td>'+[x,y].map((n,i)=>'<td class="'+((i?y-x:x-y)*dir>0?'win':'')+'">'+n+'</td>').join('')+'</tr>'
 }
 return `<table><thead><tr><th>${tr('المقارنة','Compare')}</th><th>A</th><th>B</th></tr></thead><tbody>
 ${row(tr('الإجمالي بالريال','Total SAR'),total(a),total(b),-1)}
 ${row(tr('التقييم','Rating'),ratings(a)[0],ratings(b)[0])}
 ${row(tr('الاستهلاك','Power')+' W',loadWatts(a),loadWatts(b),-1)}
 ${a.map((p,i)=>row(label(i),...([a,b].map(x=>'<bdi>'+x[i][0]+'</bdi><small>'+details(x[i],i)+'</small>')),0)).join('')}
 ${games.map(([n],i)=>row(n,fps(a[0],a[1],0,i),fps(b[0],b[1],0,i))).join('')}</tbody></table>`
}
let compareA=0,compareB=1,includeCurrent=false
function compare(current){
 includeCurrent=current
 compareA=0;compareB=1;compareView()
}
function compareView(){
 screenView=compareView
 const items=collection().filter(x=>Number.isFinite(total(decode(x.ids))))
 if(includeCurrent)items.unshift({name:tr('التجميعة الحالية','Current build')})
 const get=i=>items[i].ids?decode(items[i].ids):build
 const menu=(key,val)=>`<label>${key}<select onchange="compare${key}=+this.value;compareView()">${items.map((x,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+safe(x.name)+'</option>').join('')}</select></label>`
 show(`<section class="wrap page"><div class="row heading"><h2>${tr('مقارنة التجميعات','Compare builds')}</h2>${button(tr('رجوع','Back'),includeCurrent?'editor()':'library()','arrow-right')}</div>
 <div class="panel compare"><div class="menus">${menu('A',compareA)}${menu('B',compareB)}</div><p>${tr('الأخضر يوضح النتيجة الأفضل. أداء الألعاب تقديري بالإطارات في الثانية.','Green highlights better results. Game values are estimated FPS.')} · 1080p High</p>${comparison(get(compareA),get(compareB))}</div></section>`)
}

function photo(i,p){
 if(!p)return badge(symbols[i])
 const key=i+'-'+parts[i].indexOf(p)
 const similar=parts[i].findIndex((x,j)=>photos[i+'-'+j]&&x[0].split(' ')[0]===p[0].split(' ')[0])
 const id=photos[key]?key:i+'-'+(similar>=0?similar:[0,0,0,0,3,0,4,1][i])
 const hint=tr('صورة توضيحية','Illustrative photo')+' · '+safe(photos[id])
 return `<img class="thumb" src="assets/parts/${id}.jpg" alt="${hint}" title="${hint}">`
}
function toolsBar(){
 return '<div class="toolbar">'+button(tr('حفظ','Save'),'saveBuild()','badge-check')+button(tr('مقارنة','Compare'),'compare(true)','layers')+button(tr('محاكي الترقية','Upgrade simulator'),'upgrade()','wrench')+button(tr('ملخّص PDF','PDF summary'),'report()','download')+'</div>'
}
function upgrades(){
 const ids=guided&&answers[2]?.length?answers[2]:games.map((_,i)=>i)
 const r=guided&&answers[3]<3?answers[3]:0
 const base=meanFPS(build,ids,r),list=[]
 for(const g of parts[1]){
 if(g[3]<=build[1][3]||sources[1][parts[1].indexOf(g)][1]!==0)continue
 const b=build.slice();b[1]=g
 if(power(b[0],g)>b[5][2])b[5]=parts[5].filter(p=>p[1]!=null&&sources[5][parts[5].indexOf(p)][1]===0&&p[2]>=power(b[0],g)).sort((a,b)=>a[2]-b[2])[0]
 const gain=Math.round((meanFPS(b,ids,r)/base-1)*100)
 if(gain>0&&valid(b))list.push({b,gain,cost:total(b)-total(build),r})
 }
 return list.sort((a,b)=>a.cost-b.cost||b.gain-a.gain)
}
function suggestion(){
 const list=upgrades(),u=list.find(x=>x.gain>=10)||list.at(-1)
 if(!u)return ''
 return `<button class="boost" onclick="upgrade(${parts[1].indexOf(u.b[1])})">${icon('zap')}<span>${tr('كم أحتاج أزيد؟','Upgrade cost')} · ${u.cost>0?money(u.cost):tr('بدون زيادة','No extra cost')}<small>${u.b[1][0]} · +${u.gain}% FPS · ${resolutions[u.r]} High</small></span>${icon('arrow-left')}</button>`
}
let simulation,upgradeType=1
function upgrade(id,kind=1){
 upgradeType=kind
 simulation=build.slice()
 popup(tr('محاكي الترقية','Upgrade simulator'),`<div class="menus"><select aria-label="Category" onchange="upgrade(undefined,+this.value)">${labels.map((_,i)=>'<option value="'+i+'" '+(kind===i?'selected':'')+'>'+label(i)+'</option>').join('')}</select><select id="replacement" aria-label="Component" onchange="simulate(+this.value)">${parts[kind].map((p,j)=>p[1]==null?'':'<option value="'+j+'">'+p[0]+' · '+details(p,kind)+'</option>').join('')}</select></div><div id="delta"></div>`)
 modal.classList.add("wide")
 simulate(id??(kind===1&&upgrades().length?parts[1].indexOf(upgrades()[0].b[1]):parts[kind].indexOf(build[kind])))
}
function simulate(id){
 const b=simulation=build.slice(),k=upgradeType
 b[k]=parts[k][id]
 modal.querySelector('#replacement').value=id
 if([0,1].includes(k)&&power(b[0],b[1])>b[5][2])b[5]=parts[5].filter(x=>x[1]!=null&&sources[5][parts[5].indexOf(x)][1]===0&&x[2]>=power(b[0],b[1])).sort((x,y)=>x[1]-y[1])[0]
 const {errors,notes}=checks(b),cost=total(b)-total(build)
 const r=guided&&answers[3]<3?answers[3]:0
 const ids=guided&&answers[2]?.length?answers[2]:games.map((_,i)=>i)
 const avg=x=>meanFPS(x,ids,r),gain=Math.round((avg(b)/avg(build)-1)*100)
 modal.querySelector('#delta').innerHTML=`<p>${tr('فرق سعر التجميعة','Build price change')} · <bdi>${cost>0?'+':''}${money(cost)}</bdi><br>${tr('الإجمالي الجديد','New total')} · ${money(total(b))}</p>
 ${k!==5&&b[5]!==build[5]?'<p>'+tr('يشمل تغيير المزوّد إلى ','Includes PSU upgrade to ')+b[5][0]+'</p>':''}
 ${[...errors,...notes].map(s=>'<div class="alert warn">'+s+'</div>').join('')}
 ${errors.length?'':`<h3>${tr('متوسط أداء الألعاب','Average game performance')} · <bdi>${gain>0?'+':''}${gain}%</bdi></h3><small>${resolutions[r]} High · FPS</small><table><tr><th>${tr('اللعبة','Game')}</th><th>${tr('قبل','Before')}</th><th>${tr('بعد','After')}</th></tr>${ids.map(i=>'<tr><td>'+games[i][0]+'</td><td>'+fps(build[0],build[1],r,i)+'</td><td>'+fps(b[0],b[1],r,i)+'</td></tr>').join('')}</table>
 <small>${tr('النموذج يقدّر الإطارات من المعالج والكرت فقط.','FPS estimates use CPU and GPU only.')}</small>
 ${b[k]!==build[k]?action(tr('تطبيق الترقية','Apply upgrade'),'applyUpgrade()','check'):''}`}`
}
function applyUpgrade(){
 if(!valid(simulation))return
 historyParts.push(build.slice());build=simulation;modal.close();editor()
}
function about(){
 screenView=about
 show(`<section class="panel quiz"><div class="row">${badge('blocks')}${button(tr('كيف يعمل؟','How it works'),'help()','circle-help')}</div>
 <h2>${tr('عن المشروع','About the project')}</h2><h3>PC Builder · ${tr('ريان الوهيبي','Rayan Al-Wohaibi')}</h3>
 <p>${tr('مشروع لمادة التقنية الرقمية. كثرة الخيارات وصعوبة معرفة توافق القطع تخلّي شراء جهاز مناسب للميزانية قرار محيّر. صممت الموقع عشان تقدر تقارن وتجرّب التغييرات قبل الشراء.','A Digital Technology project. Choosing compatible hardware on a budget can be confusing. I built this tool to compare options and try changes before buying.')}</p>
 <h3>HTML · CSS · JavaScript</h3><p>${tr('بنيت الصفحات باستخدام HTML ونسّقتها باستخدام CSS. يقارن JavaScript القطع حسب الميزانية والتوافق واستخدام الجهاز، ويحفظ التجميعات في متصفحك.','HTML structures the pages and CSS styles them. JavaScript ranks parts by budget, compatibility and workload, and saves builds in your browser.')}</p>
 <p>${tr('صور القطع من Star Tech للتوضيح، وقد تختلف النسخة أو الفئة عن المنتج المحدد. أغلفة الألعاب من Steam. الأسعار والأداء تقديرية.','Illustrative Star Tech photos may show a different variant or a representative part. Game art from Steam. Prices and performance are estimates.')}</p>
 <a href="assets/sources.txt" target="_blank">${tr('مصادر الصور','Photo credits')}</a>
 </section>`,3)
}
let analysisTimer
function analyze(){
 const stages=tr(['تحليل اختياراتك','مقارنة الخيارات ضمن الميزانية',laptop?'مراجعة المواصفات':'فحص توافق القطع','تقدير الأداء'],['Reviewing preferences','Comparing prices',laptop?'Checking specifications':'Checking compatibility','Estimating performance'])
 let n=0
 function tick(){
 clearTimeout(analysisTimer);if(screenView!==tick)return
 show(`<section class="panel quiz analysis">${badge('sparkles')}<h2>${stages[n]}</h2><progress max="4" value="${n+1}"></progress>${button(tr('تخطي','Skip'),'finishAnalysis()','arrow-left')}</section>`)
 n++
 analysisTimer=setTimeout(n<4?tick:()=>{if(screenView===tick)finishAnalysis()},500)
 }
 screenView=tick;tick()
}
function finishAnalysis(){
 clearTimeout(analysisTimer)
 if(laptop)rankLaptops()
 else{build=recommend();editor()}
}
function qualityButtons(){
 return '<div class="toolbar quality" dir="ltr">'+['Low','Medium','High','Ultra'].map((t,i)=>'<button class="btn plain '+(quality===i?'selected':'')+'" onclick="quality='+i+';bench()">'+t+'</button>').join('')+'</div>'
}

