// A4 report rendered locally with the same Arabic font and SVG mark as the site.
async function report(){
 const pc=!laptop,model=selectedLaptop,b=build.slice()
 const [cpu,gpu]=pc?b:hardware(model)
 const sum=pc?total(b):model.price
 const canvas=document.createElement('canvas')
 const scale=3,W=840,H=1188
 canvas.width=W*scale;canvas.height=H*scale
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.scale(scale,scale)
 await Promise.all([400,500,600,700].map(weight=>document.fonts.load(weight+' 18px Readex','PC سعر')))
 const ink='#19182e',violet='#6737dc',gray='#67687d',light='#f5f4fc'
 function rect(x,y,w,h,color,r=0){
  ctx.fillStyle=color;ctx.beginPath();ctx.roundRect(x,y,w,h,r);ctx.fill()
 }
 function line(text,x,y,size,weight=400,color=ink,align='center',max=750){
  ctx.font=weight+' '+size+'px Readex,Arial'
  ctx.direction=/[\u0600-\u06ff]/.test(text)?'rtl':'ltr'
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color
  ctx.fillText(text,x,y,max)
 }
 const side=(s,y,size,weight,color)=>line(s,en?44:796,y,size,weight,color,en?'left':'right')
 rect(0,0,W,H,'#ffffff')
 const grad=ctx.createLinearGradient(0,0,W,160)
 grad.addColorStop(0,'#151529');grad.addColorStop(.65,'#27204c');grad.addColorStop(1,'#5421bc')
 rect(0,0,W,164,grad)
 ctx.strokeStyle='#ffffff18';ctx.lineWidth=1.4
 for(let j=0;j<8;j++){ctx.beginPath();ctx.arc(642,-58,105+j*22,0,Math.PI*2);ctx.stroke()}
 ctx.save();ctx.translate(748,24)
 for(const node of document.querySelectorAll('.logo path')){
  const path=new Path2D(node.getAttribute('d'))
  if(node.hasAttribute('fill')){ctx.fillStyle=node.getAttribute('fill');ctx.fill(path)}
  else{ctx.strokeStyle='white';ctx.lineWidth=3;ctx.stroke(path)}
 }
 ctx.restore()
 line('PC Builder',735,49,28,700,'white','right')
 line(new Date().toLocaleDateString('en-GB'),44,49,15,500,'#ded9fb','left')
 line(tr('إعداد ريان الوهيبي','Rayan Al-Wohaibi'),44,87,15,500,'#ded9fb','left')
 line(pc?tr('ملخّص تجميعتك','Your PC build'):model.name,793,98,26,700,'white','right')
 rect(40,132,760,96,'#e5dff9',18);rect(41,133,758,94,'#f8f6ff',17)
 const metrics=[[tr('السعر التقديري','Estimated price'),money(sum)],pc?[tr('تقييم التجميعة','Build rating'),ratings(b)[0]+' / 100']:[tr('الشاشة','Screen'),model.size+'″'],pc?[tr('استهلاك تقديري','Estimated load'),loadWatts(b)+' W']:[tr('رقم المنتج','Jarir SKU'),model.sku]]
 metrics.forEach(([key,val],i)=>{
  const x=168+(en?i:2-i)*252
  line(key,x,159,14,500,gray);line(val,x,195,25,700,i?ink:violet)
  if(i<2)rect(293+i*252,155,1,49,'#dcd6ed')
 })
 side(pc?tr('القطع والمواصفات','Components and specs'):tr('مواصفات اللابتوب','Laptop specifications'),264,21,700,ink)
 if(pc)line(tr('اضغط على سعر القطعة لفتح المصدر','Select a price to view the listing'),en?795:45,264,13,500,violet,en?'right':'left')
 const rows=pc?b.map((p,i)=>[label(i),p[0],details(p,i),money(p[1])+(priceFlag(i,p)?' *':'')]):
 [[label(0),model.cpu],[label(1),model.gpu],[label(3),model.ram+' GB'],[label(4),model.ssd===1024?'1 TB SSD':'512 GB SSD'],[tr('الشاشة','Display'),model.size+'″'],[tr('المتجر','Retailer'),'Jarir · '+model.sku]]
 rect(40,290,760,38,'#272440',9)
 const fields=pc?[[tr('القطعة','Part'),93],[tr('الموديل','Model'),385],[tr('المواصفات','Specs'),176],[tr('السعر','Price'),106]]:[[tr('القطعة','Part'),240],[tr('المواصفات','Specs'),520]]
 function cells(row,y,head=false){
  let x=en?40:800
  fields.forEach(([key,w],i)=>{
   line(head?key:row[i],x+(en?1:-1)*w/2,y,head?13:14,head||!i||i===3?600:400,head?'white':i===3?violet:ink,'center',w-12)
   x+=en?w:-w
  })
 }
 cells(null,309,true)
 rows.forEach((row,i)=>{
  const y=328+43*i
  if(i%2===0)rect(40,y,760,43,light,5)
  cells(row,y+22)
 })
 if(!pc){
  rect(40,597,760,60,light,12)
  line(tr('صفحة المنتج في جرير','Product page at Jarir'),420,614,14,600,violet)
  line(model.url,420,639,13,400,ink)
 }
 side(tr('أداء الألعاب المتوقع','Estimated gaming performance'),714,21,700,ink)
 line('High   /   FPS',en?795:45,714,15,600,violet,en?'right':'left')
 rect(40,740,760,38,'#272440',9)
 const centres=en?[173,386,548,710]:[667,454,292,130]
 ;[tr('اللعبة','Game'),...resolutions].forEach((s,i)=>line(s,centres[i],760,14,500,'white'))
 games.forEach(([name],i)=>{
  const y=778+i*43
  if(!(i%2))rect(40,y,760,43,light,6)
  line(name,centres[0],y+22,14,500)
  resolutions.forEach((_,j)=>{
   const v=fps(cpu,gpu,j,i)
   line(v,centres[j+1],y+21,16,600,violet)
   rect(centres[j+1]-44,y+34,88,3,'#e0dbf4',2)
   rect(centres[j+1]-44,y+34,Math.min(88,88*v/165),3,'#8355ff',2)
  })
 })
 rect(40,1064,760,1,'#ddd9ec')
 side(tr('الأداء تقديري بالدقة الأصلية، بدون تتبّع أشعة أو توليد إطارات.','Native resolution estimates without ray tracing or frame generation.'),1090,14,400,gray)
 const marked=pc&&b.some((p,i)=>priceFlag(i,p))
 side(pc&&!marked?tr('أسعار أمازون السعودية بتاريخ 15 ديسمبر 2026 · الإجمالي لا يشمل الشحن.','Amazon.sa prices reviewed 15 Dec 2026 · Shipping excluded.'):marked?tr('مراجعة 15 ديسمبر 2026 · الأسعار من أمازون السعودية، والنجمة (*) لمتجر بديل. الشحن غير مشمول.','Reviewed 15 Dec 2026 · Amazon.sa prices. (*) Other retailer. Shipping excluded.'):tr('مراجعة الأسعار 15 ديسمبر 2026 · قد تختلف حسب التوفر والنسخة والشحن.','Prices reviewed 15 Dec 2026 · Stock, variant and shipping can affect totals.'),1118,14,400,gray)
 rect(0,1156,W,32,'#201b38')
 line('PC BUILDER     /     '+(pc?'DESKTOP':'LAPTOP')+'     •     01',420,1172,11,600,'#dbd4ff')
 const jpg=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.97))
 const links=pc?b.map((p,i)=>{
  const y=328+i*43
  return [sources[i][parts[i].indexOf(p)][0],[28,Math.round(842-(y+43)*842/H),567,Math.round(842-y*842/H)]]
 }):[[model.url,[28,376,567,420]]]
 const pdf=packPage(jpg,canvas.width,canvas.height,links)
 const a=document.createElement('a')
 a.href=URL.createObjectURL(pdf);a.download='PC Builder - '+(pc?'Desktop':model.name)+'.pdf'
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
// One A4 page with a high-resolution image. Track byte offsets including JPEG data.
function packPage(jpg,w,h,links){
 const chunks=[],offsets=[0]
 let length=0
 function add(x){
  const part=typeof x==='string'?new TextEncoder().encode(x):x
  chunks.push(part);length+=part.size??part.length
 }
 function obj(s){offsets.push(length);add((offsets.length-1)+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n')
 obj('<< /Type /Catalog /Pages 2 0 R >>')
 obj('<< /Type /Pages /Kids [3 0 R] /Count 1 >>')
 const annotation=' /Annots ['+links.map(([href,rect])=>{
  const url=new URL(href).href.replaceAll('(','%28').replaceAll(')','%29')
  return '<< /Type /Annot /Subtype /Link /Rect ['+rect.join(' ')+'] /Border [0 0 0] /A << /S /URI /URI ('+url+') >> >>'
 }).join(' ')+']'
 obj('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im 5 0 R >> >> /Contents 4 0 R'+annotation+' >>')
 const draw='q 595 0 0 842 0 0 cm /Im Do Q'
 obj('<< /Length '+draw.length+' >>\nstream\n'+draw+'\nendstream')
 offsets.push(length)
 add('5 0 obj\n<< /Type /XObject /Subtype /Image /Width '+w+' /Height '+h+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.size+' >>\nstream\n')
 add(jpg);add('\nendstream\nendobj\n')
 const start=length
 add('xref\n0 6\n0000000000 65535 f \n')
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'))
 add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF')
 return new Blob(chunks,{type:'application/pdf'})
}
