import { drawAsset, drawIce, drawOrnament } from './assets.js';

export const SIZE = 8;
const CELLS = SIZE * SIZE;
const row = index => Math.floor(index / SIZE);
const col = index => index % SIZE;
const valid = index => Number.isInteger(index) && index >= 0 && index < CELLS;
const adjacent = (a,b) => valid(a) && valid(b) && Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b)) === 1;
const colorAt = (board,index) => board[index]?.color || 0;
const swap = (board,a,b) => { [board[a],board[b]]=[board[b],board[a]]; };
const unit = value => Math.max(0,Math.min(1,value));
const smooth = value => value*value*(3-2*value);
export const BOOSTER_IMPACT = {hammer:.52,cross:.42};

function crossCells(index){
  const cells=new Set();
  for(let step=0;step<SIZE;step++){
    cells.add(row(index)*SIZE+step);
    cells.add(step*SIZE+col(index));
  }
  return cells;
}

export function findMatches(board) {
  const runs=[];
  for (const axis of ['row','column']) {
    for (let line=0;line<SIZE;line++) {
      const index = offset => axis==='row' ? line*SIZE+offset : offset*SIZE+line;
      for (let start=0;start<SIZE;) {
        const color=colorAt(board,index(start));
        if (!color) { start++;continue; }
        let end=start+1;
        while(end<SIZE && colorAt(board,index(end))===color) end++;
        if (end-start>=3) runs.push({ axis, cells:Array.from({length:end-start},(_,i)=>index(start+i)) });
        start=end;
      }
    }
  }

  const groups=[];
  for (const run of runs) {
    const linked=groups.filter(group=>run.cells.some(cell=>group.cells.has(cell)));
    const group={cells:new Set(run.cells),runs:[run]};
    for (const previous of linked) {
      previous.cells.forEach(cell=>group.cells.add(cell));
      group.runs.push(...previous.runs);
      groups.splice(groups.indexOf(previous),1);
    }
    groups.push(group);
  }
  return groups;
}

export function findMove(board, preferredColor=0) {
  let fallback=null;
  for (let a=0;a<CELLS;a++) {
    if (!board[a] || board[a].drop) continue;
    for (const b of [a+1,a+SIZE]) {
      if (!adjacent(a,b) || !board[b] || board[b].drop) continue;
      if (board[a].special || board[b].special) {
        if(!preferredColor) return [a,b];
        fallback ??= [a,b];
      }
      if (board[a].color===board[b].color) continue;
      swap(board,a,b);
      const groups=findMatches(board);
      const preferred=preferredColor && groups.some(({cells})=>colorAt(board,cells.values().next().value)===preferredColor);
      swap(board,a,b);
      if(preferred || (!preferredColor && groups.length)) return [a,b];
      if(groups.length) fallback ??= [a,b];
    }
  }
  return fallback;
}

export class Match3 {
  constructor(level, random = Math.random) {
    this.random=random;
    this.moves=level.moves;
    this.colors={...level.colors};
    this.ice=new Uint8Array(CELLS);
    (level.ice || []).forEach(index=>{ this.ice[index]=level.layers || 1; });
    this.drops=level.drops?.length || 0;
    this.score=0;
    this.board=Array(CELLS).fill(null);
    (level.drops || []).forEach(index=>{ this.board[(level.dropRow || 0)*SIZE+index]={drop:true}; });
    this.fillStable();
  }

  tile(color = 1+Math.floor(this.random()*6)) { return {color}; }
  get iceLeft() { return this.ice.reduce((total,n)=>total+n,0); }
  get won() { return !this.iceLeft && !this.drops && Object.values(this.colors).every(value=>value===0); }

