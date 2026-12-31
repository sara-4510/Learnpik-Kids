'use strict';

// Decode each offline voice bank only once, on first use.
const guideCache = new Map();
function loadGuide(bank="stars"){
  if(guideCache.has(bank))return guideCache.get(bank);
  const name=bank==="pip"?"pipGuide":bank==="stars"?"starGuide":"adventureGuide";
  const guideReady=new Promise((resolve,reject)=>{
    if(window[name]){resolve(window[name]);return}
    if(bank==='pip'){reject();return}
    const file=document.createElement('script');
    file.src='assets/'+bank+'/guide.js';
    file.onload=()=>resolve(window[name]);
    file.onerror=reject;
    document.head.appendChild(file);
  }).then(async({audio,cues})=>{
    const data=Uint8Array.from(atob(audio),c=>c.charCodeAt(0));
    const decoder=new OfflineAudioContext(1,1,24000);
    const buffer=await decoder.decodeAudioData(data.buffer);
    return {cues,buffer};
  }).catch(()=>{guideCache.delete(bank);return null});
  guideCache.set(bank,guideReady);
  return guideReady;
}

// Keep the game, its help and the mute button together when maximised.
function gameScreen(board, signal, explain) {
  const activity=board.closest('#activity'), bar=activity.querySelector('.gamebar');
  const expand=document.createElement('button'), mute=document.createElement('button');
  expand.className='screenToggle round';
  mute.className='gameSound round';
  bar.append(mute,expand);
  const master=document.querySelector('#sound');
  mute.onclick=()=>master.click();
  const syncSound=()=>{
    mute.hidden=!activity.classList.contains('immersive') && !board.querySelector('.pipIntro');
    mute.innerHTML=master.innerHTML;
    mute.title=master.title;
    mute.setAttribute('aria-label',master.title);
    mute.setAttribute('aria-pressed',master.getAttribute('aria-pressed'));
  };
  const fixed=board.matches('.bubbleBoard,.journey');
  let active=false, native=false;
  if(fixed)expand.hidden=true;
  const current=()=>document.fullscreenElement || document.webkitFullscreenElement;
  const exit=document.exitFullscreen || document.webkitExitFullscreen;
  const request=activity.requestFullscreen || activity.webkitRequestFullscreen;
  function render(on){
    active=on;
    activity.classList.toggle('immersive',on);
    mute.hidden=!on && !board.querySelector('.pipIntro');
    const label=on?'Exit full screen':'Full screen';
    expand.title=label;
    expand.setAttribute('aria-label',label);
    expand.setAttribute('aria-pressed',on);
    const path=on?'M9 3v6H3m12-6v6h6M9 21v-6H3m12 6v-6h6':'M9 3H3v6m12-6h6v6M3 15v6h6m6 0h6v-6';
    expand.innerHTML='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg><span>'+label+'</span>';
  }
  function sync(){
    if(current()===activity){native=true;render(true)}
    else if(native){native=false;render(fixed && !signal.aborted)}
  }
  function leave(){
    if(current()===activity && exit)Promise.resolve(exit.call(document)).catch(sync);
    native=false;render(fixed && !signal.aborted);
  }
  expand.onclick=async()=>{
    if(active){leave();return}
    explain();
    render(true);
    if(request && exit){
      try {await request.call(activity);sync()}
      catch { /* Keep the page-sized view on phones and in embedded browsers. */ }
    }
  };
  document.addEventListener('fullscreenchange',sync,{signal});
  document.addEventListener('webkitfullscreenchange',sync,{signal});
  document.addEventListener('keydown',e=>{
    if(!fixed && active && e.key==='Escape' && !document.querySelector('dialog[open]'))leave();
  },{signal});
  signal.addEventListener('abort',()=>{leave();expand.remove();mute.remove()},{once:true});
  render(fixed);syncSound();
  if(fixed){
    const enter=()=>{
      if(!current() && request && exit && navigator.userActivation?.isActive){
        try{Promise.resolve(request.call(activity)).then(sync,()=>{})}catch{}
      }
    };
    enter();
    board.addEventListener('click',e=>{if(e.target.closest('.startTrip'))enter()},{signal});
  }
  return syncSound;
}

