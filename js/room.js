import { drawAsset } from './assets.js';
import { artKey, chapters } from './scene-assets.js';

const W=600, H=338;
const SPEECH_VISIBLE_MS=4500;
const SPEECH_FADE_MS=240;
const reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
const flakes=Array.from({length:100},(_,i)=>[(i*137)%W,(i*83)%H,9+i%13, .55+i%5*.28]);
const roofLights=[[219,102],[238,80],[259,60],[279,40],[301,26],[324,44],[349,64],[373,83],[396,102],
  [413,78],[444,78],[474,81],[501,80],[529,78],[555,75],[237,93],[266,89],[302,88],[337,88],[363,91]];
const treePlacement={x:8,y:41,height:225};
const treeScale=treePlacement.height/1244;
// Bulb centers in the cropped tree sprite's pixel coordinates.
const treeLights=[
  [482,206],[451,232],[405,256],
  [291,388],[348,445],[405,478],[467,464],[525,435],[573,399],
  [625,567],[558,600],[506,638],[448,645],[386,667],[317,684],[262,696],[183,660],
  [704,784],[654,779],[594,815],[542,841],[477,875],[401,901],
  [121,925],[174,958],[214,980],[267,994],[324,1009],[389,1016],
  [518,1023],[580,1023],[642,1011],[699,980],[747,963],[776,932]
];

export function paintSashaPortrait(canvas){
  drawAsset(canvas.getContext('2d'),'sasha_avatar',0,0,canvas.width,canvas.height);
}

export function paintStoryArt(canvas,slot){
  const ctx=canvas.getContext('2d');
  const {width,height}=canvas;
  ctx.clearRect(0,0,width,height);
  drawAsset(ctx,slot,0,0,width,height,{contain:true});
}

export function showStoryArt(canvas,slot){
  const dialog=canvas.parentElement;
  const cover=dialog.id==='intro';
  const background=new URL('../assets/'+slot+'.webp',import.meta.url).href;
  dialog.dataset.storySlot=slot;
  dialog.style.setProperty('--story-image','url("'+background+'")');
  paintStoryArt(canvas,slot);
  if(reduced) return;
  canvas.getAnimations().forEach(animation=>animation.cancel());
  canvas.animate([{scale:cover?1:.96},{scale:cover?1.035:1}],
    {duration:7600,easing:'cubic-bezier(.2,.55,.35,1)',fill:'forwards'});
}

