// Performance preview. The second device never replaces the user's build.
const arena = (() => {
 const presets=['Low','Medium','High','Ultra']
 const targets=[30,60,90,120,144,165,240]
 const modes=['1080p','1440p','4K']
 let target=60, other=-1
 const base=()=>laptop?hardware(selectedLaptop):build.slice(0,2)
 const extra=()=>other<0?null:laptop?hardware(laptops[other]):[build[0],parts[1][other]]
 const host=()=>app.querySelector('.arena')
 const get=s=>host().querySelector(s)
 const canMove=()=>typeof moving==='function'&&moving()
 const description=(gpu)=>gpu[0]+(gpu[2]?' · '+gpu[2]+' GB':'')
 function currentDevice(){
  const [cpu,gpu]=base()
  return `<div class="arcMachine">
   <span class="arcMarker">${icon(laptop?'monitor':'gpu')}</span>
   <div><bdi>${laptop?selectedLaptop.name:description(gpu)}</bdi>
   <small><bdi>${cpu[0]}${laptop?' · '+gpu[0]:''}</bdi></small></div></div>`
 }
 function alternateList(){
  const options=laptop?laptops:parts[1]
  const selected=laptop?selectedLaptop:build[1]
  return options.map((item,id)=>({item,id,name:laptop?item.name+' · '+item.gpu:description(item)}))
   .filter(x=>x.item!==selected).sort((a,b)=>a.name.localeCompare(b.name,'en',{numeric:true}))
   .map(({id,name})=>`<option value="${id}"${other===id?' selected':''}>${safe(name)}</option>`).join('')
 }
 function comparisonMenu(){
  const label=laptop?tr('قارن بلابتوب آخر','Compare another laptop'):tr('قارن بكرت آخر','Compare another GPU')
  return `<div class="arcAlternative">
   <label class="arcSelect"><span class="arcAltIcon">${icon('layers')}</span>
   <select aria-label="${label}" onchange="arena.compare(+this.value)">
   <option value="-1">${label}</option>${alternateList()}</select>${icon('chevron-down')}</label>
   <button type="button" class="arcClear" aria-label="${tr('إنهاء المقارنة','End comparison')}" onclick="arena.compare(-1)">${icon('x')}</button></div>`
 }
 function chartControls(){
  return `<div class="arcChartTools"><h4>${tr('متوسط الإطارات','Average frame rate')}</h4>
  <label class="arcTarget"><span>${tr('الهدف','Target')}</span><span class="arcSelect">
   <select dir="ltr" aria-label="${tr('هدف الإطارات','Frame rate target')}" onchange="arena.goal(+this.value)">
   ${targets.map(v=>`<option value="${v}" ${v===target?'selected':''}>${v} FPS</option>`).join('')}</select>
   ${icon('chevron-down')}</span></label></div>`
 }
 function qualityControls(){
  return `<div class="arcQuality"><span>${tr('جودة الرسومات','Graphics preset')}</span>
   <div class="quality" role="group" aria-label="${tr('جودة الرسومات','Graphics preset')}" dir="ltr">
   ${presets.map((q,i)=>`<button type="button" onclick="arena.preset(${i})" aria-pressed="${i===quality}">${q}</button>`).join('')}</div></div>`
 }
 function shelf(){
  return `<section class="arcLibrary"><div class="arcShelfTitle">
   <h3>${tr('اختَر لعبة','Choose a game')} <small dir="ltr">${games.length}</small></h3>
   <div class="arcShelfNav">
   ${[-1,1].map(dir=>`<button type="button" aria-label="${dir<0?tr('الألعاب السابقة','Previous games'):tr('الألعاب التالية','Next games')}" onclick="arena.scroll(${dir})">${icon(dir<0?'arrow-right':'arrow-left')}</button>`).join('')}</div></div>
   <div class="games" role="group" aria-label="${tr('الألعاب','Games')}">
   ${games.map(([name,id],i)=>`<button type="button" onclick="arena.choose(${i})" aria-pressed="${game===i}" dir="ltr" title="${name}"><img width="460" height="215" src="${gameCover(id)}" alt=""><bdi>${name}</bdi></button>`).join('')}</div></section>`
 }
 function storyboard(){
  const [name,id]=games[game],cover=gameCover(id)
  return `<div class="arcArt">
   <div class="arcPoster"><img width="460" height="215" src="${cover}" alt=""><img aria-hidden="true" width="460" height="215" src="${cover}" alt=""></div>
   <div class="arcTitle"><h3 dir="ltr">${name}</h3></div>
   <div class="arcAdvice" aria-live="polite"></div></div>`
 }
 function advice(values){
  const best=values.findLastIndex(v=>v>=target)
  const limit=games[game][4]
  if(limit&&limit<target)return tr('اللعبة محدودة بـ ','This game is capped at ')+`<bdi>${limit} FPS</bdi>`+tr('، حتى لو رفعت مواصفات الجهاز.',' even with faster hardware.')
  if(best>=0)return tr('أعلى دقة متوقعة تحقق هدفك هي ','Highest tested resolution expected to reach your target is ')+`<bdi>${modes[best]}</bdi>`+tr(' على إعدادات ',' on ')+`<bdi>${presets[quality]}</bdi>.`
  const [c,g]=base()
  for(let q=quality-1;q>=0;q--){
   if(fps(c,g,0,game,q)>=target)return tr('للوصول لهدفك على 1080p، ','To reach your 1080p target, ')+`<button type="button" onclick="arena.preset(${q},true)">${tr('جرّب ','try ')}${presets[q]}</button>.`
  }
  return tr('الهدف أعلى من الأداء المتوقع حتى على 1080p بأقل إعدادات.','Even at 1080p Low, this setup is expected to fall short of the target.')
 }
 function dataFor([cpu,gpu]){
  return modes.map((_,r)=>({value:fps(cpu,gpu,r,game,quality),range:fpsRange(cpu,gpu,r,game,quality)}))
 }
 function draw(){
  const second=extra(),a=dataFor(base()),b=second?dataFor(second):[]
  const valueMax=Math.max(target,...a.concat(b).map(d=>d.value))
  const step=valueMax<=120?15:valueMax<=240?30:60
  const scale=Math.ceil((valueMax+1)/step)*step
  const graph=get('.arcGraph')
  const before=Array.from(graph.querySelectorAll('.arcBand'),el=>el.getBoundingClientRect().width/Math.max(1,el.parentElement.clientWidth))
  const at=value=>100*value/scale+'%'
  function band(d,r,alt=false){
   const from=before[r*(before.length===6?2:1)+(alt?1:0)]
   const origin=(alt&&before.length!==6)?0:from||0
   return `<i class="arcBand${alt?' arcAltBand':''}" style="--end:${d.value/scale};--start:${origin};--lag:${r*45}ms"></i>`
  }
  function range(d){return `<bdi dir="ltr">${d.range[0]}–${d.range[1]}</bdi>`}
  graph.style.setProperty('--marker',at(target))
  graph.innerHTML=a.map((d,r)=>`<div class="arcReading">
    <div class="row">
     <bdi>${modes[r]}</bdi>
     <bdi dir="ltr">${d.value} <span>FPS</span></bdi>
    </div>
    <div class="arcBar" aria-hidden="true">${band(d,r)}${second?band(b[r],r,true):''}</div>
    <div class="arcRange">
     <span>${tr('النطاق التقديري','Estimated range')} ${range(d)}</span>
     ${second?`<bdi dir="ltr" title="${b[r].range.join('–')} FPS">${b[r].value} FPS</bdi>`:''}
    </div>
   </div>`).join('')
  get('.arcAdvice').innerHTML=advice(a.map(d=>d.value))
  host().classList.toggle('isComparing',!!second)
  const info=get('.arcComparisonInfo')
  if(!second){info.innerHTML='';return}
  const r=guided&&!laptop&&[0,1,2].includes(answers[3])?answers[3]:0
  const difference=b[r].value-a[r].value
  const delta=(difference>0?'+':'')+difference+' FPS'
  info.innerHTML=`<div><i></i><span>${laptop?tr('فرق اللابتوب الثاني','Second laptop difference'):tr('فرق الكرت الثاني مع نفس المعالج','Second GPU with the same CPU')} · <bdi>${modes[r]}</bdi></span></div><bdi dir="ltr">${delta}</bdi>`
 }
 function refresh(){
  get('.quality').style.setProperty('--preset',quality)
  get('.quality').querySelectorAll('button').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===quality)))
  get('.games').querySelectorAll('button').forEach((button,index)=>button.setAttribute('aria-pressed',String(index===game)))
  draw()
  get('.arcFavorites').innerHTML=selectedBenchmarks(...base())
 }
 function revealGame(instant=false){
  const rail=get('.games'),selected=rail.querySelector('[aria-pressed="true"]')
  const container=rail.getBoundingClientRect(),el=selected.getBoundingClientRect()
  if(el.left<container.left||el.right>container.right)rail.scrollBy({left:el.left-container.left+(el.width-container.width)/2,behavior:!instant&&canMove()?'smooth':'instant'})
 }
 function scroll(dir){
  const rail=get('.games')
  rail.scrollBy({left:(en?dir:-dir)*rail.clientWidth*.83,behavior:canMove()?'smooth':'instant'})
 }
 function shelfState(){
  const el=get('.games'),controls=get('.arcShelfNav').children
  controls[0].disabled=Math.abs(el.scrollLeft)<2
  controls[1].disabled=Math.abs(el.scrollLeft)+el.clientWidth>=el.scrollWidth-2
 }
 function choose(id){
  if(id===game)return
  game=id
  get('.arcArt').outerHTML=storyboard()
  refresh()
  revealGame()
  if(get('.gameDetails').getBoundingClientRect().bottom<100)get('.arcDeck').scrollIntoView({behavior:canMove()?'smooth':'instant'})
 }
 function preset(q,refocus=false){
  if(q===quality)return
  quality=q
  refresh()
  if(refocus)get('.quality').children[q].focus({preventScroll:true})
 }
 function goal(rate){target=rate;draw()}
 function compare(id){
  other=id
  get('.arcAlternative select').value=String(id)
  draw()
  if(id===-1)get('.arcAlternative select').focus({preventScroll:true})
 }
 let resizeObserver
 function open(){
  const fresh=screenView!==bench
  if(fresh){
   other=-1
   target=guided&&gaming()?(laptop?[30,60,120]:[60,120,165])[answers[4]]||60:60
  }
  if(!games[game])game=0
  screenView=bench
  resizeObserver?.disconnect()
  show(`<section class="wrap page arena">
   <div class="row heading"><h2>${tr('بنشمارك الألعاب','Gaming benchmarks')}</h2><button onclick="laptop?laptopResult():editor()">${icon('arrow-right')}${laptop?tr('ارجع للابتوب','Back to laptop'):tr('ارجع لتجميعتك','Back to build')}</button></div>
   <article class="arcDeck">
    <div class="arcTop">${currentDevice()}${comparisonMenu()}</div>
    <section class="result">
     ${storyboard()}
     <div class="gameDetails">${chartControls()}<div class="arcGraph" aria-live="polite"></div>
      <div class="arcComparisonInfo"></div>
     </div>
    </section>
    ${qualityControls()}
   </article>
   ${shelf()}
   <div class="arcFavorites"></div>
   <div class="arcNotes">
    ${laptop?laptopNote():''}
    <p>${tr('متوسطات تقديرية بالدقة الأصلية، بدون تتبّع أشعة عتادي أو توليد إطارات. الأرقام تتغير حسب المشهد والتحديثات.','Estimates at native resolution without hardware ray tracing or frame generation. Results vary by scene and patch.')}</p>
    ${guided&&gaming()&&answers[2]?.length?'':`<button class="method" onclick="methodology()">${icon('circle-help')}${tr('طريقة التقدير ومراجع الاختبارات','Method and test references')}</button>`}
    <small>${tr('أغلفة Steam وبطاقة مخصصة لفورتنايت.','Steam covers and a custom Fortnite card.')}</small>
   </div></section>`)
  refresh()
  revealGame(true)
  const rail=get('.games')
  rail.addEventListener('scroll',shelfState,{passive:true})
  resizeObserver=new ResizeObserver(()=>{if(rail.isConnected)shelfState();else resizeObserver?.disconnect()})
  resizeObserver.observe(rail)
  shelfState()
 }
 return {open,choose,preset,goal,compare,scroll}
})()
function bench(){arena.open()}