  fillStable() {
    const base=this.board.map(tile=>tile?.drop?tile:null);
    for (let attempt=0;attempt<80;attempt++) {
      const board=base.slice();
      for(let i=0;i<CELLS;i++){
        if(board[i]) continue;
        const excluded=new Set();
        if(col(i)>=2 && colorAt(board,i-1)===colorAt(board,i-2)) excluded.add(colorAt(board,i-1));
        if(row(i)>=2 && colorAt(board,i-SIZE)===colorAt(board,i-SIZE*2)) excluded.add(colorAt(board,i-SIZE));
        const choices=[1,2,3,4,5,6].filter(color=>!excluded.has(color));
        board[i]=this.tile(choices[Math.floor(this.random()*choices.length)]);
      }
      if(findMove(board)){ this.board=board;return; }
    }
    // Deterministic recovery: a four-cell pattern on two free rows guarantees a swap.
    this.board=base.map((tile,i)=>tile || this.tile((col(i)+2*row(i))%6+1));
    for(let i=0;i<CELLS-SIZE;i++){
      if(col(i)>SIZE-3) continue;
      if([i,i+1,i+2,i+SIZE+1].some(index=>base[index])) continue;
      const pattern=[i,i+2,i+SIZE+1];
      const original=pattern.map(index=>this.board[index]);
      for(let color=1;color<=6;color++){
        if(this.board[i+1].color===color) continue;
        pattern.forEach(index=>{ this.board[index]=this.tile(color); });
        if(!findMatches(this.board).length && findMove(this.board)) return;
      }
      pattern.forEach((index,j)=>{ this.board[index]=original[j]; });
    }
    throw new Error('A playable grid requires at least one free two-row region.');
  }

  reshuffle() {
    const indexes=this.board.flatMap((tile,i)=>tile && !tile.drop?[i]:[]);
    const tiles=indexes.map(index=>this.board[index]);
    for(let attempt=0;attempt<45;attempt++){
      for(let i=tiles.length-1;i>0;i--) swap(tiles,i,Math.floor(this.random()*(i+1)));
      indexes.forEach((index,i)=>{this.board[index]=tiles[i];});
      if(!findMatches(this.board).length && findMove(this.board)) return;
    }
    this.fillStable();
  }

  *snowShuffle() {
    const before=this.board.slice();
    this.reshuffle();
    const origins=new Map(before.map((tile,index)=>[tile,index]));
    yield {type:'shuffle',duration:1050,effect:{id:'shuffle',before,origins}};
  }

  canSwap(a,b,free=false) {
    return adjacent(a,b) && !this.won && this.moves>0 && Boolean(this.board[a] && this.board[b]) &&
      (free || (!this.board[a].drop && !this.board[b].drop));
  }

  *move(a,b,{free=false}={}) {
    if (!this.canSwap(a,b,free)) return;
    swap(this.board,a,b);
    const effect=free?{id:'glove',cells:[a,b]}:undefined;
    yield {type:'swap',delta:new Map([[a,b-a],[b,a-b]]),duration:free?650:145,effect};
    const direct=new Map();
    if(this.board[a].special) direct.set(a,this.board[b].color);
    if(this.board[b].special) direct.set(b,this.board[a].color);
    let groups=findMatches(this.board);
    if(!free && !groups.length && !direct.size) {
      swap(this.board,a,b);
      yield {type:'swap',delta:new Map([[a,b-a],[b,a-b]]),duration:130};
      return;
    }
    if(!free) this.moves--;
    else if(!groups.length && !direct.size){
      yield* this.collectOrnaments(1);
      groups=findMatches(this.board);
    }
    yield* this.resolve(groups,direct,[b,a]);
  }

  canHammer(index) {
    return valid(index) && this.moves>0 && !this.won && Boolean(this.ice[index] || (this.board[index] && !this.board[index].drop));
  }

  *hammer(index) {
    if(!this.canHammer(index)) return;
    const effect={id:'hammer',cells:[index]};
    if(this.ice[index]){
      this.ice[index]--;this.score+=12;
      yield {type:'chip',cells:new Set([index]),duration:720,effect};
      const drops=this.drops;
      yield* this.collectOrnaments(1);
      if(this.drops<drops) yield* this.resolve(findMatches(this.board),new Map(),[]);
      return;
    }
    yield* this.resolve([],new Map([[index,0]]),[],effect);
  }

