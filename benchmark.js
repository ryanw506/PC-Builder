// Reference points for the estimates below. No game is run on the user's device.
const benchmarkSources=[
 ["Notebookcheck · RTX 4060 Ti","https://www.notebookcheck.net/MSI-GeForce-RTX-4060-Ti-desktop-graphics-card-review-The-mid-range-GPU-that-is-larger-than-an-RTX-4090.728267.0.html"],
 ["ComputerBase · CS2","https://www.computerbase.de/artikel/gaming/counter-strike-2-benchmark-test.87904/"],
 ["TechSpot · Fortnite DX11","https://www.techspot.com/review/2685-nvidia-geforce-rtx-4060-ti/"],
 ["Tom's Hardware · GPU hierarchy","https://www.tomshardware.com/reviews/gpu-hierarchy,4388.html"]
]

// GPU-limited FPS on the desktop RTX 4060 Ti class, native rasterization.
// Rows use game IDs. Columns are High at 1080p/1440p/4K, relative Low/Medium/Ultra
// cost factors, then an optional per-resolution Ultra override. Unmeasured
// resolutions and settings are interpolations, not independent test results.
const gameProfiles={
 // Notebookcheck: 1080p presets and 1440p/4K highest preset (no DLSS).
 1091500:[[115,71,32],[1.53,1.19,1,.87],[100,60,25]], // Cyberpunk 1.6
 570:[[260,229,182],[1.2,1.1,1,.89],[228,203,166]],
 990080:[[108,70,39],[1.64,1.25,1,.79],[85,55,31]],
 1888930:[[90,57,26],[1.4,1.14,1,.83],[75,47,20]],
 1593500:[[116,89,57],[1.53,1.26,1,.73],[85,70,47]],
 // ComputerBase: very high CS2. TechSpot: max DX11 Fortnite at 1080p.
 730:[[222,149,95],[1.9,1.42,1,.8],[176,118,77]],
 fortnite:[[155,106,57],[1.96,1.45,1,.84]],
 // Other games use estimated preset scaling and the High factors in games[].
 2358720:[[58,39,20],[1.85,1.35,1,.67]],
 1551360:[[156,125,76],[1.31,1.19,1,.81]],
 1174180:[[112,85,45],[1.67,1.32,1,.79]]
}
const lightGames=new Set([730,570,252950,2357570,814380,271590])
const heavyGames=new Set([1091500,990080,1888930,2358720,1817070])

// Relative GPU throughput, rounded against the Tom's Hardware raster hierarchy.
// Resolution-dependent gains include memory bandwidth, not a universal
// "4K penalty" for every GPU under a fixed VRAM threshold.
const rasterScale={
 'GeForce RTX 3060':[.69,.69,.71], 'GeForce RTX 4060':[.81,.8,.75],
 'GeForce RTX 4070':[1.25,1.29,1.32], 'GeForce RTX 4070 Super':[1.42,1.51,1.57],
 'GeForce RTX 4070 Ti Super':[1.58,1.72,1.87], 'GeForce RTX 4080 Super':[1.78,1.96,2.22],
 'GeForce RTX 5050':[.78,.75,.72], 'GeForce RTX 5060':[1,1,.98],
 'GeForce RTX 5060 Ti':[1.18,1.21,1.28], 'GeForce RTX 5070':[1.49,1.59,1.73],
 'GeForce RTX 5070 Ti':[1.74,1.93,2.19], 'GeForce RTX 5080':[1.87,2.12,2.47],
 'GeForce RTX 4090':[2.06,2.37,2.85], 'GeForce RTX 5090':[2.28,2.77,3.54],
 'Radeon RX 7900 XT':[1.63,1.79,1.91], 'Radeon RX 7900 XTX':[1.81,2.02,2.26],
 'Intel Arc B580':[.8,.84,.88], 'Intel Arc B570':[.71,.73,.69],
 'Radeon RX 7600':[.79,.76,.73], 'Radeon RX 7700 XT':[1.15,1.2,1.21],
 'Radeon RX 7800 XT':[1.33,1.4,1.44], 'Radeon RX 9060 XT':[1.1,1.11,1.13],
 'Radeon RX 9070':[1.58,1.72,1.84], 'Radeon RX 9070 XT':[1.75,1.93,2.1]
}

const gpuProfiles=new Map(parts[1].map(g=>[g,rasterScale[g[0]]??rasterScale[Object.keys(rasterScale).sort((a,b)=>b.length-a.length).find(n=>g[0].startsWith(n+' ')&&!/^(Ti|Super|XT|XTX)\b/i.test(g[0].slice(n.length+1)))]]))
function fps(c,g,r,id,q=2){
 const [,key,base,ceiling,cap=Infinity]=games[id]
 const profile=gameProfiles[key]
 const high=profile?profile[0][r]:base[r]*100
 const preset=profile?profile[1][q]:[1.5,1.22,1,.78][q]
 const reference=q===3&&profile?.[2]?profile[2][r]:high*preset
 // Laptop hardware() returns a shorter GPU record with its own power-adjusted
 // score. Never substitute a same-name desktop card for a mobile part.
 const scale=(g.length>4?gpuProfiles.get(g)?.[r]:null)??g[3]/100
 const memory=lightGames.has(key)?3:heavyGames.has(key)?6:4
 const demand=memory*[.55,.8,1,1.2][q]*[1,1.16,1.5][r]
 const available=g[2]||2 // shared graphics memory is only a rough proxy
 const penalty=Math.min(1,(available/demand)**.58)
 // These specific Ultra reference values already include 8 GB pressure.
 const refPenalty=q===3&&profile?.[2]?Math.min(1,(8/demand)**.58):1
 const gpu=reference*scale*penalty/refPenalty
 const cpu=ceiling*c[4]/100*[1.16,1.07,1,.94][q]
 return Math.max(1,Math.round(Math.min(cap,cpu,gpu)))
}

// Illustrative variation around a modeled average, not percentiles or 1% lows.
function fpsRange(c,g,r,id,q=2){
 const center=fps(c,g,r,id,q)
 const spread=!g[2] ? .4 : (g.length===4||g[2]<6 ? .3 : .2)
 return [Math.max(1,Math.floor(center*(1-spread))),Math.min(games[id][4]??Infinity,Math.ceil(center*(1+spread)))]
}
