'use strict';
const $=selector=>document.querySelector(selector);
const icon=(id, cls='')=>`<svg aria-hidden="true" class="ic ${cls}"><use href="#${id}"/></svg>`;
const storageKey='learnpik-play.v1';
const initial=()=>({routes:{},best:{},saved:[],sound:true,player:null,bubbleTimes:[],bubbleStars:[]});
let profile=initial(), permanent=true;
try {
  const stored=JSON.parse(localStorage.getItem(storageKey));
  if(stored && Array.isArray(stored.saved) && stored.best) {
    profile.saved=games.filter(g=>stored.saved.includes(g.id)).map(g=>g.id);
    for(const game of games){
      const records=stored.routes?.[game.id];
      if(Array.isArray(records)){
        const route=profile.routes[game.id]=[];
        for(const record of records.slice(0,6)){
          if(!Number.isInteger(record?.stars)||record.stars<5||record.stars>25||
             !Number.isSafeInteger(record.ms)||record.ms<0)break;
          route.push({stars:record.stars,ms:record.ms});
        }
      }
      const score=stored.best[game.id];
      if(Number.isInteger(score)&&score>0&&score<=5) profile.best[game.id]=score;
    }
    profile.sound=stored.sound!==false;
    profile.player=readPlayer(stored.player);
    if(Array.isArray(stored.bubbleTimes)){
      for(const time of stored.bubbleTimes.slice(0,bubbleLevels.length)){
        if(!Number.isSafeInteger(time)||time<0)break;
        profile.bubbleTimes.push(time);
      }
    }
    // Older builds awarded five stars per completed level without mission times.
    profile.bubbleStars=profile.bubbleTimes.map((_,i)=>{
      const n=stored.bubbleStars?.[i];
      return Number.isInteger(n)&&n>=5&&n<=25?n:5;
    });
  }
} catch {permanent=false}
function save() {
  try { localStorage.setItem(storageKey,JSON.stringify(profile)); permanent=true }
  catch { permanent=false }
}
function score(g){
  if(g.id==='bubble-abc' && profile.bubbleStars.length)
    return profile.bubbleStars.reduce((sum,n)=>sum+n,0);
  return profile.routes[g.id]?.reduce((sum,r)=>sum+r.stars,0)||profile.best[g.id]||0;
}
const total=()=>availableGames().reduce((sum,g)=>sum+score(g),0);
let audio;
function pop(pitch=600){
  if(!profile.sound || !window.AudioContext) return;
  try {
    audio ||= new AudioContext();
    if(audio.state==='suspended') audio.resume();
    const o=audio.createOscillator(), gain=audio.createGain(), t=audio.currentTime;
    o.frequency.setValueAtTime(pitch,t);
    o.frequency.exponentialRampToValueAtTime(pitch*1.5,t+.09);
    gain.gain.setValueAtTime(.07,t);
    gain.gain.exponentialRampToValueAtTime(.0001,t+.15);
    o.connect(gain); gain.connect(audio.destination); o.start(t); o.stop(t+.16);
  } catch { /* Audio is optional. */ }
}
const kidVoiceRate=1.21, pipRate=1.36;
const speech=window.speechSynthesis;
function englishVoice() {
  const voices=speech?.getVoices().filter(v=>v.localService && /^en[-_]/i.test(v.lang))||[];
  return voices.find(v=>/child|kid|junior|boy|girl/i.test(v.name))||
    voices.find(v=>/zira|samantha|victoria|karen|moira|susan|aria|jenny|hazel|siri/i.test(v.name))||voices[0];

}
function voiceControl(){
  const read=$('#read');
  if(read) read.hidden=!englishVoice() || !profile.sound;
}
function speak(text) {
  const voice=englishVoice();
  if(!voice || !profile.sound) return;
  speech.cancel();
  const message=new SpeechSynthesisUtterance(text);
  message.voice=voice; message.lang=voice.lang;
  if(!/child|kid|junior|boy|girl/i.test(voice.name))message.pitch=1.95;
  message.rate=.93;
  speech.speak(message);
}
speech?.addEventListener('voiceschanged',voiceControl);
speech?.addEventListener('voiceschanged',syncWelcomeSound);
function setSound(){
  const sound=$('#sound');
  sound.setAttribute('aria-pressed',profile.sound);
  sound.title=profile.sound?'Turn sound off':'Turn sound on';
  $('#profileSound').textContent=sound.title;
  sound.innerHTML=icon(profile.sound?'volume':'mute');
  if(!profile.sound){speech?.cancel();stopAgeVoice()}
  session?.rocket?.soundChanged();
  syncWelcomeSound();
  voiceControl();
}
$('#sound').onclick=()=>{ profile.sound=!profile.sound; setSound(); save(); pop(); };

