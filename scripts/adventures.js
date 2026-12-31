'use strict';

// Small illustrations use the same SVG shapes for matching, moving and scoring.
const adventureArt = {
  carrot:`<svg viewBox="0 0 62 110" aria-hidden="true">
    <path fill="#2c9e38" stroke="#228330" stroke-width="2" d="M31 44C-15 10 25 3 29 32C15-4 50-6 34 30C51 1 71 26 31 44Z"/>
    <path fill="#ff9227" stroke="#e06518" stroke-width="3" d="M9 46Q7 32 31 32Q56 32 53 48Q46 87 31 104Q16 91 9 46"/>
    <path fill="#ff6722" d="M43 35Q45 72 30 102Q43 96 53 48Q55 39 43 35"/>
    <path d="M17 48Q16 40 28 39" fill="none" stroke="#ffd585" stroke-width="5" stroke-linecap="round"/>
    <path d="M13 58l10 1m27-11-9 2m-22 23 10 1m11 9-7 1" stroke="#e26518" stroke-width="3" stroke-linecap="round"/>
  </svg>`,
  CAT:'<path fill="#ffb43c" d="M11 54L8 6l30 18q14-4 24 0L92 6l-4 48C105 111-5 111 11 54Z"/><path d="M16 18l12 10-10 6m66-16L72 28l10 6" fill="#ff9076"/><path d="M34 68q9 11 16 0 7 11 16 0M50 62v6M10 63l16 2M8 74l18-3m64-8-16 2m18 9-18-3" stroke="#693a28" stroke-width="3" fill="none"/><path d="M44 59h12l-6 7" fill="#693a28"/><circle cx="33" cy="50" r="5"/><circle cx="67" cy="50" r="5"/>',
  SUN:'<path d="M50 6v88M6 50h88M19 19l62 62m0-62L19 81" stroke="#ff9e1c" stroke-width="10" stroke-linecap="round"/><circle cx="50" cy="50" r="33" fill="#ffdd20"/><circle cx="38" cy="46" r="4"/><circle cx="62" cy="46" r="4"/><path d="M41 56q9 11 18 0" fill="none" stroke="#5a3433" stroke-width="4" stroke-linecap="round"/>',
  HAT:'<ellipse cx="50" cy="71" rx="48" ry="15" fill="#af4e27"/><ellipse cx="50" cy="67" rx="48" ry="15" fill="#ffba42"/><path d="M17 64l5-33Q25 14 42 20q8 4 16 0 17-6 20 11l5 33q-32 15-66 0" fill="#f69f28"/><path d="M17 64l2-13q30 11 62 0l2 13q-33 12-66 0" fill="#ed4846"/><circle cx="69" cy="60" r="7" fill="#fff2a4"/>',
  FISH:'<path d="M56 55L94 23Q89 49 95 81Z" fill="#ff753a"/><path d="M27 40Q29 7 61 12L51 44" fill="#1894ed"/><ellipse cx="42" cy="54" rx="38" ry="28" fill="#ffaf2b"/><path d="M34 27q18 27 0 54m20-52q18 23 1 50" stroke="white" stroke-width="8" fill="none"/><circle cx="21" cy="49" r="5"/><path d="M48 57q16 0 12 18Q47 71 48 57" fill="#028cdc"/>',
  STAR:'<g fill="#ffcf18" stroke="#ff9219" stroke-width="3">'+polygons.star+'</g>'
};