// Shared controls, voice, effects and cleanup for all six adventures.
function createPlayKit(board,host,explain,bank="stars"){
  board.classList.add('flightBoard');
  const root = sel => board.querySelector(sel);
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const timers = new Set();
  const controller = new AbortController();
  const syncSound=host.journey?()=>{}:gameScreen(board,controller.signal,explain);
  let ctx,bus;
  let utterance, voiceGain, revision=0;
  loadGuide(bank);
  const later = (fn, ms) => {
    const timer = setTimeout(() => {
      timers.delete(timer);
      if(!controller.signal.aborted) fn();
    }, ms);
    timers.add(timer);
    return timer;
  };
  // Play short effects in the same context as the voice.
  function unlock() {
    if (!host.enabled() || !window.AudioContext) return;
    try {
      if(!ctx) {
        ctx = new AudioContext();
        bus = ctx.createGain();
        bus.gain.value = .68;
        bus.connect(ctx.destination);
      }
      if(ctx.state==='suspended') ctx.resume().catch(()=>{});
    } catch { /* The visual feedback works without a speaker. */ }
  }
  function tone(from,to,seconds,volume,delay=0,wave='sine'){
    if(!host.enabled()||!bus)return;
    const o=ctx.createOscillator(), gain=ctx.createGain(), t=ctx.currentTime+delay;
    o.type=wave;
    o.frequency.setValueAtTime(from,t);
    o.frequency.exponentialRampToValueAtTime(to,t+seconds*.84);
    gain.gain.setValueAtTime(.0001,t);
    gain.gain.linearRampToValueAtTime(volume,t+.012);
    gain.gain.exponentialRampToValueAtTime(.0001,t+seconds);
    o.connect(gain).connect(bus);o.start(t);o.stop(t+seconds+.02);
  }
  function effect(kind,n=0){
    if(!host.enabled())return;
    unlock();
    if(kind==='pick'){
      const pitch=420+39*n;
      tone(pitch*.55,pitch*1.6,.195,.27);
      tone(pitch*2.1,pitch*2.12,.3,.075,.052);
      tone(pitch*3.9,pitch*4,.24,.023,.09);
    } else if(kind==='undo'){
      tone(690,275,.22,.19);tone(360,170,.15,.075,.08);
    } else if(kind==='prompt'){
      tone(340,185,.22,.13);tone(250,400,.18,.10,.14);
    } else if(kind==='tick'){
      tone(410,430,.14,.19,0,'triangle');tone(820,865,.12,.05);
    } else if(kind==='ready'){
      tone(1090,1093,.65,.095);tone(2201,2208,.38,.045,.05);
    } else if(kind==='win'){
      for(let j=0;j<16;j++){
        const f=880+Math.random()*1150;
        tone(f,f*1.12,.3,.04,Math.random()*.72);
      }
    }
  }
  function quiet(){
    ++revision;
    if(!utterance)return;
    voiceGain.gain.setTargetAtTime(0,ctx.currentTime,.008);
    utterance.stop(ctx.currentTime+.035);
    utterance=null;
  }
  // Only the newest response can play, including during the first audio decode.
  function say(key,delay=0,followUp){
    quiet();
    if(!host.enabled() || document.hidden || document.querySelector('dialog[open]'))return;
    unlock();
    if(!bus)return;
    const turn=revision;
    // Keep the original expressive clips when the optional Pip pack is installed.
    const original=bank==='pip' && /^(letter[ABMST]|case|last|oops)$/.test(key);
    const clip=original?key.replace(/^letter/,''):key;
    const selected=original?'adventures':bank;
    loadGuide(selected).then(guide=>{
      if(!guide || turn!==revision || controller.signal.aborted)return;
      const [offset,length]=guide.cues[clip];
      const source=ctx.createBufferSource();
      source.buffer=guide.buffer;
      // Keep a childlike register across both offline voice banks.
      source.playbackRate.value=selected==='pip'?pipRate:kidVoiceRate;
      const gain=ctx.createGain();
      gain.gain.value=1.13;
      source.connect(gain).connect(bus);
      utterance=source;voiceGain=gain;
      source.onended=()=>{
        source.disconnect();gain.disconnect();
        if(utterance===source)utterance=null;
      };
      source.start(ctx.currentTime+delay/1000,offset,length);
      if(followUp)later(()=>{if(turn===revision)say(followUp)},delay+1000*length/source.playbackRate.value+120);
    });
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()},{signal:controller.signal});
  document.querySelector('#helpGame').addEventListener('click',quiet,{signal:controller.signal});
  document.querySelector('#parents').addEventListener('click',quiet,{signal:controller.signal});
  function soundChanged(){
    syncSound();
    if(bus)bus.gain.setTargetAtTime(host.enabled() ? .68 : 0,ctx.currentTime,.01);
    if(!host.enabled())quiet();
    const read=root('.sayGoal');
    if(read)read.hidden=!host.enabled();
  }
  function burst(x,y,many=false){
    if(!motion)return;
    const area=root('.cosmos');
    const n=many?32:12;
    for(let i=0;i<n;i++){
      const dot=document.createElement('i'), a=2*Math.PI*i/n;
      const distance=(many?125:33)*(1+Math.random());
      dot.className='burst';
      dot.style.cssText=`left:${x}px;top:${y}px;background:${['#fdfbb8','#ffb938','#ff91c6','#81fded','#fff'][i%5]}`;
      area.appendChild(dot);
      const dx=distance*Math.cos(a), dy=distance*Math.sin(a);
      const animation=dot.animate([
        {transform:'scale(.35)',opacity:.8},
        {transform:`translate(${dx*.7}px,${dy*.7}px) scale(1.3) rotate(80deg)`,opacity:1,offset:.42},
        {transform:`translate(${dx}px,${dy+(many?110:18)}px) scale(.1) rotate(220deg)`,opacity:0}
      ],{duration:(many?850:470)+Math.random()*170,easing:'ease-out'});
      animation.onfinish=()=>dot.remove();
    }
  }
  function dispose(){
    quiet();
    controller.abort();
    for(const t of timers)clearTimeout(t);
    if(ctx && ctx.state!=='closed')ctx.close().catch(()=>{});
  }
  return {root,motion,later,unlock,tone,effect,say,quiet,burst,soundChanged,dispose};
}

