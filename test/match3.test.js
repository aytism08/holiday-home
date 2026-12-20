import test from 'node:test';
import assert from 'node:assert/strict';
import { findMatches, findMove, Match3 } from '../js/match3.js';
import { generateLevel, TASKS } from '../js/data.js';

function seeded(seed) {
  return () => (seed = (Math.imul(seed,1664525)+1013904223)>>>0) / 2**32;
}

function fixture(level = { moves:12, colors:{6:99} }) {
  const game = new Match3(level,seeded(542));
  game.board = Array.from({length:64},(_,i) => ({color:(i%8+2*Math.floor(i/8))%6+1}));
  return game;
}

test('campaign and endless levels start stable and offer a move', () => {
  for (const number of [...Array.from({length:100},(_,i)=>i+1),1000,1_000_000]) {
    const level = generateLevel(number);
    for (let seed=1;seed<=6;seed++) {
      const game = new Match3(level,seeded(number+seed));
      assert.equal(game.board.length,64);
      assert.equal(findMatches(game.board).length,0);
      const move = findMove(game.board);
      assert.ok(move);
      assert.equal(game.drops,level.drops?.length ?? 0);
      [...game.move(...move)];
      assert.equal(game.moves,level.moves-1);
      assert.equal(findMatches(game.board).length,0);
      assert.ok(game.won || findMove(game.board));
    }
  }
  assert.equal(TASKS.length,24);
});

test('an invalid swap restores the board without spending a move', () => {
  const game = fixture();
  const before = structuredClone(game.board);
  assert.equal([...game.move(0,1)].length,2);
  assert.equal(game.moves,12);
  assert.deepEqual(game.board,before);
});

test('first-move hint prefers the target color and falls back to a valid match', () => {
  for (const [seed,clearsTarget] of [[1,true],[7,false]]) {
    const game = new Match3(generateLevel(1),seeded(seed));
    const initialBoard = structuredClone(game.board);
    const hint = findMove(game.board,1);
    assert.deepEqual(game.board,initialBoard);
    if(clearsTarget) assert.notDeepEqual(hint,findMove(game.board));
    else assert.deepEqual(hint,findMove(game.board));
    const move = game.move(...hint);
    assert.equal(move.next().value.type,'swap');
    assert.equal(move.next().value.type,'clear');
    assert.equal(findMatches(game.board).some(({cells})=>game.board[cells.values().next().value].color===1),clearsTarget);
    assert.equal(game.moves,generateLevel(1).moves-1);
  }
});

test('line, cross and five-in-a-row produce their respective specials', () => {
  for (const [special,cells,anchor] of [
    ['row',[24,25,26,27],25], ['column',[9,17,25,33],17],
    ['burst',[17,24,25,26,33],25], ['ball',[24,25,26,27,28],26]
  ]) {
    const game = fixture();
    for (const tile of game.board) if (tile.color===6) tile.color=5;
    for (const cell of cells) game.board[cell]={color:6};
    const sequence = game.resolve(findMatches(game.board),new Map(),[anchor]);
    assert.equal(sequence.next().value.type,'clear');
    assert.equal(sequence.next().value.type,'fall');
    assert.ok(game.board.some(tile=>tile?.special===special),special);
  }
});

test('a snow globe clears the swapped color and chains specials', () => {
  const game = fixture();
  game.board[0]={color:0,special:'ball'};
  game.board[1]={color:2};
  game.board[55]={color:2,special:'row'};
  const sequence = game.move(0,1);
  sequence.next();
  const frame = sequence.next().value;
  assert.equal(frame.exploded,true);
  assert.ok(frame.cells.has(48));
});

test('hammer chips only one ice layer or breaks one tile without spending a move', () => {
  const game = fixture({moves:12,colors:{6:99},ice:[59],layers:2,drops:[3]});
  game.board[51]={drop:true};
  const tile=game.board[59];
  const [chip]=game.hammer(59);
  assert.deepEqual(chip.effect,{id:'hammer',cells:[59]});
  assert.equal(game.ice[59],1);
  assert.equal(game.board[59],tile);
  assert.equal(game.drops,1);
  [...game.hammer(59)];
  assert.equal(game.ice[59],0);
  assert.equal(game.board[59],tile);
  [...game.hammer(59)];
  assert.equal(game.drops,0);
  assert.equal(game.moves,12);
});

test('ornaments stop above ice and can fall after the obstruction is cleared', () => {
  const game=fixture({moves:12,colors:{6:99},ice:[43],layers:2,drops:[3]});
  game.board[35]={drop:true};
  game.board[43]=null;
  game.board[51]=null;
  game.gravity();
  assert.equal(game.board[35].drop,true);
  assert.ok(game.board[43] && game.board[51]);
  game.ice[43]=0;
  game.board[43]=null;
  game.board[51]=null;
  game.gravity();
  assert.equal(game.board[51].drop,true);
});

test('cross clears exactly one row and column before cascades without spending moves', () => {
  const game=fixture();
  const effect=game.cross(27);
  const frame=effect.next().value;
  assert.equal(frame.type,'clear');
  assert.deepEqual(frame.effect,{id:'cross',cells:[27]});
  assert.equal(frame.exploded,true);
  assert.equal(frame.cells.size,15);
  assert.ok([...frame.cells].every(i=>Math.floor(i/8)===3 || i%8===3));
  [...effect];
  assert.equal(game.moves,12);
});

test('glove keeps a non-matching swap and can deliver an adjacent ornament', () => {
  const game=new Match3(generateLevel(1),seeded(1));
  const [first,second]=game.board;
  const frames=[...game.move(0,1,{free:true})];
  assert.equal(frames[0].type,'swap');
  assert.deepEqual(frames[0].effect,{id:'glove',cells:[0,1]});
  assert.equal(game.board[0],second);
  assert.equal(game.board[1],first);
  assert.equal(game.moves,generateLevel(1).moves);
  const ornament=fixture({moves:12,colors:{6:99},drops:[3]});
  ornament.board[51]={drop:true};
  assert.ok(ornament.canSwap(51,59,true));
  assert.equal(ornament.canSwap(51,59),false);
  [...ornament.move(51,59,{free:true})];
  assert.equal(ornament.drops,0);
  assert.equal(ornament.moves,12);
});

test('repair tiers cost 89 stars across the campaign', () => {
  assert.deepEqual(TASKS.map(task=>task.cost),[2,2,2,2,3,3,3,3,3,4,4,4,4,4,4,4,4,4,5,5,5,5,5,5]);
  assert.equal(TASKS.reduce((total,task)=>total+task.cost,0),89);
});

test('shuffle preserves ornaments and ice and returns a stable board', () => {
  const game = new Match3(generateLevel(30),seeded(99));
  const drops = game.board.flatMap((tile,i)=>tile?.drop?[i]:[]);
  const ice = game.iceLeft;
  game.reshuffle();
  assert.deepEqual(game.board.flatMap((tile,i)=>tile?.drop?[i]:[]),drops);
  assert.equal(game.iceLeft,ice);
  assert.equal(findMatches(game.board).length,0);
  assert.ok(findMove(game.board));
});
