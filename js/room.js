import { drawAsset } from './assets.js';

const WIDTH = 1000;
const HEIGHT = 700;
const boxes=[[178,516,96,70],[259,530,63,52],[216,474,62,52],[523,554,83,61]];
const furniture = [
  ['rug','rug',264,508,433,149,3], ['fire','fireplace_fire',718,397,126,122],
  ['tree','tree',103,244,246,304,3], ['garland','garland',260,167,470,82,3],
  ['decor','tree_decor',103,244,246,304], ['chair','armchair',755,485,223,163],
  ['gifts','gifts',113,467,196,123], ['mantel','mantel_decor',698,257,168,120],
  ['snowman','snowman',402,376,100,124], ['table','table_empty',445,492,232,143],
  ['feast','table_feast',470,480,182,86], ['clock','clock',753,181,77,77]
];
const taskAnchors = {
  tidy:[256,490], wall:[311,352], rug:[478,557], fire:[782,427], tree:[228,340],
  garland:[500,192], decor:[224,288], chair:[852,495], gifts:[215,489],
  mantel:[774,310], snowman:[449,418], table:[559,505], feast:[564,495],
  clock:[788,215], fireworks:[511,285]
};
const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function drawBox(context,x,y,w,h){
  context.fillStyle='#332c3a64';context.fillRect(x+5,y+7,w,h);
  context.fillStyle='#977053';context.fillRect(x,y,w,h);
  context.fillStyle='#b48b64';context.fillRect(x,y,w,h*.22);
  context.fillStyle='#d1ae7b';context.fillRect(x+w*.45,y,w*.14,h*.6);
  context.fillStyle='#ead4a3';context.fillRect(x+w*.14,y+h*.69,w*.29,h*.15);
}

