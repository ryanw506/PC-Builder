// The preview and the A4 export share one drawing and a single map of links.
const report=(()=>{
 const W=840,H=1188,pixelRatio=2.5
 const ink='#151426',violet='#6531d6',muted='#605f78',line='#e3e1ed',pale='#f6f5fb'
 const logoPath=['M23 1 44 12.5 23 24 2 12.5Z','M2 16 21 26.5V47L2 36Z','M25 26.5 44 16v20L25 47Z']
 const palette=['#aa81ff','#6735e3','#8551ff']
 const pct=n=>(n*100).toFixed(4)+'%'
 function page(){
  const paper=document.createElement('canvas')
  paper.width=W*pixelRatio;paper.height=H*pixelRatio
  const c=paper.getContext('2d',{alpha:false})
  c.scale(pixelRatio,pixelRatio)
  c.fillStyle='#fff';c.fillRect(0,0,W,H)
  const links=[]
  const x=t=>en?t:W-t
  function box(left,top,w,h,color,r=0){
   c.beginPath();c.roundRect(en?left:W-left-w,top,w,h,r);c.fillStyle=color;c.fill()
  }
  function text(s,at,y,size=16,weight=500,color=ink,align='start',max=750){
   c.font=weight+' '+size+'px Space,Alexandria,Arial'
   c.direction=/[\u0600-\u06ff]/.test(s)?'rtl':'ltr'
   c.textAlign=align==='center'?'center':(align==='start')===en?'left':'right'
   c.textBaseline='middle';c.fillStyle=color
   c.fillText(String(s),x(at),y,max)
  }
  function link(href,name,left,y,w,h){
   const url=new URL(href)
   if(url.protocol==='https:')links.push({href:url.href,name,x:en?left:W-left-w,y,w,h})
  }
  function logo(ax,ay,sz){
   c.save();c.translate(ax-sz/2,ay-sz/2);c.scale(sz/46,sz/46)
   logoPath.forEach((d,i)=>{c.fillStyle=palette[i];c.fill(new Path2D(d))})
   c.strokeStyle='white';c.lineWidth=3
   c.stroke(new Path2D('m12 7 21 12v9'))
   c.restore()
  }
  function glyph(key,cx,cy){
   const doc=new DOMParser().parseFromString(icon(key),'image/svg+xml')
   c.save();c.translate(x(cx)-12,cy-12);c.strokeStyle=violet;c.lineWidth=1.75;c.lineJoin='round';c.lineCap='round'
   for(const node of doc.documentElement.children){
    const n=k=>Number(node.getAttribute(k))
    c.beginPath()
    if(node.localName==='path')c.stroke(new Path2D(node.getAttribute('d')))
    else if(node.localName==='circle')c.arc(n('cx'),n('cy'),n('r'),0,2*Math.PI)
    else if(node.localName==='rect')c.roundRect(n('x'),n('y'),n('width'),n('height'),n('rx'))
    else if(node.localName==='line'){c.moveTo(n('x1'),n('y1'));c.lineTo(n('x2'),n('y2'))}
    c.stroke()
   }
   c.restore()
  }
  function external(cx,y,onDark=false){
   c.save();c.translate(x(cx),y);c.lineWidth=1.8;c.strokeStyle=onDark?'#fff':violet
   c.stroke(new Path2D('M-6 6 6 -6M-4 -6H6V4'));c.restore()
  }
  // A compact hardware illustration for laptops and local files where the browser
  // prevents exporting canvases containing local images.
  function hardwareArt(pc){
   c.save();c.translate(x(624),128)
   const fade=c.createRadialGradient(5,-12,12,0,0,198)
   fade.addColorStop(0,'#7139eb');fade.addColorStop(1,'#7031ff00')
   c.fillStyle=fade;c.fillRect(-214,-128,428,256)
   const shape=(d,fill,stroke='#bba6ff')=>{
    const p=new Path2D(d);c.lineWidth=1.6;c.fillStyle=fill;c.fill(p);c.strokeStyle=stroke;c.stroke(p)
   }
   if(pc){
    shape('M-105 -69 -5 -105 104 -87 17 -50Z','#211548')
    shape('M17 -50 104 -87V72L17 106Z','#140f2a')
    shape('M-105 -69 17 -50V106L-105 75Z','#1d163b')
    c.shadowColor='#9759ff';c.shadowBlur=15
    for(let i=0;i<3;i++){
     c.strokeStyle='#cbaaff';c.lineWidth=2.6
     c.beginPath();c.ellipse(60,-42+i*50,27,19,-.43,0,Math.PI*2);c.stroke()
     c.strokeStyle='#915fff';c.lineWidth=1.2
     c.beginPath();c.ellipse(60,-42+i*50,22,15,-.43,0,Math.PI*2);c.stroke()
    }
    c.rotate(.2);logo(-58,-6,58)
    for(let i=0;i<4;i++){c.fillStyle='#9262fb';c.fillRect(-82,35+i*6,74,2)}
   }else{
    shape('M-132 -83H132Q137 -83 137 -77V72H-137V-77Q-137 -83 -132 -83Z','#110e22')
    const screen=c.createLinearGradient(-110,-76,125,52)
    screen.addColorStop(0,'#302071');screen.addColorStop(1,'#080713')
    c.fillStyle=screen;c.fillRect(-130,-76,260,141)
    for(let i=0;i<18;i++){
     c.beginPath();c.moveTo(-130,56-i*2.6)
     c.bezierCurveTo(-36,-31-i*4,26,110-i*3,130,-17-i*3)
     c.strokeStyle='rgba(173,136,255,'+(1-i/20)+')';c.lineWidth=1.8;c.stroke()
    }
    logo(0,-11,63)
    shape('M-165 72H165L155 81H-155Z','#b6a7df')
    shape('M-33 72H33L28 75H-28Z','#534778','#534778')
   }
   c.restore()
  }
  function banner(image,pc,headline,sub,sub2){
   const bg=c.createLinearGradient(x(0),0,x(W),270)
   bg.addColorStop(0,'#101020');bg.addColorStop(.6,'#1a1234');bg.addColorStop(1,'#070610')
   box(0,0,W,264,bg)
   c.save()
   c.beginPath();c.rect(0,0,W,264);c.clip()
   if(image){
    c.globalCompositeOperation='screen'
    c.drawImage(image,x(630)-195,4,390,260)
   }else hardwareArt(pc)
   c.restore()
   logo(x(65),48,36);text('PC Builder',94,49,27,700,'#fff')
   text(headline,46,121,40,750,'#fff','start',406)
   text(sub,46,181,20,600,'#dbcfff','start',394)
   text(sub2,46,213,17,500,'#b4accf','start',394)
  }
  function end(n,time){
   box(46,1128,748,1,line)
   text(tr('إعداد ريان الوهيبي','Rayan Al-Wohaibi'),46,1156,14,600,muted)
   text(time,420,1156,14,500,muted,'center')
   text('PC BUILDER     /     0'+n+'   —   02',794,1156,13,700,violet,'end')
  }
  return {paper,c,x,links,box,text,link,glyph,external,banner,end,logo}
 }

 function specification({pc,model,b,cpu,gpu,amount,rating,hero,time}){
  const a=page(),{c,x,box,text,link,glyph,external}=a
  a.banner(hero,pc,pc?tr('تقرير تجميعتك','Your PC build'):model.name,cpu[0],gpu[0])
  box(0,264,W,103,pale);box(0,367,W,1,line)
  const hasRating=Number.isFinite(rating?.overall)
  const middle=hasRating?[tr('تقييم الأداء التقديري','Performance score'),rating.overall+' / 100']:[tr('ألعاب فوق 60 إطارًا','Games at 60+ FPS'),games.filter((_,i)=>fps(cpu,gpu,0,i)>=60).length+' / '+games.length]
  const metrics=[
   [tr('السعر التقديري','Estimated cost'),money(amount)],middle,
   pc?[tr('الاستهلاك تحت الضغط','Estimated load'),loadWatts(b)+' W']:[tr('مقاس الشاشة','Screen size'),model.size+'″']
  ]
  metrics.forEach(([k,v],i)=>{
   const ax=164+i*256
   text(k,ax,294,15,500,muted,'center')
   text(v,ax,332,30,700,i?ink:violet,'center',232)
   if(i)box(ax-128,283,1,65,'#d9d5e6')
  })
  text(pc?tr('قائمة القطع','Component list'):tr('مواصفات الجهاز','Specifications'),46,411,23,700)
  text(pc?tr('اضغط على أي صف لفتح عرض القطعة','Select a row to open its listing'):tr('كل صف يفتح صفحة اللابتوب','Each row opens the laptop listing'),794,411,14,500,violet,'end',366)
  const rows=pc?b.map((p,i)=>{
   const url=sources[i][parts[i].indexOf(p)][0]
   return [symbols[i],label(i),p[0],details(p,i),money(p[1]),new URL(url).hostname.replace(/^www\./,''),url]
  }):[
   ['cpu',label(0),model.cpu],['gpu',label(1),model.gpu],['memory-stick',label(3),model.ram+' GB'],
   ['hard-drive',label(4),model.ssd===1024?'1 TB SSD':'512 GB SSD'],['monitor',tr('الشاشة','Display'),model.size+'″'],
   ['blocks',tr('رقم المنتج','Product code'),'Jarir · '+model.sku]
  ]
  const rh=pc?65:69
  rows.forEach(([key,part,name,meta,price,store,url],i)=>{
   const y=443+rh*i,cy=y+rh/2
   box(46,y,748,1,line)
   box(48,cy-19,38,38,'#f1ecff',10);glyph(key,67,cy)
   text(part,100,cy,15,550,ink,'start',111)
   text(name,227,cy-(pc?10:0),pc?17:19,650,ink,'start',pc?360:500)
   if(pc){
    text(meta,227,cy+13,14,500,muted,'start',358)
    text(price,754,cy-10,17,700,violet,'end',155)
    text(store,754,cy+13,13,500,muted,'end',155)
   }
   external(782,cy)
   link(url||model.url,part+' · '+name,46,y,748,rh)
  })
  box(46,443+rows.length*rh,748,1,line)
  if(pc){
   const colors=['#6835e3','#ad8cff','#36354f']
   const values=[b[1][1],b[0][1],amount-b[0][1]-b[1][1]]
   const captions=[label(1),label(0),tr('باقي القطع','Other components')]
   let start=46
   values.forEach((v,i)=>{
    const w=v/amount*748
    box(start,993,Math.max(1,w-2),9,colors[i],3)
    box(46+256*i,1022,10,10,colors[i],3)
    text(captions[i],65+256*i,1028,14,550,ink)
    text(Math.round(100*v/amount)+'%',275+256*i,1028,16,700,ink,'end')
    start+=w
   })
  }else{
   box(46,888,748,61,violet,13)
   text(tr('عرض اللابتوب في جرير','Open at Jarir'),67,919,19,650,'#fff')
   text(money(amount),739,919,21,700,'#fff','end')
   external(766,919,true);link(model.url,model.name+' · Jarir',46,888,748,61)
   text(tr('الرابط المباشر','Direct link'),46,982,15,600,ink)
   text(model.url,46,1012,15,500,violet,'start',748)
   link(model.url,model.name+' · Jarir',46,994,748,38)
  }
  const date=pc?tr('١٥ و١٦ ديسمبر ٢٠٢٦','15–16 Dec 2026'):tr('١٥ ديسمبر ٢٠٢٦','15 Dec 2026')
  text(tr('مراجعة الأسعار في ','Prices reviewed on ')+date+tr('. لا تشمل الشحن وقد تتغيّر مع التوفّر.','. Shipping excluded. Prices and availability may change.'),46,1073,14,500,muted,'start',748)
  text(pc?tr('راجع توافق المقاسات والموصلات وإصدار BIOS قبل الشراء. صورة الجهاز للتوضيح.','Check physical clearances, connectors and BIOS support before purchase. Image for illustration.'):tr('تأكّد من رقم الموديل والمواصفات لدى المتجر قبل الشراء. الرسم للتوضيح.','Verify the exact model and specifications with the retailer before purchase. Image for illustration.'),46,1099,14,450,muted,'start',748)
  a.end(1,time)
  return a
 }
 function performancePage({cpu,gpu,time,selected,q}){
  const a=page(),{c,x,text,box,logo}=a
  const ids=games.map((_,i)=>i).sort((i,j)=>Number(selected.has(j))-Number(selected.has(i)))
  const data=ids.map(id=>[0,1,2].map(r=>fps(cpu,gpu,r,id,q)))
  const maximum=Math.max(60,...data.flat()),colors=['#6731e4','#8c65de','#3b3764']
  const level=['Low','Medium','High','Ultra'][q]
  box(0,0,W,255,'#111020')
  logo(x(64),46,34);text('PC Builder',92,47,24,700,'#fff')
  text(tr('أداء الألعاب','Game performance'),46,120,33,700,'#fff','start',363)
  text(tr('متوسط الإطارات التقديري','Estimated average frame rate'),46,169,16,500,'#cbbcef')
  text('FPS    /    '+level+'    /    Native',46,204,17,650,'#bb9bff')
  const counts=data[0].map((_,j)=>data.filter(v=>v[j]>=60).length)
  text(tr('ألعاب تحقق 60 إطارًا أو أكثر','Games reaching 60 FPS'),790,51,16,550,'#eee8ff','end')
  const names=['1080p','1440p','4K']
  counts.forEach((n,i)=>{
   const y=105+i*47
   text(names[i],461,y,16,600,'#fff')
   box(532,y-5,184,10,'#33324d',5)
   if(n)box(532,y-5,n/ids.length*184,10,['#8556ff','#ba99ff','#e3daff'][i],5)
   text(n+' / '+ids.length,790,y,16,700,'#fff','end')
  })
  text(gpu[0],46,292,17,650,ink,'start',394)
  text(selected.size?tr('الصفوف المظللة لألعابك المختارة','Highlighted rows show your picks'):tr('عدد الألعاب ','Games tested ')+ids.length,794,292,14,500,muted,'end')
  box(46,326,748,43,'#251d43',8)
  text(tr('اللعبة','Game'),61,348,15,600,'#fff')
  const col=j=>312+j*161
  names.forEach((n,j)=>text(n,col(j)+72,348,16,650,'#fff','center'))
  const rh=Math.min(43,677/ids.length)
  ids.forEach((id,i)=>{
   const y=370+rh*i,cy=y+rh/2
   if(selected.has(id)){
    box(46,y,748,rh,'#f0ebff')
    box(46,y,3,rh,violet)
   }
   text(games[id][0],61,cy,15,selected.has(id)?700:550,selected.has(id)?violet:ink,'start',242)
   for(const [j,val] of data[i].entries()){
    box(col(j)+10,cy-3,79,6,'#eae7f3',3)
    box(col(j)+10,cy-3,Math.max(2,79*val/maximum),6,colors[j],3)
    text(val,col(j)+136,cy,17,700,colors[j],'end')
   }
   box(46,y+rh-1,748,1,line)
  })
  text(tr('الدقة أصلية بدون تتبّع أشعة عتادي أو توليد إطارات. النتائج تقريبية وتختلف حسب الإعدادات والتبريد.','Native rendering without hardware ray tracing or frame generation. Settings and cooling can affect estimates.'),46,1073,14,500,muted,'start',748)
  text(tr('قد يختلف أداء الجهاز الفعلي. فورتنايت على DX11، وبعض الألعاب لها حدّ أعلى للإطارات.','Actual performance varies. Fortnite uses DX11. Some games have a built-in frame limit.'),46,1099,14,450,muted,'start',748)
  a.end(2,time)
  return a
 }

 // Store each rendered page once. Link geometry remains vector data, mapped to PDF points.
 function encode(pages){
  const chunks=[],offsets=[0]
  let length=0
  function add(x){
   const item=typeof x==='string'?new TextEncoder().encode(x):x
   chunks.push(item);length+=item.size??item.length
  }
  function begin(){offsets.push(length);add((offsets.length-1)+' 0 obj\n')}
  function obj(s){begin();add(s+'\nendobj\n')}
  add('%PDF-1.7\n')
  obj('<< /Type /Catalog /Pages 2 0 R /PageLayout /OneColumn >>')
  obj('<< /Type /Pages /Kids [3 0 R 6 0 R] /Count 2 >>')
  for(const [i,{jpg,paper,links}] of pages.entries()){
   const id=3+i*3
   const annotations=links.map(({href,x,y,w,h})=>{
    const rect=[x*595/W,842-(y+h)*842/H,(x+w)*595/W,842-y*842/H].map(n=>n.toFixed(2))
    const uri=href.replaceAll('(','%28').replaceAll(')','%29')
    return '<< /Type /Annot /Subtype /Link /Rect ['+rect.join(' ')+'] /Border [0 0 0] /A << /S /URI /URI ('+uri+') >> >>'
   }).join(' ')
   obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+2)+' 0 R >> >> /Contents '+(id+1)+' 0 R /Annots ['+annotations+'] >>')
   const draw='q 595 0 0 842 0 0 cm /Im Do Q'
   obj('<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream')
   begin()
   add('<< /Type /XObject /Subtype /Image /Width '+paper.width+' /Height '+paper.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>\nstream\n')
   add(jpg);add('\nendstream\nendobj\n')
  }
  obj('<< /Title (PC Builder - Hardware and performance) /Author (Rayan Al-Wohaibi) /Creator (PC Builder) >>')
  const start=length
  add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n')
  offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'))
  add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R /Info 9 0 R >>\nstartxref\n'+start+'\n%%EOF')
  return new Blob(chunks,{type:'application/pdf'})
 }

 function preview(pages,pdf,filename,download){
  const dlg=document.createElement('dialog')
  dlg.id='reportViewer';dlg.setAttribute('aria-labelledby','reportTitle')
  const name=tr('تقرير الجهاز','Hardware report')
  dlg.innerHTML=`<div class="reportHeader">
   <h2 id="reportTitle">${name}</h2>
   <div class="reportZoom">
    <button class="smaller" aria-label="${tr('تصغير','Zoom out')}">−</button>
    <button class="resetZoom" aria-label="${tr('ملاءمة العرض','Fit width')}">100%</button>
    <button class="larger" aria-label="${tr('تكبير','Zoom in')}">+</button>
   </div>
   <a class="reportSave">${icon('download')} ${tr('تنزيل PDF','Save PDF')}</a>
   <button class="reportClose" aria-label="${tr('إغلاق','Close')}" autofocus>${icon('x')}</button>
  </div>
  <p class="reportHint">${tr('اضغط على صف القطعة لفتح المتجر في تبويب جديد. بعد التنزيل يعتمد فتح الروابط على قارئ PDF.','Select a component to open its store in a new tab. Downloaded links follow your PDF viewer settings.')}</p>
  <div class="reportScroll"><div class="reportStack"></div></div>`
  const stack=dlg.querySelector('.reportStack')
  pages.forEach(({paper,links},i)=>{
   const sheet=document.createElement('div')
   sheet.className='reportSheet'
   paper.setAttribute('role','img')
   paper.setAttribute('aria-label',i?tr('أداء الألعاب المتوقع','Estimated gaming performance'):name)
   sheet.appendChild(paper)
   for(const {href,name,x,y,w,h} of links){
    const a=document.createElement('a')
    a.className='reportLink';a.href=href;a.rel='noopener noreferrer';a.target='_blank'
    a.style.cssText='left:'+pct(x/W)+';top:'+pct(y/H)+';width:'+pct(w/W)+';height:'+pct(h/H)
    a.title=name+' ↗';a.setAttribute('aria-label',name)
    sheet.appendChild(a)
   }
   stack.appendChild(sheet)
  })
  let zoom=1
  function resize(value){
   zoom=Math.max(.75,Math.min(2.5,value))
   stack.style.width=pct(zoom)
   stack.style.maxWidth=zoom*782+'px'
   dlg.querySelector('.resetZoom').textContent=Math.round(zoom*100)+'%'
   dlg.querySelector('.smaller').disabled=zoom===.75
   dlg.querySelector('.larger').disabled=zoom===2.5
  }
  dlg.querySelector('.smaller').onclick=()=>resize(zoom-.25)
  dlg.querySelector('.larger').onclick=()=>resize(zoom+.25)
  dlg.querySelector('.resetZoom').onclick=()=>resize(1)
  dlg.querySelector('.reportClose').onclick=()=>dlg.close()
  const save=dlg.querySelector('.reportSave')
  const blobURL=URL.createObjectURL(pdf)
  save.href=blobURL;save.download=filename
  dlg.onclose=()=>{
   dlg.remove()
   setTimeout(()=>URL.revokeObjectURL(blobURL),30000)
  }
  document.body.appendChild(dlg);dlg.showModal()
  if(download)save.click()
 }
 async function loadHero(pc){
  if(!['http:','https:'].includes(location.protocol))return null
  const photo=new Image()
  photo.crossOrigin='anonymous'
  photo.src=pc?'assets/hero.png':'assets/laptop.png'
  try{await photo.decode();return photo}catch{return null}
 }
 let busy=false
 return async function report(autoDownload=true){
  if(busy||document.getElementById('reportViewer'))return
  busy=true
  try{
   const pc=!laptop,model=selectedLaptop,b=build.slice()
   const [cpu,gpu]=pc?b:hardware(model)
   const amount=pc?total(b):model.price
   const rating=pc?(typeof rigRating==='function'?rigRating(b):null):(typeof laptopRating==='function'?laptopRating(model):null)
   const time=new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})
   const q=typeof quality==='number'?quality:2
   const selected=new Set(guided?answers[2]||[]:[])
   const [hero]=await Promise.all([loadHero(pc),document.fonts.load('600 18px Alexandria','تقرير'),document.fonts.load('650 18px Space','PC')])
   const settings={pc,model,b,cpu,gpu,amount,rating,hero,time,q,selected}
   const pages=[specification(settings),performancePage(settings)]
   await Promise.all(pages.map(async a=>{
    a.jpg=await new Promise(resolve=>a.paper.toBlob(resolve,'image/jpeg',.955))
    if(!a.jpg)throw new Error('Report encoding failed')
   }))
   preview(pages,encode(pages),'PC Builder - '+(pc?'Desktop':model.name)+'.pdf',autoDownload)
  }catch(error){
   console.error(error)
   popup(tr('تعذّر إنشاء التقرير','Could not create report'),tr('حاول مرة أخرى بعد اكتمال تحميل الصفحة.','Please retry when the page finishes loading.'))
  }finally{busy=false}
 }
})()
