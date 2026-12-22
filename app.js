const app=document.querySelector('#app'), modal=document.querySelector('#modal')
const icon=n=>icons[n], money=n=>!Number.isFinite(n)?tr('غير مسعّر','Unpriced'):n.toLocaleString('en-US')+tr(' ر.س',' SAR')
const badge=n=>'<span class="badge">'+icon(n)+'</span>'
const action=(title,fn,i='arrow-left',cl='primary')=>`<button class="btn ${cl}" onclick="${fn}">${title} ${icon(i)}</button>`
let build=[], answers=[], step=0, guided=false, game=0
document.querySelector('#profile').innerHTML=icon('user-round')
function show(html,tab=-1){
 sceneObserver.disconnect()
 app.innerHTML=html
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===tab))
 window.scrollTo(0,0)
}
function popup(title,body){
 modal.classList.remove('wide','picker')
 modal.innerHTML=`<div class="row"><h2>${title}</h2><button aria-label="${tr('إغلاق','Close')}" onclick="modal.close()">${icon('x')}</button></div>${body}`
 modal.showModal()
 modal.scrollTop=0
}
modal.onclick=e=>{if(e.target===modal && !modal.matches(':hover'))modal.close()}
let en=false,dark=true,screenView=home,historyParts=[]
try{en=localStorage.pcLang==='en';dark=localStorage.pcThemeV2!=='light'}catch{}
const tr=(ar,english)=>en?english:ar
const label=i=>tr(labels[i],['CPU','Graphics card','Motherboard','Memory','Storage','Power supply','Case','CPU cooler'][i])
function header(){
 const root=document.documentElement
 root.dir=en?'ltr':'rtl'
 root.lang=en?'en':'ar'
 root.classList.toggle('dark',dark)
 document.title='PC Builder | '+tr('ريان الوهيبي','Rayan Al-Wohaibi')
 document.querySelectorAll('nav button').forEach((el,i)=>el.textContent=tr(['الرئيسية','التجميع اليدوي','التجميعات','عن المشروع','البنشمارك'],['Home','Manual build','Builds','About','Benchmarks'])[i])
 document.querySelector('.author div').innerHTML='<small>'+tr('تقديم','Presented by')+'</small>'+tr('ريان الوهيبي','Rayan Al-Wohaibi')
 document.querySelector('#lang').textContent=tr('EN','عربي')
 const toggle=document.querySelector('#theme')
 toggle.innerHTML=icon(dark?'sun':'moon')
 toggle.title=dark?tr('الوضع الفاتح','Light mode'):tr('الوضع الداكن','Dark mode')
 toggle.setAttribute('aria-label',toggle.title)
 try{localStorage.pcLang=root.lang;localStorage.pcThemeV2=dark?'dark':'light'}catch{}
}
let themeTimer
function switchTheme(){
 clearTimeout(themeTimer)
 if(moving()){
  document.body.classList.add('changingTheme')
  themeTimer=setTimeout(()=>document.body.classList.remove('changingTheme'),480)
 }
 dark=!dark
 header()
}
function switchLang(){en=!en;header();const y=scrollY;screenView();scrollTo(0,y)}
function help(){
 popup(tr('كيف يعمل الموقع؟','How it works'),tr(`<h3>١. اختر نقطة البداية</h3><p>اختر لابتوب وجاوب على ٨ أسئلة لعرض موديل من جرير، أو اختر بي سي وجاوب على ٨ أو ٩ أسئلة، أو جمّع جهازك يدويًا. تقدر تختار أكثر من استخدام ولعبة وبرنامج. نقارن التجميعات في نطاق ميزانيتك حسب اختياراتك.</p>
 <h3>٢. راجع التوافق</h3><p>الفحص يشمل المقبس والرام ومقاس اللوحة وارتفاع المبرّد والطاقة. قبل الشراء تأكد من طول نسخة الكرت والموصلات وإصدار BIOS.</p>
 <h3>٣. استكشف الأداء</h3><p>بعد اكتمال التجميعة وحل التعارضات، افتح البنشمارك وقارن بين ثلاث دقات. الأرقام تقديرات تعليمية والأسعار تقريبية للقطع فقط.</p>
 <small>مشروع التقنية الرقمية · إعداد وتقديم ريان الوهيبي</small>`,`<h3>1. Choose a starting point</h3><p>Answer 8 questions for a laptop from Jarir, 8 or 9 for a desktop, or select parts manually. Pick multiple activities, games and apps. We rank builds in your price range based on your choices.</p>
 <h3>2. Check compatibility</h3><p>We check the socket, memory, board size, cooler height and power. Verify card length, connectors and BIOS version before buying.</p>
 <h3>3. Explore performance</h3><p>Complete the build and resolve conflicts to compare three resolutions. Performance is estimated for demonstration. Prices cover parts only.</p><small>Digital Technology project · Rayan Al-Wohaibi</small>`))
}
const gaming=()=>!!answers[1]?.includes(0)
const working=()=>!!answers[1]?.some(i=>i!==0)
function order(){if(laptop)return laptopSteps();return [0,1,...(gaming()?[2]:[]),...(working()||!gaming()?[8]:[]),3,4,5,6,7]}
function questions(){
 return [
 [tr('كم ميزانيتك للجهاز؟','What’s your budget?'),budgets.map(n=>tr('حتى ','Up to ')+money(n)),tr('السعر يشمل الصندوق والقطع الداخلية فقط.','Includes the case and internal components only.')],
 [tr('وش استخداماتك للجهاز؟','How will you use your PC?'),tr(['الألعاب','المونتاج والتصميم','البرمجة','الدراسة والتصفح'],['Gaming','Editing & design','Programming','Study & browsing'])],
 [tr('وش ألعابك المفضلة؟','Which games do you play?'),games.map(g=>g[0])],
 [tr('وش دقة شاشتك؟','What’s your screen resolution?'),resolutions.concat(tr('ما أدري','Not sure'))],
 gaming()?[tr('كم إطار تستهدف؟','What’s your FPS target?'),['60 FPS','120 FPS',tr('165 FPS أو أكثر','165 FPS or more')]]:[tr('كيف طبيعة شغلك؟','How demanding is your work?'),tr(['مهام خفيفة','عدة برامج مع بعض','مشاريع كبيرة'],['Light tasks','Multitasking','Large projects'])],
 [tr('كم مساحة تخزين تحتاج؟','How much storage do you need?'),['500 GB','1 TB','2 TB','4 TB']],
 [tr('تفضّل شركة معيّنة لكرت الشاشة؟','Preferred graphics brand?'),[tr('ما تفرق','No preference'),'NVIDIA GeForce','AMD Radeon','Intel Arc']],
 [tr('وش لون الصندوق اللي تفضّله؟','Preferred case color?'),tr(['ما يفرق','أبيض','أسود'],['No preference','White','Black']),tr('نعطي الأولوية للتوافق والميزانية إذا تعذّر تحقيق كل التفضيلات.','We prioritize compatibility and budget over preferences.')],
 [tr('وش البرامج اللي تستخدمها؟','Which apps do you use?'),['Adobe Premiere Pro','Blender','VS Code',tr('المتصفح وOffice','Browser & Office')]]
 ]
}
function start(mobile=false){laptop=mobile;cpuPreference=0;quality=2;offers=[];answers=[];step=0;quiz()}
function quiz(){
 const previous=app.firstElementChild
 screenView=quiz
 const steps=order(),id=steps[step],multi=[1,2,8].includes(id),chosen=answers[id]
 const [q,opts,hint]=(laptop?laptopQuestions():questions())[id]
 const disabled=multi?!chosen?.length:chosen==null
 show(`<section class="panel quiz"><div class="row"><b>${tr('السؤال','Question')} ${step+1} ${tr('من','of')} ${steps.length}</b><button onclick="home()">${tr('خروج','Exit')} ${icon('x')}</button></div>
 <progress max="${steps.length}" value="${step+1}"></progress><h2>${q}</h2><p>${multi?tr('تقدر تختار أكثر من خيار','Select all that apply')+' · '+(chosen?.length||0)+' '+tr('محدد','selected'):hint||tr('اختر خيار واحد عشان نحدد الأنسب لك.','Choose one option.')}</p>
 <div class="options ${multi?'multi':''} ${id===2?'covers':''}">${opts.map((t,i)=>{
 const on=multi?!!chosen?.includes(i):chosen===i
 return `<button aria-pressed="${on}" class="${on?'selected':''}" onclick="choose(${i})">${id===2?'<img src="'+gameCover(games[i][1])+'" alt="">':id===8?'<img class="appLogo" src="assets/'+appIcons[i]+'.svg" alt="">':''}<bdi>${t}</bdi><span>${on?icon('check'):''}</span></button>`}).join('')}</div>
 ${!laptop&&id===6?cpuChoice():''}
 <div class="row"><button onclick="step?(step--,quiz()):devices()">${icon('arrow-right')} ${tr('رجوع','Back')}</button>
 <button class="btn primary" ${disabled?'disabled':''} onclick="advance()">${step===steps.length-1?(laptop?tr('اعرض اللابتوب','Find my laptop'):tr('اعرض تجميعتي','Show my build')):tr('التالي','Next')} ${icon('arrow-left')}</button></div></section>`)
 showQuestion(previous,id)
}
function choose(i){
 const id=order()[step],y=scrollY
 if([1,2,8].includes(id)){
 const list=answers[id]||[]
 answers[id]=list.includes(i)?list.filter(x=>x!==i):[...list,i]
 if(id===1){
 if(i===0)delete answers[4]
 if(!gaming())delete answers[2]
 if(!working())delete answers[8]
 }
 }else answers[id]=i
 quiz()
 app.firstElementChild.style.animation='none'
 const current=document.querySelectorAll('.options button')[i]
 if(current.classList.contains('selected'))current.classList.add('confirmed')
 current.focus({preventScroll:true})
 scrollTo(0,y)
}
function advance(){
 if(step<order().length-1){step++;quiz();return}
 guided=true
 quality=2;game=answers[2]?.[0]??0
 historyParts=[]
 analyze()
}


