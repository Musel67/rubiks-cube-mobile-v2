// Run with Node.js 20+ from the unzipped directory. No npm dependencies.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const test = require('node:test');
const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const parts = [...html.matchAll(/<script id="(\w+)">([\s\S]*?)<\/script>/g)];
const src = Object.fromEntries(parts.map(m=>[m[1],m[2]]));
const core = new Function(src.engine + '\nreturn CubeCore;')();
const {Session, fresh, turn, solved, names, inv, mix} = core;
const moves = names.flatMap(f=>[f,inv(f)]);
const key = s=>s.p.join()+"/"+s.n.join();
const grid = fresh().map(key).sort();

test('The page is self-contained and each script parses',()=>{
  assert.equal(parts.length,3);
  assert.doesNotMatch(html,/<(?:script|link|img)[^>]+(?:src|href)=["']https?:/i);
  new Function(Object.values(src).join('\n'));
});
test('Initial cube has 54 distinct stickers and six uniform faces',()=>{
  assert.equal(new Set(grid).size,54);
  assert.equal(new Set(fresh().map(s=>s.p.join())).size,26);
  assert.ok(solved(fresh()));
});
test('All 12 turns have an exact inverse and order four',()=>{
  for(const m of moves){
    const a=turn(fresh(),m);
    assert.ok(!solved(a));
    assert.deepEqual(turn(a,inv(m)),fresh());
    for(let i=0;i<4;i++)turn(a,m);
    assert.deepEqual(a,fresh());
  }
});
test('Clockwise direction seen from outside each face',()=>{
  const examples={
    R:[[1,1,1],[1,1,-1]],L:[[-1,1,1],[-1,-1,1]],
    U:[[1,1,1],[-1,1,1]],D:[[1,-1,1],[1,-1,-1]],
    F:[[1,1,1],[1,-1,1]],B:[[1,1,-1],[-1,1,-1]]
  };
  for(const [m,[p,expected]] of Object.entries(examples)){
    const state=fresh(),sticker=state.find(s=>s.f===m&&s.p.join()===p.join());
    turn(state,m);assert.deepEqual(sticker.p,expected);
  }
});
test('10,000 turns conserve the exact grid and return to the start in reverse',()=>{
  let seed=5701;
  const state=fresh(),steps=[];
  for(let i=0;i<10000;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    const m=moves[(seed>>>8)%12];steps.push(m);turn(state,m);
    if(i%10===0)assert.deepEqual(state.map(key).sort(),grid);
  }
  for(const m of steps.reverse())turn(state,inv(m));
  assert.deepEqual(state,fresh());
});
test('Shuffles use outer layers and alternate axes',()=>{
  for(const n of [12,20]){
    const sequence=mix(n,()=>0.65);
    assert.equal(sequence.length,n);
    for(let i=1;i<n;i++) assert.notEqual(core.spec(sequence[i])[0],core.spec(sequence[i-1])[0]);
  }
});
test('A solved round freezes the time and does not count setup moves',()=>{
  const s=new Session(['F','U']);
  assert.equal(s.tick(3000),0);assert.equal(s.history.length,0);
  s.play("U'",3000);assert.equal(s.tick(4000),1000);
  s.play("F'",5300);assert.equal(s.won,true);assert.equal(s.tick(7000),2300);
  assert.equal(s.history.length,2);
});
test('Workshop hints also reverse a detour',()=>{
  for(const seq of [['R'],['R','U'],['F','R',"U'",'L','D']]){
    const s=new Session(seq);s.play('B',1);s.play('B',2);s.play('B',3);
    for(let n=0;n<10&&!s.won;n++)s.play(s.hint(),n+5);
    assert.ok(s.won);assert.ok(solved(s.state));
  }
});
test('Undo removes only the last move and rejects invalid input',()=>{
  const s=new Session(['R']);s.play('U',101);s.play("U'",103,true);
  assert.deepEqual(s.state,new Session(['R']).state);
  assert.equal(s.history.length,0);assert.equal(s.hint(),"R'");
  assert.throws(()=>s.play('Z',110));assert.throws(()=>s.play('L',122,true));
});

// Minimal DOM, frame scheduler and clock for interaction tests. No browser rendering.
function ui(){
  let now=0,id=0,frames=[],timers=new Map();
  const context=new Proxy({}, {get(target,key){
    if(String(key).startsWith('create'))return ()=>({addColorStop(){}});
    return target[key]||(()=>{});
  }});
  function element(){
    return {dataset:{},children:[],style:{setProperty(){}},classList:{toggle(){}},
      getBoundingClientRect:()=>({width:390,height:330}),setPointerCapture(){},
      addEventListener(k,fn){this[k]=fn},getContext:()=>context,
      append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
      setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false}};
  }
  const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],element()]));
  const modes=['free','lesson','race'].map(mode=>({...element(),dataset:{mode}}));
  const document={documentElement:{},getElementById:k=>elements[k],createElement:element,
      querySelectorAll:selector=>selector==='[data-mode]'?modes:[]};
  const window={matchMedia:()=>({matches:false}),addEventListener(){}};
  const run=new Function('document','window','requestAnimationFrame','performance','setInterval','clearInterval',
      Object.values(src).join('\n')+'\nreturn {get session(){return session},move,begin,shuffle,undo};');
  const app=run(document,window,f=>frames.push(f),{now:()=>now},f=>{timers.set(++id,f);return id},k=>timers.delete(k));
  function step(ms=200){now+=ms;const q=frames;frames=[];q.forEach(f=>f(now));timers.forEach(f=>f())}
  return {app,e:elements,step,modes};
}
test('A double shuffle schedules one round. RESET cancels a pending frame',()=>{
  const {app,e,step}=ui();app.shuffle();app.shuffle();
  for(let i=0;i<12;i++)step(100);
  assert.equal(e.primary.disabled,false);assert.equal(app.session.started,null);
  app.shuffle();step(100);step(100);e.reset.onclick();
  for(let i=0;i<30;i++)step(100);
  assert.deepEqual(app.session.state,fresh());assert.equal(app.session.tick(9900),0);
});
test('The 24 view and turn combinations preserve the expected face turn',()=>{
  const {app,e,step}=ui();
  for(const m of names)for(const [x,y] of [[50,0],[0,75],[50,60],[10,0]]){
    app.begin();e.cube.pointerdown({button:0,pointerId:3,clientX:0,clientY:0});
    e.cube.pointermove({pointerId:3,clientX:x,clientY:y});e.cube.pointerup({pointerId:3});
    app.move(m);step(70);step(110);
    assert.deepEqual(app.session.state,turn(fresh(),m));
  }
});
test('All workshop steps and both languages function',()=>{
  const {app,e,modes,step}=ui();modes[1].onclick();e.lang.onclick();assert.equal(e.lang.textContent,'FR');
  for(const count of [1,2,5]){
    for(let j=0;j<count;j++){e.hintMove.onclick();app.move(app.session.hint());step()}
    assert.ok(app.session.won);e.primary.onclick();
  }
  assert.equal(e.number.textContent,'1 / 3');
});
test('Challenge locks until ready, and switching modes cancels a turn',()=>{
  const {app,e,modes,step}=ui();modes[2].onclick();app.move('R');step();assert.deepEqual(app.session.state,fresh());
  e.primary.onclick();for(let i=0;i<20;i++)step(100);assert.equal(app.session.started,null);
  app.move('L');step(50);app.move('R');step(160);
  assert.equal(app.session.history.length,1);assert.notEqual(app.session.started,null);
  app.move('B');step(60);modes[0].onclick();step(500);assert.deepEqual(app.session.state,fresh());
});
