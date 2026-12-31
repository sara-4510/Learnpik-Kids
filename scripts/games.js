// Each game has a stable id for local progress. The library, filters and routes
// are generated from this catalogue. The cover index selects a tile in a 2 x 3 sheet.
const categories = {
  'All games': { icon: 'all' },
  Letters: { glyph: 'Aa', colour: '#4484fa' },
  Numbers: { glyph: '123', colour: '#fa893b' },
  Shapes: { icon: 'shapes', colour: '#08b8af' },
  Words: { icon: 'words', colour: '#19b987' },
  Puzzles: { icon: 'puzzle', colour: '#9653ee' }
};

function shuffle(values) {
  const a = [...values];
  for (let i=a.length-1; i>0; --i) {
    const j=Math.floor(Math.random()*(i+1));
    [a[i],a[j]]=[a[j],a[i]];
  }
  return a;
}
function choose(values) { return values[Math.floor(Math.random()*values.length)]; }
function randomInt(low, high) { return low + Math.floor(Math.random()*(high-low+1)); }
function options(answer, alternatives, total=3) {
  const pool = [...new Set(alternatives)].filter(v=>v!==answer);
  return shuffle([answer,...shuffle(pool).slice(0,total-1)]);
}
function nearby(n, low=1, high=20) {
  return options(n,[n-1,n+1,n-2,n+2].filter(x=>x>=low && x<=high));
}
function round(prompt, scene, answer, choices, hint, extra={}) {
  return {prompt,scene,answer,choices,hint,...extra};
}
const pictures = {
  cat:'🐱', dog:'🐶', pig:'🐷', bee:'🐝', fox:'🦊', cow:'🐮', hen:'🐔',
  fish:'🐟', frog:'🐸', duck:'🦆', lion:'🦁', panda:'🐼', rabbit:'🐰',
  apple:'🍎', banana:'🍌', sun:'☀️', car:'🚗', bus:'🚌', ball:'⚽',
  hat:'🎩', book:'📘', cake:'🍰', tree:'🌳', moon:'🌙', star:'⭐',
  kite:'🪁', boat:'⛵', sock:'🧦', bed:'🛏️', key:'🔑', cup:'☕',
  egg:'🥚', shoe:'👟', bell:'🔔', bear:'🐻', mouse:'🐭', house:'🏠'
};
function picture(word) {
  return `<span class="picture" role="img" aria-label="${word}">${pictures[word]}</span>`;
}
const polygons = {
  circle:'<circle cx="50" cy="50" r="42"/>',
  triangle:'<path d="M50 8 96 88H4Z"/>',
  square:'<rect x="10" y="10" width="80" height="80" rx="3"/>',
  rectangle:'<rect x="4" y="25" width="92" height="50" rx="3"/>',
  heart:'<path d="M50 90C-44 30 34-13 50 22 66-13 144 30 50 90Z"/>',
  star:'<path d="M50 5 64 35 97 39 73 63 79 96 50 80 21 96 27 63 3 39 36 35Z"/>',
  hexagon:'<path d="M28 10H72L95 50 72 90H28L5 50Z"/>'
};
const shapeClues = {
  circle:'Find the round shape with no corners.', triangle:'Count three corners.',
  square:'Look for four equal straight sides.', rectangle:'Find two long sides and two short sides.',
  heart:'Look for two curves and a point at the bottom.', star:'Look for five tips.', hexagon:'Count six straight sides.'
};
function shape(name) {
  return `<svg viewBox="0 0 100 100" class="figure" aria-hidden="true">${polygons[name]}</svg>`;
}
const paint = {red:'#f14548',blue:'#2774f7',green:'#14ad59',yellow:'#ffd51f',purple:'#8836df',pink:'#fa85c8',orange:'#ff8b15'};
function duck(colour) {
  return `<svg role="img" aria-label="${colour} duck" viewBox="0 0 100 92" class="duck">
    <path d="M79 28q20-3 17 6-1 10-20 10" fill="#f78016"/>
    <path d="M44 43C26 48 12 37 7 37-3 64 16 84 46 84Q94 85 78 48C98 33 84 5 63 5Q30 6 44 43" fill="${paint[colour]}"/>
    <ellipse cx="37" cy="61" rx="21" ry="11" fill="white" opacity=".34"/>
    <circle cx="70" cy="24" r="5" fill="#27224b"/><circle cx="71" cy="22" r="1.8" fill="white"/>
  </svg>`;
}
const games = [
  {
    id:'bubble-abc', name:'Bubble ABC', category:'Letters', age:'4–6', cover:'assets/adventures/ocean-cover.webp',
    mode:'adventure', world:'ocean', friend:'turtle',
    intro:'Help the turtle pop all three matching bubbles. Big letters and little letters both count. Tap Hint to see one that matches.'
  },
  {
    id:'bunny-maths', name:'Bunny Maths', category:'Numbers', age:'4–7', cover:'assets/adventures/garden-cover.webp',
    mode:'adventure', world:'garden', friend:'bunny',
    intro:'Tap each carrot or drag it to the basket. Count both groups together, then tap the total to feed the bunny.'
  },
  {
    id:'shape-cove', name:'Shape Cove', category:'Shapes', age:'4–6', cover:'assets/adventures/cove-cover.webp',
    mode:'adventure', world:'cove', friend:'crab',
    intro:'Drag a treasure to its matching shadow. You can also tap the treasure and then tap the shadow. Fill every shadow to earn a star.'
  },
  {
    id:'word-wings', name:'Word Wings', category:'Words', age:'5–8', cover:'assets/adventures/jungle-cover.webp',
    mode:'adventure', world:'jungle', friend:'parrot',
    intro:'Listen to the parrot and look at the picture. Spell the word from left to right. Tap each letter or drag it into the next empty space.'
  },
  {
    id:'firefly-echo', name:'Firefly Echo', category:'Puzzles', age:'4–8', cover:'assets/adventures/night-cover.webp',
    mode:'adventure', world:'night', friend:'owl',
    intro:'Watch the fireflies light up. Tap the same ones in the same order. Press Replay to watch the whole pattern again.'
  },
  {
    id:'abc', name:'ABC Safari', category:'Letters', age:'4–6', cover:0,
    intro:'Match each big letter to its little letter.',
    rounds(stage=0) {
      const letters='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      return shuffle(stage===5?'Z'+shuffle(letters.slice(0,25)).slice(0,4).join(''):letters.slice(stage*5,stage*5+5)).map((letter,i)=>{
        const answer=letter.toLowerCase();
        return round('Find the matching small letter',`<span class="bigLetter">${letter}</span>`,
          answer,options(answer,letters.toLowerCase(),i<3?3:4),
          `Big ${letter} and little ${answer} are a pair. Find ${answer}.`,
          {voice:`Find the small letter for capital ${letter}.`,fact:`${letter} and ${answer} are a pair!`});
      });
    }
  },
  {
    id:'stars-count', name:'Counting Stars', category:'Numbers', age:'4–6', cover:1,
    mode:'rocket',
    intro:'Tap the glowing stars or drag them to the fox. Tap the speaker beside the number to hear your mission. When the count matches the goal, press Launch! Tap a numbered spot or Undo to put a star back.'
  },
  {
    id:'shapes', name:'Shape Builder', category:'Shapes', age:'4–6', cover:2,
    intro:'Find the shape that fits the outline.',
    rounds(stage=0) {
      return shuffle(Object.keys(polygons)).slice(0,5).map(name=>round(
        `Which one is a ${name}?`,`<div class="outline">${shape(name)}</div>`,name,
        options(name,Object.keys(polygons)),shapeClues[name],{show:shape,fact:`It’s a ${name}!`}
      ));
    }
  },
  {
    id:'words', name:'First Words', category:'Words', age:'4–7', cover:3,
    intro:'Look at each picture and find its name.',
    rounds(stage=0) {
      const list=Object.keys(pictures);
      return shuffle(list).slice(0,5).map(word=>round(
        'Which word matches the picture?',picture(word),word,
        options(word,list.filter(w=>w[0]!==word[0])),
        `Look for a word that starts with “${word[0]}”.`,{fact:`${word} is right!`}
      ));
    }
  },
  {
    id:'colour', name:'Colour Splash', category:'Shapes', age:'4–6', cover:4,
    intro:'Choose the right paint to colour the picture.',
    rounds(stage=0) {
      return shuffle(Object.keys(paint)).slice(0,5).map((colour,i)=>{
        const name=['star','heart','square','circle','triangle'][i];
        return round(`Paint the ${name} ${colour}`,`<div class="paintable" style="--paint:${paint[colour]}">${shape(name)}</div>`,
          colour,options(colour,Object.keys(paint)),`Find this colour:`,
          {show:c=>`<span class="swatch" style="background:${paint[c]}"></span>`,
          hintImage:`<i class="sample" style="background:${paint[colour]}"></i>`,fact:`A ${colour} ${name}!`});
      });
    }
  },
  {
    id:'train', name:'Number Train', category:'Numbers', age:'5–7', cover:5,
    intro:'Find the missing number in each train.',
    rounds(stage=0) {
      return (stage>=4?[1,2,2,2,2]:[1,1,1,2,2]).map((step,i)=>{
        const start=randomInt(1+stage,i<2?6+stage:14);
        const values=[0,1,2,3].map(n=>start+n*step);
        const index=[3,2,1,3,2][i];
        const line=values.map((n,j)=>`<span class="wagon ${index===j?'blank':''}">${index===j?'?':n}</span>`).join('');
        return round('Which number is missing?',`<div class="train">${line}</div>`,values[index],nearby(values[index]),
          `Start at ${start} and count up by ${step}.`,{fact:values.join(', ')+'!'});
      });
    }
  },
  {
    id:'memory', name:'Memory Match', category:'Puzzles', age:'4–8', cover:6,
    intro:'Turn over two cards at a time. Find all five animal pairs.',
    mode:'pairs', deck() {
      const animals=shuffle(['panda','fox','dog','pig','cat','lion','frog','bee','cow','duck','rabbit','fish']).slice(0,5);
      return shuffle([...animals,...animals]);
    }
  },
  {
    id:'bee', name:'Spelling Bee', category:'Letters', age:'5–8', cover:7,
    intro:'Say the name of the picture and fill the gap.',
    rounds(stage=0) {
      const words=shuffle(['cat','dog','pig','cow','sun','hat','bus','fox','car','key','bed','hen','egg','cup','bee']);
      return words.slice(0,5).map((word,i)=>{
        const pos=[0,0,2,1,1][(i+stage)%5];
        const answer=word[pos];
        const wrong=shuffle('abcdefghijklmnopqrstuvwxyz').filter(c=>c!==answer && !pictures[word.slice(0,pos)+c+word.slice(pos+1)]);
        const clue=[...word].map((c,j)=>j===pos?'<span class="blank">?</span>':c).join('');
        return round('Which letter is missing?',picture(word)+`<span class="spelling">${clue}</span>`,
          answer,options(answer,wrong),`Spell it slowly: ${[...word].join(' · ')}`,
          {voice:`The word is ${word}. Which letter is missing?`,fact:`${[...word].join(' · ')} spells ${word}!`});
      });
    }
  },
  {
    id:'fruit', name:'Fruit Maths', category:'Numbers', age:'5–8', cover:8,
    intro:'Add the two groups of fruit together.',
    rounds(stage=0) {
      return [3,4,5,7,9].map(n=>{
        const total=Math.min(10,randomInt(n,n+1)+Math.floor(stage/2)), a=randomInt(Math.max(1,total-5),Math.min(total-1,5)), b=total-a;
        const scene=`<div class="fruit"><div>${'🍎'.repeat(a)}</div>+<div>${'🍊'.repeat(b)}</div></div>`;
        return round(`What is ${a} + ${b}?`,scene,total,nearby(total,1,10),
          `Start at ${a} and count on ${b} more. Count each orange once.`,{fact:`${a} + ${b} = ${total}!`});
      });
    }
  },
  {
    id:'patterns', name:'Pattern Pals', category:'Puzzles', age:'5–8', cover:9,
    intro:'Follow the repeating ducks. Which colour comes next?',
    rounds(stage=0) {
      return ['0101','01010','012012','00100','01101'].map((sequence,i)=>{
        const colours=shuffle(['yellow','pink','blue','green']).slice(0,3);
        const size=i<2?2:3, repeat=sequence.slice(0,size);
        const answer=colours[repeat[sequence.length%size]];
        const scene=`<div class="ducks">${[...sequence].map(n=>duck(colours[n])).join('')}<b class="blank">?</b></div>`;
        return round('Which duck comes next?',scene,answer,shuffle(colours),
          `This part repeats: ${[...repeat].map(n=>colours[n]).join(', ')}.`,
          {show:duck,fact:`The ${answer} duck comes next!`});
      });
    }
  },
  {
    id:'rhyme', name:'Rhyme Time', category:'Words', age:'5–8', cover:10,
    intro:'Say the words out loud. Listen for matching endings.',
    rounds(stage=0) {
      const pairs=[['cat','hat'],['frog','dog'],['bee','key'],['mouse','house'],['bell','shell'],['sun','run'],['cake','snake'],['bear','chair'],['shoe','blue'],['car','star']];
      return shuffle(pairs).slice(0,5).map(([word,answer])=>round(
        `What rhymes with “${word}”?`,picture(word),answer,options(answer,pairs.map(pair=>pair[1])),
        `Say “${word}” and “${answer}”. Hear the matching ending?`,{fact:`${word} and ${answer} rhyme!`,readChoices:true}
      ));
    }
  },
  {
    id:'croc', name:'Hungry Croc', category:'Numbers', age:'5–8', cover:11,
    intro:'Look at the numbers and feed the crocodile.',
    rounds(stage=0) {
      return [8,10,14,20,30].map((limit,i)=>{
        const nums=shuffle(Array.from({length:limit+stage*2},(_,j)=>j+1)).slice(0,3);
        const big=i%2===0, size=big?'biggest':'smallest';
        const answer=big?Math.max(...nums):Math.min(...nums);
        return round(`Feed Croc the ${size} number`,'<span class="picture" role="img" aria-label="Crocodile">🐊</span>',answer,nums,
          `In order: ${[...nums].sort((a,b)=>a-b).join(', ')}. Pick the ${big?'last':'first'} one.`,
          {fact:`${answer} is the ${size}!`});
      });
    }
  }
];
