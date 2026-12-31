'use strict';

// Keep the original first five letters. The last stop includes a short review.
const bubbleLevels=['ABMST','CDEFG','HIJKL','NOPQR','UVWXY','ZBQPG'];
const clockIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="8.5"/><path d="M10 2h4m-2 0v3m6 2 1.5-1.5M12 9v5l3 1.5"/></svg>';
const mapIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="m2 6 7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15"/></svg>';
const lockIcon='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="10" width="16" height="12" rx="3" fill="currentColor"/><path d="M7 10V7a5 5 0 0 1 10 0v3" stroke-width="3"/><path d="M12 15v2" stroke="#7687ac" stroke-width="3"/></svg>';
function showTime(seconds){
  return [Math.floor(seconds/60),seconds%60].map(n=>String(n).padStart(2,'0')).join(':');
}

function mountBubbleABC(board,host){
  board.classList.add('bubbleBoard');
  const packedVoice=!!window.pipGuide;
  const kit=createPlayKit(board,host,read,packedVoice?'pip':'adventures');
  const {root,quiet,say,soundChanged,burst,effect,tone,later,motion}=kit;
  const turtle=buddyPicture(host.game.friend);
  const times=host.times;
  const controller=new AbortController();
  board.classList.add('adventureBoard','bubbleBoard');
  board.dataset.world='ocean';
  board.style.setProperty('--landscape',`url("${new URL('assets/adventures/ocean.webp',document.baseURI).href}")`);
  let level=0,mission=0,phase,elapsed=0,runningSince=null,ticker,transition;
  let missionStart=0,durations=[],earned=0,narration='';
  let transitionAt=0,remaining=0,nextScreen=null;
  const paused=()=>document.hidden||!!document.querySelector('dialog[open]');
  const seconds=()=>Math.floor((elapsed+(runningSince===null?0:performance.now()-runningSince))/1000);
  function tick(){
    const output=root('time');
    if(output)output.textContent=showTime(seconds());
  }
  function stopClock(){
    if(runningSince!==null)elapsed+=performance.now()-runningSince;
    runningSince=null;
    clearInterval(ticker);
  }
  function pause(){
    stopClock();
    quiet();
    speech?.cancel();
    if(transition!=null){
      remaining=Math.max(0,transitionAt-performance.now());
      clearTimeout(transition);
      transition=null;
    }
  }
  function resume(){
    if(paused())return;
    if(phase==='playing'&&runningSince===null){
      runningSince=performance.now();
      tick();
      ticker=setInterval(tick,250);
    }
    if(nextScreen&&transition==null){
      transitionAt=performance.now()+remaining;
      transition=setTimeout(()=>{
        const next=nextScreen;
        transition=null;
        nextScreen=null;
        next();
      },remaining);
    }
  }
  function advance(fn,delay){
    remaining=delay;
    nextScreen=fn;
    resume();
  }
  function clearScreen(){
    pause();
    cancelAnimationFrame(swimFrame);
    mapObserver?.disconnect();
    nextScreen=null;
    board.replaceChildren();
  }
  document.addEventListener('visibilitychange',()=>paused()?pause():resume(),{signal:controller.signal});
  function read(){
    if(paused()||!host.enabled())return;
    speech?.cancel();
    if(packedVoice){
      if(phase==='reward')say('win'+(level+1),0,'score'+earned);
      else if(phase==='playing')say('letter'+bubbleLevels[level][mission]);
      else say(narration);
      return;
    }
    if(['story','reward','map'].includes(phase)){
      quiet();
      speak(narration);
      return;
    }
    if(phase!=='playing')return;
    const letter=bubbleLevels[level][mission];
    if(bubbleLevels[0].includes(letter))say(letter);
    else if(englishVoice()){
      quiet();
      speak('Pop the bubbles with the letter '+letter+'.');
    }else say('case');
  }
  function sparkle(target,many=false){
    const area=root('.cosmos').getBoundingClientRect(),box=target.getBoundingClientRect();
    burst(box.left+box.width/2-area.left,box.top+box.height/2-area.top,many);
  }
  function begin(index){
    if(!Number.isInteger(index)||index<0||index>times.length||index>=bubbleLevels.length)return;
    clearScreen();
    level=index;
    mission=0;
    elapsed=0;
    durations=[];
    play();
  }
  function play(){
    quiet();
    speech?.cancel();
    phase='playing';
    missionStart=elapsed;
    let found=0;
    const letter=bubbleLevels[level][mission],small=letter.toLowerCase();
    const pool=shuffle([...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].filter(l=>l!==letter));
    const count=level===0&&mission<2?3:5;
    const others=pool.slice(0,count).map(l=>choose([l,l.toLowerCase()]));
    const letters=shuffle([letter,small,choose([letter,small]),...others]);
    board.innerHTML=`
      <div class="missionTop">
        <b><span>Level ${level+1}</span> Mission ${mission+1} of 5</b>
        <b class="bubbleTime">${clockIcon}<time aria-label="Elapsed time">${showTime(seconds())}</time></b>
      </div>
      <div class="cosmos adScene">
        <div class="adTitle">
          <h2 tabindex="-1" aria-label="Mission ${mission+1} of 5. Find capital ${letter} and small ${small}.">Find <strong>${letter}</strong> and <strong>${small}</strong></h2>
          <button class="sayGoal round" aria-label="Hear the mission">${icon('volume')}</button>
        </div>
        <div class="adPlay">
          <div class="adFriend"><img class="buddy" draggable="false" src="assets/adventures/${host.game.friend}.webp" alt=""></div>
          <div class="adPuzzle">
            <div class="bubbleShoal ${letters.length===8?'eight':''}">
              ${letters.map((l,i)=>`<button class="abcOrb" style="--delay:${-i*.64}s" aria-label="${l===l.toUpperCase()?'Capital':'Small'} ${l}"><span>${l}</span></button>`).join('')}
            </div>
          </div>
        </div>
      </div>
      <div class="adBar">
        <button class="mapButton" aria-label="Go to level map">${mapIcon}<span>Map</span></button>
        <div class="adReadout"><div class="adStatus" role="status">Pop all three matching bubbles.</div>
          <div class="adMeter" role="img" aria-label="0 of 3"><i></i><i></i><i></i></div>
        </div>
        <button class="adHint" aria-label="Hint">${icon('sun')}<span>Hint</span></button>
      </div>`;
    const status=root('.adStatus'),meter=root('.adMeter');
    const orbs=[...board.querySelectorAll('.abcOrb')];
    const matches=orb=>orb.textContent.toUpperCase()===letter;
    const active=()=>phase==='playing' && board.contains(status) && !paused();
    root('.sayGoal').onclick=read;
    root('.mapButton').onclick=()=>showMap();
    root('.adHint').onclick=()=>{
      if(!active())return;
      const orb=orbs.find(b=>matches(b)&&!b.disabled);
      orb.classList.add('clue');
      later(()=>orb.classList.remove('clue'),1900);
      speech?.cancel();
      say('case');
      status.textContent=`Look for ${letter} or ${small} in the glowing bubble.`;
    };
    orbs.forEach((orb,i)=>orb.onclick=e=>{
      if(!active()||orb.disabled)return;
      speech?.cancel();
      if(!matches(orb)){
        orb.classList.add('wobble');
        later(()=>orb.classList.remove('wobble'),420);
        effect('prompt');
        say('oops',90);
        status.textContent=`That’s ${orb.textContent}. Try ${letter} or ${small}.`;
        return;
      }
      quiet();
      found++;
      if(found===3)stopClock();
      sparkle(orb);
      effect('pick',found);
      tone(320,1250,.13,.17);
      orb.disabled=true;
      orb.classList.add('popped');
      meter.children[found-1].classList.add('lit');
      meter.setAttribute('aria-label',found+' of 3');
      if(motion)root('.buddy').animate([{scale:1},{scale:1.09,rotate:'-6deg'},{scale:1}],{duration:420});
      if(found<3){
        status.textContent=found===1?'Two more to find!':'Just one more bubble!';
        if(found===2)say('last',80);
        if(!e.detail)[...orbs.slice(i+1),...orbs.slice(0,i)].find(b=>!b.disabled)?.focus({preventScroll:true});
        return;
      }
      phase='between';
      const ms=Math.round(elapsed-missionStart);
      durations.push(ms);
      status.innerHTML=`<span class="missionStars">${icon('star')} +${BubbleScore.stars(ms)}</span> You found ${letter} and ${small}!`;
      tick();
      root('.adPlay').inert=true;
      board.querySelectorAll('button').forEach(b=>b.disabled=true);
      mission++;
      if(mission===5){
        phase='finishing';
        finishLevel();
      }else advance(play,motion?560:200);
    });
    soundChanged();
    root('h2').focus({preventScroll:true});
    resume();
    read();
  }

  async function finishLevel(){
    const endpoint=document.documentElement.dataset.scoring;
    earned=BubbleScore.level(durations);
    if(endpoint){
      try{
        const response=await fetch(endpoint,{
          method:'POST',headers:{'Content-Type':'application/json'},
          body:JSON.stringify(durations),signal:AbortSignal.timeout(1500)
        });
        if(response.ok){
          const result=await response.json();
          if(Number.isInteger(result.stars)&&result.stars>=5&&result.stars<=25)earned=result.stars;
        }
      }catch{ /* The same scoring rules run offline. */ }
    }
    if(controller.signal.aborted)return;
    host.complete(level,seconds(),earned);
    advance(celebrate,motion?420:120);
  }
  function introduce(){
    phase='story';
    narration=packedVoice?'story':'Hi! I’m Pip! I followed a shiny bubble, and a big wave swept me away! Can you pop the letter bubbles and help me find my way home?';
    board.innerHTML=`<div class="cosmos adScene pipIntro">
      <div class="storyCast">
        <button class="pipDance" aria-label="Make Pip dance">${turtle}</button>
        <div class="pipBook">
          <h2 tabindex="-1">Hi! I’m <em>Pip!</em></h2>
          <p>I followed a shiny bubble, and a big wave swept me away!</p>
          <p>Can you pop the letter bubbles and help me find my way home?</p>
          <div class="btns"><button class="primary startTrip">${icon('play')} Let’s help Pip!</button>
          <button class="round sayGoal" aria-label="Hear the story again">${icon('volume')}</button></div>
        </div>
      </div>
      ${['A','b','C'].map((c,i)=>`<button class="storyOrb orb${i}" aria-label="Pop ${c}">${c}</button>`).join('')}
    </div>`;
    root('.startTrip').onclick=()=>{effect('tick');showMap()};
    root('.sayGoal').onclick=read;
    board.querySelectorAll('.storyOrb').forEach((orb,i)=>orb.onclick=()=>{
      sparkle(orb);
      effect('pick',i);
      orb.hidden=true;
      dance();
      later(()=>orb.hidden=false,2400);
    });
    root('.pipDance').onclick=dance;
    soundChanged();
    read();
  }

  function dance(){
    const pip=root('.pipDance');
    if(!pip)return;
    sparkle(pip,true);
    effect('pick',4);
    if(motion)pip.animate([
      {transform:'rotate(0)'},{transform:'translateY(-10%) rotate(-14deg)'},
      {transform:'rotate(12deg)'},{transform:'translateY(-8%) rotate(-9deg)'},{transform:'none'}
    ],{duration:840,easing:'ease-in-out'});
  }

  function celebrate(arrived=false){
    const last=level===bubbleLevels.length-1;
    if(last&&!arrived){showMap(6);return}
    clearScreen();
    phase='reward';
    const cheers=['You found Palm Island!','Look how far we swam!','We’re halfway home!','I see the lighthouse!','One more swim to my house!'];
    const message=last?'Thank you for bringing me home!':cheers[level];
    narration=`Congratulations! ${message} You earned ${earned} stars! ${last?'Hooray! Let’s do a happy dance!':'Let’s keep going!'}`;
    board.innerHTML=`<div class="cosmos adScene ${last?'homecoming':''}">
      <div class="turtleParty">
        <button class="cheering pipDance" aria-label="Dance with Pip">${turtle}</button>
        <div class="turtleSpeech">
          <h2 tabindex="-1">${last?'I’m home!':'Congratulations!'}</h2>
          <button class="starPrize" aria-label="${earned} stars! Tap to celebrate">${icon('star')} <span>${earned}</span></button>
          <p>${message}</p>
          <div class="finishTime">${clockIcon} Level ${level+1} · ${showTime(seconds())}</div>
          <div class="btns"><button class="primary openMap">${icon(last?'pad':'play')} ${last?'Dashboard':'Next level'}</button></div>
        </div>
      </div>
    </div>`;
    root('.openMap').onclick=()=>{
      if(last){category='All games';location.hash='games'}
      else showMap(level+1);
    };
    root('.pipDance').onclick=dance;
    const prize=root('.starPrize');
    prize.onclick=()=>{sparkle(prize,true);dance()};
    root('h2').focus({preventScroll:true});
    soundChanged();
    effect('win');
    read();
    sparkle(prize,true);
    if(motion){
      const count=prize.querySelector('span');
      for(let n=1;n<=earned;n++)later(()=>count.textContent=n,n*32);
      if(last){dance();later(dance,1500);later(dance,3000)}
    }
  }

  // Each waypoint is in thousandths of the landscape or portrait illustration.
  const wideRoute=[
    [132,807,'M40 640 Q43 767 132 807'],
    [269,696,'M132 807 C205 904 270 840 269 696'],
    [432,612,'M269 696 C342 784 406 764 432 612'],
    [604,715,'M432 612 C434 836 519 865 604 715'],
    [751,515,'M604 715 C732 828 809 660 751 515'],
    [887,306,'M751 515 C839 623 972 522 887 306'],
    [882,156,'M887 306 Q972 221 882 156']
  ];
  const tallRoute=[
    [310,878,'M88 930 Q163 967 310 878'],
    [677,756,'M310 878 C546 1000 880 902 677 756'],
    [320,610,'M677 756 C594 627 441 788 320 610'],
    [670,475,'M320 610 C369 468 465 596 670 475'],
    [323,341,'M670 475 C506 382 495 482 323 341'],
    [746,203,'M323 341 C382 200 578 324 746 203'],
    [822,107,'M746 203 Q976 231 822 107']
  ];
  let mapObserver,swimFrame;
  function showMap(target){
    clearScreen();
    phase='map';
    const travel=Number.isInteger(target),arriving=target===6;
    const home=times.length===6;
    const next=travel?target:Math.min(times.length,5);
    const lines=['Start at the beach!', 'We made it to the palms!', 'Can you hear the waterfall?',
      'We found treasure!', 'That light is guiding us!', 'There’s my little house!', 'We made it home!'];
    const story=home&&!travel?'Let’s swim again!':lines[next];
    narration=packedVoice?(arriving?'home':home&&!travel?'again':'map'+(next+1)):story+(arriving?' Thank you!':' Tap level '+(next+1)+'!');
    board.innerHTML=`<div class="cosmos adScene lagoon">
      <div class="mapTitle">
        <h2 tabindex="-1">${home?'Pip is home!':'Pip’s way home'}</h2>
        <div class="storyLine"><p>${story} ${arriving?'':`<strong>Tap level ${next+1}!</strong>`}</p>
          <button class="round sayGoal" aria-label="Hear Pip again">${icon('volume')}</button>
        </div>
      </div>
      <svg class="swimTrail" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        ${wideRoute.map(()=>'<g><path class="streamBed"/></g>').join('')}
      </svg>
      ${bubbleLevels.map((_,i)=>{
        const done=i<times.length,locked=i>times.length;
        const detail=done?`${host.stars[i]} stars, best time ${showTime(times[i])}`:locked?'locked':'ready to play';
        return `<button class="levelStop ${done?'complete':''} ${i===next?'nextStop':''}" aria-label="Level ${i+1}, ${detail}" data-level="${i}" ${locked?'disabled':''}>
          <span class="stopNumber">${i+1}${locked?lockIcon:done?icon('check'):''}</span>
          ${done?`<span class="levelBest">${icon('star')}${host.stars[i]}</span>`:''}
        </button>`;
      }).join('')}
      <div class="pipSwimmer">${turtle}</div>
    </div>`;
    const scene=root('.lagoon'),pip=root('.pipSwimmer');
    const buttons=board.querySelectorAll('.levelStop');
    const paths=board.querySelectorAll('.swimTrail g');
    let progress=travel&&motion?0:1,route;
    function position(){
      const path=paths[next].querySelector('.streamBed');
      const point=path.getPointAtLength(path.getTotalLength()*progress);
      pip.style.left=point.x/10+'%';
      pip.style.top=point.y/10+'%';
      pip.classList.toggle('leftward',route===tallRoute&&[2,4].includes(next)&&progress<.94);
    }
    function layout(){
      route=scene.clientWidth<scene.clientHeight*1.08?tallRoute:wideRoute;
      scene.classList.toggle('vertical',route===tallRoute);
      route.forEach(([x,y,d],i)=>{
        const stop=buttons[i];
        if(stop){
          stop.style.setProperty('--x',x/10+'%');
          stop.style.setProperty('--y',y/10+'%');
        }
        paths[i].querySelectorAll('path').forEach(p=>p.setAttribute('d',d));
      });
      position();
    }
    mapObserver=new ResizeObserver(layout);
    mapObserver.observe(scene);
    layout();
    buttons.forEach((stop,i)=>{
      if(stop.disabled)return;
      stop.onclick=()=>{if(progress===1&&!arriving){effect('pick',i+1);begin(i)}};
    });
    root('.sayGoal').onclick=read;
    soundChanged();
    root('h2').focus({preventScroll:true});
    read();
    if(!travel)return;
    scene.classList.add('swimming');
    let previous=performance.now();
    function swim(now){
      if(!paused())progress=Math.min(1,progress+Math.min(60,now-previous)/1600);
      previous=now;
      position();
      if(progress<1){swimFrame=requestAnimationFrame(swim);return}
      scene.classList.remove('swimming');
      sparkle(pip,true);
      effect('win');
      if(arriving)advance(()=>celebrate(true),1000);
    }
    swimFrame=requestAnimationFrame(swim);
  }
  speech?.addEventListener('voiceschanged',()=>{
    if(!packedVoice && phase==='story' && englishVoice() && !speech.speaking)read();
  },{signal:controller.signal,once:true});
  introduce();
  return {soundChanged(){
    soundChanged();
    if(host.enabled()&&['story','map','reward'].includes(phase))read();
  },pause,resume,dispose(){
    clearScreen();
    controller.abort();
    kit.dispose();
  }};
}
