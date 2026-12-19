import { drawAsset } from './assets.js';

const WIDTH=720;
const HEIGHT=400;
const MIDNIGHT=2.65;
const END=7.2;
const bursts=[
  [0,175,150,92,'#ffcb71'], [.34,482,138,115,'#ffa1b6'],
  [.86,340,92,78,'#b1ebff'], [1.43,590,208,74,'#ffdea0'],
  [1.84,235,210,96,'#a3f0cb'], [2.48,442,195,110,'#fbc1ff'],
  [3.16,159,134,84,'#ffce85'], [3.5,563,117,90,'#b8efff']
];

export function createFinale({ canvas, onMidnight, reducedMotion=false }){
  const ctx=canvas.getContext('2d');
  let elapsed=0;

  function disc(x,y,r,color){
    ctx.fillStyle=color;
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }

  function sky(){
    const gradient=ctx.createLinearGradient(0,0,0,HEIGHT);
    gradient.addColorStop(0,'#10182e');
    gradient.addColorStop(1,'#30596e');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,WIDTH,HEIGHT);
    for(let i=0;i<52;i++){
      const x=(i*97+23)%WIDTH;
      const drift=reducedMotion?0:elapsed*(3+i%4);
      disc(x,(i*71+drift)%344,i%7===0?1.7:.85,'#e5f6f2a6');
    }
    ctx.fillStyle='#456b7b';
    ctx.beginPath();
    ctx.moveTo(0,326);
    ctx.quadraticCurveTo(212,285,410,335);
    ctx.quadraticCurveTo(612,363,WIDTH,303);
    ctx.lineTo(WIDTH,HEIGHT);
    ctx.lineTo(0,HEIGHT);
    ctx.fill();
    ctx.fillStyle='#233d51';
    ctx.beginPath();
    ctx.moveTo(0,359);
    ctx.quadraticCurveTo(196,323,370,366);
    ctx.quadraticCurveTo(532,393,WIDTH,342);
    ctx.lineTo(WIDTH,HEIGHT);
    ctx.lineTo(0,HEIGHT);
    ctx.fill();
  }

  function clock(){
    const x=360,y=185;
    const light=ctx.createRadialGradient(x,y,54,x,y,170);
    light.addColorStop(0,'#ffcd8577');
    light.addColorStop(1,'#ffcd8500');
    disc(x,y,170,light);
    disc(x,y,108,'#644455');
    disc(x,y,101,'#e6ad6d');
    disc(x,y,87,'#f9e8c4');
    for(let hour=0;hour<12;hour++){
      const angle=hour*Math.PI/6;
      disc(x+73*Math.sin(angle),y-73*Math.cos(angle),hour%3===0?4:2.6,'#886047');
    }
    const angle=reducedMotion?0:-.28*(1-elapsed/MIDNIGHT);
    ctx.strokeStyle='#674050';
    ctx.lineWidth=5;
    ctx.lineCap='round';
    ctx.beginPath();
    ctx.moveTo(x,y-42);ctx.lineTo(x,y);
    ctx.lineTo(x+65*Math.sin(angle),y-65*Math.cos(angle));ctx.stroke();
    disc(x,y,6,'#b4784e');
  }

  function fireworks(){
    const time=elapsed-MIDNIGHT;
    if(reducedMotion || time>=3.8){
      ctx.globalAlpha=reducedMotion?1:.72;
      drawAsset(ctx,'fireworks',123,37,474,291,{contain:true});
      ctx.globalAlpha=1;
    }
    if(reducedMotion) return;
    bursts.forEach(([delay,x,y,r,color],wave)=>{
      const age=time-delay;
      if(age<0 || age>1.35) return;
      const phase=age/1.35;
      const distance=r*(1-(1-phase)**2);
      for(let i=0;i<22;i++){
        const direction=i*Math.PI/11+wave*.47;
        const radius=distance*(.62+i%5*.09);
        const dx=Math.cos(direction)*radius;
        const dy=Math.sin(direction)*radius;
        const px=x+dx,py=y+dy+48*phase**2;
        ctx.globalAlpha=(1-phase)*.85;
        ctx.strokeStyle=color;ctx.lineWidth=1.4;
        ctx.beginPath();
        ctx.moveTo(px-dx*.18,py-dy*.18-2);ctx.lineTo(px,py);ctx.stroke();
        disc(px,py,i%3===0?2.5:1.6,color);
      }
    });
    ctx.globalAlpha=1;
  }

  function draw(){
    sky();
    if(elapsed<MIDNIGHT) clock();
    else fireworks();
  }

  return {
    start(){elapsed=0;draw();},
    render(dt){
      if(elapsed>=END) return;
      const previous=elapsed;
      elapsed=Math.min(END,elapsed+dt);
      if(previous<MIDNIGHT && elapsed>=MIDNIGHT) onMidnight();
      draw();
    }
  };
}