  *cross(index) {
    if(!valid(index) || this.moves<=0 || this.won) return;
    const direct=new Map([...crossCells(index)].map(cell=>[cell,0]));
    yield* this.resolve([],direct,[],{id:'cross',cells:[index]});
  }

  *resolve(groups,direct,preference,effect) {
    for(let combo=1;groups.length || direct.size;combo++){
      const cleared=new Set(direct.keys());
      const created=new Map();
      for(const {cells,runs} of groups){
        cells.forEach(index=>cleared.add(index));
        const longest=runs.reduce((a,b)=>a.cells.length>=b.cells.length?a:b);
        const special=longest.cells.length>=5?'ball':runs.length>1?'burst':longest.cells.length===4?longest.axis:null;
        if(!special) continue;
        const intersection=longest.cells.find(index=>runs.filter(run=>run.cells.includes(index)).length>1);
        const order=[...preference,intersection,longest.cells[Math.floor(longest.cells.length/2)],...cells];
        const anchor=order.find(index=>cells.has(index)&&!this.board[index].special);
        if(anchor!==undefined) created.set(anchor,{color:special==='ball'?0:this.board[anchor].color,special});
      }
      let exploded=direct.size>1;
      for(const index of cleared){
        const tile=this.board[index];
        if(!tile?.special) continue;
        exploded=true;
        if(tile.special==='row') for(let j=0;j<SIZE;j++) cleared.add(row(index)*SIZE+j);
        if(tile.special==='column') for(let j=0;j<SIZE;j++) cleared.add(j*SIZE+col(index));
        if(tile.special==='burst'){
          for(let j=0;j<CELLS;j++) if(Math.abs(row(index)-row(j))<=1 && Math.abs(col(index)-col(j))<=1) cleared.add(j);
        }
        if(tile.special==='ball'){
          const wanted=direct.get(index) || 1+Math.floor(this.random()*6);
          this.board.forEach((other,j)=>{if(other?.color===wanted) cleared.add(j);});
        }
      }
      const impact=combo===1?effect:undefined;
      yield {type:'clear',cells:cleared,combo,exploded,duration:impact?(impact.id==='hammer'?720:850):210,effect:impact};
      for(const index of cleared){
        const tile=this.board[index];
        if(this.ice[index]) { this.ice[index]--;this.score+=12*combo; }
        if(tile?.drop) continue;
        if(this.colors[tile?.color]>0) this.colors[tile.color]--;
        if(tile) this.score+=10*combo;
        this.board[index]=created.get(index) || null;
      }

      const delta=this.gravity();
      yield {type:'fall',delta,duration: Math.min(330,175+25*Math.max(0,...delta.values())/SIZE)};
      yield* this.collectOrnaments(combo);
      groups=findMatches(this.board);
      direct=new Map();
      preference=[];
      if(combo>=50){
        this.fillStable();
        yield {type:'shuffle',duration:240};
        return;
      }
    }
    if(!this.won && !findMove(this.board)){
      this.reshuffle();
      yield {type:'shuffle',duration:240};
    }
  }

  *collectOrnaments(combo) {
    while(this.board.slice(-SIZE).some((tile,index)=>tile?.drop && this.ice[CELLS-SIZE+index]<2)){
      for(let i=CELLS-SIZE;i<CELLS;i++){
        if(!this.board[i]?.drop || this.ice[i]>=2) continue;
        this.board[i]=null;this.drops--;this.score+=95*combo;
      }
      yield {type:'fall',delta:this.gravity(),duration:225,collected:true};
    }
  }

