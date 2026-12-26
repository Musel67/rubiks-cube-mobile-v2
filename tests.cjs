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
function ui(hash='',reduced=false){
  let now=0,id=0,frames=[],timers=new Map();
  const context=new Proxy({}, {get(target,key){
    if(String(key).startsWith('create'))return ()=>({addColorStop(){}});
    return target[key]||(()=>{});
  }});
  function element(){
    const classes=new Set();
    return {dataset:{},children:[],style:{setProperty(){}},classList:{
      toggle(k,on){if(on)classes.add(k);else classes.delete(k)},contains:k=>classes.has(k)},
      getBoundingClientRect:()=>({width:390,height:330}),setPointerCapture(){},
      addEventListener(k,fn){this[k]=fn},getContext:()=>context,
      append(...items){this.children.push(...items)},replaceChildren(){this.children=[]},
      setAttribute(k,v){this[k]=v},showModal(){this.open=true},close(){this.open=false}};
  }
  const elements=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>[m[1],element()]));
  const modes=[...html.matchAll(/data-mode="(\w+)"/g)].map(([,mode])=>({...element(),dataset:{mode}}));
  const mode=key=>modes.find(x=>x.dataset.mode===key);
  const document={documentElement:element(),getElementById:k=>elements[k],createElement:element,
      querySelectorAll:selector=>selector==='[data-mode]'?modes:[]};
  const window={location:{hash},matchMedia:()=>({matches:reduced}),addEventListener(k,f){this[k]=f}};
  const run=new Function('document','window','requestAnimationFrame','performance','setInterval','clearInterval',
      Object.values(src).join('\n')+'\nreturn {get session(){return session},move,begin,shuffle,undo};');
  const app=run(document,window,f=>frames.push(f),{now:()=>now},f=>{timers.set(++id,f);return id},k=>timers.delete(k));
  function step(ms=200){now+=ms;const q=frames;frames=[];q.forEach(f=>f(now));timers.forEach(f=>f())}
  const press=(key,opts={})=>window.keydown({key,preventDefault(){},...opts});
  const button=m=>elements.keys.children.find(x=>x.textContent===m.replace("'","’"));
  return {app,e:elements,step,mode,press,button,document,timers};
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
  const {app,e,mode,step}=ui();mode('lesson').onclick();e.lang.onclick();assert.equal(e.lang.textContent,'FR');
  for(const count of [1,2,5]){
    for(let j=0;j<count;j++){e.hintMove.onclick();app.move(app.session.hint());step()}
    assert.ok(app.session.won);e.primary.onclick();
  }
  assert.equal(e.number.textContent,'1 / 3');
});
test('Challenge locks until ready, and switching modes cancels a turn',()=>{
  const {app,e,mode,step}=ui();mode('race').onclick();app.move('R');step();assert.deepEqual(app.session.state,fresh());
  e.primary.onclick();for(let i=0;i<20;i++)step(100);assert.equal(app.session.started,null);
  app.move('L');step(50);app.move('R');step(160);
  assert.equal(app.session.history.length,1);assert.notEqual(app.session.started,null);
  app.move('B');step(60);mode('free').onclick();step(500);assert.deepEqual(app.session.state,fresh());
});

function firstTurn(reduced=false){
  const u=ui('#tutoriel',reduced);
  u.e.primary.onclick();u.e.primary.onclick();
  return u;
}

test('Free play is the default. Tutorial links start at step 1 in the requested language',()=>{
  const free=ui();
  assert.equal(free.mode('free')['aria-pressed'],'true');
  assert.equal(free.e.progress.hidden,true);
  for(const [hash,lang,label] of [['#tutoriel','fr','Étape'],['#tutorial','en','Step']]){
    const {mode,document,e}=ui(hash);
    assert.equal(document.documentElement.lang,lang);
    assert.equal(mode('tutorial')['aria-pressed'],'true');
    assert.equal(e.step.textContent,label+' 1 / 6');
    assert.equal(e.segments.children.length,6);
    assert.equal(e.clock.hidden,true);
    assert.equal(e.progress.hidden,false);
  }
});

