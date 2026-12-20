import { paintStoryArt } from './room.js';

const MIDNIGHT=2.65;
const TAIL=6.2;
const bursts=[
  [0,.23,.15,57,'#ffcb71'],[.34,.73,.13,65,'#ffa1b6'],
  [.86,.43,.08,54,'#b1ebff'],[1.43,.93,.22,59,'#ffdea0'],
  [1.84,.35,.12,60,'#a3f0cb'],[2.48,.63,.07,70,'#fbc1ff']
];

export function createFinale({canvas,onMidnight,reducedMotion=false}){
  const ctx=canvas.getContext('2d');
  let elapsed=0;

  function draw(){
    const {width,height}=canvas;
    paintStoryArt(canvas,'ending_3');
    const time=elapsed-MIDNIGHT;
    if(time<0) return;
    for(const [delay,x,y,r,color] of bursts){
      const age=reducedMotion ? .36 : (time%TAIL)-delay;
      if(age<0 || age>1.45) continue;
      const phase=age/1.45;
      const distance=r*(width/800)*(1-(1-phase)**3);
      ctx.strokeStyle=color;
      ctx.globalAlpha=1-phase;
      ctx.lineWidth=width/500;
      for(let i=0;i<26;i++){
        const angle=i*Math.PI/13+delay;
        const radius=distance*(.54+i%5*.12);
        const dx=Math.cos(angle)*radius,dy=Math.sin(angle)*radius;
        const px=x*width+dx,py=y*height+dy+height*.064*phase**2;
        ctx.beginPath();
        ctx.moveTo(px-dx*.2,py-dy*.2);
        ctx.lineTo(px,py);
        ctx.stroke();
      }
    }
    ctx.globalAlpha=1;
  }

  return {
    start(){elapsed=0;draw();},
    render(dt){
      if(reducedMotion && elapsed>=MIDNIGHT) return;
      const previous=elapsed;
      elapsed+=dt;
      if(previous<MIDNIGHT && elapsed>=MIDNIGHT) onMidnight();
      draw();
    }
  };
}
