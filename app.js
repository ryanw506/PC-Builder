const app=document.querySelector('#app'), modal=document.querySelector('#modal')
const icon=n=>icons[n], money=n=>!Number.isFinite(n)?tr('غير مسعّر','Unpriced'):n.toLocaleString('en-US')+tr(' ر.س',' SAR')
const badge=n=>'<span class="badge">'+icon(n)+'</span>'
const action=(title,fn,i='arrow-left',cl='primary')=>`<button class="btn ${cl}" onclick="${fn}">${title} ${icon(i)}</button>`
let build=[], answers=[], step=0, guided=false, game=0
document.querySelector('#profile').innerHTML=icon('user-round')
function show(html,tab=-1){
 app.innerHTML=html
 document.querySelectorAll('nav button').forEach((b,i)=>b.classList.toggle('active',i===tab))
 window.scrollTo(0,0)
}
function popup(title,body){
 modal.classList.remove('wide')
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
 document.querySelectorAll('nav button').forEach((el,i)=>el.textContent=tr(['الرئيسية','التجميع اليدوي','التجميعات','عن المشروع'],['Home','Manual build','Builds','About'])[i])
 document.querySelector('.author div').innerHTML='<small>'+tr('تقديم','Presented by')+'</small>'+tr('ريان الوهيبي','Rayan Al-Wohaibi')
 document.querySelector('#lang').textContent=tr('EN','عربي')
 const toggle=document.querySelector('#theme')
 toggle.innerHTML=icon(dark?'sun':'moon')
 toggle.title=dark?tr('الوضع الفاتح','Light mode'):tr('الوضع الداكن','Dark mode')
 toggle.setAttribute('aria-label',toggle.title)
 try{localStorage.pcLang=root.lang;localStorage.pcThemeV2=dark?'dark':'light'}catch{}
}
function switchTheme(){dark=!dark;header()}
function switchLang(){en=!en;header();const y=scrollY;screenView();scrollTo(0,y)}
function help(){
 popup(tr('كيف يعمل الموقع؟','How it works'),tr(`<h3>١. اختر نقطة البداية</h3><p>اختر لابتوب وجاوب على ٨ أسئلة لعرض موديل من جرير، أو اختر بي سي وجاوب على ٨ أو ٩ أسئلة، أو جمّع جهازك يدويًا. تقدر تختار أكثر من استخدام ولعبة وبرنامج. نقارن التجميعات في نطاق ميزانيتك حسب اختياراتك.</p>
 <h3>٢. راجع التوافق</h3><p>الفحص يشمل المقبس والرام ومقاس اللوحة وارتفاع المبرّد والطاقة. قبل الشراء تأكد من طول نسخة الكرت والموصلات وإصدار BIOS.</p>
 <h3>٣. استكشف الأداء</h3><p>بعد اكتمال التجميعة وحل التعارضات، افتح البنشمارك وقارن بين ثلاث دقات. الأرقام تقديرات تعليمية والأسعار تقريبية للقطع فقط.</p>
 <small>مشروع التقنية الرقمية · إعداد وتقديم ريان الوهيبي</small>`,`<h3>1. Choose a starting point</h3><p>Answer 8 questions for a laptop from Jarir, 8 or 9 for a desktop, or select parts manually. Pick multiple activities, games and apps. We rank builds in your price range based on your choices.</p>
 <h3>2. Check compatibility</h3><p>We check the socket, memory, board size, cooler height and power. Verify card length, connectors and BIOS version before buying.</p>
 <h3>3. Explore performance</h3><p>Complete the build and resolve conflicts to compare three resolutions. Performance is estimated for demonstration. Prices cover parts only.</p><small>Digital Technology project · Rayan Al-Wohaibi</small>`))
}
function home(){
 screenView=home
 show(`<div class="wrap landing">
 <section class="hero">
 <div class="intro">
 <span class="tag">${icon('sparkles')} ${tr('منصّة تجميع الكمبيوتر','Custom PC configurator')}</span>
 <h1>${tr('جمّع جهازك','Build your PC')}<br><em>${tr('على طريقتك.','your way.')}</em></h1>
 <p>${tr('خلّنا نساعدك تختار القطع المناسبة لاحتياجك وميزانيتك، أو ابدأ تجميعتك بنفسك.','Find parts that fit your needs and budget, or put together your own build.')}</p>
 ${[['sparkles',tr('ساعدني أختار','Help me choose'),tr('اختر بي سي أو لابتوب يناسب ميزانيتك','Find a desktop or laptop for your budget'),'devices()'],['sliders-horizontal',tr('بجمّع بنفسي','Build it myself'),tr('اختر كل قطعة في جهازك من الصفر','Handpick each component from scratch'),'manual()']].map(([i,t,d,f])=>`<button class="choice" onclick="${f}">${badge(i)}<span>${t}<small>${d}</small></span>${icon('arrow-left')}</button>`).join('')}
 </div>
 <div class="visual"><div class="dots"></div><img src="assets/pc.png" alt="${tr('جهاز كمبيوتر أبيض بإضاءة بنفسجية','White PC with purple lighting')}">
 ${badge('cpu')}${badge('gpu')}${badge('memory-stick')}</div>
 </section>
 <section class="benefits">${[['shield-check',tr('فحص التوافق','Compatibility check'),tr('تأكد من توافق القطع مع بعض','Check that your parts fit')],['wallet',tr('حساب التكلفة','Live pricing'),tr('تابع السعر بالريال السعودي','Track the total in SAR')],['chart-no-axes-column',tr('تقدير الأداء','Performance'),tr('شوف أداء جهازك في الألعاب','Explore gaming benchmarks')]].map(([i,t,d])=>`<div>${badge(i)}<div>${t}<small>${d}</small></div></div>`).join('')}</section>
 </div>`,0)
}
const gaming=()=>!!answers[1]?.includes(0)
const working=()=>!!answers[1]?.some(i=>i!==0)
function order(){if(laptop)return laptopSteps();return [0,1,...(gaming()?[2]:[]),...(working()||!gaming()?[8]:[]),3,4,5,6,7]}
function questions(){
 return [
 [tr('كم ميزانيتك للجهاز؟','What’s your budget?'),budgets.map((n,i)=>(i?money(budgets[i-1])+tr(' إلى ',' to '):tr('حتى ','Up to '))+money(n)),tr('السعر يشمل الصندوق والقطع الداخلية فقط.','Includes the case and internal components only.')],
 [tr('وش استخداماتك للجهاز؟','How will you use your PC?'),tr(['الألعاب','المونتاج والتصميم','البرمجة','الدراسة والتصفح'],['Gaming','Editing & design','Programming','Study & browsing'])],
 [tr('وش ألعابك المفضلة؟','Which games do you play?'),games.map(g=>g[0])],
 [tr('وش دقة شاشتك؟','What’s your screen resolution?'),resolutions.concat(tr('ما أدري','Not sure'))],
 gaming()?[tr('كم إطار تستهدف؟','What’s your FPS target?'),['60 FPS','120 FPS',tr('165 FPS أو أكثر','165 FPS or more')]]:[tr('كيف طبيعة شغلك؟','How demanding is your work?'),tr(['مهام خفيفة','عدة برامج مع بعض','مشاريع كبيرة'],['Light tasks','Multitasking','Large projects'])],
 [tr('كم مساحة تخزين تحتاج؟','How much storage do you need?'),['500 GB','1 TB','2 TB','4 TB']],
 [tr('تفضّل شركة معيّنة لكرت الشاشة؟','Preferred graphics brand?'),[tr('ما تفرق','No preference'),'NVIDIA GeForce','AMD Radeon']],
 [tr('وش لون الصندوق اللي تفضّله؟','Preferred case color?'),tr(['ما يفرق','أبيض','أسود'],['No preference','White','Black']),tr('نعطي الأولوية للتوافق والميزانية إذا تعذّر تحقيق كل التفضيلات.','We prioritize compatibility and budget over preferences.')],
 [tr('وش البرامج اللي تستخدمها؟','Which apps do you use?'),['Adobe Premiere Pro','Blender','VS Code',tr('المتصفح وOffice','Browser & Office')]]
 ]
}
function start(mobile=false){laptop=mobile;answers=[];step=0;quiz()}
function quiz(){
 screenView=quiz
 const steps=order(),id=steps[step],multi=[1,2,8].includes(id),chosen=answers[id]
 const [q,opts,hint]=(laptop?laptopQuestions():questions())[id]
 const disabled=multi?!chosen?.length:chosen==null
 show(`<section class="panel quiz"><div class="row"><b>${tr('السؤال','Question')} ${step+1} ${tr('من','of')} ${steps.length}</b><button onclick="home()">${tr('خروج','Exit')} ${icon('x')}</button></div>
 <progress max="${steps.length}" value="${step+1}"></progress><h2>${q}</h2><p>${multi?tr('تقدر تختار أكثر من خيار','Select all that apply')+' · '+(chosen?.length||0)+' '+tr('محدد','selected'):hint||tr('اختر خيار واحد عشان نحدد الأنسب لك.','Choose one option.')}</p>
 <div class="options ${multi?'multi':''} ${id===2?'covers':''}">${opts.map((t,i)=>{
 const on=multi?!!chosen?.includes(i):chosen===i
 return `<button aria-pressed="${on}" class="${on?'selected':''}" onclick="choose(${i})">${id===2?'<img src="assets/'+games[i][1]+'.jpg" alt="">':''}<bdi>${t}</bdi><span>${on?icon('check'):''}</span></button>`}).join('')}</div>
 <div class="row"><button onclick="step?(step--,quiz()):devices()">${icon('arrow-right')} ${tr('رجوع','Back')}</button>
 <button class="btn primary" ${disabled?'disabled':''} onclick="advance()">${step===steps.length-1?(laptop?tr('اعرض اللابتوب','Find my laptop'):tr('اعرض تجميعتي','Show my build')):tr('التالي','Next')} ${icon('arrow-left')}</button></div></section>`)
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
 document.querySelectorAll('.options button')[i].focus({preventScroll:true})
 scrollTo(0,y)
}
function advance(){
 if(step<order().length-1){step++;quiz();return}
 guided=true
 game=answers[2]?.[0]??0
 historyParts=[]
 analyze()
}