test('A tap, small drag, other pointer or cancelled gesture cannot complete the view exercise',()=>{
  const {app,e,press,step}=ui('#tutoriel');
  const pointer=(type,x,id=1)=>e.cube[type]({clientX:x,clientY:20,button:0,pointerId:id});
  e.home.onclick();press('R');step(500);
  for(const [x,end] of [[10,'pointerup'],[14,'pointerup'],[70,'pointercancel'],[50,'lostpointercapture']]){
    pointer('pointerdown',10);pointer('pointermove',140,2);pointer('pointermove',x);pointer(end,x);
    assert.equal(app.session.step,0);
  }
  pointer('pointerdown',10);pointer('pointermove',65);pointer('pointerup',65);
  assert.equal(app.session.step,1);assert.ok(e.home.classList.contains('suggest'));
  assert.ok(e.keys.children.every(k=>k.disabled));press('R');step(500);
  e.home.onclick();assert.equal(app.session.step,2);
  assert.deepEqual(app.session.state,fresh());assert.equal(e.count.textContent,0);
  assert.ok(e.keys.children.every(k=>!k.disabled));
});

test('All 44 incorrect tutorial choices leave the cube, counter and step unchanged',()=>{
  const {app,e,button,step}=firstTurn();
  const expected=fresh();
  for(const [i,next] of ['R','U',"U'","R'"].entries()){
    for(const m of moves.filter(m=>m!==next)){
      button(m).onclick();step(400);
      assert.equal(app.session.step,2+i);
      assert.deepEqual(app.session.state,expected);
      assert.equal(e.count.textContent,i);
      assert.match(e.title.textContent,m[0]===next[0]?/change de sens/:/autre face/);
      assert.ok(e.status.classList.contains('retry'));
    }
    button(next).onclick();step(400);turn(expected,next);
    assert.deepEqual(app.session.state,expected);
    assert.equal(e.status.classList.contains('retry'),false);
  }
  assert.ok(app.session.won);
});

test('Demonstrations never submit turns, even with reduced motion and a language switch',()=>{
  for(const reduced of [true,false]){
    const {app,e,button,step,timers}=firstTurn(reduced);
    button('R').onclick();step(400);
    e.primary.onclick();step(260);
    assert.equal(e.primary.disabled,true);
    button('U').onclick();e.undo.onclick();e.lang.onclick();step(700);
    assert.match(e.title.textContent,/Watch the turn/);
    step(800);
    assert.equal(e.primary.disabled,false);
    assert.deepEqual(app.session.state,turn(fresh(),'R'));
    assert.deepEqual(app.session.history,['R']);assert.equal(timers.size,0);
    assert.ok(button('U').classList.contains('suggest'));
    button('U').onclick();step(reduced?1:400);
    assert.equal(app.session.step,4);
  }
});

test('Last two answers stay hidden until requested and the final button starts Workshop',()=>{
  const {app,e,button,step,mode}=firstTurn();
  for(const m of ['R','U']){
    assert.ok(button(m).classList.contains('suggest'));
    button(m).onclick();step(400);
  }
  for(const m of ["U'","R'"]){
    assert.equal(e.action.textContent,'Indice');
    assert.ok(e.keys.children.every(k=>!k.classList.contains('suggest')));
    e.primary.onclick();assert.ok(button(m).classList.contains('suggest'));
    assert.equal(e.action.textContent,'Voir le geste');
    button(m).onclick();step(400);
  }
  assert.equal(e.action.textContent,'Passer à l’atelier');
  assert.ok(e.segments.children.every(s=>s.classList.contains('complete')));
  assert.equal(e.count.textContent,4);
  assert.ok(app.session.won);assert.deepEqual(app.session.state,fresh());
  e.primary.onclick();
  assert.equal(mode('lesson')['aria-pressed'],'true');
  assert.equal(e.progress.hidden,true);assert.equal(e.number.textContent,'1 / 3');
  assert.deepEqual(app.session.state,turn(fresh(),'R'));
});