  gravity() {
    const delta=new Map();
    for(let x=0;x<SIZE;x++){
      let target=SIZE-1;
      for(let y=SIZE-1;y>=0;y--){
        const from=y*SIZE+x, tile=this.board[from];
        if(!tile) continue;
        if(tile.drop){
          // Thick ice holds ornaments above it. Refill gaps below the stopped ornament.
          let landing=y;
          if(this.ice[from]<2){
            while(landing<target && this.ice[(landing+1)*SIZE+x]<2) landing++;
          }
          while(target>landing){
            const gap=target*SIZE+x;
            this.board[gap]=this.tile();
            delta.set(gap,(landing-target)*SIZE);
            target--;
          }
        }
        const to=target*SIZE+x;
        this.board[to]=tile;
        if(to!==from) delta.set(to,from-to);
        target--;
      }
      const empty=target+1;
      for(;target>=0;target--){
        const to=target*SIZE+x;
        this.board[to]=this.tile();
        delta.set(to,-empty*SIZE);
      }
    }
    return delta;
  }
}

const colors=['#ffd783','#ef827c','#a3e6ff','#ffc179','#e4ac85','#a1eac1','#d8adf7'];

function tileArtwork(ctx,tile,x,y,size) {
  if(tile.drop){drawOrnament(ctx,x,y,size);return;}
  if(tile.special==='ball'){
    drawOrnament(ctx,x,y,size);
    ctx.strokeStyle='#d6f5ff';
    ctx.lineWidth=size*.09;
    ctx.beginPath();ctx.arc(x+size*.5,y+size*.53,size*.36,0,Math.PI*2);ctx.stroke();
  }else drawAsset(ctx,'gem_'+tile.color,x,y,size,size);
  if(!tile.special || tile.special==='ball') return;
  ctx.strokeStyle='#fff5c4';
  ctx.lineWidth=size*.046;
  ctx.beginPath();
  if(tile.special==='row'){ctx.moveTo(x+size*.14,y+size*.52);ctx.lineTo(x+size*.86,y+size*.52);}
  if(tile.special==='column'){ctx.moveTo(x+size*.5,y+size*.14);ctx.lineTo(x+size*.5,y+size*.86);}
  if(tile.special==='burst'){ctx.arc(x+size*.5,y+size*.52,size*.34,0,2*Math.PI);}
  ctx.stroke();
}

export function renderTargetIcon(ctx,target,size) {
  if(!target.ice){
    tileArtwork(ctx,target,0,0,size);
    return;
  }

  ctx.save();
  ctx.scale(size/22,size/22);
  const surface=ctx.createLinearGradient(3,2,18,21);
  surface.addColorStop(0,'#e3fbff');
  surface.addColorStop(.38,'#80d9f4');
  surface.addColorStop(1,'#267cac');
  ctx.beginPath();
  ctx.moveTo(4,1.5);ctx.lineTo(18,1.5);ctx.lineTo(20.5,4);
  ctx.lineTo(20.5,18);ctx.lineTo(18,20.5);ctx.lineTo(4,20.5);
  ctx.lineTo(1.5,18);ctx.lineTo(1.5,4);ctx.closePath();
  ctx.fillStyle=surface;
  ctx.fill();
  ctx.strokeStyle='#f1fcff';
  ctx.lineWidth=1.3;
  ctx.stroke();

  ctx.fillStyle='#1f81ad';
  ctx.beginPath();
  ctx.moveTo(4,18);ctx.lineTo(17,18);ctx.lineTo(18,17);
  ctx.lineTo(20,18);ctx.lineTo(18,20);ctx.lineTo(4,20);
  ctx.lineTo(2,18);ctx.closePath();
  ctx.fill();

  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.strokeStyle='#f8fdff';
  ctx.lineWidth=1.3;
  ctx.beginPath();
  ctx.moveTo(4,9);ctx.lineTo(9,4);
  ctx.moveTo(6,11);ctx.lineTo(12,5);
  ctx.stroke();
  ctx.strokeStyle='#d1f5ff';
  ctx.lineWidth=1;
  ctx.beginPath();
  ctx.moveTo(15,7);ctx.lineTo(12,12);ctx.lineTo(15,13.5);ctx.lineTo(16,17);
  ctx.moveTo(12,12);ctx.lineTo(8,15);
  ctx.stroke();
  ctx.restore();
}