export function createRoom({art,effects,hotspots,hud,speech,footer,onTask}){
  const ctx=art.getContext('2d'), fx=effects.getContext('2d');
  const previousCanvas=document.createElement('canvas');
  const previousCtx=previousCanvas.getContext('2d');
  const firelight=document.createElement('div');
  firelight.className='fireplace-light';
  firelight.hidden=true;
  firelight.setAttribute('aria-hidden','true');
  effects.before(firelight);
  let progress={}, location='room', activeTask, reveal, particles=[];
  let speechTimer, speechFadeTimer, activeMarker;
  let width=1,height=1,ratio=1,scale=1,left=0,top=0;
  const duration=.8;

  function transform(context){
    context.setTransform(ratio*scale,0,0,ratio*scale,ratio*left,ratio*top);
  }

  function ceilingLight(context){
    context.save();
    context.beginPath();
    context.rect(0,0,W,H);
    context.moveTo(192,89);
    context.bezierCurveTo(230,38,361,38,402,89);
    context.lineTo(402,197);
    context.lineTo(192,197);
    context.closePath();
    context.clip('evenodd');
    context.filter='sepia(0.85) saturate(1.74) hue-rotate(-18deg) brightness(1.12)';
    drawAsset(context,'room_bg_cold',0,0,W,H);
    context.filter='none';
    context.globalCompositeOperation='screen';
    const wash=context.createLinearGradient(0,0,0,H);
    wash.addColorStop(0,'rgba(255, 144, 65, 0.30)');
    wash.addColorStop(.52,'rgba(255, 112, 51, 0.27)');
    wash.addColorStop(1,'rgba(255, 112, 46, 0.22)');
    context.fillStyle=wash;
    context.fillRect(0,0,W,H);
    context.restore();
  }

  function drawScene(context,steps){
    context.setTransform(ratio,0,0,ratio,0,0);
    context.fillStyle=location==='room'?'#302531':'#182939';
    context.fillRect(0,0,width,height);
    transform(context);
    const indoor=location==='room';
    if(indoor && 'feast' in steps){
      drawAsset(context,'room_full',0,0,W,H);
      return;
    }
    const renovated=indoor && 'wall' in steps;
    if(!renovated){
      const powered=indoor && 'light' in steps;
      drawAsset(context,indoor?'room_bg_cold':'yard_bg_cold',0,0,W,H);
      if(powered) ceilingLight(context);
      if(indoor && !('tidy' in steps)) drawAsset(context,'layer_room_cleanup',0,0,W,H);
    }else drawAsset(context,'layer_room_walls_floor',0,0,W,H);
    for(const [id,name] of chapters[location]){
      if(!(id in steps) || id==='wall' || (id==='fire' && renovated)) continue;
      if(name==='yard_lantern_unlit' && 'lantern' in steps) continue;
      if(name==='room_tree'){
        context.save();
        context.imageSmoothingQuality='high';
        const {x,y,height}=treePlacement;
        drawAsset(context,artKey(name),x,y,880*treeScale,height);
        context.restore();
      }else drawAsset(context,artKey(name),0,0,W,H);
    }
  }

  function paint(){
    drawScene(ctx,progress);
    if(!reveal) return;
    ctx.setTransform(1,0,0,1,0,0);
    ctx.globalAlpha=(1-reveal.elapsed/duration)**2;
    ctx.drawImage(previousCanvas,0,0);
    ctx.globalAlpha=1;
  }

  function marker(){
    hotspots.replaceChildren();
    activeMarker=null;
    if(!activeTask || location!==activeTask.location) return;
    const {id,label,price,affordable}=activeTask;
    const button=document.createElement('button');
    const name=document.createElement('span'), cost=document.createElement('strong');
    button.type='button';
    button.className='room-task-marker';
    button.disabled=!affordable;
    button.dataset.task=id;
    name.textContent=label;
    cost.textContent=price;
    button.append(name,cost);
    hotspots.append(button);
    button.addEventListener('click',()=>onTask(id));
    activeMarker=button;
    positionMarker();
  }

  function positionMarker(){
    if(!activeMarker) return;
    const button=activeMarker;
    const {x,y}=activeTask;
    const origin=art.getBoundingClientRect().top;
    const upper=hud.getBoundingClientRect().bottom-origin+button.offsetHeight+8;
    const lower=(speech.hidden?footer:speech).getBoundingClientRect().top-origin-7;
    const half=button.offsetWidth/2+8;
    button.style.left=Math.max(half,Math.min(width-half,left+W*x*.01*scale))+'px';
    button.style.top=Math.min(lower,Math.max(upper,top+H*y*.01*scale))+'px';
  }

  function hideSpeech(immediately=false){
    clearTimeout(speechTimer);
    if(speech.hidden || (!immediately && speech.classList.contains('fading'))) return;
    clearTimeout(speechFadeTimer);
    if(immediately || reduced){
      speech.hidden=true;
      speech.classList.remove('fading');
      positionMarker();
      return;
    }
    speech.classList.add('fading');
    speechFadeTimer=setTimeout(()=>hideSpeech(true),SPEECH_FADE_MS);
  }

  function showSpeech(){
    clearTimeout(speechTimer);
    clearTimeout(speechFadeTimer);
    speech.classList.remove('fading');
    speech.hidden=false;
    positionMarker();
    speechTimer=setTimeout(hideSpeech,SPEECH_VISIBLE_MS);
  }

  function resize(){
    const rect=art.getBoundingClientRect();
    if(!rect.width || !rect.height) return;
    width=rect.width;height=rect.height;
    ratio=Math.min(2,globalThis.devicePixelRatio || 1);
    scale=Math.min(width/W,height/H);
    left=(width-W*scale)/2;top=(height-H*scale)/2;
    Object.assign(firelight.style,{
      left:(left+528*scale)+'px',top:(top+269*scale)+'px',
      width:176*scale+'px',height:60*scale+'px'
    });
    for(const canvas of [art,effects,previousCanvas]){
      canvas.width=Math.round(width*ratio);
      canvas.height=Math.round(height*ratio);
    }
    if(reveal) drawScene(previousCtx,reveal.before);
    paint();marker();
  }

  function glow(x,y,r,color,strength){
    const gradient=fx.createRadialGradient(x,y,0,x,y,r);
    gradient.addColorStop(0,color);
    gradient.addColorStop(1,'transparent');
    fx.fillStyle=gradient;
    fx.globalAlpha=strength;
    fx.fillRect(x-r,y-r,r*2,r*2);
    fx.globalAlpha=1;
  }

  function snow(t,inside){
    fx.save();
    fx.beginPath();
    if(inside){
      fx.moveTo(192,189);fx.lineTo(192,97);
      fx.quadraticCurveTo(282,9,397,89);fx.lineTo(399,189);fx.closePath();
    }else fx.rect(0,0,W,H);
    fx.clip();
    if(inside){
      fx.beginPath();
      for(const [x,w] of [[195,48],[250,47],[305,43],[355,44]]){
        for(const [y,h] of [[49,47],[102,43],[152,37]]) fx.rect(x,y,w,h);
      }
      fx.clip();
    }
    fx.fillStyle='#ecf6ffb5';
    for(const [x,y,s,r] of flakes){
      fx.beginPath();fx.arc((x+t*7)%W,(y+t*s)%H,r,0,Math.PI*2);fx.fill();
    }
    fx.restore();
  }

  function render(time,dt){
    if(reveal){
      reveal.elapsed+=dt;
      if(reveal.elapsed>=duration) reveal=null;
      paint();
    }
    fx.setTransform(1,0,0,1,0,0);
    fx.clearRect(0,0,effects.width,effects.height);
    transform(fx);
    const t=reduced?0:time/1000;
    if(location==='room'){
      if('feast' in progress){
        snow(t,true);
        glow(288,175,220,'#ffc16c',.10);
      }
      if('fire' in progress){
        glow(531,214,26,'#ffb45f',.14+.08*Math.sin(t*8));
        const fade=reveal?.id==='fire'?reveal.elapsed/duration:1;
        firelight.style.opacity=String(fade*(.86+.06*Math.sin(t*5)));
      }
      if('decor' in progress && !('feast' in progress)){
        const {x,y}=treePlacement;
        glow(x+440*treeScale,y+93*treeScale,22,'#ffab38',.55);
        treeLights.forEach(([spriteX,spriteY],i)=>{
          const pulse=.76+.20*Math.sin(t*3+i);
          const bulbX=x+spriteX*treeScale, bulbY=y+spriteY*treeScale;
          glow(bulbX,bulbY,7,'#ffb13a',pulse);
          glow(bulbX,bulbY,2.2,'#fff4bf',pulse);
        });
      }
    }else{
      if('yardGarlands' in progress){
        snow(t,false);
        const strength=.3;
        roofLights.forEach(([x,y],i)=>glow(x,y*.845,strength*21,'#ffcc80',strength*(.72+.28*Math.sin(t*3+i))));
      }
      if('windows' in progress){
        glow(196,128,29,'#ffd79a',.12);
        glow(450,127,50,'#ffd096',.15);
      }
      if('lantern' in progress){
        glow(150,97,43,'#ffbc66',.34);
        glow(158,300,67,'#ffc17b',.34);
      }
    }
    for(const p of particles){
      p.life-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=80*dt;
      fx.globalAlpha=Math.max(0,p.life);
      fx.fillStyle='#ffdf99';
      fx.beginPath();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4, r=p.size*(i%2?.26:1);
        fx.lineTo(p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);
      }
      fx.fill();
    }
    fx.globalAlpha=1;
    particles=particles.filter(p=>p.life>0);
  }

  function update(next,task,nextLocation,changed){
    if(nextLocation!==location){
      reveal=null;
      particles=[];
      location=nextLocation;
    }
    if(changed && changed.id!=='decor' && changed.location===location && !reduced){
      reveal={before:progress,elapsed:0,id:changed.id};
      drawScene(previousCtx,progress);
      particles=Array.from({length:32},()=>({
        x:W*changed.x*.01,y:H*changed.y*.01,
        vx:(Math.random()-.5)*200,vy:-Math.random()*130,
        life:.45+Math.random()*.6,size:2+Math.random()*4
      }));
    }
    progress=next;
    firelight.hidden=location!=='room' || !('fire' in progress);
    activeTask=task;
    paint();marker();
  }
  return { resize,render,update,showSpeech,hideSpeech,isRevealing:id=>reveal?.id===id };
}
