// Profile choices are local. Signing out leaves shared scores and favourites intact.
let greetOnArrival=false, waitingForVoice=false;
const menu=$('#profilePanel'),avatarButton=$('#editPlayer');
function closeProfile(){
  menu.hidden=true;
  avatarButton.setAttribute('aria-expanded','false');
}
avatarButton.onclick=()=>{
  if(!menu.hidden){closeProfile();return}
  $('#profileTitle').textContent=profile.player.name||'Explorer';
  $('#profileAge').textContent='Age '+profile.player.age;
  menu.hidden=false;
  avatarButton.setAttribute('aria-expanded','true');
};
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)&&!avatarButton.contains(event.target))closeProfile();
});
document.addEventListener('keydown',event=>{
  if(event.key==='Escape'&&!menu.hidden){closeProfile();avatarButton.focus()}
});
$('#logout').onclick=()=>{
  profile.player=null;
  resetWelcome();greetOnArrival=false;
  save();closeProfile();location.replace('#age');
};
function welcomeFriend(){
  if(!profile.player||$('#home').hidden)return;
  const pet=$('#dashboardBuddy');
  const name=profile.player.name||'Explorer';
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    pet.getAnimations().forEach(a=>a.cancel());
    pet.animate([{transform:'none'},{transform:'translateY(-8%) rotate(-7deg)'},{transform:'rotate(5deg)'},{transform:'none'}],{duration:850,iterations:2});
  }
  waitingForVoice=profile.sound&&!englishVoice();
  speak('Hi, '+name+'! '+$('.hero p').textContent);
}
speech?.addEventListener('voiceschanged',()=>{
  if(waitingForVoice&&englishVoice())welcomeFriend();
});
$('#dashboardBuddy').onclick=welcomeFriend;
$('#profileSound').onclick=()=>$('#sound').click();


route();