export function renderBoard(ctx, size, model, {selected=-1, cursor=-1, frame, fraction=0, hint, preview, reducedMotion=false} = {}) {
  const step=size/SIZE;
  const id=frame?.effect?.id;
  const impact=BOOSTER_IMPACT[id] ?? 0;
  const blast=unit((fraction-impact)/(1-impact));
  const transfer=id==='glove'?smooth(unit((fraction-.17)/.66)):0;
  ctx.clearRect(0,0,size,size);
  ctx.save();
  if(id==='hammer' && !reducedMotion){
    const shake=Math.sin(blast*32)*(1-blast)**3*step*.075;
    ctx.translate(shake,-shake*.4);
  }
  for(let i=0;i<CELLS;i++){
    const x=col(i)*step,y=row(i)*step;
    ctx.fillStyle=(col(i)+row(i))%2?'#203b43':'#294750';
    ctx.fillRect(x+step*.035,y+step*.035,step*.93,step*.93);
    const ice=model.ice[i]+Number(!reducedMotion && frame?.type==='chip' && frame.cells.has(i) && fraction<impact);
    if(ice) drawIce(ctx,x+step*.035,y+step*.035,step*.93,ice);
    if(!preview && (i===selected || i===cursor)){
      ctx.strokeStyle=i===selected?'#ffdc92':'#c0e5e7';
      ctx.lineWidth=Math.max(2,step*.045);
      ctx.strokeRect(x+step*.065,y+step*.065,step*.87,step*.87);
    }
  }
  const easing=reducedMotion?1:id==='glove'?transfer:frame?.type==='fall'?fraction*fraction:1-(1-fraction)**3;
  for(let i=0;i<CELLS;i++){
    const mixed=id==='shuffle' && !reducedMotion;
    const oldTiles=mixed && fraction<.5;
    const tile=oldTiles?frame.effect.before[i]:model.board[i];
    if(!tile) continue;
    const delta=frame?.delta?.get(i)||0;
    let x=(col(i)+(frame?.type==='swap' && Math.abs(delta)===1?delta*(1-easing):0))*step;
    let y=(row(i)+(Math.abs(delta)>=SIZE?delta/SIZE*(1-easing):0))*step;
    if(id==='glove' && !reducedMotion){
      const arc=Math.sin(transfer*Math.PI)*.29;
      if(Math.abs(delta)===1) y+=Math.sign(delta)*arc*step;
      else x-=Math.sign(delta)*arc*step;
    }
    const hit=(frame?.type==='clear' || frame?.type==='chip') && frame.cells.has(i);
    const pop=hit && frame.type==='clear' && !tile.drop;
    let edge=step*(pop ? .04+blast*.28 : .04);
    ctx.globalAlpha=pop ? 1-blast*.95 : frame?.type==='shuffle' && !id ? .45+fraction*.55 : 1;
    if(mixed && !tile.drop){
      const origin=frame.effect.origins.get(tile) ?? i;
      const pull=smooth(1-Math.abs(2*fraction-1));
      const angle=(origin*.37+fraction*2)*Math.PI*2;
      const radius=step*(.35+origin%7*.10);
      x+=(size/2-step/2+Math.cos(angle)*radius-x)*pull;
      y+=(size/2-step/2+Math.sin(angle)*radius-y)*pull;
      edge+=step*.32*pull;
      ctx.globalAlpha=1-.88*pull;
    }
    tileArtwork(ctx,tile,x+edge,y+edge,step-edge*2);
    if(hit && !frame.effect){
      ctx.globalAlpha=1-fraction;
      ctx.fillStyle=frame.type==='chip'?'#b8edff':colors[tile.color||0];
      for(let j=0;j<6;j++){
        const angle=j*Math.PI/3+i, distance=step*(.15+fraction*.45);
        const dot=step*(.07-fraction*.04);
        ctx.fillRect(x+step*.5+Math.cos(angle)*distance,y+step*.5+Math.sin(angle)*distance,dot,dot);
      }
    }
  }
  ctx.globalAlpha=1;
  if(hint) drawMoveHint(ctx,step,hint);
  if(preview) drawBoosterPreview(ctx,step,model,preview);
  if(frame?.effect) drawBoosterEffect(ctx,step,frame.effect,reducedMotion ? (impact||.5)+.1 : fraction,easing,reducedMotion);
  ctx.restore();
}

