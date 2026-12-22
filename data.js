// الاسم والسعر بالريال، ثم خصائص كل فئة
const labels=['المعالج','كرت الشاشة','اللوحة الأم','الذاكرة','التخزين','مزود الطاقة','الصندوق','المبرّد']
const symbols=['cpu','gpu','circuit-board','memory-stick','hard-drive','zap','pc-case','fan']
const parts=[
 // المقبس، الأنوية، مؤشر أداء الألعاب، استهلاك تقريبي تحت الضغط
 [
 ['Ryzen 5 5500',429,'AM4',6,80,88],
 ['Core i5-12400F',786,'LGA1700',6,105,117],
 ['Ryzen 5 5600',599,'AM4',6,98,88],
 ['Ryzen 7 5700X',915,'AM4',8,104,88],
 ['Core i5-13400F',943,'LGA1700',10,115,148],
 ['Ryzen 5 7600',651,'AM5',6,136,88],
 ['Ryzen 7 7700',1549,'AM5',8,145,88],
 ['Core i7-13700F',2875,'LGA1700',16,150,219],
 ['Ryzen 7 7800X3D',1223,'AM5',8,180,120],
 ['Ryzen 9 7900',1694,'AM5',12,148,88]
 ],
 // الذاكرة، مؤشر الأداء، الواط المقترح للنظام، استهلاك الكرت
 [
 ['Radeon RX 6600',3496,8,56,450,132],
 ['Radeon RX 7600',2068,8,75,550,165],
 ['GeForce RTX 3060',2290,12,62,550,170],
 ['GeForce RTX 4060',2728,8,80,550,115],
 ['GeForce RTX 4060 Ti',4199,8,100,550,160],
 ['Radeon RX 7700 XT',4517,12,116,700,245],
 ['Radeon RX 7800 XT',4871,16,134,700,263],
 ['GeForce RTX 4070 Super',null,12,151,650,220],
 ['GeForce RTX 4070 Ti Super',7599,16,177,700,285],
 ['GeForce RTX 4080 Super',9350,16,207,750,320]
 ],
 // المقبس، جيل الذاكرة، المقاس
 [
 ['MSI B550M PRO-VDH WIFI',529,'AM4',4,'mATX'],
 ['ASUS TUF Gaming B550-PLUS',748,'AM4',4,'ATX'],
 ['MSI MAG B550 Tomahawk MAX WIFI',751,'AM4',4,'ATX'],
 ['Gigabyte B760M DS3H DDR4',846,'LGA1700',4,'mATX'],
 ['MSI PRO B760-P WIFI DDR4',699,'LGA1700',4,'ATX'],
 ['ASUS PRIME B760-PLUS',445,'LGA1700',5,'ATX'],
 ['MSI MAG B760 Tomahawk WIFI',729,'LGA1700',5,'ATX'],
 ['ASRock B650M-HDV/M.2',689,'AM5',5,'mATX'],
 ['Gigabyte B650 Eagle AX',649,'AM5',5,'ATX'],
 ['MSI MAG B650 Tomahawk WIFI',929,'AM5',5,'ATX']
 ],
 [
 ['Corsair Vengeance LPX',719,4,16,3200],
 ['Kingston Fury Beast',807,4,16,3600],
 ['Corsair Vengeance LPX',1163,4,32,3200],
 ['G.Skill Ripjaws V',1274,4,32,3600],
 ['Kingston Fury Beast',3415,4,64,3200],
 ['Crucial Pro',null,5,32,5600],
 ['Kingston Fury Beast',null,5,16,5200],
 ['Corsair Vengeance',3385,5,32,6000],
 ['G.Skill Flare X5',2829,5,32,6000],
 ['Corsair Vengeance',6291,5,64,6000]
 ],
 [
 ['Kingston NV2',null,0.5],['WD Blue SN580',null,0.5],['Crucial P3 Plus',900,1],
 ['WD Black SN770',1386,1],['Samsung 990 EVO',1112,1],['Kingston NV3',1199,2],
 ['WD Black SN850X',2077,2],['Samsung 990 PRO',2141,2],['Crucial P3 Plus',3575,4],['Samsung 990 PRO',3490,4]
 ],
 [
 ['MSI MAG A550BN',221,550],['Corsair CX550',269,550],['MSI MAG A650BN',239,650],
 ['Corsair CX650',446,650],['Cooler Master MWE Gold 750 V2',623,750],
 ['Corsair RM750e',738,750],['MSI MAG A850GL',763,850],['Corsair RM850x',599,850],
 ['Seasonic Focus GX-1000',1286,1000],['Corsair RM1000x',770,1000]
 ],
 // أكبر مقاس لوحة، أقصى ارتفاع مبرد بالملم، اللون
 [
 ['DeepCool CC360 ARGB',null,'mATX',165,'أسود'],
 ['Montech AIR 100 ARGB',null,'mATX',161,'أبيض'],
 ['DeepCool CC560',null,'ATX',163,'أسود'],
 ['Corsair 4000D Airflow',696,'ATX',170,'أبيض'],
 ['NZXT H5 Flow (2022)',null,'ATX',165,'أسود'],
 ['Lian Li Lancool 216',425,'ATX',180,'أبيض'],
 ['Fractal Design Pop Air',434,'ATX',170,'أسود'],
 ['NZXT H7 Flow (2022)',null,'ATX',185,'أبيض'],
 ['Lian Li Lancool III',null,'ATX',187,'أسود'],
 ['NZXT H9 Flow (2023)',null,'ATX',165,'أبيض']
 ],
 // ارتفاع المبرد، فئة التبريد التقديرية
 [
 ['DeepCool AG400',null,150,1],['DeepCool AK400',149,155,1],
 ['Thermalright Assassin X 120 Refined SE',108,148,1],['be quiet! Pure Rock 2',326,155,1],
 ['Thermalright Peerless Assassin 120 SE',263,155,2],['Thermalright Phantom Spirit 120 SE',266,154,2],
 ['DeepCool AK620',399,160,2],['be quiet! Dark Rock Pro 5',457,168,2],
 ['Noctua NH-U12A',571,158,2],['Noctua NH-D15',638,165,2]
 ]
]
// معاملات تقريبية للدقات الثلاث وسقف الإطارات عند محدودية المعالج
const appIcons=['premierepro','blender','vscode','chrome']
const games=[
 ['Cyberpunk 2077',1091500,[.96,.61,.29],145],
 ['Elden Ring',1245620,[1.25,.83,.45],95,60],
 ['Counter-Strike 2',730,[3.1,2.35,1.22],220],
 ['Forza Horizon 5',1551360,[1.45,1.13,.68],190],
 ['Red Dead Redemption 2',1174180,[1.12,.84,.45],155],
 ['Black Myth: Wukong',2358720,[.62,.43,.21],110],
 ['Dota 2',570,[2.8,2.2,1.32],190],
 ['Apex Legends',1172470,[1.95,1.45,.78],215,300],
 ['PUBG: Battlegrounds',578080,[1.48,1.1,.57],172],
 ['Rocket League',252950,[3.9,2.95,1.65],320],
 ['Hogwarts Legacy',990080,[.92,.68,.34],122],
 ['Sekiro: Shadows Die Twice',814380,[1.55,1.12,.61],115,60],
 ['The Last of Us Part I',1888930,[.81,.59,.32],117],
 ['God of War',1593500,[1.13,.85,.48],147],
 ['Spider-Man Remastered',1817070,[1.28,.94,.53],137],
 ['GTA V Legacy',271590,[1.79,1.39,.85],158,188],
 ['Overwatch 2',2357570,[2.28,1.74,.94],245],
 ['Fortnite','fortnite',[1.46,1.01,.52],185]
]
const resolutions=['1080p','1440p (2K)','2160p (4K)']
const budgets=[3500,4000,4500,5000,6000,7500,9000,11000,13500,16000,19000]

