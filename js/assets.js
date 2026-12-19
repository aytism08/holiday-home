const base = new URL('../assets/', import.meta.url);
const palette = ['#ed685e','#8bdcf7','#f8a24e','#c58b60','#79d4a9','#c49afa'];
export const SLOTS = Object.freeze([
  'room_bg_cold','room_bg_warm','hero_avatar','rug_1','rug_2','rug_3','fireplace_fire',
  'intro_1','intro_2','intro_3',
  'tree_1','tree_2','tree_3','garland_1','garland_2','garland_3','tree_decor','armchair',
  'gifts','mantel_decor','snowman','table_empty','table_feast','clock','fireworks',
  ...palette.map((_, index) => 'gem_' + (index + 1))
]);

const slots = new Set(SLOTS);
const pictures = new Map();
const fallbacks = new Map();
let loading;
const load = url => new Promise(resolve => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => resolve(null);
  image.src = url;
});

const svg = (w,h,body) => '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
const rect = (x,y,w,h,fill,rx=0) => '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'"/>';
const circle = (x,y,r,fill) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const ellipse = (x,y,rx,ry,fill) => '<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+fill+'"/>';
const path = (d,fill,stroke='none',width=1) => '<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round"/>';
const lines = (count, draw) => Array.from({ length: count }, (_, i) => draw(i)).join('');
const star = (x,y,scale,fill) => '<g transform="translate('+x+' '+y+') scale('+scale+')">'+path('M0-15 4-5 15-5 6 2 9 14 0 7-9 14-6 2-15-5-4-5Z',fill)+'</g>';
const gradient = (id, top, bottom) => '<defs><linearGradient id="'+id+'" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="'+top+'"/><stop offset="1" stop-color="'+bottom+'"/></linearGradient></defs>';

function introScene(slide) {
  const snow = (x,y,w,h,count) => lines(count,i=>circle(x+i*137%w,y+(i*79+19)%h,i%5===0?2.5:1.2,'#e9f9f4b5'));
  const pine = (x,y,scale,fill) => '<g transform="translate('+x+' '+y+') scale('+scale+')">'+
    rect(-4,-5,8,16,'#765051')+path('M0-109 25-64H13L36-35H21L47 0H-47L-22-35H-36L-13-64H-25Z',fill)+
    path('M0-99 15-69 0-73-14-69ZM0-60 24-40 0-42-23-40Z','#e4f1e47d')+'</g>';
  const box = (x,y,scale) => '<g transform="translate('+x+' '+y+') scale('+scale+')">'+
    rect(0,0,62,42,'#ad795e',3)+rect(0,0,62,9,'#d8ab77',3)+rect(25,0,11,24,'#ebc788')+
    rect(8,25,16,8,'#ffe6bc',1)+'</g>';
  if(slide===1) return svg(640,360,
    gradient('sky','#111f3f','#47647b')+rect(0,0,640,360,'url(#sky)')+
    circle(514,74,32,'#f7e6b9')+circle(525,65,29,'#263b56')+
    path('M0 242Q133 188 271 239T640 235V360H0Z','#9bbbcc')+
    path('M0 280Q140 237 308 281T640 253V360H0Z','#d3e7e9')+
    pine(107,268,1.55,'#315965')+pine(524,270,1.48,'#2c5463')+pine(585,291,1.09,'#3e7480')+
    ellipse(325,290,157,23,'#7e9cb388')+
    rect(214,145,223,131,'#855a51',3)+rect(380,83,27,52,'#925c55',4)+
    path('M185 147 322 55 468 147Z','#dceff1')+path('M198 151 322 69l127 82Z','#644756')+
    rect(247,177,54,52,'#ffd88a',4)+rect(365,177,48,52,'#ffd88a',4)+
    path('M274 178v49m-25-25h50m90-24v49m-23-25h45','none','#9b5f51',4)+
    rect(312,186,43,90,'#34445a',15)+circle(345,233,3,'#f8d39a')+
    path('M319 276h35q17 45 67 84H237q56-47 82-84Z','#eef8ef')+
    box(234,259,.83)+box(263,278,.58)+snow(0,0,640,360,46));
  const warm=slide===3;
  return svg(640,360,
    gradient('walls',warm?'#644452':'#263953',warm?'#c89170':'#68828c')+
    rect(0,0,640,360,'url(#walls)')+
    lines(17,i=>rect(19+i*38,0,2,264,warm?'#ffdeab27':'#bbddee18'))+
    rect(0,262,640,98,warm?'#704850':'#4b5867')+
    lines(9,i=>path('M'+(i*77)+' 262 '+(320+(i*77-320)*1.6)+' 360','none','#25283c55',2))+
    rect(208,56,202,166,'#443546',25)+rect(217,64,184,149,'#af9391',20)+
    rect(226,73,166,132,'#253f60',14)+circle(352,101,15,'#f3dfb4')+
    path('M226 178q42-15 82 1t84-1v13q0 14-14 14H240q-14 0-14-14Z','#a6c6d5')+
    snow(231,76,155,112,28)+path('M309 68v140m-84-69h167','none','#a98f92',5)+
    rect(200,209,216,12,'#674e58',4)+
    rect(446,179,137,100,warm?'#a57160':'#6d6976',7)+rect(435,164,159,17,'#b18972',4)+
    path('M473 275v-39a42 42 0 0 1 84 0v39Z','#302638','#c09b83',4)+
    (warm
      ? ellipse(325,314,159,22,'#b56768')+ellipse(325,314,137,12,'#e6ab81')+
        pine(133,280,1.58,'#376f65')+star(133,105,1.25,'#ffdb83')+
        lines(13,i=>circle(93+i*19%81,159+i*23%101,4,['#ffce83','#ef8d8a','#faf0b7'][i%3]))+
        rect(92,264,27,20,'#c46776',2)+rect(102,264,5,20,'#f1c27b')+
        rect(148,273,30,22,'#588d82',2)+rect(159,273,6,22,'#f0ce92')+
        path('M488 269q-3-17 10-24-2 13 7 14-4-21 14-33-4 17 10 29 5-1 6-7 9 19-8 23Z','#f9a355')+
        path('M502 266q5-16 13-21-3 9 13 21Z','#ffe6a3')
      : box(105,246,1.15)+box(152,266,.87)+box(131,216,.73)+box(334,280,.82)));
}

