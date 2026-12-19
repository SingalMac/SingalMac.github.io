(function(root){
'use strict';
// Presentation follows the actual rally evidence, never a predicted result.
function point(won,events=[],start=0,duration=1800){const decisive=events.at(-1),directed=!!decisive?.order&&decisive.feasible!==false&&decisive.followed===true;return {won,directed:won&&directed,ids:[...new Set(decisive?.actorIds||[])],start,duration,line:won?(directed?'약속대로!':'나이스!'):'다음 공!'};}
root.MatchFeel={point};if(typeof module!=='undefined')module.exports=root.MatchFeel;
})(typeof window!=='undefined'?window:globalThis);
