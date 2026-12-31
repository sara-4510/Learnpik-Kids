'use strict';

// Used by the local server and by independent offline copies.
const BubbleScore=(()=>{
  const limits=[8,12,18,25];
  function stars(milliseconds){
    if(!Number.isSafeInteger(milliseconds)||milliseconds<0)throw new RangeError('Invalid duration');
    return 1+limits.filter(seconds=>milliseconds<=seconds*1000).length;
  }
  function level(durations){
    if(!Array.isArray(durations)||durations.length!==5)throw new RangeError('Five missions required');
    return durations.reduce((sum,ms)=>sum+stars(ms),0);
  }
  return {level,stars,limits};
})();
if(typeof module!=='undefined')module.exports=BubbleScore;
