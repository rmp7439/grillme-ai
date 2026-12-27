/** Derive a practice plan from real answer scores, never from an inferred hiring score. */
export function buildStudyPlan(turns){
 const groups=new Map();
 for(const turn of turns){
  const topic=String(turn.topic||"").trim();
  if(!topic||!Number.isFinite(turn.score))continue;
  const key=topic.toLowerCase();
  const group=groups.get(key)||{topic,total:0,count:0,weakest:turn};
  group.total+=turn.score;group.count++;
  if(turn.score<group.weakest.score)group.weakest=turn;
  groups.set(key,group);
 }
 return [...groups.values()].map(g=>({
  topic:g.topic,score:Math.round(g.total/g.count),count:g.count,
  exercise:g.weakest.improvement,guide:g.weakest.answerGuide,question:g.weakest.question
 })).sort((a,b)=>a.score-b.score||b.count-a.count||a.topic.localeCompare(b.topic)).slice(0,3);
}
