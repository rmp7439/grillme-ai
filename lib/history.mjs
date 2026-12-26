import {aggregateRubric,endingScore} from "./interview.mjs";
export const HISTORY_KEY="grillme.history.v1";
const validScore=n=>typeof n==="number"&&Number.isFinite(n)&&n>=0&&n<=100;
export function summarizeSession({id,date,mode,difficulty,style,turns}){
  return {id,date,mode,difficulty,style,score:endingScore(turns.map(t=>t.score)),rubric:aggregateRubric(turns),topics:turns.map(t=>({topic:t.topic.slice(0,120),score:t.score}))};
}
export function parseHistory(raw){
  try{
    const data=JSON.parse(raw||"[]");
    if(!Array.isArray(data))return [];
    return data.filter(s=>s&&typeof s.id==="string"&&typeof s.date==="string"&&Number.isFinite(Date.parse(s.date))&&typeof s.mode==="string"&&typeof s.difficulty==="string"&&validScore(s.score)&&s.rubric&&["accuracy","depth","evidence","clarity"].every(k=>validScore(s.rubric[k]))&&Array.isArray(s.topics)&&s.topics.length>0&&s.topics.length<=8&&s.topics.every(t=>t&&typeof t.topic==="string"&&validScore(t.score))).slice(0,30);
  }catch{return [];}
}
export function topicStats(sessions){
  const groups=new Map();
  for(const s of sessions)for(const t of s.topics){
    const key=t.topic.trim().toLowerCase();
    if(!key)continue;
    const g=groups.get(key)||{topic:t.topic,total:0,count:0};
    g.total+=t.score;g.count++;groups.set(key,g);
  }
  return [...groups.values()].map(({topic,total,count})=>({topic,score:Math.round(total/count),count})).sort((a,b)=>a.score-b.score||b.count-a.count);
}