function mountCountingStars(board, host) {
  const missions = [3, 4, 5, 7, 10];
  if(host.stage)missions.push(...missions.splice(0,host.stage%4+1));
  const targets=missions.map(n=>n+2);
  const picked=[];
  let level=0,phase='playing',drag=null;
  const {root,motion,later,unlock,effect,say,burst,soundChanged,dispose}=createPlayKit(board,host,()=>{
    if(phase==='playing' && !picked.length)explain();
  });
  const rocketIcon = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" stroke="none" fill-rule="evenodd" d="M22 2Q13 1 8 9L4 10 1 14l6-.5 3.5 3.5L10 23l4-3 1-4Q23 11 22 2ZM17 7a2.1 2.1 0 1 1-4 1 2.1 2.1 0 0 1 4-1Z"/><path d="m6 17-3 3"/></svg>';
  const undoIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4v7h7M4 11a8.5 8.5 0 1 1 2.1 7.4"/></svg>';
  function hint(){
    const diff=missions[level]-picked.length;
    if(diff===0)return 'ready';
    if(diff<0)return 'back'+(-diff);
    if(!picked.length)return 'goal'+missions[level];
    return diff===1?'more1':'more';
  }
  function explain(){
    say('goal'+missions[level],0,picked.length?hint():undefined);
  }
  function starsLayout(n){
    const rows=n===5?[3,2]:n===6?[3,3]:n===7?[3,4]:n===9?[3,3,3]:[4,4,4];
    let html='',id=0;
    rows.forEach((cols,r)=>{
      for(let c=0;c<cols;c++){
        const x=cols===2?32+c*36:cols===3?15+c*35:11+c*26;
        const y=rows.length===2?(r===0?23:75)+(c%2===1?-6:4):15+r*35+(c%2===0?2:-2);
        html+=`<button type="button" class="spark" data-id="${id}" aria-label="Star ${id+1}" aria-pressed="false"
          style="--x:${x}%;--y:${y}%;--tilt:${(id*13)%23-11}deg;--phase:${-id*.45}s">
          <img draggable="false" alt="" src="assets/stars/spark.svg"><span></span>
        </button>`;
        id++;
      }
    });
    return html;
  }
  function mission(){
    const target=missions[level];
    phase='playing';picked.length=0;
    board.innerHTML=`
      <div class="cosmos">
        <div class="task"><h2>Collect <em>${target}</em> stars!</h2>
          <button class="sayGoal round" aria-label="Hear the mission">${icon('volume')}</button></div>
        <div class="instruction" role="status">Tap the stars or drag them to the rocket.</div>
        <div class="ship" aria-hidden="true">
          <div class="exhaust"></div>
          <img src="assets/stars/rocket.webp" draggable="false" alt="">
        </div>
        <div class="sparkField ${target>5?'dense':''}">${starsLayout(targets[level])}</div>
        <div class="blastCount" aria-live="assertive"></div>
      </div>
      <div class="console">
        <button class="takeBack" aria-label="Undo" disabled>${undoIcon}<span>Undo</span></button>
        <div class="fuel">
          <div class="tankLabel"><span>Star fuel</span><b aria-live="polite" id="fuelText">0 / ${target}</b></div>
          <div class="tank">${'<i></i>'.repeat(target)}</div>
        </div>
        <button class="launchBtn">${rocketIcon}Launch!</button>
      </div>`;
    root('.sayGoal').onclick=explain;
    root('.takeBack').onclick=()=>{if(picked.length)toggle(picked.at(-1))};
    root('.launchBtn').onclick=launch;
    root('.sparkField').querySelectorAll('button').forEach(button=>{
      button.onclick=()=>{if(!button.justDragged)toggle(button)};
      button.onpointerdown=beginDrag;
      button.onpointermove=moveDrag;
      button.onpointerup=drop;
      button.onpointercancel=cancelDrag;
      button.onlostpointercapture=cancelDrag;
    });
    soundChanged();
    if(level || navigator.userActivation?.isActive)say('goal'+target,130);
  }
  function beginDrag(e){
    if(phase!=='playing'||drag||e.button!==0||picked.includes(e.currentTarget))return;
    unlock();
    const b=e.currentTarget;
    drag={button:b,id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};
    b.setPointerCapture(e.pointerId);
  }
  function moveDrag(e){
    if(!drag||drag.id!==e.pointerId)return;
    const x=e.clientX-drag.x,y=e.clientY-drag.y;
    if(!drag.moved && Math.hypot(x,y)<9)return;
    drag.moved=true;
    drag.button.classList.add('dragging');
    drag.button.style.transform=`translate(${x}px, ${y}px)`;
    root('.ship').classList.add('calling');
  }
  function cancelDrag(e){
    if(!drag||(e&&drag.id!==e.pointerId))return;
    drag.button.style.transform='';
    drag.button.classList.remove('dragging');
    root('.ship')?.classList.remove('calling');
    drag=null;
  }
  function drop(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {button,moved}=drag;
    const box=root('.ship').getBoundingClientRect();
    const onShip=e.clientX>box.left-26 && e.clientX<box.right+26 && e.clientY>box.top-24 && e.clientY<box.bottom+24;
    const prev=button.getBoundingClientRect();
    cancelDrag();
    if(moved){
      button.justDragged=true;
      later(()=>button.justDragged=false,100);
      if(onShip) toggle(button,prev);
      else {
        effect('prompt');
        say('tap',100);
        root('.instruction').textContent='Drop it on the rocket, or just tap it!';
      }
    }
  }
  function flight(start){
    const rocket=root('.ship'), end=rocket.getBoundingClientRect(), field=root('.cosmos'), area=field.getBoundingClientRect();
    const x=end.left+end.width/2-area.left, y=end.top+end.height*.54-area.top;
    if(!motion)return;
    const img=document.createElement('img');
    img.src='assets/stars/spark.svg';img.alt='';img.className='shooting';
    const left=start.left-area.left,top=start.top-area.top;
    img.style.cssText=`left:${left}px;top:${top}px;width:${start.width}px`;
    field.appendChild(img);
    const dx=x-left-start.width/2,dy=y-top-start.height/2;
    const travel=img.animate([
      {transform:'scale(1)'},
      {transform:`translate(${dx*.55}px,${dy*.5-36}px) scale(.86) rotate(-20deg)`},
      {transform:`translate(${dx}px,${dy}px) scale(.13) rotate(45deg)`}
    ],{duration:360,easing:'ease-in'});
    travel.onfinish=()=>{
      img.remove();
      if(!field.isConnected||phase!=='playing')return;
      burst(x,y);
      rocket.animate([{scale:'1'},{scale:'1.08'},{scale:'1'}],{duration:280});
    };
  }
  function toggle(b,from){
    if(phase!=='playing'||!b)return;
    const index=picked.indexOf(b), adding=index<0;
    if(adding){
      flight(from||b.getBoundingClientRect());picked.push(b);
    }else{
      picked.splice(index,1);
    }
    b.setAttribute('aria-pressed',String(adding));
    b.querySelector('span').textContent='';
    picked.forEach((star,i)=>star.querySelector('span').textContent=i+1);
    const n=picked.length,t=missions[level];
    effect(adding?'pick':'undo',n);
    say(String(n),0,n>=t?hint():undefined);
    root('#fuelText').textContent=`${n} / ${t}`;
    root('.tank').querySelectorAll('i').forEach((bar,i)=>bar.classList.toggle('full',i<n));
    root('.takeBack').disabled=!n;
    root('.console').classList.toggle('ready',n===t);
    root('.console').classList.toggle('over',n>t);
    root('.instruction').textContent=n===t?'Ready! Press Launch!':n>t?`Take back ${n-t} ${n-t===1?'star':'stars'}.`:
      n?`${t-n} more ${t-n===1?'star':'stars'} to go!`:'Tap the stars or drag them to the rocket.';
    if(n===t)later(()=>{if(phase==='playing'&&picked.length===t)effect('ready')},280);
  }
  function launch(){
    if(phase!=='playing')return;
    const diff=missions[level]-picked.length;
    if(diff!==0){
      effect('prompt');
      const msg=`${diff>0?'Collect':'Take back'} ${Math.abs(diff)} ${diff>0?'more ':''}${Math.abs(diff)===1?'star':'stars'}.`;
      root('.instruction').textContent=msg;say(hint(),100);
      if(motion)root('.fuel').animate([{translate:'0'},{translate:'-6px'},{translate:'6px'},{translate:'0'}],{duration:280});
      return;
    }
    phase='flying';cancelDrag();say('countdown');
    host.onWin();
    const space=root('.cosmos');
    space.classList.add('launching');
    board.querySelectorAll('button').forEach(btn=>btn.disabled=true);
    [3,2,1].forEach((n,i)=>later(()=>{
      root('.blastCount').textContent=n;
      effect('tick');
    },[0,700,1230][i]));
    later(()=>{
      root('.blastCount').textContent='Blast off!';
      space.classList.add('flying');
      effect('ready');
      say('blast');
      const box=space.getBoundingClientRect();
      burst(box.width*.22,box.height*.81,true);
    },2010);
    later(()=>complete(space),3440);
  }
  function complete(){
    phase='complete';
    if(++level===5)host.finish();
    else {mission();host.ready()}
  }
  mission();
  return {soundChanged,dispose};
}