function previewCell(ctx,step,index,stroke,fill,emphasis=false){
  const x=(col(index)+.065)*step,y=(row(index)+.065)*step;
  const size=step*.87;
  ctx.fillStyle=fill;ctx.fillRect(x,y,size,size);
  ctx.strokeStyle='#142831';ctx.lineWidth=step*(emphasis ? .10 : .065);
  ctx.strokeRect(x,y,size,size);
  ctx.strokeStyle=stroke;ctx.lineWidth=step*(emphasis ? .058 : .035);
  ctx.strokeRect(x,y,size,size);
}

function drawBoosterPreview(ctx,step,model,{id,origin,target}){
  if(!valid(origin)) return;
  ctx.save();
  if(id==='hammer'){
    const eligible=model.canHammer(origin);
    previewCell(ctx,step,origin,eligible?'#c5f6ff':'#ff9c9c',eligible?'#57c8ee48':'#ed747040',true);
  }else if(id==='cross'){
    for(const index of crossCells(origin)){
      previewCell(ctx,step,index,index===origin?'#fff3bd':'#fbc378','#f0a34744',index===origin);
    }
  }else if(id==='glove'){
    for(const index of [origin-1,origin+1,origin-SIZE,origin+SIZE]){
      if(model.canSwap(origin,index,true)){
        previewCell(ctx,step,index,'#8af1bb',index===target?'#62df9670':'#42c98f32',index===target);
      }
    }
    previewCell(ctx,step,origin,'#d4ffdf','#7df6b050',true);
  }
  ctx.restore();
}

function polygon(ctx,fill,points){
  ctx.fillStyle=fill;
  ctx.beginPath();
  points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
  ctx.closePath();
  ctx.fill();
}

function strokeLine(ctx,color,width,x,y,toX,toY){
  ctx.strokeStyle=color;
  ctx.lineWidth=width;
  ctx.beginPath();
  ctx.moveTo(x,y);
  ctx.lineTo(toX,toY);
  ctx.stroke();
}

function drawHammer(ctx,phase,side,headroom){
  const impact=BOOSTER_IMPACT.hammer;
  const strike=phase<impact ? smooth(unit((phase-.26)/(impact-.26))) : 1;
  const blast=unit((phase-impact)/(1-impact));
  ctx.save();
  ctx.translate(0,-(.12+headroom*(.35+smooth(unit(phase/.26))*.65))*(1-strike));
  ctx.scale(side,1);
  ctx.rotate(-.1-1.04*(1-strike)+Math.sin(blast*Math.PI)*.38);
  ctx.globalAlpha=(.45+.55*unit(phase/.14))*(1-smooth(blast));
  strokeLine(ctx,'#204d77',.23,.16,.12,.87,.78);
  strokeLine(ctx,'#a5e8fa',.13,.16,.10,.87,.76);
  polygon(ctx,'#286d9d',[[-.56,-.31],[.48,-.31],[.61,-.12],[.62,.26],[.43,.37],[-.51,.37],[-.63,.22],[-.64,-.15]]);
  polygon(ctx,'#a0e8ff',[[-.56,-.31],[.48,-.31],[.38,-.14],[-.46,-.12],[-.64,-.15]]);
  polygon(ctx,'#55b9e9',[[-.46,-.12],[.38,-.14],[.43,.37],[-.51,.37]]);
  polygon(ctx,'#e2fcff',[[.38,-.14],[.48,-.31],[.61,-.12],[.62,.26],[.43,.37]]);
  strokeLine(ctx,'#d9fbff',.047,-.38,-.03,.05,-.04);
  ctx.restore();

  if(phase<impact) return;
  ctx.globalAlpha=(1-blast)**1.3;
  for(let i=0;i<15;i++){
    const angle=i*2.4;
    const distance=.12+blast*(.8+i%5*.19);
    const x=Math.cos(angle)*distance,y=Math.sin(angle)*distance+.45*blast**2;
    const size=(.085+i%4*.034)*(1-.5*blast);
    polygon(ctx,i%2?'#e8fbff':'#80d8fb',[[x,y-size],[x+size,y],[x-size*.58,y+size*.6]]);
  }
}

