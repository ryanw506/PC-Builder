// The interactive cutaway is illustrative, never a fit or dimension check.
// Load the local renderer only when the user opens the viewer.
let rendererReady
function getRenderer(){
 if(window.THREE)return Promise.resolve(window.THREE)
 if(!rendererReady)rendererReady=new Promise((resolve,reject)=>{
  const js=document.createElement('script')
  js.src='assets/three.min.js'
  js.onload=()=>resolve(window.THREE)
  js.onerror=()=>{rendererReady=null;reject(new Error('3D renderer unavailable'))}
  document.head.append(js)
 })
 return rendererReady
}
const partArt=i=>`<span class="hardware hardware${i}" style="--col:${i%4*100/3}%;--row:${Math.floor(i/4)*100}%" aria-hidden="true"></span>`
const sceneIcon='<svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" stroke-linejoin="round" fill="none"><path d="m12 2 8 4.4v10L12 21l-8-4.6v-10zm0 19V11l8-4.6M12 11 4 6.4M1 11v6.8l5.7 3.3M23 11v6.8l-5.7 3.3"/></svg>'
function exploreButton(live=false){
 return `<button class="seeInside" onclick="workbench(${live})">${sceneIcon}<span>${tr('استكشف الجهاز','Explore PC')}</span><b>3D</b></button>`
}
function anatomyNotes(){
 return tr([
 'ينفّذ أوامر البرامج ويجهّز بيانات اللعبة للكرت. سرعة النواة تفرق كثير في الألعاب التنافسية.',
 'يرسم كل إطار في ألعابك. الدقة الأعلى والخامات المفصّلة ترفع الحاجة لقدرة الكرت وذاكرته.',
 'تربط قطع الجهاز ببعض. لازم يتطابق مقبسها مع المعالج وجيل الذاكرة مع الرام.',
 'مساحة العمل السريعة للبرامج المفتوحة. السعة الإضافية تفيدك مع المونتاج وتعدد المهام.',
 'يحفظ النظام والألعاب وملفاتك. أقراص NVMe تستخدم منفذ M.2 الصغير على اللوحة.',
 'يوزّع الطاقة على القطع. راجع القدرة والموصلات المطلوبة لنسخة الكرت قبل الشراء.',
 'يحمل القطع وينظّم تدفق الهواء. تأكد من مقاس اللوحة وطول الكرت وارتفاع المبرّد.',
 'ينقل حرارة المعالج إلى الزعانف المعدنية لتطردها المروحة. تأكد من توافق قاعدة التثبيت.'
 ],[
 'Executes program instructions and prepares game data for the GPU. Fast individual cores help competitive games.',
 'Renders each frame. Higher resolutions and detailed textures call for more graphics power and video memory.',
 'Connects the system. Its CPU socket and memory generation need to match the processor and RAM.',
 'Holds active work at high speed. More capacity helps when editing video or running several apps.',
 'Stores your operating system, games and files. NVMe drives connect to a small M.2 slot on the motherboard.',
 'Delivers power to every part. Check the wattage and connectors for your exact graphics card.',
 'Holds the components and guides airflow. Verify motherboard size, card length and cooler clearance.',
 'Transfers heat to metal fins so the fan can carry it away. Check mounting hardware for your CPU socket.'
 ])
}
async function workbench(live=false){
 const b=live?build.slice():[parts[0][demoCPU],parts[1][demoGPU]]
 const d=document.createElement('dialog')
 d.className='workbench'
 d.setAttribute('aria-label',tr('استكشف الجهاز','Explore the PC'))
 d.style.setProperty('--beam',sceneColors[light][3])
 const names=tr(['الجهاز كامل','تفكيك','إعادة الضبط'],['Assembled','Exploded','Reset view'])
 d.innerHTML=`<div class="benchTop"><h2>${sceneIcon} ${tr('داخل الجهاز','Inside the PC')}</h2><button class="exit3" aria-label="${tr('إغلاق','Close')}">${icon('x')}</button></div>
 <div class="benchBody">
 <div class="viewport">
 <div class="scene3" dir="ltr" tabindex="0" role="group" aria-label="${tr('اسحب أو استخدم الأسهم للتدوير','Drag or use arrow keys to rotate')}"></div>
 <div class="modes">${names.map((n,i)=>`<button title="${n}" aria-label="${n}" data-view="${i}">${i===2?icon('rotate-ccw'):n}</button>`).join('')}</div>
 <div class="hint3">${icon('mouse-pointer-2')} ${tr('اسحب للتدوير، واضغط على أي قطعة','Drag to rotate. Select a component.')}</div>
 </div>
 <div class="guide3"><div class="rail3">${labels.map((_,i)=>`<button data-piece="${i}">${icon(symbols[i])}${label(i)}</button>`).join('')}</div>
 <div class="info3" aria-live="polite"></div></div></div>`
 document.body.append(d)
 const view=d.querySelector('.scene3'),info=d.querySelector('.info3')
 let engine,mode=0,selection=-1
 const select=(i,m=mode)=>{
  selection=i;mode=m
  engine?.display(i,m)
  for(const el of d.querySelectorAll('[data-piece]'))el.setAttribute('aria-pressed',String(i===+el.dataset.piece))
  for(const el of d.querySelectorAll('[data-view]'))el.setAttribute('aria-pressed',String(i<0&&m===+el.dataset.view))
  if(!engine)view.innerHTML=partArt(i<0?6:i)
  if(i<0){
   info.innerHTML=`<h3>${m?tr('القطع الثمان','Eight components'):tr('كيف يشتغل البي سي؟','How a PC works')}</h3><p>${tr('اختر جزءًا عشان تفحصه عن قرب وتعرف دوره في التجميعة.','Select a part to inspect it and see how it contributes to your build.')}</p><small>${tr('مجسّم توضيحي. الشكل والأبعاد تختلف حسب الموديل.','Illustration only. Shapes and sizes vary by model.')}</small>`
   return
  }
  const p=b[i]
  info.innerHTML=`<div class="row"><h3>${label(i)}</h3><button class="whole">${tr('رجوع للجهاز','Back to PC')}</button></div><p>${anatomyNotes()[i]}</p>
  ${p?`<bdi>${p[0]}</bdi><small dir="ltr">${details(p,i)}</small><div class="row quote3"><b>${money(p[1])}</b>${storeLink(i,parts[i].indexOf(p))}</div>`:''}
  <button class="btn primary">${icon(p?'pencil':'plus')}${live||i<2?(p?tr('تغيير القطعة','Change part'):tr('اختيار قطعة','Choose part')):tr('تصفّح الفئة','Explore category')}</button>`
  info.querySelector('.whole').onclick=()=>select(-1)
  info.querySelector('.primary').onclick=()=>{d.close();browse(i,live?'edit':i<2?'demo':'start')}
 }
 d.querySelector('.exit3').onclick=()=>d.close()
 d.querySelectorAll('[data-piece]').forEach(el=>el.onclick=()=>select(+el.dataset.piece))
 d.querySelectorAll('[data-view]').forEach(el=>el.onclick=()=>{
  const v=+el.dataset.view
  if(v===2)engine?.reset()
  select(-1,v===2?0:v)
 })
 d.addEventListener('close',()=>{engine?.dispose();d.remove()},{once:true})
 d.showModal()
 select(-1)
 try{
  const T=await getRenderer()
  if(!d.open)return
  engine=createMachine(T,view,i=>select(i),sceneColors[light][3])
  select(selection)
 }catch{
  d.querySelector('.hint3').textContent=tr('العرض الثلاثي غير متاح هنا. اختر قطعة لعرض صورتها.','3D is unavailable. Select a component to view it.')
  d.querySelector('.modes').hidden=true
  select(selection)
 }
}
function createMachine(T,host,select,color){
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'low-power'})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-4,4,4,-4,.1,100)
 camera.position.set(0,0,24)
 const group=(parent,x=0,y=0,z=0)=>{
  const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
 }
 const root=group(scene)
 const units=Array.from({length:8},(_,i)=>{const o=group(root);o.userData.id=i;return o})
 const [cpu,gpu,board,ram,ssd,psu,chassis,cooler]=units
 const rotors=[],materials=[],textures=[],geos=new Set()
 function matte(hex,metal=.4,rough=.4){
  const m=new T.MeshStandardMaterial({color:hex,metalness:metal,roughness:rough})
  materials.push(m);return m
 }
 function flat(hex,params={}){
  const m=new T.MeshBasicMaterial({color:hex,...params});materials.push(m);return m
 }
 const carbon=matte(0x252531,.5),black=matte(0x0d0e19,.15),grey=matte(0x57586c,.6),silver=matte(0xb4b6c9,.65),bronze=matte(0xfcc778,.5),pcb=matte(0x161627,.12)
 const accent=flat(color),white=flat(new T.Color(color).lerp(new T.Color(0xffffff),.68))
 const tint=flat(color,{transparent:true,opacity:.15,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending})
 const panel=flat(0x9badff,{transparent:true,opacity:.042,depthWrite:false,side:T.DoubleSide})
 const boxGeo=new T.BoxGeometry(),circleGeo=new T.CylinderGeometry(1,1,1,40)
 const tubeGeo=new T.TorusGeometry(1,.025,8,64)
 function mesh(parent,geo,mat,x,y,z){
  const item=new T.Mesh(geo,mat);item.position.set(x,y,z);parent.add(item);geos.add(geo);return item
 }
 function box(parent,mat,x,y,z,w,h,t){
  const piece=mesh(parent,boxGeo,mat,x,y,z);piece.scale.set(w,h,t);return piece
 }
 function disc(parent,mat,x,y,z,r,t){
  const m=mesh(parent,circleGeo,mat,x,y,z);m.scale.set(r,t,r);m.rotation.x=Math.PI/2;return m
 }
 function ring(parent,mat,r,z){
  const m=mesh(parent,tubeGeo,mat,0,0,z);m.scale.setScalar(r);return m
 }
 function word(parent,word,x,y,z,w,h,hue='#d4d5df'){
  const paper=document.createElement('canvas');paper.width=512;paper.height=96
  const ctx=paper.getContext('2d')
  ctx.font='bold 68px Arial';ctx.textAlign='center';ctx.fillStyle=hue;ctx.fillText(word,256,74,505)
  const map=new T.CanvasTexture(paper);textures.push(map);map.colorSpace=T.SRGBColorSpace
  const m=flat(0xffffff,{map,transparent:true,depthWrite:false})
  mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z)
 }
 // Compact instancing for the metal fins, contact pads, fan blades and vents.
 function repeat(parent,geometry,material,count,pose){
  const batch=new T.InstancedMesh(geometry,material,count),dummy=new T.Object3D()
  for(let i=0;i<count;i++){pose(dummy,i);dummy.updateMatrix();batch.setMatrixAt(i,dummy.matrix)}
  geos.add(geometry);parent.add(batch)
 }
 function rack(parent,mat,count,x,y,z,w,h,d,dx,dy,dz=0){
  repeat(parent,boxGeo,mat,count,(o,i)=>{o.scale.set(w,h,d);o.position.set(x+i*dx,y+i*dy,z+i*dz)})
 }
 const shape=new T.Shape()
 shape.moveTo(.085,.015);shape.bezierCurveTo(.21,.13,.35,.17,.415,.05)
 shape.quadraticCurveTo(.45,-.015,.424,-.092);shape.quadraticCurveTo(.24,.044,.09,-.03)
 const bladeGeo=new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false})
 function fan(parent,x,y,z,size,rx=0,ry=0,rgb=true){
  const shell=group(parent,x,y,z)
  shell.rotation.set(rx,ry,0);shell.scale.setScalar(size)
  box(shell,black,0,0,-.055,.98,.98,.1)
  disc(shell,pcb,0,0,.006,.468,.028)
  const rotor=group(shell,0,0,.039);rotors.push(rotor)
  repeat(rotor,bladeGeo,rgb?grey:carbon,9,(o,i)=>o.rotation.z=i*Math.PI*2/9)
  disc(shell,black,0,0,.075,.123,.08)
  disc(shell,rgb?accent:silver,0,0,.12,.079,.015)
  ring(shell,rgb?accent:grey,.458,.064)
  ring(shell,rgb?white:carbon,.437,.075)
  if(rgb){
   ring(shell,tint,.48,.063)
   disc(shell,tint,0,0,.09,.42,.008)
  }
 }
 // Coordinate system: glass side toward +Z, front intake at +X.
 chassis.position.set(0,0,0)
 for(const x of [-2.18,2.18])for(const z of [-1.13,1.13]){
  box(chassis,carbon,x,0,z,.095,4.48,.095)
  box(chassis,grey,x-.024,0,z+.05,.018,4.45,.015)
  box(chassis,black,x*.87,-2.38,z*.85,.39,.18,.32)
 }
 for(const y of [-2.25,2.25]){
  box(chassis,carbon,0,y,0,4.48,.14,2.4)
  box(chassis,grey,0,y+.04,1.206,4.42,.025,.012)
 }
 box(chassis,black,0,0,-1.144,4.38,4.45,.084)
 box(chassis,carbon,-2.19,0,0,.06,4.42,2.21)
 box(chassis,panel,0,0,1.195,4.29,4.34,.012)
 box(chassis,panel,2.216,0,0,.01,4.39,2.14)
 box(chassis,accent,0,-2.18,1.16,4.24,.032,.026)
 rack(chassis,black,24,-1.96,2.331,-.17,.091,.023,1.5,.153,0)
 for(const x of [-2.05,2.05])for(const y of [-2.08,2.08])disc(chassis,grey,x,y,1.211,.034,.018)
 for(let j=-1;j<=1;j++)fan(chassis,2.017,j*1.385,0,1.36,0,Math.PI/2)
 for(let j=-1;j<=1;j++)fan(chassis,j*1.18-.16,2.04,0,1.15,Math.PI/2)
 fan(chassis,-2.044,1.15,.28,1.1,0,Math.PI/2)
 const cables=group(root)
 function wire(points,r,mat){
  const curve=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)))
  mesh(cables,new T.TubeGeometry(curve,24,r,6,false),mat,0,0,0)
 }
 for(let j=0;j<6;j++)wire([[.62,.92+j*.055,-.86],[1.31,.92+j*.055,-.48],[1.53,.65+j*.055,-.66],[1.48,-1.69,-.7+j*.055]],.024,j===2?grey:black)
 for(let j=0;j<5;j++)wire([[.31+j*.074,-.98,.65],[.28+j*.078,-1.24,.88],[.19+j*.079,-1.48,.71],[.25+j*.078,-1.64,.27]],.033,j%2?carbon:black)
 board.position.set(-.57,.33,-.994)
 box(board,pcb,0,0,0,2.91,3.16,.09)
 box(board,grey,-1.255,.73,.18,.35,1.53,.32)
 rack(board,carbon,9,-1.385,.72,.36,.017,1.39,.02,.032,0)
 box(board,carbon,-.46,1.34,.145,1.16,.28,.24)
 rack(board,grey,13,-.99,1.34,.27,.04,.28,.02,.087,0)
 box(board,grey,-.39,.62,.088,.99,.995,.09)
 box(board,black,-.39,.62,.15,.86,.86,.065)
 for(const i of [-1,1])for(const j of [-1,1])disc(board,silver,-.39+.451*i,.62+.448*j,.146,.024,.022)
 rack(board,black,4,.39,.66,.119,.086,1.53,.14,.185,0)
 rack(board,grey,3,-.47,-.62,.09,1.455,.071,.082,0,-.378)
 rack(board,bronze,3,-.47,-.615,.138,1.33,.015,.014,0,-.378)
 for(let j=0;j<8;j++){
  disc(board,silver,1.24,1.28-j*.275,.102,.074,.15)
  disc(board,black,1.24,1.28-j*.275,.181,.045,.012)
 }
 rack(board,carbon,9,-1.3,-1.5,.101,.231,.067,.12,.306,0)
 rack(board,grey,12,.547,-1.032,.117,.045,.567,.14,.058,0)
 rack(board,grey,8,-1.35,-.173,.103,.058,.145,.161,.127,0)
 cpu.position.set(-.96,.95,-.77)
 box(cpu,matte(0x175f56,.22),0,0,0,.775,.775,.059)
 box(cpu,silver,0,0,.063,.69,.69,.085)
 word(cpu,'CPU',0,0,.108,.622,.133,'#24222e')
 for(let j=0;j<16;j++)rack(cpu,bronze,16,-.337,-.338+j*.045,-.036,.024,.024,.009,.045,0)
 ram.position.set(.107,.99,-.664)
 for(const x of [-.185,.185]){
  box(ram,black,x,0,0,.106,1.59,.468)
  box(ram,grey,x,0,.202,.127,1.47,.093)
  box(ram,white,x,0,.259,.082,1.47,.028)
  box(ram,accent,x,0,.267,.031,1.52,.026)
  rack(ram,grey,10,x+.055,-.652,.019,.023,.079,.233,0,.142)
  rack(ram,bronze,36,x,-.736,-.257,.053,.021,.055,0,.041)
 }
 ssd.position.set(-.87,.068,-.835)
 box(ssd,black,0,0,0,1.343,.304,.061)
 rack(ssd,carbon,4,-.438,0,.042,.236,.246,.049,.29,0)
 rack(ssd,bronze,12,.709,-.13,0,.093,.014,.025,0,.023)
 disc(ssd,silver,-.615,0,.041,.041,.034)
 word(ssd,'NVMe',-.005,0,.073,.53,.111)
 gpu.position.set(-.474,-.654,.386)
 box(gpu,grey,0,0,-.111,3.23,1.026,.5)
 box(gpu,carbon,0,0,.096,3.246,1.04,.117)
 box(gpu,silver,-1.64,0,-.085,.056,1.1,.721)
 rack(gpu,black,48,-1.51,.512,-.128,.035,.029,.412,.065,0)
 for(const j of [-1,0,1])fan(gpu,1.055*j,0,.223,1.007,0,0,false)
 box(gpu,accent,0,.544,.118,3.154,.028,.041)
 box(gpu,carbon,0,.547,-.028,1.34,.063,.19)
 word(gpu,'GRAPHICS',0,.555,.07,1.2,.079)
 psu.position.set(-1.18,-1.75,-.076)
 box(psu,carbon,0,0,0,1.98,.8,1.84)
 rack(psu,black,22,-.913,0,.924,.037,.625,.028,.087,0)
 box(psu,black,.204,0,.958,1.185,.408,.052)
 word(psu,'POWER',.204,0,.992,1.01,.22)
 fan(psu,0,.419,-.04,1.57,-Math.PI/2,0,false)
 cooler.position.set(-.96,.95,-.052)
 box(cooler,silver,0,0,-.519,.747,.748,.09)
 rack(cooler,grey,21,0,-.485,-.079,1.119,.022,.749,0,.048)
 for(const x of [-.398,-.202,.202,.398]){
  const m=disc(cooler,silver,x,0,-.087,.044,1.075);m.rotation.x=0
 }
 fan(cooler,0,0,.382,1.093)
 // Broad key, cool edge, warm bounce and a local RGB fill.
 scene.add(new T.HemisphereLight(0xe2eaff,0x443c81,1.65))
 function sun(hex,strength,x,y,z){
  const l=new T.DirectionalLight(hex,strength);l.position.set(x,y,z);scene.add(l)
 }
 sun(0xe9f3ff,2.48,3,6,4)
 sun(color,3.45,-4,1,-4)
 sun(0xb5c1ff,1.53,-2,-1,3)
 const glow=new T.PointLight(color,4.5,5)
 glow.position.set(1.34,1,1.2);root.add(glow)
 const initial=units.map(o=>o.position.clone())
 const destinations=[[-1.46,1.12,1.12],[-.02,-.8,2.6],[-.91,.35,-2.32],[.5,1.62,.34],[-2.66,-.03,1.88],[-1.16,-2.94,.55],[2.42,.17,-1.72],[-.81,1.97,3.15]].map(a=>new T.Vector3(...a))
 const extents=units.map(o=>new T.Box3().setFromObject(o).getSize(new T.Vector3()).length())
 const canvas=renderer.domElement
 host.replaceChildren(canvas)
 const ray=new T.Raycaster()
 let yaw=-.55,pitch=.22,targetYaw=yaw,targetPitch=pitch,zoom=1,extent=6.85,targetExtent=6.85
 let index=-1,spread=0,desired=0,drag=null,last=0,frame=0,dead=false
 let portraitFactor=1
 const resize=new ResizeObserver(()=>{
  if(!host.clientHeight||!host.clientWidth)return
  const w=host.clientWidth,h=host.clientHeight
  renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
  renderer.setSize(w,h,false)
  portraitFactor=w/h
  draw(performance.now(),true)
 })
 function draw(now,forced=false){
  if(dead)return
  if(!forced)frame=0
  if(!forced&&now-last<30){frame=requestAnimationFrame(draw);return}
  const k=moving()&&!forced?1-Math.exp(-Math.min(65,now-last)/115):1
  const elapsed=Math.min(70,now-last)/1000;last=now
  yaw+=(targetYaw-yaw)*k;pitch+=(targetPitch-pitch)*k
  spread+=(desired-spread)*k;extent+=(targetExtent-extent)*k
  root.rotation.set(pitch,yaw,0,'YXZ')
  units.forEach((o,i)=>{
   o.visible=index===-1||index===i
   if(index>=0)o.position.set(0,0,0)
   else o.position.copy(initial[i]).lerp(destinations[i],spread)
  })
  cables.visible=index<0&&spread<.075
  if(moving())for(const o of rotors)o.rotation.z-=elapsed*2.35
  const half=extent/(2*zoom*Math.min(1,portraitFactor))
  camera.left=-half*portraitFactor;camera.right=-camera.left;camera.top=half;camera.bottom=-half
  camera.updateProjectionMatrix()
  renderer.render(scene,camera)
  if(!frame&&moving()&&!document.hidden)frame=requestAnimationFrame(draw)
 }
 function reset(){targetYaw=-.55;targetPitch=.22;zoom=1}
 function display(i,m){
  index=i;desired=m;reset()
  if(m&&i<0)targetYaw=-.37
  targetExtent=i<0?(m?10.1:6.85):extents[i]*1.16
  if(i>=0){
   targetYaw=i===3?-1.12:i===6?-.54:-.32
   targetPitch=.23
   extent=targetExtent*1.13
  }
  if(!moving()||!frame)draw(performance.now(),true)
 }
 function turn(x,y){
  targetYaw+=x;targetPitch=Math.min(1.38,Math.max(-1.38,targetPitch+y))
  if(!moving())draw(performance.now(),true)
 }
 canvas.onpointerdown=e=>{
  if(drag)return
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,distance:0}
  canvas.setPointerCapture(e.pointerId)
 }
 canvas.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y
  drag.distance+=Math.abs(dx)+Math.abs(dy)
  drag.x=e.clientX;drag.y=e.clientY;turn(dx*.011,dy*.009)
 }
 canvas.onpointercancel=()=>{drag=null}
 canvas.onpointerup=e=>{
  if(!drag||drag.id!==e.pointerId)return
  const tap=drag.distance<6;drag=null
  if(!tap||index!==-1)return
  const bounds=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(e.clientX-bounds.left)/bounds.width-1,y:1-2*(e.clientY-bounds.top)/bounds.height},camera)
  let hit=ray.intersectObjects(units,true).find(s=>s.object.material!==panel)?.object
  while(hit&&hit.userData.id==null)hit=hit.parent
  if(hit)select(hit.userData.id)
 }
 host.onkeydown=e=>{
  const turns={ArrowLeft:[-.3,0],ArrowRight:[.3,0],ArrowUp:[0,-.2],ArrowDown:[0,.2]}
  if(turns[e.key]){e.preventDefault();turn(...turns[e.key])}
 }
 canvas.onwheel=e=>{
  e.preventDefault()
  zoom=Math.min(1.85,Math.max(.65,zoom*Math.exp(-e.deltaY*.001)))
  if(!moving())draw(performance.now(),true)
 }
 function resume(){if(!document.hidden&&!frame)draw(performance.now(),true)}
 document.addEventListener('visibilitychange',resume)
 motionPreference.addEventListener('change',resume)
 resize.observe(host)
 return {display,reset,dispose(){
  dead=true;cancelAnimationFrame(frame);resize.disconnect()
  document.removeEventListener('visibilitychange',resume)
  motionPreference.removeEventListener('change',resume)
  scene.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  for(const item of [...geos,...materials,...textures])item.dispose()
  renderer.dispose();renderer.forceContextLoss()
 }}
}