function room(warm) {
  return svg(1000,700,
    gradient('wall', warm ? '#724351' : '#40555e', warm ? '#ae7663' : '#607679') +
    gradient('floor',warm ? '#a96950' : '#6f675c',warm ? '#54333a' : '#3a4248') +
    gradient('night','#12283f','#446b85') +
    rect(0,0,1000,520,'url(#wall)') +
    lines(25,i=>rect(i*43+10,0,2,520,warm?'#ffd5a420':'#c5e4e614')) +
    (warm ? lines(22,i=>lines(5,j=>star(i*48+20+(j%2)*12,174+j*54,.29,'#f7d3a33b'))) : '') +
    path('M0 112 147 150V514H0ZM1000 112 864 150V514H1000Z',warm?'#301e303a':'#15263040') +
    path('M0 120 150 155H861L1000 120M0 130 150 166H861L1000 130','none','#ead6af30',4) +
    rect(0,444,1000,70,warm?'#583c41':'#334b52') +
    lines(11,i=>rect(i*96+9,453,78,43,'#ffffff13',4)) +
    rect(0,505,1000,13,warm?'#612f34':'#3c4647') +
    rect(0,518,1000,182,'url(#floor)') +
    lines(12,i=>path('M'+(i*91)+' 519 '+(500+(i*91-500)*1.85)+' 700','none','#201e2938',2)) +
    lines(4,i=>rect(0,543+i*43,1000,2,'#201e293c')) +
    rect(392,202,239,230,'#292535',36) + rect(405,215,213,202,'#c8ae88',28) +
    rect(416,226,191,178,'url(#night)',22) +
    path('M417 359q51-21 81 0t108 0v31q0 14-15 14H430q-13 0-13-12Z','#a1bac4') +
    path('M432 374l23-49 19 41-11-3v18h-14v-14ZM550 379l25-56 24 46-17-4v19h-12v-14Z','#31566a') +
    circle(556,260,18,'#f4e6c2')+circle(563,254,15,'#2e4d67')+
    path('M511 218V414M409 313H613','none','#bd9f76',7) +
    rect(386,413,251,13,'#6a4b49',4) +
    rect(671,343,213,188,warm?'#885d51':'#596369',8) +
    lines(6,i=>path('M678 '+(363+i*27)+'h198','none','#ffffff27',2)) +
    lines(6,i=>lines(5,j=>path('M'+(686+j*44+(i%2)*16)+' '+(343+i*27)+'v19','none','#30293635',2))) +
    rect(658,330,237,19,'#ad8b69',5) + rect(660,339,233,9,'#5b4544',3) +
    path('M716 518v-89a63 63 0 0 1 126 0v89Z','#292631','#b69274',8) +
    path('M731 514v-80a48 48 0 0 1 96 0v80Z','#241f2b') +
    rect(665,514,224,18,'#594a4b',4) +
    ellipse(516,674,307,42,'#241b2830'));
}

