// Keep the light setting local. Respect reduced motion even on the first paint.
const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const sceneColors=[
 ['بنفسجي','Violet',0,'#ab7cff'],['أزرق','Azure',-57,'#498aff'],
 ['فيروزي','Aqua',-102,'#43e4dd'],['وردي','Rose',53,'#ff66b4'],
 ['كهرماني','Amber',137,'#ffae58']
]
let light=0,paused=false
try{
 const savedColor=Number(localStorage.pcLight)
 if(Number.isInteger(savedColor)&&sceneColors[savedColor])light=savedColor
 paused=localStorage.pcStill==='1'
}catch{}
function moving(){return !paused&&!motionPreference.matches}
function updateMotion(){
 document.documentElement.classList.toggle('still',!moving())
 const control=document.querySelector('#pauseEffects')
 if(!control)return
 control.hidden=motionPreference.matches
 control.innerHTML=moving()?'<svg viewBox="0 0 16 16" fill="currentColor"><rect x="3" y="2" width="3" height="12" rx="1"/><rect x="10" y="2" width="3" height="12" rx="1"/></svg>':'<svg viewBox="0 0 16 16" fill="currentColor"><path d="M3 1 15 8 3 15Z"/></svg>'
 control.title=moving()?tr('إيقاف الحركة','Pause animations'):tr('تشغيل الحركة','Play animations')
 control.setAttribute('aria-label',control.title)
}
motionPreference.addEventListener('change',updateMotion)
function toggleMotion(){
 paused=!paused
 try{localStorage.pcStill=paused?'1':'0'}catch{}
 updateMotion()
}
function lighting(){
 return `<div class="lighting" role="group" aria-label="${tr('إضاءة الجهاز','PC lighting')}">
 <span>${tr('إضاءة الجهاز','PC lighting')}</span>
 ${sceneColors.map(([ar,eng,hue,color],i)=>`<button type="button" class="swatch" style="--swatch:${color}" aria-label="${tr(ar,eng)}" title="${tr(ar,eng)}" aria-pressed="${light===i}" onclick="setLight(${i})"></button>`).join('')}
 <button type="button" id="pauseEffects" onclick="toggleMotion()"></button></div>`
}
function setLight(i){
 light=i
 const stage=document.querySelector('.stage')
 stage.style.setProperty('--hue',sceneColors[i][2]+'deg')
 stage.style.setProperty('--lit',sceneColors[i][3])
 stage.querySelectorAll('.swatch').forEach((s,j)=>s.setAttribute('aria-pressed',i===j))
 try{localStorage.pcLight=i}catch{}
}
// Fan geometry is in the tower's 1536 x 1024 coordinate system. Project
// each rotor into the image plane while keeping its axle and LED rim fixed.
function towerFX(){
 const fans=[
  [1129,248,126,206,-5],[1129,486,126,200,-1],[1129,724,126,202,4],
  [435,354,116,165,-3],[520,745,171,28,-2],[691,759,177,33,0],[881,773,176,35,1]
 ]
 return `<div class="mechanics" aria-hidden="true">
 ${fans.map(([x,y,w,h,a],i)=>`<div class="axle" style="left:${100*x/1536}%;top:${100*y/1024}%;width:${100*w/1536}%;transform:translate(-50%,-50%) rotate(${a}deg) scaleY(${h/w});--phase:${i*-.17}s"><div></div></div>`).join('')}
 <svg viewBox="0 0 1536 1024" fill="none" class="circuitLight">
 <path d="M463 183 826 105 958 85 M482 612 659 619 682 607 770 610 M828 265 828 455 M800 449 800 269"/>
 <path d="M0 617 Q138 658 335 696 M1230 770 Q1405 745 1536 700"/>
 <path class="chipPulse" d="M658 353 678 341 698 353 698 381 678 394 658 381Z M658 353 678 365 698 353 M678 365V394"/>
 </svg><div class="glassLight"></div></div>`
}
const sceneObserver=new IntersectionObserver(entries=>{
 for(const e of entries)e.target.classList.toggle('outOfView',!e.isIntersecting)
})
function watchTower(){
 const rig=document.querySelector('.rig')
 setLight(light)
 updateMotion()
 sceneObserver.observe(rig)
 let frame=0
 rig.addEventListener('pointermove',e=>{
  if(!moving()||e.pointerType!=='mouse'||frame)return
  frame=requestAnimationFrame(()=>{
   frame=0
   if(!rig.isConnected)return
   const box=rig.getBoundingClientRect()
   const x=(e.clientX-box.left)/box.width,y=(e.clientY-box.top)/box.height
   rig.style.setProperty('--shineX',100*x+'%')
   rig.style.setProperty('--shineY',100*y+'%')
   rig.style.setProperty('--floatX',12*(x-.5)+'px')
   rig.style.setProperty('--floatY',9*(y-.5)+'px')
  })
 })
 rig.addEventListener('pointerleave',()=>{
  rig.style.removeProperty('--floatX')
  rig.style.removeProperty('--floatY')
 })
}
function revealSteps(selector,delay=38){
 if(!moving())return
 app.querySelectorAll(selector).forEach((el,i)=>{
  el.animate([{opacity:.35,translate:'0 10px'},{opacity:1,translate:'0 0'}],
  {duration:330,delay:Math.min(i,7)*delay,easing:'cubic-bezier(.2,.75,.2,1)',fill:'backwards'})
 })
}
function showQuestion(previous,id){
 const section=app.firstElementChild
 section.dataset.question=id
 const bar=section.querySelector('progress')
 if(previous?.dataset.question===String(id)){
  section.style.animation='none'
  return
 }
 if(!moving())return
 revealSteps('.options button',27)
 const from=previous?.querySelector('progress')?.position||0
 bar.style.setProperty('--progressFrom',from/bar.position)
 bar.classList.add('advanceMeter')
}
function animateLab(previous){
 const nodes=document.querySelectorAll('.labGames strong')
 const beforeMax=Math.max(120,...previous),afterMax=Math.max(120,...Array.from(nodes,n=>parseInt(n.textContent)))
 nodes.forEach((node,i)=>{
  const value=parseInt(node.textContent),start=previous[i]??value
  node.style.setProperty('--amount',Math.max(.04,value/afterMax))
  if(previous.length)node.style.setProperty('--progressFrom',Math.max(.04,start/beforeMax))
  if(start===value||!moving())return
  const begin=performance.now()
  const update=now=>{
   if(!node.isConnected)return
   const t=moving()?Math.min(1,Math.max(0,(now-begin)/430)):1
   node.firstChild.nodeValue=Math.round(value+(start-value)*(1-t)**3)+' '
   if(t<1)requestAnimationFrame(update)
  }
  requestAnimationFrame(update)
 })
}
updateMotion()