// Game catalogue
const filters=$('#filters'), home=$('#home'), collection=$('#collection'), activity=$('#activity');
let category='All games', current='games', lastView='games', session=null, matchTimer;
setSound();
const getGame=id=>games.find(g=>g.id===id);
function coverStyle(g) {
  if(typeof g.cover==='string') return `--art:url('${new URL(g.cover,document.baseURI).href}');--tag:${categories[g.category].colour}`;
  const file=Math.floor(g.cover/6)+1, tile=g.cover%6;
  return `--art:url('${new URL('assets/games-'+file+'.webp',document.baseURI).href}');--col:${tile%2*100}%;--row:${Math.floor(tile/2)*50}%;--tag:${categories[g.category].colour}`;
}
function availableGames(){
  const age=profile.player?.age;
  return games.filter(g=>{
    const [min,max]=g.age.match(/\d+/g).map(Number);
    return age>=min && age<=max;
  });
}
function gamePool(){
  return availableGames().filter(g=>category==='All games'||g.category===category);
}
function card(g,awards=false){
  const fav=profile.saved.includes(g.id);
  return `<article class="card" style="${coverStyle(g)}">
    <a href="#play/${g.id}" aria-label="Play ${g.name}, ${score(g)} stars">
      <div class="cover"><div class="art ${typeof g.cover==='string'?'single':''}"></div>
      ${score(g)>0||awards?`<span class="award">${icon('star')}${score(g)}</span>`:''}</div>
      <div class="info">
        <div><h3 class="name">${g.name}</h3>
        <div class="mini"><i></i>${g.category}</div></div>
        <span class="round launch">${icon('play')}</span>
      </div>
    </a>
    <button class="round save" data-save="${g.id}" aria-label="Favourite ${g.name}" aria-pressed="${fav}">${icon('heart')}</button>
  </article>`;
}
function filterGames(){
  const active=new Set(['All games',...availableGames().map(g=>g.category)]);
  if(!active.has(category))category='All games';
  for(const b of filters.children)b.hidden=!active.has(b.dataset.category);
  for(const b of filters.children) b.setAttribute('aria-pressed',b.dataset.category===category);
  $('#games-list').innerHTML=gamePool().map(g=>card(g)).join('');
}
filters.innerHTML=Object.entries(categories).map(([key,c])=>{
  const glyph=c.glyph?`<span aria-hidden="true" class="glyph ${key==='Numbers'?'num':''}">${c.glyph}</span>`:icon(c.icon);
  return `<button data-category="${key}">${glyph}${key}</button>`;
}).join('');
filters.onclick=e=>{
  const b=e.target.closest('button');
  if(b){category=b.dataset.category;filterGames();pop(440)}
};
function renderCollection(){
  const awards=current==='stars', list=awards?availableGames():availableGames().filter(g=>profile.saved.includes(g.id));
  collection.innerHTML=`<div class="tabTitle"><div>
    <h1>${awards?'My Stars':'Favourites'}</h1>
    <p>${awards?'Your best stars from each game and level.':'The games you love, ready to play again.'}</p>
    </div>${awards?`<div class="total">${icon('star')} ${total()}</div>`:''}</div>
    ${list.length?`<div class="cards">${list.map(g=>card(g,awards)).join('')}</div>`:
    `<div class="empty">${icon('heart')}<b>Find a favourite!</b><p>Tap the heart on a game to save it here.</p><a class="primary" href="#games">Explore games</a></div>`}`;
}
document.addEventListener('click',e=>{
  const fav=e.target.closest('[data-save]');
  if(!fav) return;
  const id=fav.dataset.save, was=profile.saved.includes(id);
  profile.saved=was?profile.saved.filter(x=>x!==id):[...profile.saved,id];
  fav.setAttribute('aria-pressed',!was);
  save();pop(was?320:690);
  if(current==='favourites'){
    const idx=[...collection.querySelectorAll('.save')].indexOf(fav);
    renderCollection();
    const buttons=collection.querySelectorAll('.save');
    (buttons[Math.min(idx,buttons.length-1)]||collection.querySelector('.primary'))?.focus();
  }
});
$('#surprise').onclick=()=>{
  const pool=gamePool();
  location.hash='play/'+choose(pool).id;
};
function route(){
  closeProfile();waitingForVoice=false;
  session?.rocket?.dispose();
  clearTimeout(matchTimer);
  if(current!=='age'||location.hash!=='#profile')stopAgeVoice();
  speech?.cancel();session=null;
  const hash=location.hash.slice(1), game=hash.startsWith('play/')?getGame(hash.slice(5)):null;
  const step=welcomeStep(hash,game);
  document.body.classList.toggle('welcoming',!!step);
  $('#welcome').hidden=!step;
  $('#editPlayer').hidden=!!step;
  $('.brand').href=step?'#age':'#games';
  if(step){
    current=step;
    home.hidden=activity.hidden=collection.hidden=true;
    activity.replaceChildren();
    showWelcome(step);
    window.scrollTo(0,0);
    $('#content').focus({preventScroll:true});
    return;
  }
  $('#welcome').replaceChildren();
  showPlayer();
  if(game && !availableGames().includes(game)){
    location.replace('#games');
    return;
  }
  if(!game) lastView=['stars','favourites'].includes(hash)?hash:'games';
  current=game?'play':lastView;
  home.hidden=current!=='games';
  if(greetOnArrival&&!home.hidden){
    greetOnArrival=false;
    welcomeFriend();
  }
  activity.hidden=!game;
  collection.hidden=!['stars','favourites'].includes(current);
  if(home.hidden) $('#games-list').replaceChildren();
  if(collection.hidden) collection.replaceChildren();
  if(!game) activity.replaceChildren();
  for(const a of document.querySelectorAll('nav a')){
    a.classList.toggle('active',a.hash==='#'+(game?'games':current));
    if(a.classList.contains('active')) a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  const title=game?.name||({games:'Free learning games for kids',stars:'My Stars',favourites:'Favourites'})[current];
  document.title=title+' | Learnpik Play';
  if(game) start(game);
  else if(current==='games') filterGames();
  else renderCollection();
  window.scrollTo(0,0);
  $('#content').focus({preventScroll:true});
}
window.addEventListener('hashchange',route);
$('.skip').onclick=e=>{e.preventDefault();$('#content').focus()};
document.querySelectorAll('a[href="#games"]').forEach(a=>a.onclick=()=>{
  category='All games';
  if(current==='games') filterGames();
});

// Each game owns one active journey.
function start(game){
  session?.rocket?.dispose();
  clearTimeout(matchTimer);
  session={game,points:0,locked:false,first:null};
  const backLabel={games:'Games',stars:'My Stars',favourites:'Favourites'}[lastView];
  activity.innerHTML=`<div class="gamebar">
    <a class="back" href="#${lastView}" aria-label="Back to ${backLabel}">${icon('back')}${backLabel}</a>
    <h1>${game.name}</h1>
    <button aria-label="How to play" id="helpGame" class="round">?</button>
  </div>
  <div class="board" data-game="${game.id}">

  </div>`;
  $('#helpGame').onclick=()=>modal('How to play',`<p>${game.intro}</p><p>Complete five missions to open the next stop. Earn up to five stars per mission. There is no time limit.</p>`);
  if(game.id==='bubble-abc'){
    $('#helpGame').onclick=()=>modal('How to play',`<p>${game.intro}</p>
      <p>Tap a glowing level. Each mission earns up to five stars. Faster matches earn more, and you always get a star for finishing. Complete five missions to unlock the next level.</p>`);
    session.rocket=mountBubbleABC($('.board'),{
      game,enabled:()=>profile.sound,times:profile.bubbleTimes,stars:profile.bubbleStars,
      complete(index,seconds,stars){
        profile.bubbleTimes[index]=Math.min(seconds,profile.bubbleTimes[index]??Infinity);
        profile.bubbleStars[index]=Math.max(profile.bubbleStars[index]||0,stars);
        save();
      }
    });
  }else session.rocket=mountJourney($('.board'),session);
}
function renderQuestion(){
  const s=session, q=s.rounds[s.points];
  s.locked=false;

  $('#round').innerHTML=`<div class="prompt"><h2>${q.prompt}</h2><button class="round" id="read" aria-label="Read question aloud" hidden>${icon('volume')}</button></div>
    <div class="scene">${q.scene}</div>
    <div class="answers">${q.choices.map((v,i)=>`<button class="option" data-option="${i}" aria-label="${v}">${q.show?q.show(v):v}</button>`).join('')}</div>
    <div class="feedback" role="status"></div>
    <button id="hint" class="hint">${icon('sun')}Hint</button>`;
  const feedback=$('.feedback');
  countingHelp(s.game.id,feedback);
  voiceControl();
  $('#read').onclick=()=>speak((q.voice||q.prompt)+(q.readChoices?' '+q.choices.join('. '):''));
  $('#hint').onclick=()=>{
    feedback.innerHTML=q.hint+(q.hintImage||'');
    speak(q.hint);
  };
  $('.answers').onclick=e=>{
    const b=e.target.closest('.option');
    if(!b || s.locked) return;
    speech?.cancel();
    if(q.choices[Number(b.dataset.option)]!==q.answer){
      pop(190);
      b.classList.add('retry');
      b.disabled=true;
      feedback.innerHTML='Try again. '+q.hint+(q.hintImage||'');
      return;
    }
    s.locked=true;
    b.classList.add('correct');
    $('.scene').classList.add('solved');
    const blank=$('.scene .blank');
    if(blank) blank.innerHTML=q.show?q.show(q.answer):q.answer;
    $('.answers').querySelectorAll('button').forEach(el=>el.disabled=true);
    s.rocket.win();
    feedback.textContent=q.fact||'Well done!';
    feedback.classList.add('success');
    $('#hint').hidden=true;
  };
}
function renderMemory(){
  const s=session;

  $('#round').innerHTML=`<div class="prompt"><h2>Find the matching animals</h2></div>
    <div class="deck">${s.cards.map((word,i)=>`<button class="animal" aria-label="Card ${i+1}, hidden" data-i="${i}">?</button>`).join('')}</div>
    <p class="feedback" role="status">Turn over any two cards.</p>`;
  const note=$('.feedback');
  $('.deck').onclick=e=>{
    const card=e.target.closest('.animal');
    if(!card||card===s.first||s.locked||card.disabled)return;
    const word=s.cards[card.dataset.i];
    card.textContent=pictures[word];card.setAttribute('aria-label',word);
    card.classList.add('open');pop(490);
    if(!s.first){s.first=card;note.textContent='Find the other '+word+'.';return}
    const first=s.first;
    s.first=null;
    if(s.cards[first.dataset.i]===word){
      [first,card].forEach(el=>{el.classList.add('paired');el.disabled=true});
      s.rocket.win();
      note.textContent='A pair of '+(word==='fish'?'fish':word==='fox'?'foxes':word+'s')+'!';
      if(s.points===5)s.locked=true;
    }else{
      note.textContent='Remember those cards and try again!';
      s.locked=true;
      matchTimer=setTimeout(()=>{
        [first,card].forEach(el=>{
          el.classList.remove('open');el.textContent='?';
          el.setAttribute('aria-label',`Card ${Number(el.dataset.i)+1}, hidden`);
        });
        s.locked=false;
      },1150);
    }
  };
}
const dialog=$('dialog');
function modal(title,html){
  stopAgeVoice();
  speech?.cancel();
  session?.rocket?.pause?.();
  $('#dialogBody').innerHTML=`<h2 id="modal-title">${title}</h2>${html}`;
  if(!dialog.open) dialog.showModal();
}
dialog.addEventListener('close',()=>session?.rocket?.resume?.());
function parents(){
  modal('For grown-ups',`<p>Learnpik Play is a free English-language collection for ages 4 to 8. The selected age determines which games appear. Choose Edit profile from the profile picture. Counting Stars and the five adventures have an offline English voice guide. Other games can read questions aloud when a local English voice is available.</p>
    <p><b>How stars work</b><br>Each game awards up to five stars per mission. Up to ${BubbleScore.limits.join(', ')} seconds earns 5, 4, 3 or 2 stars respectively. Longer missions earn 1. Five missions earn up to 25 stars per level. The best score for each level counts.</p>
    <p>There are no time limits, ads, accounts or in-app purchases.</p>
    <p><b>On this browser</b><br>${permanent?'Age, avatar, optional nickname, stars, level progress, best times, favourites and sound settings are stored locally. Anyone sharing this browser can see them.':'Storage is unavailable. Progress may disappear when you close or reload this page.'} No personal details are needed. All players on this browser share progress.</p>
    <button class="secondary danger" id="erase">Reset saved progress</button>`);
  $('#erase').onclick=()=>{
    modal('Reset this device?',`<p>This clears the profile, stars, times, unlocked levels and favourites for everyone using this browser. This cannot be undone.</p>
      <div class="btns"><button id="keep" class="primary">Keep progress</button><button class="secondary danger" id="confirm">Clear all</button></div>`);
    $('#keep').focus();
    $('#keep').onclick=()=>dialog.close();
    $('#confirm').onclick=()=>{
      profile={...initial(),sound:profile.sound};resetWelcome();save();dialog.close();
      if(location.hash==='#age')route();else location.hash='age';
    };
  };
}
$('#parents').onclick=parents;

function countingHelp(id,feedback){
  if(id==='fruit'){
    feedback.textContent='Tap each fruit to count it.';
    for(const group of document.querySelectorAll('.fruit>div')){
      const items=[...group.textContent];
      group.replaceChildren();
      for(const fruit of items){
        const b=document.createElement('button');
        b.type='button';b.textContent=fruit;b.className='pickFruit';
        b.setAttribute('aria-label',fruit==='🍎'?'Count an apple':'Count an orange');
        b.onclick=()=>{
          if(session.locked||b.disabled)return;
          b.disabled=true;
          const n=document.querySelectorAll('.pickFruit:disabled').length;
          b.dataset.number=n;b.setAttribute('aria-label','Counted '+n);
          pop(410+n*35);speak(String(n));feedback.textContent='Counted '+n+'!';
        };
        group.append(b);
      }
    }
  }
  if(id==='train'){
    feedback.textContent='Tap the train cars to hear the numbers.';
    for(const car of document.querySelectorAll('.wagon:not(.blank)')){
      const button=document.createElement('button');
      button.className=car.className;button.textContent=car.textContent;
      button.onclick=()=>{
        if(session.locked)return;
        pop(460);speak(button.textContent);
        if(!matchMedia('(prefers-reduced-motion: reduce)').matches)button.animate([{translate:'0'},{translate:'0 -10px'},{translate:'0'}],280);
      };
      car.replaceWith(button);
    }
  }
}
