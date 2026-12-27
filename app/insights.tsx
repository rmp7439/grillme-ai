"use client";
import {useState} from "react";
import type {Competency,Rubric} from "../lib/interview.mjs";
import type {StudyTask} from "../lib/analytics.mjs";

const axes=[["accuracy","Accuracy"],["depth","Depth"],["evidence","Evidence"],["clarity","Clarity"]] as const;
const radarPoints=(r:Rubric)=>`50% ${50-r.accuracy*.45}% , ${50+r.depth*.45}% 50%, 50% ${50+r.evidence*.45}%, ${50-r.clarity*.45}% 50%`;
export function RadarView({rubric,behavioral=false}:{rubric:Rubric;behavioral?:boolean}){
 return <div className="radar-wrap" role="img" aria-label={axes.map(([key,label])=> (behavioral&&key==="accuracy"?"Relevance":label)+": "+rubric[key]+"/100").join(", ")}>
  <div className="radar-chart">
   {[100,75,50,25].map(v=><span className="radar-ring" key={v} style={{width:v*.6364+"%",height:v*.6364+"%"}}/>)}
   <span className="radar-axis horizontal"/><span className="radar-axis vertical"/>
   <span className="radar-fill" style={{clipPath:`polygon(${radarPoints(rubric)})`}}/>
   <span className="radar-label north">{behavioral?"Relevance":"Accuracy"} <b>{rubric.accuracy}</b></span>
   <span className="radar-label east">Depth <b>{rubric.depth}</b></span>
   <span className="radar-label south">Evidence <b>{rubric.evidence}</b></span>
   <span className="radar-label west">Clarity <b>{rubric.clarity}</b></span>
  </div>
 </div>;
}
export function ScoreTrend({scores}:{scores:number[]}){
 return <section className="panel review score-trend"><h2>Question scores</h2><div className="trend-bars" role="img" aria-label={scores.map((score,i)=>`Question ${i+1}: ${score} out of 100`).join("; ")}>{scores.map((score,i)=><div className="trend-col" key={i}><b>{score}</b><div className="trend-track"><i style={{height:score+"%"}}/></div><small>Q{i+1}</small></div>)}</div></section>;
}
export function CompetencyMap({items,roleOnly,onPractice}:{items:Competency[];roleOnly:boolean;onPractice?:(topic:string)=>void}){
 return <details className="panel review competency-map"><summary>Target-role competency map <span className="pill">{items.length} skills</span></summary>
 {!items.length?<p>No role mapping was returned. Your interview and report are still available.</p>:<>
 <p className="meta">AI-suggested practice topics, not employer requirements or a hiring assessment. Quotes are checked against the text you supplied; they do not prove proficiency.</p>
 {items.map((item,i)=><div className="competency-row" key={i}><div><strong>{item.skill}</strong><small>{item.roleEvidence?`Target: “${item.roleEvidence}”`:"Inferred from target role"}</small>{item.resumeEvidence&&<small>Résumé: “{item.resumeEvidence}”</small>}</div><div className="competency-status"><span className={"pill "+(item.resumeEvidence?"evidence-found":"")}>{roleOnly?"Not assessed":item.resumeEvidence?"Evidence found":"Not shown"}</span>{onPractice&&<button className="text-button" onClick={()=>onPractice(item.skill)}>Practice →</button>}</div></div>)}
 </>}
 </details>;
}
export function StudyPlan({tasks,onPractice}:{tasks:StudyTask[];onPractice:(topic:string)=>void}){
 const [done,setDone]=useState<string[]>([]);
 return <section className="panel review study-plan"><div className="panel-head"><div><h2>Personal study plan</h2><p className="meta">Prioritized by your lowest topic scores. Progress is for this report only.</p></div><span className="pill">{done.length}/{tasks.length} done</span></div>
 {tasks.map((t,i)=><div className="study-row" key={t.topic}><div className="study-head"><label className="study-check"><input type="checkbox" checked={done.includes(t.topic)} onChange={e=>{const checked=e.target.checked;setDone(old=>checked?[...new Set([...old,t.topic])]:old.filter(x=>x!==t.topic));}}/><span><strong>Session {i+1} · {t.topic}</strong><small>{t.score}/100 · {t.count} answer{t.count===1?"":"s"}</small></span></label><button className="secondary" onClick={()=>onPractice(t.topic)}>Practice →</button></div><details className="study-details"><summary>Study exercise</summary><p>{t.exercise}</p><p><strong>Revisit:</strong> {t.question}</p><ul>{t.guide.map((g,j)=><li key={j}>{g}</li>)}</ul><p>Try explaining the answer from memory, then repeat a focused interview.</p></details></div>)}
 </section>;
}