function gem(number) {
  const color=palette[number-1];
  const shades=['#a32b48','#3985b7','#bf572c','#7e4939','#34846a','#734ba7'];
  const bodies=[
    rect(43,12,14,12,'#f9d496',3)+circle(50,54,32,'url(#gem)')+path('M31 47q7-18 22-16','none','#fff4d1',5)+path('M21 57q29 18 59-1','none','#ffd380',4),
    lines(6,i=>'<g transform="rotate('+i*60+' 50 50)">'+path('M50 48V16M40 24l10 9 10-9','none','#3485ad',11)+path('M50 48V16M40 24l10 9 10-9','none','#adf3ff',6)+'</g>')+circle(50,50,8,'#ddfaff'),
    ellipse(50,56,34,28,'url(#gem)')+path('M51 29Q55 11 75 16q-5 18-24 15Z','#75c894')+path('M29 47q6-8 15-10M27 59h1m8 8h1m-5-14h1','none','#ffdc88',4),
    path('M50 14a15 15 0 0 1 9 27l17 3q11 2 7 12-3 7-12 4l-9-2 8 17q5 11-4 14-6 3-12-5l-4-8-4 8q-6 8-12 5-9-3-4-14l8-17-9 2q-9 3-12-4-4-10 7-12l17-3a15 15 0 0 1 9-27Z','url(#gem)')+circle(45,27,2,'#fff0d7')+circle(55,27,2,'#fff0d7')+circle(50,52,3,'#fbe9ca')+circle(50,63,3,'#fbe9ca')+path('M45 33q5 5 10 0','none','#fff0d7',2),
    path('M40 81V33a18 18 0 1 1 36 0v5','none','#287b69',20)+path('M40 81V33a18 18 0 1 1 36 0v5','none','#92e4b7',14)+path('M35 74l10-7M35 56l10-7M35 39l10-7M51 18l8 9M69 20l-2 12','none','#ecfae4',5),
    rect(20,42,60,43,'url(#gem)',6)+rect(16,34,68,15,'#d7a8f4',4)+rect(45,35,10,50,'#f5cc85')+path('M50 35Q21 30 31 18q10-7 19 17 8-24 19-17 10 12-19 17Z','none','#f5cc85',5)
  ];
  return svg(100,100,gradient('gem',color,shades[number-1])+bodies[number-1]);
}