const byPrice=(a,b)=>(a[1]??Infinity)-(b[1]??Infinity)
const total=b=>b.some(p=>p&&p[1]==null)?NaN:b.reduce((s,p)=>s+(p?.[1]||0),0)
const power=(c,g)=>Math.max(g[4],Math.ceil((c[5]+g[5]+65)*1.2))
function checks(b){
 const [c,g,m,r,d,p,k,f]=b,errors=[],notes=[]
 if(c&&m&&c[2]!==m[2])errors.push(tr('المعالج يحتاج مقبس ','The CPU needs ')+c[2]+tr(' واللوحة مقبسها ',' but the board uses ')+m[2]+tr('. غيّر أحدهما.','. Change either part.'))
 if(m&&r&&m[3]!==r[2])errors.push(tr('اللوحة تحتاج ذاكرة DDR','The board needs DDR')+m[3]+tr(' بدل DDR',' instead of DDR')+r[2]+'.')
 if(m&&k&&m[4]==='ATX'&&k[2]==='mATX')errors.push(tr('اللوحة أكبر من الصندوق. اختر صندوق ATX.','The board is too large. Choose an ATX case.'))
 if(k&&f&&f[2]>k[3])errors.push(tr('ارتفاع المبرّد يتجاوز الحد المسموح للصندوق وهو ','Cooler exceeds the case clearance of ')+k[3]+tr(' مم.',' mm.'))
 if(p&&g&&p[2]<(c?power(c,g):g[4])) errors.push(tr('مزود الطاقة أقل من توصيتنا. اختر ','Power supply below our recommendation. Choose ')+(parts[5].map(x=>x[2]).sort((a,b)=>a-b).find(w=>w>=(c?power(c,g):g[4]))??power(c,g))+tr(' واط أو أعلى.',' W or higher.'))
 if(c&&m&&c[2]===m[2]&&weakBoard(c,m))notes.push(tr('يفضّل لوحة بدوائر طاقة أقوى لهذا المعالج.','Consider a board with stronger power delivery for this CPU.'))
 if(c&&m&&c[2]===m[2]&&((/B650|A620/.test(m[0])&&/ 9[0-9]{3}/.test(c[0]))||m[0].includes('A520')||/i.-14/.test(c[0])))notes.push(tr('تأكد من إصدار BIOS المطلوب للمعالج قبل التركيب.','Check the required BIOS version for this CPU.'))
 if(c&&c[2]==='LGA1851'&&f)notes.push(tr('تأكد من دعم طقم تثبيت المبرّد لمقبس LGA1851.','Verify LGA1851 support for your cooler mounting kit.'))
 if(g&&gpuBrand(g)===3)notes.push(tr('فعّل Resizable BAR في BIOS للحصول على أداء أفضل مع Intel Arc.','Enable Resizable BAR for Intel Arc.'))
 if(c&&f&&c[5]>150&&f[3]===1)notes.push(tr('مع الضغط الطويل نوصي بمبرّد أقوى مثل AK620.','For sustained loads consider a stronger cooler like the AK620.'))
 if(g&&g[2]<6)notes.push(tr('ذاكرة الكرت محدودة. بعض الألعاب الحديثة تحتاج ذاكرة أكبر حتى على إعدادات منخفضة.','Limited VRAM. Some modern titles require more memory even on low settings.'))
 if(c&&g&&c[4]<g[3]*.7&&(!guided||answers[3]!==2))notes.push(tr('عنق زجاجة محتمل في المعالج عند 1080p. معالج أسرع قد يرفع الإطارات.','Possible CPU bottleneck at 1080p. A faster CPU may increase FPS.'))
 if(c&&g&&(!guided||gaming())&&c[4]>g[3]*1.85)notes.push(tr('كرت الشاشة قد يحد أداء الألعاب على الدقات العالية. أعطِ ترقيته الأولوية.','The GPU may limit performance at high resolutions. Upgrade it first.'))
 if(b.some(p=>p&&p[1]==null))notes.push(tr('فيه قطعة بدون سعر موثّق. تقدر تجرّب الأداء، ولحساب الإجمالي والحفظ اختر بديلًا مسعّرًا.','Preview performance now. Choose priced alternatives to calculate the total and save.'))
 if(guided&&total(b)>budgets[answers[0]])notes.push(tr('تعدّيت سقف الميزانية بمبلغ ','Over budget by ')+money(total(b)-budgets[answers[0]]))
 return {errors,notes}
}
function details(p,i){
 return [p[2]+' · '+p[3]+' Cores',p[2]+' GB VRAM',[p[2],'DDR'+p[3],p[4]].join(' · '),p[3]+' GB · DDR'+p[2]+' · '+p[4]+' MT/s',(p[2]===.5?'500 GB':p[2]+' TB')+' · NVMe SSD',p[2]+' W',p[2]+' · '+tr(p[4],p[4]==='أبيض'?'White':'Black'),p[2]+' mm · Air'][i]
}
function manual(){quality=2;laptop=false;historyParts=[];guided=false;build=Array(8).fill(null);game=0;editor()}
function edit(i){browse(i)}
function pick(i,j){
 historyParts.push(build.slice())
 build[i]=parts[i][j]||null
 modal.close()
 const y=scrollY
 editor()
 app.querySelectorAll(".part")[i].classList.add("changed")
 window.scrollTo(0,y)
}
function summary(){
 const [c,g,m,r,d]=build
 const ids=guided&&answers[2]?.length?answers[2]:games.map((_,i)=>i)
 const ceiling=resolutions.findLastIndex((_,j)=>ids.filter(i=>fps(c,g,j,i)>=60).length>=Math.ceil(ids.length*.75))
 return `<h3>${tr('وش يناسب تجميعتك؟','Best uses')}</h3><p>${ceiling<0?tr('خفّف الإعدادات للألعاب الثقيلة على 1080p.','Lower graphics settings for demanding games at 1080p.'):tr('تقدير 60 إطار أو أكثر في 75٪ على الأقل من الألعاب ','Estimated 60+ FPS in at least 75% of ')+(guided&&answers[2]?.length?tr('المختارة','your games'):tr('المتاحة','listed games'))+' · <bdi>'+resolutions[ceiling]+' High</bdi>'}</p>
 <p>${tr('البرمجة وOffice','Coding and Office')} · ${r[3]>=32&&c[3]>=8?tr('ممتاز للمشاريع الكبيرة وتعدد المهام','Great for large projects and multitasking'):tr('جيد للدراسة وتطوير المواقع','Good for study and web development')}<br>
 Adobe Premiere · ${r[3]>=32&&c[3]>=8?tr('مناسب لمونتاج 4K','Suitable for 4K editing'):tr('مناسب لمونتاج 1080p','Suitable for 1080p editing')}<br>
 Blender · ${g[2]>=12&&g[3]>=115?tr('جيد للمشاهد المعقدة','Good for complex scenes'):tr('مناسب للمشاهد الخفيفة','Suitable for simple scenes')}</p>
 <small>${tr('الترقية المقترحة','Suggested upgrade')} · ${d[2]<1?tr('زد التخزين إلى 1 TB للألعاب والملفات.','Increase storage to 1 TB for games and files.'):r[3]<32?tr('ارفع الذاكرة إلى 32 GB لتعدد المهام.','Upgrade to 32 GB for multitasking.'):g[2]<12?tr('كرت بذاكرة أكبر يفيدك مع الخامات عالية الدقة.','More VRAM helps with high-resolution textures.'):c[3]<8?tr('معالج بـ 8 أنوية يفيدك في المونتاج.','An 8-core CPU helps with editing.'):tr('التجميعة قوية. زد التخزين إذا كثرت مشاريعك.','Strong build. Add storage as your projects grow.')}</small>`
}
function goals(){
 const [a,u,t,r,l,s,b,k,apps]=answers,[c,g,,,d,,box]=build
 const missing=[]
 const names=(t||[]).map(i=>games[i][0]).concat((apps||[]).map(i=>questions()[8][1][i]))
 if(c&&g)for(const id of t||[]){
 if(fps(c,g,r===3?0:r,id)<[60,120,165][l])missing.push(games[id][0]+' · '+(games[id][4]===60&&l?tr('اللعبة محدودة بـ 60 FPS','Capped at 60 FPS'):tr('أقل من هدفك، جرّب تخفيف الإعدادات','Below target. Try lower settings.')))
 }
 if(d&&d[2]<[.5,1,2,4][s])missing.push(tr('التخزين أقل من طلبك','Less storage than requested'))
 if(b&&g&&gpuBrand(g)!==b)missing.push(tr('شركة الكرت مختلفة عن تفضيلك','Different GPU brand than requested'))
 if(cpuPreference&&c&&cpuPreference!==(c[2].startsWith('AM')?1:2))missing.push(tr('شركة المعالج مختلفة عن تفضيلك','Different CPU brand than requested'))
 if(k&&box&&box[4]!==['','أبيض','أسود'][k])missing.push(tr('لون الصندوق مختلف عن تفضيلك','Different case color than requested'))
 return `<p>${tr('اختياراتك','Your picks')} · <bdi>${names.join(' · ')}</bdi><br>${questions()[3][1][r]} · ${questions()[4][1][l]}</p>`+missing.map(x=>'<small class="warn">'+x+'</small>').join('')
}
function editor(){
 const entering=screenView!==editor
 screenView=editor
 const {errors,notes}=checks(build),count=build.filter(Boolean).length, compatible=count===8&&!errors.length,ready=compatible&&Number.isFinite(total(build))
 show(`<section class="wrap page"><div class="row heading"><h2>${guided?tr('تجميعتك المقترحة','Recommended build'):tr('التجميع اليدوي','Manual build')}</h2><button onclick="${guided?'quiz()':'home()'}">${icon('arrow-right')}${guided?tr('تعديل الإجابات','Edit answers'):tr('الرئيسية','Home')}</button></div>
 ${choices()}
 ${ready?toolsBar()+ratingPanel(build):''}<div class="columns"><div class="list"><div class="row" style="margin-bottom:14px"><h3 style="margin:0">${tr("قطع الجهاز","Components")}</h3>${exploreButton(true)}</div><small>${tr('صور القطع توضيحية وقد تختلف عن الموديل.','Illustrative photos may differ from the model.')}</small>${build.map((p,i)=>`<button class="part" onclick="edit(${i})">${photo(i,p)}<span><small>${label(i)}</small>${p?`<bdi>${p[0]}</bdi><small dir="ltr">${details(p,i)}</small>${priceFlag(i,p)}`:tr('اختر ','Choose ')+label(i)}</span><b>${p?money(p[1]):''}</b>${icon(p?'pencil':'plus')}</button>`).join('')}</div>
 <aside class="panel"><div class="row"><b>${tr('السعر التقديري','Estimated price')}</b><small>${count} ${tr('/ 8 قطع','/ 8 parts')}</small></div>
 <h2>${money(total(build))}</h2><button class="quotes" onclick="priceSources()">${tr('أمازون ومصادر الأسعار','Amazon & price sources')} · <bdi>15–16/12/2026</bdi></button>${build.some((p,i)=>p&&priceFlag(i,p))?'<small class="warn">'+tr('راجع مصادر الأسعار للقطع التي تعذّر تسعيرها من أمازون.','Check price sources for parts without a verified Amazon price.')+'</small>':''}${guided?'<small>'+tr('سقف الميزانية ','Budget limit ')+money(budgets[answers[0]])+'</small>'+goals():''}
 <div aria-live="polite">${errors.length?errors.map(x=>'<div class="alert red">'+icon('circle-alert')+x+'</div>').join(''):'<div class="alert">'+icon('shield-check')+(compatible?tr('القطع متوافقة حسب الفحص الأساسي','Basic compatibility checks passed'):count?tr('ما فيه تعارض ظاهر حتى الآن','No conflicts detected so far'):tr('ابدأ باختيار القطع لفحص التوافق','Select components to check compatibility'))+'</div>'}
 ${notes.map(x=>'<div class="alert warn">'+icon('triangle-alert')+x+'</div>').join('')}</div>
 ${ready?suggestion():''}${compatible?summary():''}
 <button class="btn primary" onclick="bench()" ${compatible?'':'disabled'}>${icon('chart-no-axes-column')} ${tr('عرض البنشمارك','View benchmarks')} ${icon('arrow-left')}</button>
 ${compatible?'':'<small>'+tr('اختر ٨ قطع متوافقة لعرض الأداء.','Choose eight compatible components.')+'</small>'}
 <div class="extras">${ready?action(tr('تحميل ومعاينة PDF','Download & preview PDF'),'report()','download','plain'):''}${historyParts.length?action(tr('تراجع','Undo'),'build=historyParts.pop();editor()','undo-2','plain'):''}</div>
 </aside></div>${compatible?selectedBenchmarks(...build):''}</section>`,guided?-1:1)
 if(entering)revealSteps('.list .part')
 else app.firstElementChild.style.animation='none'
}
function selectedBenchmarks(cpu,gpu){
 if(!guided||!gaming()||!answers[2]?.length)return ''
 const target=(laptop?[30,60,120]:[60,120,165])[answers[4]]
 const preset=['Low','Medium','High','Ultra'][quality]
 return `<section class="favorites panel">
 <h3>${tr('بنشمارك ألعابك','Your game benchmarks')}</h3>
 <small>${tr('متوسط الإطارات التقديري','Estimated average FPS')} · ${preset} · ${tr('هدفك','Target')} <bdi>${target} FPS</bdi></small>
 <div class="favGrid">${answers[2].map(i=>{
 const [name,id]=games[i]
 return `<button class="favGame" onclick="game=${i};bench()">
 <img src="${gameCover(id)}" alt=""><bdi>${name}</bdi>
 <span class="favStats" dir="ltr">${['1080p','1440p','4K'].map((res,r)=>{
 const value=fps(cpu,gpu,r,i,quality)
 return `<span><small>${res}</small><strong class="${value>=target?'hit':''}">${value} FPS</strong></span>`
 }).join('')}</span></button>`
 }).join('')}</div><button class="method" onclick="methodology()">${icon('circle-help')}${tr('طريقة التقدير ومراجع الاختبارات','Method and references')}</button></section>`
}