function drawCracker(ctx,phase,x,y){
  const impact=BOOSTER_IMPACT.cross;
  const blast=unit((phase-impact)/(1-impact));
  if(phase<impact){
    ctx.save();
    ctx.scale(.74+.26*unit(phase/.14),.74+.26*unit(phase/.14));
    ctx.rotate(-.45+Math.sin(phase*34)*.07);
    polygon(ctx,'#a83b41',[[-.34,.50],[-.19,-.36],[.38,-.21],[-.16,.60]]);
    polygon(ctx,'#e86949',[[-.26,.48],[-.13,-.30],[.28,-.19],[-.15,.46]]);
    polygon(ctx,'#ffcd73',[[-.24,.14],[.11,.07],[-.01,.25],[-.27,.32]]);
    ctx.fillStyle='#ffbd55';
    ctx.beginPath();ctx.ellipse(.095,-.285,.305,.12,.25,0,Math.PI*2);ctx.fill();
    strokeLine(ctx,'#ffe7a1',.04,.17,-.34,.33,-.56);
    const spark=.06+.048*Math.sin(phase*60)**2;
    ctx.fillStyle='#fff5b7';
    ctx.beginPath();ctx.arc(.33,-.56,spark,0,Math.PI*2);ctx.fill();
    ctx.restore();
    return;
  }
  const rays=[[-1,0,x],[1,0,SIZE-x],[0,-1,y],[0,1,SIZE-y]];
  ctx.globalAlpha=(1-blast)**1.2;
  for(const [dx,dy,length] of rays){
    const reach=Math.min(length,(.35+blast*27));
    strokeLine(ctx,'#e7652b',.34,0,0,dx*reach,dy*reach);
    strokeLine(ctx,'#ffb94d',.20,0,0,dx*reach,dy*reach);
    strokeLine(ctx,'#fff7c5',.062,0,0,dx*reach,dy*reach);
    for(let i=0;i<9;i++){
      const along=reach*(.15+i*.102);
      const spread=Math.sin(i*2.4)*(.12+.52*blast);
      const px=dx*along-dy*spread,py=dy*along+dx*spread;
      strokeLine(ctx,i%2?'#ffe7a1':'#ffa852',.05,px,py,px-dx*.13,py-dy*.13);
    }
  }
}

function drawGloves(ctx,phase,transfer,angle,reduced){
  ctx.rotate(angle);
  for(const direction of [-1,1]){
    ctx.save();
    const arc=reduced?0:Math.sin(transfer*Math.PI)*.29;
    ctx.translate(direction===1?transfer:1-transfer,-direction*arc);
    ctx.rotate(-angle);
    ctx.translate(0,.23);
    ctx.scale(direction,1);
    ctx.rotate(-.2);
    ctx.globalAlpha=unit(phase/.12)*unit((1-phase)/.11);
    ctx.shadowColor='#97ffce';
    ctx.shadowBlur=12;
    ctx.beginPath();
    ctx.moveTo(-.20,.13);
    ctx.bezierCurveTo(-.28,.02,-.48,-.13,-.39,-.24);
    ctx.quadraticCurveTo(-.33,-.31,-.22,-.20);
    ctx.bezierCurveTo(-.25,-.61,.22,-.66,.24,-.35);
    ctx.quadraticCurveTo(.27,-.12,.16,.14);
    ctx.closePath();
    const knit=ctx.createLinearGradient(0,-.55,0,.18);
    knit.addColorStop(0,'#fff4ba');knit.addColorStop(1,'#42c4a7');
    ctx.fillStyle=knit;ctx.fill();
    ctx.strokeStyle='#f1ffdf';ctx.lineWidth=.035;ctx.stroke();
    ctx.shadowBlur=0;
    polygon(ctx,'#184f58',[[-.22,.05],[.19,.05],[.15,.20],[-.18,.20]]);
    strokeLine(ctx,'#c1ffde',.036,-.12,-.08,.13,-.08);
    ctx.restore();
  }
}