export function createRoom({ art, effects, hotspots, hud, speech, footer, onStyle, onTask }) {
  const ctx = art.getContext('2d');
  const fx = effects.getContext('2d');
  let progress = {};
  let labels = {};
  let availableTask;
  let width = 1, height = 1, ratio = 1, scale = 1, left = 0, top = 0;
  const snow = Array.from({length:26},(_,i)=>({x:(i*47)%191,y:(i*51)%178,s:8+i%7*2,r:1+i%4*.38}));
  let particles=[];
  let markerAnchor;
  const reveals=new Map();
  const revealDuration=.76;
  const fraction=id=>reveals.has(id)?Math.min(1,reveals.get(id).time/revealDuration):1;
  const opacity=id=>1-(1-fraction(id))**3;

  function transform(context) {
    context.setTransform(ratio*scale,0,0,ratio*scale,ratio*left,ratio*top);
  }

  function taskMarker(){
    markerAnchor=null;
    if(!availableTask) return;
    const {id,label,price,affordable}=availableTask;
    const [x,y]=taskAnchors[id];
    const button=document.createElement('button');
    const text=document.createElement('span');
    const cost=document.createElement('strong');
    button.type='button';
    button.disabled=!affordable;
    button.className='room-task-marker';
    button.dataset.task=id;
    text.textContent=label;
    cost.textContent=price;
    button.append(text,cost);
    button.addEventListener('click',()=>onTask(id));
    hotspots.append(button);

    const origin=art.getBoundingClientRect().top;
    const halfWidth=(button.offsetWidth || 0)/2;
    const highest=hud.getBoundingClientRect().bottom-origin+button.offsetHeight+8;
    const lowest=(speech.hidden?footer:speech).getBoundingClientRect().top-origin-7;
    const anchorX=left+x*scale;
    const anchorY=top+y*scale;
    const markerX=Math.max(halfWidth+8,Math.min(width-halfWidth-8,anchorX));
    const markerY=Math.min(lowest,Math.max(highest,anchorY));
    button.style.left=markerX+'px';
    button.style.top=markerY+'px';
    markerAnchor=[(markerX-left)/scale,(markerY-top)/scale];
  }

  function background(warm) {
    ctx.setTransform(ratio,0,0,ratio,0,0);
    const bleed=ctx.createLinearGradient(0,0,0,height);
    bleed.addColorStop(0,warm?'#3d303d':'#1c2e3b');
    bleed.addColorStop(.53,warm?'#885e59':'#3d575d');
    bleed.addColorStop(1,warm?'#2b202b':'#202a32');
    ctx.fillStyle=bleed;
    ctx.fillRect(0,0,width,height);
    transform(ctx);
    drawAsset(ctx,warm?'room_bg_warm':'room_bg_cold',0,0,WIDTH,HEIGHT);
  }

  function drawScene(){
    const warm='wall' in progress;
    if(reveals.has('wall')){
      background(false);
      ctx.globalAlpha=opacity('wall');
    }
    background(warm);
    ctx.globalAlpha=1;

    if(!('tidy' in progress)) boxes.forEach(box=>drawBox(ctx,...box));
    if(reveals.has('tidy')){
      const time=reveals.get('tidy').time;
      boxes.forEach(([x,y,w,h],index)=>{
        const phase=Math.max(0,Math.min(1,(time-index*.09)/.48));
        const shrink=1-phase*.45;
        ctx.globalAlpha=1-phase;
        drawBox(ctx,x+w*(1-shrink)/2,y-phase*48,w*shrink,h*shrink);
      });
      ctx.globalAlpha=1;
    }

    for(const [id,slot,x,y,w,h,count] of furniture){
      if(!(id in progress)) continue;
      const current=count?slot+'_'+progress[id]:slot;
      const reveal=reveals.get(id);
      if(!reveal){
        drawAsset(ctx,current,x,y,w,h);
        continue;
      }
      const phase=opacity(id),growth=.52+phase*.48;
      const cx=x+w/2,cy=y+h/2;
      const [originX,originY]=reveal.origin;
      if(reveal.previous!==undefined && count){
        ctx.globalAlpha=1-phase;
        drawAsset(ctx,slot+'_'+reveal.previous,x,y,w,h);
      }
      ctx.globalAlpha=phase;
      drawAsset(ctx,current,originX+(cx-originX)*phase-w*growth/2,originY+(cy-originY)*phase-h*growth/2,w*growth,h*growth);
      ctx.globalAlpha=1;
    }
  }

  function staticScene() {
    drawScene();
    hotspots.replaceChildren();
    for (const [id,,x,y,w,h,count] of furniture) {
      if (!count || !(id in progress)) continue;
      const button=document.createElement('button');
      button.className='hotspot';
      button.style.left=(left+x*scale)+'px';
      button.style.top=(top+y*scale)+'px';
      button.style.width=w*scale+'px';
      button.style.height=h*scale+'px';
      button.setAttribute('aria-label',labels[id] || id);
      button.title=labels[id] || id;
      button.addEventListener('click',()=>onStyle(id));
      hotspots.append(button);
    }
    taskMarker();
  }

  function resize() {
    const rect=art.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    width=rect.width;height=rect.height;
    ratio=Math.min(2,devicePixelRatio || 1);
    for (const canvas of [art,effects]) {
      canvas.width = Math.round(width*ratio);
      canvas.height = Math.round(height*ratio);
    }
    scale = Math.min(width/WIDTH,height/HEIGHT);
    left=(width-WIDTH*scale)/2;
    top=(height-HEIGHT*scale)/2;
    staticScene();
  }

  function render(time,dt) {
    if(reveals.size){
      for(const [id,reveal] of reveals){
        reveal.time+=dt;
        if(reveal.time>=revealDuration) reveals.delete(id);
      }
      drawScene();
    }
    fx.setTransform(1,0,0,1,0,0);
    fx.clearRect(0,0,effects.width,effects.height);
    transform(fx);
    const t=reduced?0:time/1000;
    fx.save();
    fx.beginPath();
    fx.rect(416,226,191,178);
    fx.clip();
    fx.fillStyle='#e6f4f6ad';
    for (const dot of snow) {
      fx.beginPath();
      fx.arc(416+(dot.x+t*5)%191,226+(dot.y+t*dot.s)%178,dot.r,0,Math.PI*2);
      fx.fill();
    }
    fx.restore();
    if ('fire' in progress) {
      const fade=fraction('fire')**3;
      const glow=fx.createRadialGradient(782,477,5,782,477,125);
      glow.addColorStop(0,'#ffab5f88');glow.addColorStop(1,'#ffab5f00');
      fx.globalAlpha=(.68+.18*Math.sin(t*7))*fade;
      fx.fillStyle=glow;
      fx.fillRect(650,352,264,250);
      fx.globalAlpha=(.64+.25*Math.sin(t*9))*fade;
      drawAsset(fx,'fireplace_fire',725,405+2*Math.sin(t*11),113,115);
      fx.globalAlpha=fade;
      for(let i=0;i<11;i++){
        const phase=(t*.8+i*.17)%1;
        fx.fillStyle='rgba(255,204,119,'+(1-phase)+')';
        fx.fillRect(745+(i*37)%64+Math.sin(t+i)*5,482-phase*94,2.5,2.5);
      }
      fx.globalAlpha=1;
    }
    if ('garland' in progress) {
      const colors=[['#ffd787'],['#afe6ff'],['#ffcc89','#ef9098','#9fe9cc','#bfb0ff']][progress.garland-1];
      for(let i=0;i<20;i++){
        const x=8+i*21,p=(x%210)/210;
        fx.fillStyle=colors[i%colors.length];
        fx.globalAlpha=(.17+.13*Math.sin(t*3+i*.75))*opacity('garland');
        fx.beginPath();fx.arc(260+x*470/420,167+(16+153*p*(1-p))*82/70,11,0,Math.PI*2);fx.fill();
      }
      fx.globalAlpha=1;
    }
    if ('feast' in progress) {
      fx.strokeStyle='#f9e8c49c';
      for(let i=0;i<3;i++){
        const p=(t*.6+i*.3)%1;
        fx.globalAlpha=(1-p)*opacity('feast');
        fx.beginPath();
        fx.moveTo(607+i*5,517-p*28);
        fx.quadraticCurveTo(595+i*5,507-p*28,607+i*5,499-p*28);
        fx.stroke();
      }
      fx.globalAlpha=1;
    }
    for (const p of particles) {
      if((p.delay ?? 0)>0){p.delay-=dt;continue;}
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=90*dt;
      fx.globalAlpha=Math.max(0,p.life);fx.fillStyle='#ffdd94';
      if(p.star){
        const {x,y,size:r}=p;
        fx.beginPath();
        fx.moveTo(x,y-r);
        fx.lineTo(x+r*.24,y-r*.24);fx.lineTo(x+r,y);
        fx.lineTo(x+r*.24,y+r*.24);fx.lineTo(x,y+r);
        fx.lineTo(x-r*.24,y+r*.24);fx.lineTo(x-r,y);
        fx.lineTo(x-r*.24,y-r*.24);fx.fill();
      }else fx.fillRect(p.x,p.y,p.size,p.size);
    }
    fx.globalAlpha=1;
    particles=particles.filter(p=>p.life>0);
  }

  function celebrate(id) {
    if(reduced) return;
    if(id==='tidy'){
      particles=boxes.flatMap(([x,y,w,h],index)=>Array.from({length:9},()=>({
        x:x+w/2+(Math.random()-.5)*w*.8,y:y+h*.28,
        vx:(Math.random()-.5)*180,vy:-45-Math.random()*145,life:.55+Math.random()*.4,
        size:3+Math.random()*6,delay:.12+index*.09,star:true
      })));
      return;
    }
    const [x,y]=reveals.get(id)?.origin || taskAnchors[id];
    particles=Array.from({length:38},()=>({
      x,y,vx:(Math.random()-.5)*270,vy:-Math.random()*210,life:.45+Math.random()*.65,size:2+Math.random()*5
    }));
  }

  function update(next,names,task,changedId){
    if(changedId && !reduced){
      const origin=(availableTask?.id===changedId && markerAnchor) || taskAnchors[changedId];
      reveals.set(changedId,{origin,time:0,previous:progress[changedId]});
    }
    progress={...next};
    labels=names;
    availableTask=task;
    staticScene();
  }

  return { resize, render, celebrate, update, isRevealing:id=>reveals.has(id) };
}