// خيارات إضافية بنفس ترتيب حقول كل فئة
parts[0].push(['Ryzen 5 5600X',755,'AM4',6,102,88],['Ryzen 5 7600X',720,'AM5',6,140,142],['Ryzen 7 7700X',999,'AM5',8,148,142],['Core i5-14400F',719,'LGA1700',10,119,148],['Ryzen 7 9800X3D',1786,'AM5',8,204,162])
parts[1].push(['GeForce RTX 5060',2780,8,101,550,145],['GeForce RTX 5060 Ti',3999,16,121,600,180],['GeForce RTX 5070',4990,12,157,650,250],['GeForce RTX 5070 Ti',8642,16,201,750,300],['GeForce RTX 5080',8990,16,224,850,360])
parts[2].push(['ASUS PRIME B550M-A',418,'AM4',4,'mATX'],['Gigabyte B550 AORUS ELITE V2',1498,'AM4',4,'ATX'],['MSI PRO B650M-A WIFI',1044,'AM5',5,'mATX'],['ASUS TUF GAMING B650-PLUS WIFI',696,'AM5',5,'ATX'],['MSI PRO B760M-A WIFI DDR4',963,'LGA1700',4,'mATX'])
parts[3].push(['G.Skill Trident Z RGB',1115,4,32,3200],['Corsair Vengeance RGB Pro',null,4,16,3200],['TeamGroup T-Force Delta RGB',2699,5,32,6000],['G.Skill Trident Z5 RGB',2690,5,32,6000],['Kingston Fury Beast RGB',6260,5,64,6000])
parts[4].push(['Samsung 980',null,1],['WD Blue SN580',null,1],['Samsung 980 PRO',1099,2],['Crucial T500',2985,2],['Kingston KC3000',1248,1])
parts[5].push(['Corsair CX750',470,750],['MSI MAG A750GL',433,750],['Corsair RM850e',660,850],['MSI MPG A1000G PCIE5',null,1000],['Corsair RM750x',333,750])
parts[6].push(['Corsair 4000D Airflow',null,'ATX',170,'أسود'],['Lian Li Lancool 216',469,'ATX',180,'أسود'],['NZXT H9 Flow (2023)',null,'ATX',165,'أسود'],['DeepCool CC560',null,'ATX',163,'أبيض'],['DeepCool CH560',456,'ATX',175,'أسود'])
parts[7].push(['DeepCool AK500',null,158,2],['DeepCool AG620',232,157,2],['Noctua NH-U12S',271,158,1],['DeepCool AK400 Digital',438,156,1],['DeepCool AK620 Digital',379,162,2])

parts[3].push(['G.Skill Ripjaws V',655,4,16,3200])
parts[4].push(['Kingston NV3',330,0.5])
parts[6].push(['Corsair 3000D Airflow',299,'ATX',170,'أسود'])

parts[3].push(['Corsair Vengeance RGB',4819,5,64,6000],['Corsair Vengeance',1450,5,16,5200])

const gameCover=id=>id==="fortnite"?"assets/fortnite.svg":"assets/"+id+".jpg"
