'use strict';

// The age choice suggests a buddy. Children can pick any avatar on the next step.
const buddies=['bunny','turtle','crab','owl','parrot'];
const buddyPicture=name=>`<img draggable="false" alt="" src="assets/adventures/${name}.webp">`;
let draftPlayer=null, afterWelcome='games';
function readPlayer(value){
  if(!value||!Number.isInteger(value.age)||value.age<4||value.age>8||!buddies.includes(value.avatar))return null;
  return {age:value.age,avatar:value.avatar,name:typeof value.name==='string'?value.name.trim().slice(0,16):''};
}
function resetWelcome(){
  draftPlayer=null;
  afterWelcome='games';
}
function welcomeStep(hash,game){
  if(hash==='profile' && (draftPlayer || profile.player))return 'profile';
  if(!profile.player && (game || ['stars','favourites','games'].includes(hash)))afterWelcome=hash;
  if(!profile.player || !hash || hash==='age')return 'age';
  return '';
}
function showPlayer(){
  draftPlayer=null;
  $('#playerName').textContent=profile.player.name||'Explorer';
  $('#playerName').classList.toggle('longName',profile.player.name.length>9);
  const edit=$('#editPlayer');
  edit.innerHTML=buddyPicture(profile.player.avatar);
  $('#dashboardBuddy').innerHTML=buddyPicture(profile.player.avatar);
  edit.setAttribute('aria-label','My profile, '+(profile.player.name||'Explorer'));
  edit.title='My profile · Age '+profile.player.age;
}
function syncWelcomeSound(){
  const button=$('#hearWelcome');
  if(button)button.hidden=!profile.sound||(!window.pipGuide&&!englishVoice());
}
function showWelcome(step){
  const isAge=step==='age', title=isAge?'How old are you?':'Choose your buddy!';
  document.title=title+' | Learnpik Play';
  const panel=$('#welcome');
  const question=isAge?'How old are <em>you?</em>':'Choose your <em>buddy!</em>';
  const prompt=isAge?'Pick your age to start playing!':'Add a nickname if you like.';
  panel.innerHTML=`
    <div class="skyThings" aria-hidden="true">
      <svg class="flightTrail" viewBox="0 0 225 110">
        <path d="M4 72C102 148 141 11 82 47C37 74 136 121 179 33" stroke="white" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 11" fill="none"/>
        <path fill="#bed4ed" d="M146 23L218 5L174 48L166 55L164 37Z"/>
        <path fill="#fff" d="M146 23Q141 21 149 20L218 5L164 37Z"/>
        <path fill="#fff" d="M173 41L218 5L195 51Q193 56 189 53Z"/>
        <path fill="#94b4d5" d="M166 55L173 41L182 47Z"/>
      </svg>
      <i class="twinkle"></i><i class="twinkle"></i><i class="twinkle"></i><i class="twinkle"></i>
    </div>
    <div class="welcomeBody">
      <h1 id="welcomeTitle">${question}</h1>
      <div class="welcomePrompt">${prompt}<button class="round" id="hearWelcome" aria-label="Hear instructions">${icon('volume')}</button></div>
      <div id="stepBody"></div>
    </div>`;
  syncWelcomeSound();
  $('#hearWelcome').onclick=()=>{if(window.pipGuide)sayAge(isAge?'age':'buddy');else{stopAgeVoice();speak(title+' '+prompt)}};
  if(isAge)showAges();else showProfile();
}
// Reuse the local counting guide, including on devices without speech synthesis.
let ageSource,ageTurn=0;
function stopAgeVoice(){
  ageTurn++;
  ageSource?.stop();
  ageSource=null;
}
async function sayAge(age){
  stopAgeVoice();
  if(!profile.sound||document.hidden||document.querySelector('dialog[open]'))return;
  speech?.cancel();
  const turn=ageTurn;
  try{
    audio ||= new AudioContext();
    if(audio.state==='suspended')await audio.resume();
    const greeting=typeof age!=='number' && window.pipGuide;
    const guide=await loadGuide(greeting?'pip':'stars');
    if(turn!==ageTurn)return;
    const [start,duration]=guide.cues[age];
    ageSource=audio.createBufferSource();
    ageSource.buffer=guide.buffer;
    ageSource.playbackRate.value=greeting?pipRate:kidVoiceRate;
    ageSource.connect(audio.destination);
    ageSource.start(0,start,duration);
  }catch{if(turn===ageTurn)speak(String(age))}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopAgeVoice()});
function showAges(){
  $('#stepBody').innerHTML=`<div class="ageList" role="group" aria-label="Choose your age">
    ${buddies.map((name,i)=>`<button class="ageChoice ${name}" aria-label="${i+4} years old" data-age="${i+4}">
      <span class="ageArt">${buddyPicture(name)}</span>
      <span class="ageNumber">${i+4}</span>
    </button>`).join('')}
  </div>`;
  for(const button of document.querySelectorAll('[data-age]')){
    button.onpointerenter=e=>{if(e.pointerType==='mouse')sayAge(Number(button.dataset.age))};
    button.onfocus=()=>{if(button.matches(':focus-visible'))sayAge(Number(button.dataset.age))};
  }
  $('.ageList').onclick=e=>{
    const button=e.target.closest('[data-age]');
    if(!button)return;
    const age=Number(button.dataset.age);
    sayAge(age);
    const previous=draftPlayer||profile.player;
    draftPlayer={age,avatar:previous?.avatar||buddies[age-4],name:previous?.name||''};
    if(!window.AudioContext&&!englishVoice())pop(360+age*55);
    location.hash='profile';
  };
}
function showProfile(){
  draftPlayer={...(draftPlayer||profile.player)};
  $('#stepBody').innerHTML=`<form id="playerForm">
    <div class="avatarList" role="group" aria-label="Pick a profile picture">
      ${buddies.map(name=>`<button class="avatarChoice ${name}" type="button" aria-pressed="${name===draftPlayer.avatar}" aria-label="${name}" data-buddy="${name}">${buddyPicture(name)}${icon('check')}</button>`).join('')}
    </div>
    <label for="nickname">Nickname <small>(optional)</small></label>
    <input id="nickname" type="text" maxlength="16" autocomplete="off" spellcheck="false" placeholder="Explorer">
    <div class="btns">
      <a href="#age" class="secondary" aria-label="Change age, currently ${draftPlayer.age}">${icon('back')} Age ${draftPlayer.age}</a>
      <button class="primary" type="submit">Let’s play! ${icon('play')}</button>
    </div>
  </form>`;
  $('#nickname').value=draftPlayer.name;
  $('#nickname').oninput=e=>{draftPlayer.name=e.target.value};
  $('.avatarList').onclick=e=>{
    const button=e.target.closest('[data-buddy]');
    if(!button)return;
    draftPlayer.avatar=button.dataset.buddy;
    for(const buddy of $('.avatarList').children)buddy.setAttribute('aria-pressed',buddy===button);
    pop(680);
  };
  $('#playerForm').onsubmit=e=>{
    e.preventDefault();
    draftPlayer.name=$('#nickname').value;
    profile.player=readPlayer(draftPlayer);
    greetOnArrival=true;pop(850);save();
    location.hash=afterWelcome;
    afterWelcome='games';
  };
}
