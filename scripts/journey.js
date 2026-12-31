'use strict';
// Each route uses the game's own learning activity at every stop.
const trips={
  "bunny-maths": {"title": "Carrot Cottage", "hero": "Bunny", "start": "Grandma’s coming for tea, but my carrot pie is still in the garden! Will you help me count the carrots?", "lines": ["The first carrot popped out!", "Two baskets are full!", "The windmill ground our flour!", "The pie is in the oven!", "I hear Grandma at the gate!", "Grandma saved you the biggest slice!"], "stops": ["Seed beds", "Radish row", "Basket bridge", "Flour mill", "Kitchen gate", "Grandma’s table"], "color": "#ef9136", "route": [[13, 88], [35, 78], [51, 62], [45, 38], [73, 42], [89, 21]]},
  "shape-cove": {"title": "The Shell Crown", "hero": "Crab", "start": "A big wave knocked the jewels out of my crown. Can you fit each gem back into its shadow before the beach parade?", "lines": ["A gem in the sand!", "The tide left us a clue!", "The pearl gate swung open!", "A sparkle under the coral!", "The band is tuning up!", "My crown shines again. Lead the parade with me!"], "stops": ["Sandy steps", "Tide pool", "Pearl gate", "Coral arch", "Shell stairs", "Parade beach"], "color": "#00aec9", "route": [[14, 88], [35, 78], [54, 61], [49, 40], [80, 35], [85, 18]]},
  "word-wings": {"title": "The Sky Post", "hero": "Parrot", "start": "I’m delivering a letter to my friend. A gust of wind blew the words away! Help me spell them before I land.", "lines": ["The envelope is safe!", "I caught a flying word!", "The breeze is on our side!", "I can see the treetops!", "One last word for my letter!", "My friend read our letter and sent a hug back!"], "stops": ["Fern perch", "Vine swing", "Canopy bridge", "Windy bend", "High branch", "Tree post office"], "color": "#47b541", "route": [[12, 89], [31, 76], [52, 72], [49, 49], [77, 40], [82, 19]]},
  "firefly-echo": {"title": "The Midnight Concert", "hero": "Owl", "start": "The fireflies are putting on a show. I’m the conductor, but I forgot the tune! Can you copy their glowing patterns?", "lines": ["Our first light blinked!", "The mushrooms glow in time!", "The moon is peeking out!", "The forest is tapping along!", "Ready for the big finish?", "The whole forest is cheering for your light show!"], "stops": ["Twilight lane", "Mushroom ring", "Moon pond", "Glow grove", "Stage door", "Starlight stage"], "color": "#9865ef", "route": [[13, 87], [32, 78], [51, 65], [49, 40], [71, 32], [87, 19]]},
  "abc": {"title": "The Lion’s Little Roar", "hero": "Lion", "start": "My big roar came out as a tiny squeak! The little letters know where it went. Match them to their big friends.", "lines": ["I found a tiny rumble!", "My whiskers are buzzing!", "The trees are shaking!", "The waterfall echoed back!", "Take a big breath with me!", "ROAR! You brought my voice back!"], "stops": ["Cub camp", "Leaf tunnel", "Block bridge", "Echo falls", "Roar rock", "Lion lookout"], "color": "#f9982f", "route": [[13, 88], [34, 69], [29, 44], [50, 35], [62, 72], [85, 53]]},
  "stars-count": {"title": "The Moon Delivery", "hero": "Rocket", "start": "I’ve got a parcel for the moon. My rocket needs just the right number of stars for each hop. Can you fill the tank?", "lines": ["We’re off the ground!", "We zoomed past a comet!", "Mind the purple rings!", "The moon is getting bigger!", "Landing lights on!", "Special delivery! The moon got its new night-light!"], "stops": ["Launch pad", "Comet tail", "Ring road", "Star cluster", "Moon orbit", "Moon base"], "color": "#865cf5", "route": [[13, 89], [34, 77], [30, 56], [48, 43], [71, 29], [90, 14]]},
  "shapes": {"title": "The Toy Castle", "hero": "Castle", "start": "A tiny drummer needs a castle for the toy parade. Find the shapes and we’ll build it from the ground up!", "lines": ["The floor fits!", "The towers are standing!", "We built an arch!", "The red roofs are on!", "I hear a little drum!", "The castle gates are open. Let the parade begin!"], "stops": ["Block yard", "Tower square", "Arch lane", "Roof row", "Drum bridge", "Castle gates"], "color": "#ec6840", "route": [[13, 88], [32, 75], [24, 54], [49, 58], [72, 38], [88, 15]]},
  "words": {"title": "The Empty Book", "hero": "Bird", "start": "I opened my favourite book and all the names fluttered away! Can you put a word beside each picture?", "lines": ["The first page woke up!", "I caught a word in a cloud!", "The pages are filling up!", "A bookmark fell out!", "One blank page left!", "We can read my favourite book together again!"], "stops": ["Page one", "Cloud nook", "Feather bend", "Bookmark bay", "Last page", "Reading nest"], "color": "#2d99e5", "route": [[11, 79], [30, 69], [49, 55], [59, 34], [78, 30], [89, 12]]},
  "colour": {"title": "The Missing Rainbow", "hero": "Paint pots", "start": "Our rainbow washed away in the rain! Help us pick the right paints and brush it back into the sky.", "lines": ["A blue splash!", "Pink is swirling in!", "Yellow is shining!", "Our brushes are dancing!", "Look up at the clouds!", "You painted a rainbow big enough for everyone!"], "stops": ["Blue puddle", "Pink pool", "Yellow bend", "Brush bridge", "Cloud steps", "Rainbow ridge"], "color": "#ed4b99", "route": [[14, 84], [43, 88], [49, 64], [33, 46], [66, 42], [82, 17]]},
  "train": {"title": "The Birthday Express", "hero": "Train", "start": "Toot toot! I’m taking a birthday cake up the hill. Find the missing numbers so I can follow the right track!", "lines": ["The wheels are turning!", "The cake made it over the bridge!", "Toot toot! Out of the tunnel!", "The candles are still safe!", "I see party hats!", "Right on time! They saved us a birthday cupcake!"], "stops": ["Ticket booth", "Green bridge", "Tunnel bend", "Candle hill", "Party crossing", "Birthday station"], "color": "#d95339", "route": [[11, 87], [33, 77], [51, 70], [52, 44], [72, 32], [89, 16]]},
  "memory": {"title": "The Panda Sleepover", "hero": "Panda", "start": "It’s bedtime, but my panda friends mixed up their sleeping bags. Find the matching pairs so everyone can get cosy.", "lines": ["One cosy pair!", "The pillows are fluffed!", "We found the blankets!", "Someone is already snoring!", "Time for the night-light!", "All tucked in. Sweet dreams, little pandas!"], "stops": ["Bamboo path", "Pillow pile", "Blanket bend", "Yawn yard", "Lantern lane", "Slumber den"], "color": "#ae64df", "route": [[14, 85], [31, 72], [51, 55], [43, 32], [70, 36], [87, 15]]},
  "bee": {"title": "The Honey Invitation", "hero": "Bee", "start": "I’m planning a honey party! My invitations have holes where letters should be. Can you fill them in so my friends can come?", "lines": ["The first invite is ready!", "The daisies said yes!", "A butterfly is on the way!", "The honey pots are full!", "I hear buzzing at the door!", "Everyone came to our honey party. You’re the guest of honour!"], "stops": ["Wax workshop", "Daisy field", "Petal path", "Honey jars", "Hive door", "Party hive"], "color": "#e49b11", "route": [[12, 87], [32, 72], [43, 48], [66, 44], [75, 24], [91, 16]]},
  "fruit": {"title": "The Picnic Puzzle", "hero": "Apple", "start": "I’m packing fruit for a picnic. Every basket needs enough for both teams. Can you add the fruit together?", "lines": ["The apples are packed!", "The oranges rolled in!", "The baskets balance!", "We found a sunny spot!", "Spread the picnic blanket!", "Everyone gets a juicy snack. You counted just right!"], "stops": ["Apple tree", "Orange grove", "Basket bend", "Sunny hill", "Checkered blanket", "Picnic party"], "color": "#e35a42", "route": [[13, 88], [24, 73], [40, 55], [60, 45], [82, 31], [88, 14]]},
  "patterns": {"title": "The Bubble Parade", "hero": "Duckling", "start": "Splash! The ducklings got jumbled up in the bubbles. Can you spot which colour comes next and lead our parade?", "lines": ["The first ducks lined up!", "A pink duck joined us!", "We bobbed over a wave!", "We squeezed through the foam!", "I hear the finish bell!", "Quack, quack! A perfect parade from beak to tail!"], "stops": ["Little splash", "Pink pool", "Wave jump", "Foam tunnel", "Bell buoy", "Duck lagoon"], "color": "#00b8ca", "route": [[13, 84], [29, 63], [43, 48], [63, 49], [72, 25], [89, 14]]},
  "rhyme": {"title": "The Magic Hat", "hero": "Kitten", "start": "I jumped into a magician’s hat and my tail vanished! Pick words that rhyme to help me undo the spell.", "lines": ["The hat gave a wiggle!", "A star popped out!", "I hear a little purr!", "Something fuzzy is moving!", "Say the last magic rhyme!", "My tail is back. Watch it wiggle!"], "stops": ["Velvet step", "Star trick", "Yarn ball", "Whisker walk", "Magic wand", "Hat stage"], "color": "#b452d9", "route": [[15, 88], [35, 74], [51, 54], [72, 47], [85, 29], [93, 14]]},
  "croc": {"title": "The River Race", "hero": "Crocodile", "start": "My friends are racing leaves down the river. The numbers tell me which way to go. Help me pick the biggest or smallest one!", "lines": ["Our leaf is floating!", "We slipped past the reeds!", "Round the bend we go!", "A splash from the falls!", "The finish line is close!", "Our leaf crossed the line! High five, river racer!"], "stops": ["Leaf dock", "Reed tunnel", "Rock bend", "Splash falls", "Lily pads", "Finish lagoon"], "color": "#12ab80", "route": [[14, 89], [26, 69], [49, 57], [72, 47], [87, 26], [72, 17]]}
};
function mountJourney(board,s){
 const game=s.game,trip=trips[game.id];
 const {title:place,start:story,hero,lines,stops:names,color}=trip;
 const face=game.friend?buddyPicture(game.friend):
   `<span class="coverFriend" style="${coverStyle(game)}"><i class="art"></i></span>`;
 const progress=profile.routes[game.id]??=[];
 const controller=new AbortController(),signal=controller.signal;
 const bar=activity.querySelector('.gamebar');
 board.classList.add('journey');
 activity.classList.add('travelling');
 board.style.setProperty('--vista',`url("${new URL("assets/worlds/"+game.id+".webp",document.baseURI).href}")`);
 board.style.setProperty('--route',color);
 board.dataset.world=game.id;
 board.style.setProperty('--portrait',`url("${new URL('assets/worlds/'+game.id+'-mobile.webp',document.baseURI).href}")`);
 const sync=gameScreen(board,signal,()=>{});
 bar.insertAdjacentHTML('beforeend','<button class="tripMap round" aria-label="Level map">'+mapIcon+'</button><b class="tripInfo"></b>');
 const info=$('.tripInfo'),mapButton=$('.tripMap');
 info.innerHTML='<span></span><time></time>';
 const missionLabel=info.querySelector('span'), clockLabel=info.querySelector('time');
 const replay=()=>`<button class="round tripRead" aria-label="Hear again" ${profile.sound&&englishVoice()?'':'hidden'}>${icon('volume')}</button>`;
 function wireReplay(){
   const b=board.querySelector('.tripRead');
   if(b)b.onclick=()=>speakLine(phrase);
 }
 function updateReplay(){
   const b=board.querySelector('.tripRead');
   if(b)b.hidden=!profile.sound||!englishVoice();
 }
 speech?.addEventListener('voiceschanged',updateReplay,{signal});
 mapButton.onclick=()=>map();
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let inner,stage=0,phase,phrase,started=null,elapsed=0,times=[],timer,auto,tick;
 const now=()=>elapsed+(started===null?0:performance.now()-started);
 function pause(){if(started!==null){elapsed=now();started=null}}
 function resume(){if(phase==='play'&&started===null&&!document.hidden&&!dialog.open)started=performance.now()}
 function clock(){
   missionLabel.textContent='Level '+(stage+1)+' · Mission '+Math.min(5,s.points+1)+' of 5';
   clockLabel.textContent=showTime(Math.floor((times.reduce((a,b)=>a+b,0)+now())/1000));
 }
 function ready(){phase='play';elapsed=0;resume();clock()}
 function clear(next){
   pause();clearInterval(tick);clearTimeout(auto);clearTimeout(timer);clearTimeout(matchTimer);
   inner?.dispose();inner=null;speech?.cancel();phrase='';phase=next;
   board.replaceChildren();board.classList.remove('playingTrip');
   activity.dataset.phase=next;
   info.hidden=mapButton.hidden=next!=='play';
   activity.scrollTop=0;
 }
 function speakLine(line){
   phrase=line;
   if(profile.sound&&!document.hidden)speak(line);
 }
 function dance(){
   pop(710);
   if(!reduced)board.querySelector('.tripHero').animate([{transform:'rotate(-12deg)'},{transform:'translateY(-22%) rotate(12deg)'},{transform:'rotate(-12deg)'}],{duration:530,iterations:2});
 }
 function card(won=false){
   clear(won?'reward':'intro');
   const done=won&&stage===5;
   const stars=won?BubbleScore.level(times):0;
   const line=won?lines[stage]:story;
   board.innerHTML=`<section class="tripCard">
     <button class="tripHero" aria-label="Dance with ${hero} and repeat the story">${face}</button>
     <div><small>${game.name}</small><h2>${done?place:won?'Congratulations!':place}</h2>
     ${won?`<button class="tripPrize" aria-label="${stars} stars">${icon('star')} ${stars}</button>`:''}
     <p>${line}</p>
     ${won?'':replay()}
     ${won?`<strong>Level ${stage+1} · ${showTime(Math.floor(times.reduce((a,b)=>a+b,0)/1000))}</strong>`:''}
     <button class="primary tripGo ${won?'':'startTrip'}">${done?'Dashboard':won?'Next level':'Let’s go!'} ${icon('play')}</button></div></section>`;
   wireReplay();
   board.querySelector('.tripHero').onclick=()=>{dance();speakLine(phrase)};
   if(won){board.querySelector('.tripPrize').onclick=dance;dance()}
   const go=board.querySelector('.tripGo');
   if(won&&!reduced){
     const prize=board.querySelector('.tripPrize');
     const number=prize.lastChild;
     for(let i=1;i<=stars;i++)setTimeout(()=>{if(prize.isConnected)number.data=' '+i},i*30);
   }
   go.onclick=()=>{if(done)location.hash='games';else map(won?stage:-1)};
   go.focus({preventScroll:true});
   speakLine(won?'Congratulations! You earned '+stars+' stars! '+line:story);
 }
 function map(from=-1){
   clear('map');
   const target=from<0?Math.min(5,progress.length):from+1;
   const msg=names[target];
   board.innerHTML=`<div class="tripHeading"><small>${place}</small><div class="tripCall"><div><h2>${msg}</h2><p>Tap level ${target+1}!</p></div>${replay()}</div></div>
    <div class="trailArea"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>
    ${Array.from({length:6},(_,i)=>`<button class="tripStop ${i===target?'beacon':''}" aria-label="${names[i]}, level ${i+1}${progress[i]?', '+progress[i].stars+' stars':''}" ${i>progress.length?'disabled':''}>${i+1}${progress[i]?`<span>${icon('star')}${progress[i].stars}</span>`:i>progress.length?lockIcon:''}</button>`).join('')}
    <div class="trailBuddy">${face}</div></div>`;
   wireReplay();
   const area=board.querySelector('.trailArea'),svg=area.querySelector('svg'),buddy=area.querySelector('.trailBuddy');
   const stops=[...area.querySelectorAll('button')];
   let travelling=from>=0&&!reduced;
   function layout(){
     const tall=board.clientWidth<=board.clientHeight;
     const pts=tall?trip.route.map(([,y],i)=>{
       const bend=5*Math.sin((y+trip.route[0][1])*.15);
       return [(i%2?69:31)+bend,89-i*15.6];
     }):
       trip.route.map(([x,y])=>[x,y]);
     const links=[];
     pts.forEach(([x,y],i)=>{
       Object.assign(stops[i].style,{left:x+'%',top:y+'%'});
       stops[i].onclick=()=>{if(!travelling)begin(i)};
       if(!i)return;
       const [a,b]=pts[i-1],u=(x+a)/2,v=(y+b)/2;
       const segment=' C'+(tall||Math.abs(y-b)>Math.abs(x-a)*1.5?[a,v,x,v]:[u,b,u,y]).join(' ')+' '+x+' '+y;

       if(i<=progress.length)links.push(`<path data-hop="${i}" d="M${a} ${b}${segment}" vector-effect="non-scaling-stroke"/>`);
     });
     svg.innerHTML=links.join('');
     const path=svg.querySelector('[data-hop="'+target+'"]');
     const start=pts[Math.max(0,from)],end=pts[target];
     buddy.classList.toggle('rightSide',tall?end[0]<40:end[0]<15);
     buddy.classList.toggle('belowStop',!tall&&end[1]<24);
     buddy.style.left=end[0]+'%';buddy.style.top=end[1]+'%';
     if(travelling){
       const frames=[];
       for(let i=0;i<=36;i++){
         const p=path.getPointAtLength(path.getTotalLength()*i/36);
         frames.push({left:p.x+'%',top:p.y+'%'});
       }
       frames.unshift({left:start[0]+'%',top:start[1]+'%'});
       frames.push({left:end[0]+'%',top:end[1]+'%'});
       buddy.animate(frames,{duration:1050,easing:'ease-in-out'});
       timer=setTimeout(()=>{travelling=false;layout();pop(940)},1050);
     }
   }
   layout();const observer=new ResizeObserver(()=>{if(!travelling)layout()});
   observer.observe(area);inner={dispose:()=>observer.disconnect()};
   stops[target].focus({preventScroll:true});speakLine(msg+'! Tap level '+(target+1)+'!');
 }
 function begin(i){
   if(i>progress.length||i>5)return;
   clear('play');stage=i;times=[];s.points=0;s.first=null;s.locked=false;
   board.classList.add('playingTrip');
   const host={game,stage,journey:true,enabled:()=>profile.sound,onWin:win,finish,ready};
   if(game.mode==='rocket'||game.mode==='adventure'){
     const field=document.createElement('div');field.className='board';field.dataset.game=game.id;board.append(field);
     inner=(game.mode==='rocket'?mountCountingStars:mountAdventure)(field,host);
   }else{
     s.cards=game.deck?.();s.rounds=game.rounds?.(i);
     board.innerHTML=`<div id="round"></div>`;
     if(s.cards){renderMemory();speak('Find the matching animals!')}else ask();
   }
   ready();tick=setInterval(clock,200);
 }
 function ask(){renderQuestion();$('.option').focus({preventScroll:true});$('#read').click()}
 function win(){
   if(phase!=='play')return;
   pause();times.push(Math.round(now()));elapsed=0;phase='transition';s.points++;clock();
   // Immediate feedback without interrupting the next mission.
   const badge=document.createElement('span');
   badge.className='sparkReward';
   badge.setAttribute('role','status');
   badge.innerHTML=icon('star')+' +'+BubbleScore.stars(times.at(-1));
   board.append(badge);
   if(!reduced)badge.animate([{opacity:0,top:'41%'},{opacity:1,top:'34%',offset:.28},{opacity:1,top:'31%',offset:.78},{opacity:0,top:'28%'}],{duration:740});
   setTimeout(()=>badge.remove(),740);
   if(inner)return;
   speech?.cancel();
   pop(830);
   auto=setTimeout(()=>{
     if(s.points===5){finish();return}
     if(!s.cards)ask();else s.locked=false;
     ready();
   },s.cards?260:920);
   s.locked=true;
 }
 function finish(){
   const ms=times.reduce((a,b)=>a+b,0),old=progress[stage];
   progress[stage]={stars:Math.max(old?.stars||0,BubbleScore.level(times)),ms:Math.min(old?.ms??Infinity,ms)};
   save();card(true);
 }
 document.addEventListener('visibilitychange',()=>document.hidden?pause():resume(),{signal});
 card();
 return {win,pause,resume,soundChanged(){
   sync();updateReplay();inner?.soundChanged?.();
   if(profile.sound&&phrase)speakLine(phrase);
 },dispose(){clear('exit');controller.abort();activity.classList.remove('travelling');delete activity.dataset.phase}};
}
