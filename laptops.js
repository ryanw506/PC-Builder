// Jarir Saudi product pages. CPU and GPU scores are estimates for the demo.
const laptops=[
 ['HP Notebook 14',2499,'hp-laptops-688976','Core 5 120U','Intel Graphics',14,8,512,83,10,0],
 ['HP OmniBook 3',2699,'hp-omnibook-3-laptops-688977','Core 5 315','Intel Graphics',14,8,512,93,14,0],
 ['ASUS Vivobook 15',3599,'asus-vivobook-laptops-676941','Core 7 150U','Intel Graphics',15.6,16,512,88,13,0],
 ['HP Victus 15',4999,'hp-victus-laptops-688955','Core 7 230H','GeForce RTX 3050',15.6,16,512,107,36,4],
 ['HP OmniBook 5',4999,'hp-omnibook-5-laptops-688953','Core Ultra 5 322','Intel Graphics',14,16,512,104,21,0],
 ['HP HyperX OMEN 15',5999,'hp-omen-laptops-688967','Ryzen 7 8745HX','GeForce RTX 5050',15.3,16,512,118,67,8],
 ['MSI Cyborg 15 Max',6599,'msi-cyborg-15-laptops-682818','Core 7 240H','GeForce RTX 5060',15.6,16,512,110,78,8],
 ['MSI Stealth 16',10999,'msi-stealth-16-laptops-678254','Core Ultra 9 386H','GeForce RTX 5070 Ti',16,32,1024,135,115,12]
].map(([name,price,slug,cpu,gpu,size,ram,ssd,cpuScore,gpuScore,vram])=>({
 name,price,sku:slug.split('-').pop(),url:'https://www.jarir.com/sa-en/'+slug+'.html',
 cpu,gpu,size,ram,ssd,cpuScore,gpuScore,vram
}))
const limits=[2500,3000,4000,5000,6000,7000,9000,11000]
let laptop=false, ranked=[], selectedLaptop
function devices(){
 screenView=devices
 show(`<section class="panel quiz devices">
 <button onclick="home()">${icon('arrow-right')}${tr('الرئيسية','Home')}</button>
 <h2>${tr('وش نوع الجهاز اللي تبيه؟','Which device suits you?')}</h2>
 <p>${tr('اختر نوع الجهاز عشان نخصّص لك الأسئلة.','Pick a device to tailor your questions.')}</p>
 <div class="deviceGrid">${[false,true].map(m=>`<button onclick="start(${m})">
 <div class="deviceArt">${m?screenArt():'<img src="assets/pc.png" alt="">'}</div>
 <b>${m?tr('لابتوب','Laptop'):tr('بي سي','Desktop PC')} ${icon('arrow-left')}</b>
 <small>${m?tr('جهاز جاهز مع رابط الشراء من جرير','A ready-made laptop with a Jarir link'):tr('تجميعة تقدر تعدّل كل قطعة فيها','A build you can customize part by part')}</small></button>`).join('')}</div></section>`)
}
function screenArt(){
 return '<div class="notebook" aria-hidden="true"><div>'+icon('layers')+'</div></div>'
}
function laptopSteps(){
 const mixed=gaming()&&working()
 return [0,1,gaming()?2:8,...(mixed?[8]:[]),3,4,5,6,...(mixed?[]:[7])]
}
function laptopQuestions(){
 const q=questions()
 q[0]=[tr('كم أعلى ميزانية للابتوب؟','Maximum laptop budget?'),limits.map(money),tr('بنرشّح جهاز ضمن سقفك حسب الأسعار المسجّلة.','Based on prices saved in the catalog.')]
 q[3]=[tr('وش حجم الشاشة المناسب لك؟','Preferred screen size?'),tr(['ما يفرق','14 بوصة','15 إلى 16 بوصة'],['No preference','14 inches','15–16 inches'])]
 q[4]=gaming()?[tr('كم إطار تستهدف على 1080p؟','Target FPS at 1080p?'),['30 FPS','60 FPS','120 FPS']]:q[4]
 q[5]=[tr('كم رام تفضّل؟','Preferred memory?'),['8 GB','16 GB','32 GB',tr('ما أدري','Not sure')]]
 q[6]=[tr('وش أهم شيء بالنسبة لك؟','What matters most?'),tr(['توفير الميزانية','سهولة التنقل','أقوى أداء','توازن السعر والأداء'],['Save money','Portability','Peak performance','Value for money'])]
 q[7]=[tr('كم تخزين تحتاج؟','How much storage do you need?'),['512 GB SSD','1 TB SSD',tr('ما يفرق','No preference')]]
 return q
}
// Pass laptop performance estimates to the same FPS model used by desktop builds.
function hardware(p){
 return [[p.cpu,null,null,null,p.cpuScore],[p.gpu,null,p.vram,p.gpuScore]]
}
function rankLaptops(){
 const [cap,uses,titles,size,level,ram,priority,disk,apps]=answers
 const creative=uses.includes(1)||apps?.some(i=>i<2)
 function score(p){
 const [c,g]=hardware(p)
 let value=p.cpuScore*(working()?.45:.16)+p.ram*(working()?1.2:.45)
 if(gaming())value+=titles.reduce((s,i)=>s+Math.min([30,60,120][level],fps(c,g,0,i)),0)*2/titles.length+p.gpuScore*.34
 if(creative)value+=p.gpuScore*.65
 if(uses.includes(2)||apps?.includes(2))value+=p.cpuScore*.25
 if(!gaming())value+=level*(p.ram*.8+p.cpuScore*.12)
 if(size&&((size===1)===(p.size===14)))value+=32
 if(ram!==3&&p.ram>=[8,16,32][ram])value+=28
 if(!(gaming()&&working())&&disk===1&&p.ssd>=1024)value+=38
 if(priority===1&&p.size===14)value+=105
 if(priority===2)value+=p.gpuScore*.55+p.cpuScore*.35
 return value-p.price*[.048,.012,.001,.016][priority]
 }
 ranked=laptops.filter(p=>p.price<=limits[cap]).sort((a,b)=>score(b)-score(a))
 selectedLaptop=ranked[0]
 laptopResult()
}
function laptopNote(){
 return '<small>'+tr('الأداء تقديري والجهاز موصول بالشاحن. يختلف حسب طاقة الكرت والتبريد. دقات المقارنة ما تعني أن الشاشة تدعمها كلها.','Estimates assume AC power. Cooling and GPU power affect results. Comparison resolutions may require an external display.')+'</small>'
}
function laptopResult(){
 screenView=laptopResult
 const p=selectedLaptop,[c,g]=hardware(p),q=laptopQuestions(),warnings=[]
 const [cap,uses,titles,size,level,ram,priority,disk]=answers
 if(size&&((size===1)!==(p.size===14)))warnings.push(tr('مقاس الشاشة مختلف عن طلبك.','Screen size differs from your preference.'))
 if(p.ram<[8,16,32,0][ram])warnings.push(tr('الرام أقل من طلبك.','Less memory than requested.'))
 if(laptopSteps().includes(7)&&disk===1&&p.ssd<1024)warnings.push(tr('المساحة أقل من 1 تيرابايت.','Storage is below 1 TB.'))
 const low=titles?.filter(i=>fps(c,g,0,i)<[30,60,120][level])
 if(low?.length)warnings.push(tr('أقل من هدف الإطارات في ','Below target FPS in ')+low.map(i=>games[i][0]).join(' · '))
 const specs=[['cpu',label(0),p.cpu],['gpu',label(1),p.gpu],['monitor',tr('الشاشة','Display'),p.size+'″'],['memory-stick',label(3),p.ram+' GB'],['hard-drive',label(4),p.ssd===1024?'1 TB SSD':'512 GB SSD']]
 show(`<section class="wrap page"><div class="row heading"><h2>${p===ranked[0]?tr('اللابتوب المقترح','Recommended laptop'):tr('خيار بديل','Alternative laptop')}</h2><button onclick="quiz()">${icon('arrow-right')}${tr('تعديل الإجابات','Edit answers')}</button></div>
 <div class="columns"><div class="panel machine"><div class="deviceArt">${screenArt()}</div><h2><bdi>${p.name}</bdi></h2><small>Jarir · SKU ${p.sku}</small>
 ${specs.map(([i,t,v])=>`<div class="row spec"><span>${icon(i)} ${t}</span><bdi>${v}</bdi></div>`).join('')}</div>
 <aside class="panel"><small>${tr('السعر المرجعي لدى جرير · 15/12/2026','Jarir reference price · 15/12/2026')}</small><h2>${money(p.price)}</h2>
 <small>${tr('ميزانيتك','Budget')} · ${money(limits[cap])}</small>
 <a class="btn primary" href="${p.url}" target="_blank" rel="noopener noreferrer">${tr('عرض المنتج في جرير','View at Jarir')} ${icon('arrow-left')}</a>
 <small>${tr('استخدمنا جرير لعدم تأكيد نفس رقم الموديل في أمازون السعودية. تأكد من التوفر والسعر.','Exact model not verified on Amazon.sa. Confirm price and availability at Jarir.')}</small>
 <h3>${tr('مدى ملاءمته لك','How it fits')}</h3>
 <p>${q[1][1].filter((_,i)=>uses.includes(i)).join(' · ')} — ${q[6][1][priority]}</p>
 <p>${p.vram?tr('كرت منفصل للألعاب وتسريع المونتاج.','Dedicated graphics for games and video editing.'):tr('مناسب للدراسة والتصفح. الكرت المدمج محدود في الألعاب الثقيلة والتصميم ثلاثي الأبعاد.','Good for study and browsing. Integrated graphics limit demanding games and 3D work.')}</p>
 ${warnings.map(t=>'<div class="alert warn">'+t+'</div>').join('')}
 ${(titles||[]).map(i=>`<div class="row"><bdi>${games[i][0]}</bdi><bdi>${fps(c,g,0,i)} FPS</bdi></div>`).join('')}
 ${gaming()?'<small>1080p · High</small>':''}
 ${action(tr('عرض البنشمارك','View benchmarks'),'bench()','chart-no-axes-column')}
 ${button('PDF','report()','download')}${laptopNote()}</aside></div>
 ${ranked.length>1?`<h3>${tr('خيارات ضمن ميزانيتك','Within your budget')}</h3><div class="alternatives">${ranked.map((x,i)=>`<button class="product ${p===x?'selected':''}" onclick="selectedLaptop=ranked[${i}];laptopResult()"><bdi>${x.name}</bdi><b>${money(x.price)}</b></button>`).join('')}</div>`:''}
 </section>`)
}