function object(slot) {
  if (slot.startsWith('intro_')) return introScene(Number(slot.at(-1)));
  if (slot.startsWith('gem_')) return gem(Number(slot.at(-1)));
  if (slot.startsWith('room_bg_')) return room(slot.endsWith('warm'));
  const variant = Math.max(0, Number(slot.at(-1)) - 1 || 0);
  if (slot.startsWith('rug_')) {
    const colors = ['#a55053','#426c62','#59778e'];
    return svg(260,105,ellipse(130,55,122,46,'#362c37')+ellipse(130,49,121,43,colors[variant])+ellipse(130,49,104,34,'#e5b180')+
      ellipse(130,49,99,30,colors[variant])+lines(7,i=>star(43+i*29,49,i===3?1.1:.6,'#eac59b')));
  }
  if (slot.startsWith('tree_')) {
    if (slot === 'tree_decor') return svg(150,235,star(75,25,1.45,'#ffd686')+
      path('M61 75q20 12 40 6M46 118q27 13 68 1M30 165q44 18 103 1','none','#ecc879',2)+
      [[67,76],[91,91],[52,114],[100,123],[75,138],[47,156],[110,155],[80,180],[126,187],[35,196],[62,205]].map(([x,y],i)=>circle(x,y,4.5,['#f2ab71','#e37a81','#e8d58c'][i%3])).join(''));
    const light=['#5f9077','#8aa993','#50898e'][variant];
    const dark=['#2d5046','#40675f','#2b5462'][variant];
    return svg(150,235,gradient('pine',light,dark)+ellipse(74,218,67,12,'#342b3e55')+rect(65,184,18,40,'#745149',4)+
      path('M75 218 2 208 26 177 17 176 44 139 30 140 57 103 44 105 75 32 106 105 94 102 121 139 108 139 134 177 124 176 149 209Z','url(#pine)')+
      lines(4,i=>path('M75 '+(62+i*34)+'q-9 28 '+(-21-i*10)+' 32 22 6 '+(46+i*20)+' 0-18-7 '+(-25-i*10)+'-32Z',variant===1?'#e5efdfb8':'#c2deae3f')));
  }
  if (slot.startsWith('garland_')) {
    const colors = [['#ffda87'],['#b4e2ff','#e9f5ff'],['#ffce7b','#f58585','#9ae6c0','#b6b2ff']][variant];
    return svg(420,70,path('M0 8Q105 86 210 8 315 86 420 8','none','#37473b',4)+lines(20,i=>{
      const x=8+i*21,t=(x%210)/210,y=10+153*t*(1-t);
      return circle(x,y+6,6,colors[i%colors.length])+circle(x-1,y+4,2,'#fff8dc');
    }));
  }
  const art = {
    hero_avatar: circle(50,50,49,'#597487')+path('M11 100q3-28 39-29 36 1 39 29Z','#b66c58')+circle(51,48,26,'#efb58a')+path('M25 48Q15 12 47 13q30 0 31 29-14-2-24-13-8 14-29 19Z','#4a3440')+circle(42,48,2,'#412d35')+circle(61,48,2,'#412d35')+path('M44 60q6 6 13 0','none','#99555b',2)+path('M23 83q27 14 53 0l-5 17H29Z','#ebc685'),
    fireplace_fire: ellipse(50,87,41,9,'#b15640')+path('M14 87Q4 63 30 42q-2 19 8 20Q30 38 57 11q-8 27 12 42 10-2 9-15Q108 82 76 90Z','#ee8a49')+path('M35 86Q28 69 51 45q-3 14 11 23 9-2 8-10 17 24-4 30Z','#ffdb89'),
    armchair: path('M13 88q31 16 55-1M20 85l12-18m28 18L50 69','none','#bea087',5)+rect(15,29,43,43,'#9d5965',14)+rect(15,50,49,23,'#cf8180',9)+rect(28,35,23,20,'#e5b292',5)+path('M82 34v50m-10 2h20','none','#dfbe86',4)+path('M73 16h19l7 23H66Z','#efc98a'),
    gifts: rect(8,51,37,37,'#ad646d',4)+rect(6,49,41,9,'#c77d79',2)+rect(23,50,8,38,'#efcc83')+rect(47,38,43,48,'#5d9b8d',4)+rect(44,36,48,10,'#80b29a',2)+rect(64,36,9,50,'#efcd8e')+path('M68 37q-19-7-16-14 7-7 16 14 6-20 15-14 4 6-15 14M27 49q-13-5-11-11 5-5 11 11 6-16 12-11 3 6-12 11','none','#eecb89',3),
    mantel_decor: circle(50,37,25,'#537b65')+circle(50,37,15,'#774a50')+lines(6,i=>circle(50+19*Math.cos(i),37+19*Math.sin(i),3,'#db8581'))+path('M12 58h15v16q-4 16-24 13v-9l9-3ZM72 58h15v16q-4 16-24 13v-9l9-3Z','#ca6d74')+rect(12,55,15,8,'#f6e1b4',2)+rect(72,55,15,8,'#f6e1b4',2)+rect(44,69,10,18,'#f3d9a7',2)+path('M49 67q-8-7 0-15 8 8 0 15Z','#f5b260'),
    snowman: circle(50,67,27,'#e1eef0')+circle(50,39,19,'#f6f2df')+rect(31,22,38,6,'#544458',3)+rect(38,8,24,17,'#645167',3)+circle(44,37,2,'#4c485b')+circle(55,37,2,'#4c485b')+path('M49 42l19 4-19 3Z','#e9a568')+path('M32 54q21 8 35 0l3 8q-21 12-39 0Z','#c66c71')+circle(50,73,3,'#59667a'),
    table_empty: path('M19 51 14 92m68-41 5 41M35 55l-1 24m31-24 1 24','none','#76504a',5)+ellipse(50,49,48,19,'#7c4650')+ellipse(50,45,48,16,'#d6987f')+path('M35 32q15-4 31 0l8 22q-23 7-47 0Z','#edd2a4'),
    table_feast: ellipse(31,72,26,8,'#f1d8a3')+circle(25,64,9,'#f4a758')+circle(36,62,9,'#e98a52')+circle(16,65,7,'#e7a16d')+ellipse(78,72,19,8,'#ead0a1')+path('M60 70q-6-21 14-23h7q12 6 10 18l7-11 2 5-9 13q-16 9-31-2Z','#8fbbaa')+path('M71 40q-7-6 0-12m10 11q6-6 0-12','none','#f0e1c5ad',2)+circle(75,45,4,'#dfaf75'),
    clock: circle(50,50,43,'#744752')+circle(50,50,37,'#dcab71')+circle(50,50,29,'#f5dfb7')+path('M50 34v17l11 9','none','#624854',5)+lines(4,i=>circle(50+23*Math.sin(i*Math.PI/2),50+23*Math.cos(i*Math.PI/2),2.3,'#805e58')),
    fireworks: star(30,40,1.4,'#ffe091')+star(70,33,1.1,'#f6b1ab')+star(62,70,1.3,'#b8dff0')
  };
  return svg(100,100,art[slot] || '');
}