function mountAdventure(board,host){
  const {friend,world}=host.game;
  const kit=createPlayKit(board,host,()=>readMission(),'adventures');
  const {root,later,motion,say,effect,tone,unlock,burst,quiet}=kit;
  const all=sel=>Array.from(board.querySelectorAll(sel));
  const art=file=>'assets/adventures/'+file+'.webp';
  board.classList.add('adventureBoard');
  board.dataset.world=world;
  board.style.setProperty('--landscape',`url("${new URL(art(world),document.baseURI).href}")`);
  let round=0, version=0, won=false, prompt, hint, drag;
  // Round-specific callbacks are discarded on retry and navigation.
  function wait(fn,ms){
    const token=version;
    later(()=>{if(token===version)fn()},ms);
  }
  function readMission(){if(!won && prompt)say(prompt)}
  function tell(text){root('.adStatus').textContent=text}
  function paintMeter(n,max){
    const meter=root('.adMeter');
    meter.setAttribute('aria-label',`${n} of ${max}`);
    meter.innerHTML=Array.from({length:max},(_,i)=>`<i class="${i<n?'lit':''}"></i>`).join('');
  }
  function flag(button,style='clue'){
    if(!button)return;
    button.classList.add(style);
    wait(()=>button.classList.remove(style),style==='clue'?1900:450);
  }
  function retry(button,text,key='oops'){
    if(won)return;
    flag(button,'wobble');tell(text);effect('prompt');say(key,90);
  }
  function sparkle(target,many=false){
    const area=root('.cosmos').getBoundingClientRect(),box=target.getBoundingClientRect();
    burst(box.left+box.width/2-area.left,box.top+box.height/2-area.top,many);
  }
  function positive(button,n){
    quiet();sparkle(button);effect('pick',n);
    if(motion)root('.buddy').animate([{scale:1},{scale:1.09,rotate:'-6deg'},{scale:1}],{duration:460});
  }
  function win(title,line,voice,first){
    if(won)return;
    won=true;endDrag();host.onWin();effect('win');
    const last=round===4;
    const cheer=last?'done':voice;
    if(first)say(first,40,cheer);else say(cheer,110);
    const stage=root('.adPlay');
    stage.inert=true;
    root('.adBar').querySelectorAll('button').forEach(b=>b.disabled=true);
    root('.sayGoal').disabled=true;
    sparkle(stage,true);
    wait(()=>{
      if(++round===5)host.finish();
      else {play();host.ready()}
    },motion?1050:450);
  }
  function render(title,instructions,key,contents,action='Hint'){
    prompt=key;
    board.innerHTML=`
      <div class="cosmos adScene">
        <div class="adTitle"><h2>${title}</h2><button class="sayGoal round" aria-label="Hear the mission">${icon('volume')}</button></div>
        <div class="adPlay">
          <div class="adFriend"><img class="buddy" draggable="false" src="${art(friend)}" alt=""></div>
          <div class="adPuzzle">${contents}</div>
        </div>
      </div>
      <div class="adBar">
        <button class="adReset round" title="Restart this mission" aria-label="Restart this mission"><svg class="ic" viewBox="0 0 24 24"><path d="M3 4v7h7M4 11a8.5 8.5 0 1 1 2.1 7.4"/></svg></button>
        <div class="adReadout"><div class="adStatus" role="status">${instructions}</div><div class="adMeter" role="img"></div></div>
        <button class="adHint">${icon(action==='Hint'?'sun':'play')}<span>${action}</span></button>
      </div>`;
    root('.adReset').onclick=play;
    root('.sayGoal').onclick=readMission;
    root('.adHint').onclick=()=>{if(!won)hint()};
    kit.soundChanged();
    if(round || navigator.userActivation?.isActive)say(key,120);
  }

  // Every drag also has a button-only alternative for keyboard and touch.
  function endDrag(){
    if(!drag)return;
    const {button}=drag;
    button.classList.remove('beingMoved');
    button.style.transform='';
    drag=null;
  }
  function movable(button,click,drop){
    button.onclick=e=>{if(!won && (!e.detail || !button.dropped))click()};
    button.onpointerdown=e=>{
      if(e.button!==0||drag||won)return;
      unlock();button.dropped=false;
      drag={button,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
      button.setPointerCapture(e.pointerId);
    };
    button.onpointermove=e=>{
      if(drag?.id!==e.pointerId)return;
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
      if(!drag.moved && Math.hypot(dx,dy)<8)return;
      drag.moved=true;button.classList.add('beingMoved');
      button.style.transform=`translate(${dx}px,${dy}px) scale(1.08)`;
    };
    button.onpointerup=e=>{
      if(drag?.id!==e.pointerId)return;
      const moved=drag.moved;
      endDrag();
      if(!moved||won)return;
      button.dropped=true;
      const dest=document.elementsFromPoint(e.clientX,e.clientY).find(node=>node.hasAttribute('data-drop'));
      drop(dest);
    };
    button.onlostpointercapture=button.onpointercancel=e=>{if(drag?.id===e.pointerId)endDrag()};
  }
  function moveTo(from,to){
    if(!motion)return;
    const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
    to.animate([{transform:`translate(${a.left+a.width/2-b.left-b.width/2}px,${a.top+a.height/2-b.top-b.height/2}px) scale(.85)`},{transform:'none'}],{duration:320,easing:'ease-out'});
  }
  function carrots(){
    const total=Math.min(7,2+round+Math.floor(host.stage/2)+(round===4?1:0));
    const a=Math.max(1,total-4)+((round+host.stage)% (Math.min(4,total-1)-Math.max(1,total-4)+1)),b=total-a;
    const row=n=>`<div class="plot">${Array.from({length:n},(_,i)=>`<button class="veg" aria-label="Pick carrot ${i+1}">${adventureArt.carrot}</button>`).join('')}</div>`;
    let n=0;
    render(`${a} + ${b} = <strong>?</strong>`,'Pick the carrots for Bunny.','sum',
      `<div class="beds">${row(a)}<span>+</span>${row(b)}</div>
       <div class="basket" data-drop="basket"><div></div><b>${a} + ${b}</b></div>
       <div class="totals" hidden>${shuffle([total,total+1,total-1]).map(t=>`<button>${t}</button>`).join('')}</div>`);
    const pile=root('.basket div'),basket=root('.basket');
    paintMeter(0,total);
    hint=()=>{
      if(n<total){flag(root('.veg:enabled'));tell('Tap each carrot or drag it into the basket.');say('sum')}
      else{tell(`${a} plus ${b} makes ${total}.`);say('addHelp',0,String(total));flag(all('.totals button').find(el=>+el.textContent===total))}
    };
    all('.veg').forEach((v,i)=>{
      v.setAttribute('aria-label','Pick carrot '+(i+1));
      const pick=()=>{
        if(v.disabled || won)return;
        positive(v,++n);paintMeter(n,total);
        pile.insertAdjacentHTML('beforeend',adventureArt.carrot);
        moveTo(v,pile.lastElementChild);v.disabled=true;
        say(String(n),0,n===total?'total':undefined);
        tell(n===total?'How many carrots altogether?':`${n} in the basket. Keep picking!`);
        if(n===total){
          prompt='total';
          root('.beds').hidden=true;root('.totals').hidden=false;
          root('.adPuzzle').classList.add('allPicked');
          basket.querySelector('b').textContent='How many?';
        }
      };
      movable(v,pick,dest=>dest===basket?pick():retry(v,'Drop it in the basket or tap it.'));
    });
    all('.totals button').forEach(button=>button.onclick=()=>{
      if(+button.textContent!==total){retry(button,'Count the carrots in the basket.','addHelp');return}
      positive(button,total);root('.adTitle strong').textContent=total;
      basket.classList.add('served');
      win('Yum!',`${a} + ${b} = ${total} carrots!`,'feed');
    });
  }

  function treasures(){
    const shapes=host.stage?shuffle(Object.keys(polygons).filter(k=>k!=='rectangle')).slice(0,Math.min(4,2+round+Math.floor(host.stage/2))):[['circle','triangle'],['heart','square','circle'],['triangle','square','star'],['hexagon','circle','triangle','heart'],['square','star','hexagon','heart']][round];
    const colour={circle:'#ff6e55',square:'#25bbec',triangle:'#39d78f',star:'#ffc41e',heart:'#fa5197',hexagon:'#ac68ff'};
    const holes=shuffle(shapes),tiles=shuffle(shapes);
    if(holes.every((v,i)=>v===tiles[i]))tiles.push(tiles.shift());
    const piece=s=>`<button class="gem" data-gem="${s}" aria-label="${s}" aria-pressed="false" style="--gem:${colour[s]}">${shape(s)}</button>`;
    let selected,found=0;
    render('Match the shapes','Drag a gem or tap a gem and its shadow.','fit',
      `<div class="shadowRow">${holes.map(s=>`<button class="mould" data-drop="${s}" aria-label="${s} shadow">${shape(s)}</button>`).join('')}</div><div class="gemRow">${tiles.map(piece).join('')}</div>`);
    paintMeter(0,shapes.length);
    function select(gem){
      if(selected)selected.setAttribute('aria-pressed','false');
      selected=gem;gem.setAttribute('aria-pressed','true');effect('tick');
      tell(`Find the ${gem.dataset.gem} shadow.`);
    }
    function match(gem,hole){
      if(won||gem.disabled)return;
      if(!hole || hole.dataset.drop!==gem.dataset.gem||hole.disabled){
        select(gem);retry(hole||gem,'Look for the same shape.','fitHelp');return
      }
      if(selected)selected.setAttribute('aria-pressed','false');
      selected=null;
      positive(hole,++found);paintMeter(found,shapes.length);
      hole.classList.add('placed');hole.style.setProperty('--gem',gem.style.getPropertyValue('--gem'));
      moveTo(gem,hole.firstElementChild);
      gem.disabled=hole.disabled=true;
      if(found===shapes.length)win('A perfect fit!',`All ${found} treasures matched.`,'perfect',gem.dataset.gem);
      else{say(gem.dataset.gem);tell('Find the next match!')}
    }
    all('.gem').forEach(g=>movable(g,()=>select(g),hole=>match(g,hole)));
    all('.mould').forEach(h=>h.onclick=()=>selected?match(selected,h):retry(h,'Choose a colourful gem first.','fit'));
    hint=()=>{
      const gem=selected||root('.gem:enabled');
      select(gem);flag(root(`[data-drop="${gem.dataset.gem}"]`));say('fitHelp');
    };
  }

  function spelling(){
    const word=['CAT','SUN','HAT','FISH','STAR'][(round+host.stage)%5];
    let n=0;
    const letters=shuffle([...word,...(round>1||host.stage>1?[choose(['P','B','L'])]:[])]);
    if(letters.join('').startsWith(word))letters.push(letters.shift());
    render('Spell the word','Tap the letters in order.',word,
      `<div class="wordTray"><div class="wordSlots">${[...word].map((l,i)=>`<div data-drop="${i}" class="wordSlot"></div>`).join('')}</div>
      <div class="letterRow">${letters.map(l=>`<button class="woodLetter">${l}</button>`).join('')}</div></div>`);
    root('.adFriend').insertAdjacentHTML('beforeend',`<div class="pictureClue"><svg viewBox="0 0 100 100" role="img" aria-label="${word.toLowerCase()}">${adventureArt[word]}</svg></div>`);
    paintMeter(0,word.length);
    const slots=all('.wordSlot'),keys=all('.woodLetter');
    hint=()=>{say(word);flag(keys.find(k=>k.textContent===word[n]));tell(`${word.toLowerCase()} • Look for ${word[n]}.`)};
    slots[0].classList.add('waiting');
    keys.forEach(k=>{
      function write(dest){
        if(k.disabled||won)return;
        if(dest!==slots[n]){retry(k,'Use the glowing space first.','next');return}
        if(k.textContent!==word[n]){retry(k,'Listen again and try another letter.',word);return}
        dest.textContent=k.textContent;dest.className='wordSlot written';
        moveTo(k,dest);
        k.disabled=true;positive(k,++n);paintMeter(n,word.length);
        if(n===word.length)win('You spelled it!',word,'word');
        else{slots[n].classList.add('waiting');tell('Which letter comes next?')}
      }
      movable(k,()=>write(slots[n]),write);
    });
  }

  function echo(){
    const size=Math.min(6,[2,3,3,4,5][round]+Math.floor(host.stage/2)),sequence=[];
    while(sequence.length<size)sequence.push(choose([0,1,2,3].filter(i=>i!==sequence.at(-1))));
    render('Follow the lights','Watch the fireflies light up.','watch',
      `<div class="bugGrid">${['#ffcb20','#5dedff','#ff83bd','#b0f540'].map((c,i)=>`<button class="fly" style="--light:${c}" aria-label="Firefly ${i+1}"><img src="${art('firefly')}" alt=""><b>${i+1}</b></button>`).join('')}</div>`,'Replay');
    let n=0,showing=false;
    const flies=all('.fly'),replay=root('.adHint');
    function flash(i,time){
      const f=flies[i];f.classList.add('shining');
      unlock();const hz=[389,525,747,925][i];tone(hz*.68,hz*1.3,.22,.23);tone(hz*1.32,hz*1.39,.32,.12,.09);
      wait(()=>f.classList.remove('shining'),time);
    }
    function show(again){
      if(showing||won)return;
      showing=true;n=0;paintMeter(0,size);prompt='watch';
      replay.disabled=true;flies.forEach(f=>{f.disabled=true;f.classList.remove('shining')});
      tell(again?'Watch again. You can do it!':'Watch the fireflies light up.');
      if(again)say('again');
      const start=again?1120:940;
      sequence.forEach((value,i)=>wait(()=>flash(value,580),start+i*820));
      wait(()=>{
        showing=false;replay.disabled=false;flies.forEach(f=>f.disabled=false);
        prompt='copy';tell('Your turn! Tap the same pattern.');say('copy');
      },start+size*820);
    }
    flies.forEach((f,i)=>f.onclick=()=>{
      if(showing||won)return;
      if(sequence[n]!==i){flag(f,'wobble');effect('prompt');show(true);return}
      quiet();flash(i,310);sparkle(f);paintMeter(++n,size);
      if(n===size)win('Amazing memory!',`You remembered ${size} lights in order!`,'memory');
      else tell(`${n} of ${size} lights. Keep going!`);
    });
    hint=()=>show(true);
    show(false);
  }

  function play(){
    version++;endDrag();quiet();won=false;
    ({garden:carrots,cove:treasures,jungle:spelling,night:echo})[world]();
  }
  play();
  return {dispose:kit.dispose,soundChanged:kit.soundChanged};
}
