import { SCENE_ASSETS } from './scene-assets.js';

const base = new URL('../assets/', import.meta.url);
const palette = ['#ed685e','#8bdcf7','#f8a24e','#c58b60','#79d4a9','#c49afa'];
const INTRO_SLOTS=['intro_1','intro_2','intro_3'];
const VECTORS=['hero_avatar',...palette.map((_,index)=>'gem_'+(index+1))];
const POSTCARD_DEFAULTS=new Map([
  ['scene_yard_intro','yard_bg_cold'],
  ['ending_1','room_full'],
  ['ending_2','yard_bg_full'],
  ['ending_3','yard_bg_full']
]);
export const SLOTS=Object.freeze([...SCENE_ASSETS,...INTRO_SLOTS,'sasha_avatar',...VECTORS,...POSTCARD_DEFAULTS.keys()]);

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

function portrait(){
  return svg(100,100,
    gradient('bg','#264d53','#182f42')+gradient('knit','#ba6857','#773e49')+
    circle(50,50,50,'url(#bg)')+circle(50,48,41,'#daae7020')+
    path('M5 100q3-24 35-30h20q32 5 35 30Z','url(#knit)')+
    path('M38 61v14q11 11 24 0V61Z','#c88b6e')+
    ellipse(26,49,5,8,'#db9671')+ellipse(74,49,5,8,'#db9671')+
    path('M28 37q0-20 22-22 23 1 23 24v12q-2 22-23 23-19-1-22-23Z','#f2ba8e')+
    path('M30 43q-9-7-6-22 4-12 16-12 12-8 27 2 15 10 8 30l-5 6-3-15q-14 0-26-9-3 10-12 12Z','#403039')+
    path('M28 29q2-14 19-16m-7 7q10-10 22-5m-14 4q12-3 21 6','none','#97624e',1.5)+
    path('M34 43q5-4 11-1m10 0q6-3 11 1','none','#75493d',2)+
    ellipse(40,48,2.4,3,'#382d35')+ellipse(60,48,2.4,3,'#382d35')+
    circle(41,47,.8,'#fff6e3')+circle(61,47,.8,'#fff6e3')+
    path('M51 48l-2 6 3 1','none','#be7e68',1.5)+
    ellipse(34,55,4,2.4,'#da8874')+ellipse(66,55,4,2.4,'#da8874')+
    path('M40 58q10 4 21 0-5 12-12 10-6-1-9-10Z','#853e45')+
    path('M42 59q9 3 17 0l-2 4q-7 2-14-1Z','#fff3dc')+
    path('M30 75q17 10 40-1l4 10-7 7-5 9H51l6-13q-17 3-29-4Z','#e6b566')+
    path('M31 78q17 9 38-1m-39 6q15 8 29 3m0 4-4 10m10-12-4 12','none','#af754c',1.5)+
    path('M15 94l5-4 5 4 5-4 5 4 5-4 5 4m29 0 5-4 5 4 5-4','none','#f7d3a0',1.7));
}

function vector(slot){
  if(slot.startsWith('intro_')) return introScene(Number(slot.at(-1)));
  if(slot.startsWith('gem_')) return gem(Number(slot.at(-1)));
  return portrait();
}

export function preloadAssets(){
  return loading ??= Promise.all(SLOTS.map(async slot=>{
    if(!VECTORS.includes(slot)){
      const asset=await load(new URL(slot+'.webp',base).href);
      if(asset){
        pictures.set(slot,asset);
        return;
      }
      if(!INTRO_SLOTS.includes(slot)) return;
    }
    const fallback=await load('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(vector(slot)));
    if(fallback) fallbacks.set(slot,fallback);
  }));
}

export function drawAsset(ctx, slot, x, y, w, h, { contain = false } = {}) {
  if (!slots.has(slot)) return;
  const custom = pictures.get(slot);
  const source = custom || fallbacks.get(slot) || pictures.get(POSTCARD_DEFAULTS.get(slot)) ||
    (slot==='sasha_avatar' && fallbacks.get('hero_avatar'));
  if (!source) return;
  if(slot==='ending_2' && !custom){
    // Frame the decorated fir and snowmen before the wider midnight view.
    const {naturalWidth:width,naturalHeight:height}=source;
    ctx.drawImage(source,0,0,width*.83,height*.83,x,y,w,h);
    return;
  }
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
