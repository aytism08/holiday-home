import { drawAsset, drawIce, drawOrnament } from './assets.js';

export const SIZE = 8;
const CELLS = SIZE * SIZE;
const row = index => Math.floor(index / SIZE);
const col = index => index % SIZE;
const valid = index => Number.isInteger(index) && index >= 0 && index < CELLS;
const adjacent = (a,b) => valid(a) && valid(b) && Math.abs(row(a)-row(b))+Math.abs(col(a)-col(b)) === 1;
const colorAt = (board,index) => board[index]?.color || 0;
const swap = (board,a,b) => { [board[a],board[b]]=[board[b],board[a]]; };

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

  canSwap(a,b,free=false) {
    return adjacent(a,b) && !this.won && this.moves>0 && Boolean(this.board[a] && this.board[b]) &&
      (free || (!this.board[a].drop && !this.board[b].drop));
  }

  *move(a,b,{free=false}={}) {
    if (!this.canSwap(a,b,free)) return;
    swap(this.board,a,b);
    const effect=free?{id:'glove',cells:[a,b]}:undefined;
    yield {type:'swap',delta:new Map([[a,b-a],[b,a-b]]),duration:free?280:145,effect};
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
      yield {type:'chip',cells:new Set([index]),duration:280,effect};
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
      yield {type:'clear',cells:cleared,combo,exploded,duration:impact?320:210,effect:impact};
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

export function renderBoard(ctx, size, model, {selected=-1, cursor=-1, frame, fraction=0, hint, preview, reducedMotion=false} = {}) {
  const step=size/SIZE;
  ctx.clearRect(0,0,size,size);
  for(let i=0;i<CELLS;i++){
    const x=col(i)*step,y=row(i)*step;
    ctx.fillStyle=(col(i)+row(i))%2?'#203b43':'#294750';
    ctx.fillRect(x+step*.035,y+step*.035,step*.93,step*.93);
    if(model.ice[i]) drawIce(ctx,x+step*.035,y+step*.035,step*.93,model.ice[i]);
    if(!preview && (i===selected || i===cursor)){
      ctx.strokeStyle=i===selected?'#ffdc92':'#c0e5e7';
      ctx.lineWidth=Math.max(2,step*.045);
      ctx.strokeRect(x+step*.065,y+step*.065,step*.87,step*.87);
    }
  }
  const easing=frame?.type==='fall'?fraction*fraction:1-(1-fraction)**3;
  for(let i=0;i<CELLS;i++){
    const tile=model.board[i];
    if(!tile) continue;
    const delta=frame?.delta?.get(i)||0;
    const x=(col(i)+(frame?.type==='swap' && Math.abs(delta)===1?delta*(1-easing):0))*step;
    const y=(row(i)+(Math.abs(delta)>=SIZE?delta/SIZE*(1-easing):0))*step;
    const hit=(frame?.type==='clear' || frame?.type==='chip') && frame.cells.has(i);
    const pop=hit && frame.type==='clear' && !tile.drop;
    const edge=step*(pop ? .04+fraction*.28 : .04);
    ctx.globalAlpha=pop ? 1-fraction*.95 : frame?.type==='shuffle' ? .45+fraction*.55 : 1;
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
  if(frame?.effect) drawBoosterEffect(ctx,step,frame.effect,reducedMotion ? .48 : fraction);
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

function drawBoosterEffect(ctx,step,{id,cells=[]},phase){
  const boardSize=step*SIZE;
  ctx.save();
  ctx.globalAlpha=(1-phase)*.95;
  ctx.lineCap='round';
  if(id==='shuffle'){
    ctx.translate(boardSize/2,boardSize/2);
    ctx.strokeStyle='#efc2ff';
    for(let band=0;band<3;band++){
      ctx.lineWidth=step*(.075-band*.015);
      const rotation=phase*Math.PI*2+band*.85;
      ctx.beginPath();
      ctx.arc(0,0,step*(.55+phase*2.8+band*.34),rotation,rotation+Math.PI*1.36);
      ctx.stroke();
    }
  }else{
    const [first,second]=cells;
    const x=(col(first)+.5)*step,y=(row(first)+.5)*step;
    ctx.translate(x,y);
    if(id==='hammer'){
      ctx.strokeStyle='#bdf4ff';ctx.lineWidth=step*.075;
      ctx.beginPath();ctx.arc(0,0,step*(.15+.66*phase),0,2*Math.PI);ctx.stroke();
      ctx.fillStyle='#d7f8ff';
      for(let shard=0;shard<7;shard++){
        const angle=shard*2*Math.PI/7;
        const distance=step*(.13+.68*phase);
        const px=Math.cos(angle)*distance,py=Math.sin(angle)*distance;
        ctx.beginPath();
        ctx.moveTo(px,py-step*.05);
        ctx.lineTo(px+step*.105,py+step*.015);
        ctx.lineTo(px-step*.03,py+step*.06);
        ctx.fill();
      }
    }else if(id==='cross'){
      const reach=boardSize*Math.min(1,.08+phase*1.65);
      ctx.strokeStyle='#ffaf57';ctx.lineWidth=step*.31;
      ctx.beginPath();
      ctx.moveTo(-reach,0);ctx.lineTo(reach,0);
      ctx.moveTo(0,-reach);ctx.lineTo(0,reach);ctx.stroke();
      ctx.strokeStyle='#fff4b5';ctx.lineWidth=step*.085;ctx.stroke();
    }else if(id==='glove'){
      const dx=col(second)-col(first),dy=row(second)-row(first);
      ctx.rotate(Math.atan2(dy,dx));
      ctx.strokeStyle='#94ffc9';ctx.lineWidth=step*.065;
      for(const direction of [-1,1]){
        ctx.beginPath();ctx.moveTo(0,0);
        ctx.quadraticCurveTo(step*.5,direction*step*.57,step,0);ctx.stroke();
        ctx.fillStyle='#e0ffe9';ctx.beginPath();
        const position=direction===1?phase:1-phase;
        ctx.arc(step*position,direction*step*1.14*position*(1-position),step*.075,0,2*Math.PI);
        ctx.fill();
      }
    }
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