test('Undo after R goes back to the first turn without winning. Undo after U prime restores the question',()=>{
  const {app,e,button,step,press}=firstTurn();
  button('R').onclick();step(400);e.undo.onclick();step(400);
  assert.ok(solved(app.session.state));assert.equal(app.session.won,false);
  assert.equal(e.count.textContent,0);assert.equal(app.session.expected,'R');
  for(const m of ['R','U',"U'"]){button(m).onclick();step(400)}
  e.primary.onclick();press('z');step(400);
  assert.equal(app.session.expected,"U'");assert.equal(e.action.textContent,'Indice');
  assert.deepEqual(app.session.state,turn(turn(fresh(),'R'),'U'));
});

test('Keyboard tutorial respects help, ignores repeat and fast double input, and supports Shift',()=>{
  const {app,e,press,step}=ui('#tutorial');
  e.help.onclick();press('ArrowRight');assert.equal(app.session.step,0);
  e.close.onclick();press('ArrowRight');e.primary.onclick();
  press('R',{repeat:true});step(500);assert.equal(app.session.step,2);
  press('r');step(100);press('u');step(270);
  assert.deepEqual(app.session.history,['R']);
  press('u');step(400);press('U',{shiftKey:true});step(400);press('R',{shiftKey:true});step(400);
  assert.ok(app.session.won);assert.equal(e.action.textContent,'Try Workshop');
});

test('Restart and mode switches both discard pending tutorial demonstrations and turns',()=>{
  for(const demo of [false,true])for(const restart of [false,true]){
    const {app,e,step,button,mode}=firstTurn();
    if(demo)e.primary.onclick();else button('R').onclick();
    step(70);
    if(restart)e.reset.onclick();else mode('free').onclick();
    step(2000);
    assert.deepEqual(app.session.state,fresh());
    assert.equal(e.count.textContent,0);assert.equal(e.primary.disabled,false);
    if(restart)assert.equal(app.session.step,0);
    else {assert.equal(e.clock.hidden,false);assert.equal(e.progress.hidden,true)}
  }
});

test('Projected arrows follow the selected quarter turn and disappear on hidden faces',()=>{
  const draw=new Function(src.engine+src.renderer+'\nreturn drawCube;')();
  function trace(move,yaw,pitch){
    const paths=[];
    const ctx=new Proxy({
      beginPath(){paths.push([])},
      moveTo(x,y){paths.at(-1).push([x,y])},
      lineTo(x,y){paths.at(-1).push([x,y])},
      createLinearGradient(){return {addColorStop(){}}},
      createRadialGradient(){return {addColorStop(){}}}
    },{get:(obj,key)=>obj[key]||(()=>{})});
    draw(ctx,390,300,fresh(),yaw,pitch,false,null,move);
    return paths.find(path=>path.length>10);
  }
  for(const face of ['R','U']){
    const cw=trace(face,-.62,.48),ccw=trace(inv(face),-.62,.48);
    assert.ok(cw&&ccw);
    // In screen coordinates, positive signed area is clockwise.
    const orientation=curve=>{
      const [[a,b],[c,d],[e,f]]=curve;
      return (c-a)*(f-b)-(d-b)*(e-a);
    };
    assert.ok(orientation(cw)>0&&orientation(ccw)<0);
    const end=cw.length-5;
    for(let i=0;i<=end;i++){
      const [x,y]=cw[i],[u,v]=ccw[end-i];
      assert.ok(Math.hypot(x-u,y-v)<1e-8);
    }
    assert.equal(trace(face,.62,-.48),undefined);
  }
});