const total=b=>b.some(p=>p&&p[1]==null)?NaN:b.reduce((s,p)=>s+(p?.[1]||0),0)
const power=(c,g)=>Math.max(g[4],Math.ceil((c[5]+g[5]+65)*1.2))
function fps(c,g,r,id,q=2){
 const data=games[id]
 return Math.round(Math.min(id===1?60:Infinity,data[3]*c[4]/100*[1.12,1.06,1,.94][q],g[3]*data[2][r]*[1.5,1.22,1,.78][q]*(r===2&&g[2]<10?.84:1)))
}
function recommend(){
 const [limit,use,task,res,level,space,brand,color]=answers
 const cap=budgets[limit], apps=answers[8]||[],play=gaming(),work=working()
 const render=apps.includes(1),editing=apps.includes(0)||use.includes(1)
 const load=play?1:level
 const target=[60,120,165][level], r=res===3?0:res
 let best=-Infinity,result
 const options=parts.map((row,i)=>row.filter((p,j)=>sources[i][j][1]===0))
 // نقارن القطع المؤثرة في الأداء، ونختار قطعاً متوافقة بأسعار أمازون
 for(const c of options[0])for(const g of options[1]){
 if(c[4]<g[3]*.7)continue
 const ps=options[5].filter(p=>p[2]>=power(c,g)).sort((a,b)=>a[2]-b[2])[0]
 const cooler=options[7].find(p=>p[3]>=(c[5]>150?2:1))
 for(const gen of [4,5]){
 const board=options[2].find(p=>p[2]===c[2]&&p[3]===gen)
 if(!board)continue
 for(const size of [16,32,64]){
 const ram=options[3].find(p=>p[2]===gen&&p[3]===size)
 if(!ram)continue
 for(const disk of [.5,1,2,4].slice(0,space+1).map(t=>options[4].find(p=>p[2]===t)))for(const paint of ['أبيض','أسود']){
 const box=options[6].find(p=>p[4]===paint&&(board[4]===p[2]||p[2]==='ATX'))
 if(!box||!disk)continue
 const b=[c,g,board,ram,disk,ps,box,cooler],sum=total(b)
 if(sum>cap)continue
 const nvidia=g[0].startsWith('GeForce')
 const gameScore=play?task.reduce((s,id)=>{
 const frames=fps(c,g,r,id)
 return s+Math.min(frames,target)*2+frames*.14+g[3]*.35+c[4]*(id===2?.56:.23)
 },0)/task.length:0
 const workScore=c[3]*([2,4,6][load]+(use.includes(2)||apps.includes(2)?1:0))+c[4]*.42+
 g[3]*(render?1:editing?.65:.07)+(render&&nvidia?28:0)+r*g[3]*.06
 let score=play?(work?gameScore*.65+workScore*.35:gameScore):workScore
 const need=work&&apps.length>=3?64:play?32:[16,32,64][level]
 score+=Math.min(need,size)*(work?1.65:.85)
 score+=Math.log2(b[4][2]*2)*17+(brand===(nvidia?1:2)?35:0)+(color===(paint==='أبيض'?1:2)?11:0)
 score-=sum*(use.length===1&&use.includes(3)?.018:.004)
 if(sum<(budgets[limit-1]||0))score-=1000
 if(score>best){best=score;result=b}
 }
 }
 }
 }
 return result
}
function checks(b){
 const [c,g,m,r,d,p,k,f]=b,errors=[],notes=[]
 if(c&&m&&c[2]!==m[2])errors.push(tr('المعالج يحتاج مقبس ','The CPU needs ')+c[2]+tr(' واللوحة مقبسها ',' but the board uses ')+m[2]+tr('. غيّر أحدهما.','. Change either part.'))
 if(m&&r&&m[3]!==r[2])errors.push(tr('اللوحة تحتاج ذاكرة DDR','The board needs DDR')+m[3]+tr(' بدل DDR',' instead of DDR')+r[2]+'.')
 if(m&&k&&m[4]==='ATX'&&k[2]==='mATX')errors.push(tr('اللوحة أكبر من الصندوق. اختر صندوق ATX.','The board is too large. Choose an ATX case.'))
 if(k&&f&&f[2]>k[3])errors.push(tr('ارتفاع المبرّد يتجاوز الحد المسموح للصندوق وهو ','Cooler exceeds the case clearance of ')+k[3]+tr(' مم.',' mm.'))
 if(p&&g&&p[2]<(c?power(c,g):g[4])) errors.push(tr('مزود الطاقة أقل من توصيتنا. اختر ','Power supply below our recommendation. Choose ')+parts[5].find(x=>x[2]>=(c?power(c,g):g[4]))[2]+tr(' واط أو أعلى.',' W or higher.'))
 if(c&&f&&c[5]>150&&f[3]===1)notes.push(tr('مع الضغط الطويل نوصي بمبرّد أقوى مثل AK620.','For sustained loads consider a stronger cooler like the AK620.'))
 if(c&&g&&c[4]<g[3]*.7)notes.push(tr('عنق زجاجة محتمل في المعالج عند 1080p. معالج أسرع قد يرفع الإطارات.','Possible CPU bottleneck at 1080p. A faster CPU may increase FPS.'))
 if(c&&g&&c[4]>g[3]*1.85)notes.push(tr('كرت الشاشة قد يحد أداء الألعاب على الدقات العالية. أعطِ ترقيته الأولوية.','The GPU may limit performance at high resolutions. Upgrade it first.'))
 if(b.some(p=>p&&p[1]==null))notes.push(tr('تعذر تأكيد سعر إحدى القطع. اختر بديلًا مسعّرًا لحساب الإجمالي.','Choose a priced alternative to calculate the total.'))
 if(guided&&total(b)>budgets[answers[0]])notes.push(tr('تعدّيت سقف الميزانية بمبلغ ','Over budget by ')+money(total(b)-budgets[answers[0]]))
 return {errors,notes}
}
function details(p,i){
 return [p[2]+' · '+p[3]+' Cores',p[2]+' GB VRAM',[p[2],'DDR'+p[3],p[4]].join(' · '),p[3]+' GB · DDR'+p[2]+' · '+p[4]+' MT/s',(p[2]===.5?'500 GB':p[2]+' TB')+' · NVMe SSD',p[2]+' W',p[2]+' · '+tr(p[4],p[4]==='أبيض'?'White':'Black'),p[2]+' mm · Air'][i]
}
function manual(){laptop=false;historyParts=[];guided=false;build=Array(8).fill(null);game=0;editor()}
function edit(i){
 popup(tr('اختر ','Choose ')+label(i),'<small>'+tr('الصور للتوضيح وقد تختلف عن الموديل.','Photos are illustrative and may differ from the model.')+'</small>'+parts[i].map((p,j)=>{
 const next=build.slice();next[i]=p
 const warnings=checks(next).errors.filter(s=>!checks(build).errors.includes(s))
 return `<button class="product ${build[i]===p?'selected':''}" onclick="pick(${i},${j})" ${p[1]==null?'disabled':''}>${photo(i,p)}<span><bdi>${p[0]}</bdi><small dir="ltr">${details(p,i)}</small>${priceFlag(i,p)}${warnings.map(t=>'<small class="red">'+t+'</small>').join('')}</span><b>${money(p[1])}</b></button>`
 }).join('')+(build[i]?`<button class="red" onclick="pick(${i},-1)">${tr('إزالة القطعة','Remove component')}</button>`:''))
}
function pick(i,j){
 historyParts.push(build.slice())
 build[i]=parts[i][j]||null
 modal.close()
 const y=scrollY
 editor()
 window.scrollTo(0,y)
}
function summary(){
 const [c,g,m,r,d]=build
 return `<h3>${tr('وش يناسب تجميعتك؟','Best uses')}</h3><p>${tr('الألعاب على ','Gaming at ')}<bdi>${g[3]>=175?'4K':g[3]>=100?'1440p':'1080p'}</bdi>${tr('، الدراسة، التصفح والمهام اليومية.',', study, browsing and everyday tasks.')}</p>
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
 if(fps(c,g,r===3?0:r,id)<[60,120,165][l])missing.push(games[id][0]+' · '+(id===1&&l?tr('اللعبة محدودة بـ 60 FPS','Capped at 60 FPS'):tr('أقل من هدفك، جرّب تخفيف الإعدادات','Below target. Try lower settings.')))
 }
 if(d&&d[2]<[.5,1,2,4][s])missing.push(tr('التخزين أقل من طلبك','Less storage than requested'))
 if(b&&g&&g[0].startsWith('GeForce')!==(b===1))missing.push(tr('شركة الكرت مختلفة عن تفضيلك','Different GPU brand than requested'))
 if(k&&box&&box[4]!==['','أبيض','أسود'][k])missing.push(tr('لون الصندوق مختلف عن تفضيلك','Different case color than requested'))
 return `<p>${tr('اختياراتك','Your picks')} · <bdi>${names.join(' · ')}</bdi><br>${questions()[3][1][r]} · ${questions()[4][1][l]}</p>`+missing.map(x=>'<small class="warn">'+x+'</small>').join('')
}
function editor(){
 screenView=editor
 const {errors,notes}=checks(build),count=build.filter(Boolean).length, ready=count===8&&!errors.length&&Number.isFinite(total(build))
 show(`<section class="wrap page"><div class="row heading"><h2>${guided?tr('تجميعتك المقترحة','Recommended build'):tr('التجميع اليدوي','Manual build')}</h2><button onclick="${guided?'quiz()':'home()'}">${icon('arrow-right')}${guided?tr('تعديل الإجابات','Edit answers'):tr('الرئيسية','Home')}</button></div>
 ${ready?toolsBar()+stats():''}<div class="columns"><div class="list"><small>${tr('صور القطع توضيحية وقد تختلف عن الموديل.','Illustrative photos may differ from the model.')}</small>${build.map((p,i)=>`<button class="part" onclick="edit(${i})">${photo(i,p)}<span><small>${label(i)}</small>${p?`<bdi>${p[0]}</bdi><small dir="ltr">${details(p,i)}</small>${priceFlag(i,p)}`:tr('اختر ','Choose ')+label(i)}</span><b>${p?money(p[1]):''}</b>${icon(p?'pencil':'plus')}</button>`).join('')}</div>
 <aside class="panel"><div class="row"><b>${tr('السعر التقديري','Estimated price')}</b><small>${count} ${tr('/ 8 قطع','/ 8 parts')}</small></div>
 <h2>${money(total(build))}</h2><button class="quotes" onclick="priceSources()">${tr('أمازون ومصادر الأسعار','Amazon & price sources')} · 15/12/2026</button>${build.some((p,i)=>p&&priceFlag(i,p))?'<small class="warn">'+tr('راجع مصادر الأسعار للقطع التي تعذّر تسعيرها من أمازون.','Check price sources for parts without a verified Amazon price.')+'</small>':''}${guided?'<small>'+tr('سقف الميزانية ','Budget limit ')+money(budgets[answers[0]])+'</small>'+goals():''}
 <div aria-live="polite">${errors.length?errors.map(x=>'<div class="alert red">'+icon('circle-alert')+x+'</div>').join(''):'<div class="alert">'+icon('shield-check')+(ready?tr('القطع متوافقة حسب الفحص الأساسي','Basic compatibility checks passed'):count?tr('ما فيه تعارض ظاهر حتى الآن','No conflicts detected so far'):tr('ابدأ باختيار القطع لفحص التوافق','Select components to check compatibility'))+'</div>'}
 ${notes.map(x=>'<div class="alert warn">'+icon('triangle-alert')+x+'</div>').join('')}</div>
 ${ready?suggestion()+summary():''}
 <button class="btn primary" onclick="bench()" ${ready?'':'disabled'}>${icon('chart-no-axes-column')} ${tr('عرض البنشمارك','View benchmarks')} ${icon('arrow-left')}</button>
 ${ready?'':'<small>'+tr('اختر ٨ قطع مسعّرة ومتوافقة لعرض الأداء.','Choose eight compatible parts with verified prices.')+'</small>'}
 <div class="extras">${ready?action(tr('تحميل الملخص PDF','Download PDF summary'),'report()','download','plain'):''}${historyParts.length?action(tr('تراجع','Undo'),'build=historyParts.pop();editor()','undo-2','plain'):''}</div>
 </aside></div></section>`,guided?-1:1)
}
function bench(){
 const setting=['Low','Medium','High','Ultra'][quality]
 screenView=bench
 const [c,g]=laptop?hardware(selectedLaptop):build, values=resolutions.map((_,i)=>fps(c,g,i,game,quality)),best=values.findLastIndex(x=>x>=60)
 show(`<section class="wrap page"><div class="row heading"><h2>${tr('بنشمارك الألعاب','Gaming benchmarks')}</h2><button onclick="laptop?laptopResult():editor()">${icon('arrow-right')} ${laptop?tr('ارجع للابتوب','Back to laptop'):tr('ارجع لتجميعتك','Back to build')}</button></div>
 <p><bdi>${c[0]} + ${g[0]}</bdi></p>${laptop?laptopNote():''}
 ${qualityButtons()}<div class="games">${games.map(([name,id],i)=>`<button class="${i===game?'current':''}" onclick="game=${i};bench()" aria-label="${name}"><img src="assets/${id}.jpg" alt="${name}"></button>`).join('')}</div>
 <div class="panel result"><div><img src="assets/${games[game][1]}.jpg" alt=""><h3>${games[game][0]}</h3><p>${best<0?tr('جرّب 1080p مع تخفيف جودة الرسوم.','Try 1080p with lower graphics settings.'):tr('ننصح بدقة <bdi>','Try <bdi>')+resolutions[best]+tr('</bdi> لاستهداف 60 إطار أو أكثر.','</bdi> for 60 FPS or more.')} ${game===1?tr('اللعبة محدودة بـ 60 إطار.','This game is capped at 60 FPS.'):''}</p></div>
 <div><h3>${tr('متوسط الإطارات المتوقع','Estimated average FPS')}</h3>${values.map((v,i)=>`<div class="row"><bdi>${resolutions[i]}</bdi><bdi>${v} FPS</bdi></div><div class="track"><div style="width:${100*v/Math.max(...values,60)}%"></div></div>`).join('')}</div></div>
 ${guided&&answers[2]?.length>1?`<section class="compare panel"><h3>${tr('مقارنة ألعابك','Your games')} · FPS</h3><table><thead><tr><th>${tr('اللعبة','Game')}</th>${resolutions.map(r=>'<th>'+r+'</th>').join('')}</tr></thead><tbody>${answers[2].map(i=>'<tr><td><button onclick="game='+i+';bench()">'+games[i][0]+'</button></td>'+resolutions.map((_,r)=>'<td>'+fps(c,g,r,i,quality)+'</td>').join('')+'</tr>').join('')}</tbody></table></section>`:''}
 <p class="fine">${tr('تقديرات تعليمية على إعدادات '+setting+' بالدقة الأصلية، بدون تتبع أشعة أو توليد إطارات. النتائج الفعلية تختلف حسب المشهد والتحديثات.','Estimated at native resolution on '+setting+' without ray tracing or frame generation. Results vary by scene and patch.')} <a href="https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html" target="_blank" rel="noopener">${tr('مرجع لمقارنة الكروت','GPU comparison')}</a> · ${tr('صور الألعاب من Steam.','Game images from Steam.')}</p></section>`)
}
header()
home()