function drawVortex(ctx,phase){
  ctx.scale(1,.8);
  const power=Math.sin(phase*Math.PI);
  ctx.globalAlpha=.74*power;
  for(let band=0;band<6;band++){
    const radius=.54+band*.45;
    const spin=phase*10+band*.86;
    ctx.strokeStyle=band%2?'#c9e9ff':'#91d5fa';
    ctx.lineWidth=.09+power*.14;
    ctx.beginPath();
    ctx.arc(0,0,radius,spin,spin+Math.PI*1.48);
    ctx.stroke();
  }
  ctx.globalAlpha=power;
  for(let i=0;i<27;i++){
    const angle=i*2.4+phase*(12-i%4),radius=.62+i%11*.26;
    const x=Math.cos(angle)*radius,y=Math.sin(angle)*radius;
    for(let arm=0;arm<3;arm++){
      const tip=angle+arm*Math.PI/3;
      const dx=Math.cos(tip)*.093,dy=Math.sin(tip)*.093;
      strokeLine(ctx,'#effcff',.027,x-dx,y-dy,x+dx,y+dy);
    }
  }
}

function drawBoosterEffect(ctx,step,{id,cells=[]},phase,transfer,reduced){
  ctx.save();
  ctx.scale(step,step);
  ctx.lineCap='round';
  if(id==='shuffle'){
    ctx.translate(SIZE/2,SIZE/2);
    drawVortex(ctx,phase);
  }else{
    const [first,second]=cells;
    const x=col(first)+.5,y=row(first)+.5;
    ctx.translate(x,y);
    if(id==='hammer') drawHammer(ctx,phase,x<SIZE/2?1:-1,Math.min(.86,y-.37));
    if(id==='cross') drawCracker(ctx,phase,x,y);
    if(id==='glove') drawGloves(ctx,phase,transfer,Math.atan2(row(second)-row(first),col(second)-col(first)),reduced);
  }
  ctx.restore();
}

function drawMoveHint(ctx,step,[a,b]){
  ctx.save();
  for(const index of [a,b]){
    const x=(col(index)+.07)*step,y=(row(index)+.07)*step;
    ctx.lineWidth=step*.12;
    ctx.strokeStyle='#4f341e';
    ctx.strokeRect(x,y,step*.86,step*.86);
    ctx.lineWidth=step*.065;
    ctx.strokeStyle='#ffe590';
    ctx.strokeRect(x,y,step*.86,step*.86);
  }
  ctx.translate((col(a)+col(b)+1)*step/2,(row(a)+row(b)+1)*step/2);
  if(col(a)===col(b)) ctx.rotate(Math.PI/2);
  ctx.fillStyle='#ffe590';
  ctx.beginPath();ctx.arc(0,0,step*.2,0,Math.PI*2);ctx.fill();
  ctx.strokeStyle='#5b391c';
  ctx.lineWidth=step*.035;
  ctx.lineCap='round';
  ctx.lineJoin='round';
  ctx.beginPath();
  ctx.moveTo(-step*.064,-step*.056);ctx.lineTo(-step*.128,0);ctx.lineTo(-step*.064,step*.056);
  ctx.moveTo(-step*.128,0);ctx.lineTo(step*.128,0);
  ctx.moveTo(step*.064,-step*.056);ctx.lineTo(step*.128,0);ctx.lineTo(step*.064,step*.056);
  ctx.stroke();
  ctx.restore();
}