export function preloadAssets() {
  return loading ??= Promise.all(SLOTS.map(async slot => {
    const vector = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(object(slot));
    const fallback = await load(vector);
    if (fallback) fallbacks.set(slot,fallback);
    const asset = await load(new URL(slot + '.webp',base).href) || await load(new URL(slot + '.png',base).href);
    if (asset) pictures.set(slot,asset);
  }));
}

export function drawAsset(ctx, slot, x, y, w, h, { contain = false } = {}) {
  if (!slots.has(slot)) return;
  const source = pictures.get(slot) || fallbacks.get(slot);
  if (!source) return;
  if (contain) {
    const scale = Math.min(w/source.naturalWidth,h/source.naturalHeight);
    const width = source.naturalWidth*scale, height = source.naturalHeight*scale;
    ctx.drawImage(source,x+(w-width)/2,y+(h-height)/2,width,height);
  } else ctx.drawImage(source,x,y,w,h);
}

export function drawIce(ctx,x,y,size,layers=1) {
  ctx.fillStyle=layers===2?'#72cfee65':'#b6eafa38';
  ctx.fillRect(x,y,size,size);
  ctx.strokeStyle=layers===2?'#b7eafa':'#b9e1e9a0';
  ctx.lineWidth=Math.max(1,size*.035);
  ctx.beginPath();
  ctx.moveTo(x+size*.16,y+size*.08);
  ctx.lineTo(x+size*.35,y+size*.4);
  ctx.lineTo(x+size*.18,y+size*.62);
  ctx.moveTo(x+size*.35,y+size*.4);
  ctx.lineTo(x+size*.64,y+size*.51);
  ctx.lineTo(x+size*.83,y+size*.85);
  ctx.stroke();
}

export function drawOrnament(ctx,x,y,size) {
  const gradient=ctx.createLinearGradient(x,y,x+size,y+size);
  gradient.addColorStop(0,'#fff2a3');
  gradient.addColorStop(1,'#cf8138');
  ctx.fillStyle=gradient;
  ctx.beginPath();
  ctx.arc(x+size*.5,y+size*.57,size*.31,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle='#ffeba3';
  ctx.fillRect(x+size*.42,y+size*.19,size*.16,size*.13);
  ctx.strokeStyle='#fff5ce';
  ctx.lineWidth=size*.045;
  ctx.beginPath();
  ctx.arc(x+size*.49,y+size*.56,size*.2,3.5,4.9);
  ctx.stroke();
}
