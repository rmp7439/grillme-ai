"use client";
import {topicStats} from "../lib/history.mjs";
import type {Session} from "../lib/history.mjs";
export default function HistoryPanel({sessions,onPractice,onNew,onDelete,onClear}:{sessions:Session[];onPractice:(topic:string)=>void;onNew:()=>void;onDelete:(id:string)=>void;onClear:()=>void}){
 const scores=sessions.map(s=>s.score),topics=topicStats(sessions),recent=sessions.slice(0,10).reverse();
 return <>
 <div className="page-title"><div><div className="eyebrow">YOUR PRACTICE RECORD</div><h1>Progress</h1><p>Track your practice scores and revisit weaker topics.</p></div><button className="primary" onClick={onNew}>New interview →</button></div>
 {!sessions.length?<section className="panel"><h2>No saved sessions yet</h2><p>Enable local history in interview settings, then complete an interview. Only scores, topics and session metadata are saved in this browser.</p><button className="secondary" onClick={onNew}>Configure interview</button></section>:<>
 <div className="stat-grid">{[["Sessions",sessions.length],["Average score",Math.round(scores.reduce((a,b)=>a+b,0)/scores.length)+"/100"],["Best score",Math.max(...scores)+"/100"]].map(([label,value])=><section className="panel stat" key={label}><div className="eyebrow">{label}</div><strong>{value}</strong></section>)}</div>
 <div className="report-grid dashboard-grid"><section className="panel"><h2>Recent practice scores</h2><p>Last {recent.length} saved sessions, oldest to newest.</p><div className="chart" role="img" aria-label={recent.map(s=>new Date(s.date).toLocaleDateString()+": "+s.score+" out of 100").join("; ")}>{recent.map(s=><div className="chart-col" key={s.id}><strong>{s.score}</strong><div className="chart-track"><i style={{height:s.score+"%"}}/></div><small>{new Date(s.date).toLocaleDateString(undefined,{month:"short",day:"numeric"})}</small></div>)}</div></section>
 <section className="panel"><h2>Targeted revision</h2><p>Lowest-scoring topics across saved interviews. Topic names are matched as written by the AI.</p>{topics.slice(0,6).map(t=><div className="weak-row" key={t.topic}><div><strong>{t.topic}</strong><small>{t.score}/100 · {t.count} answer{t.count!==1?"s":""}</small></div><button className="secondary" onClick={()=>onPractice(t.topic)}>Practice →</button></div>)}</section></div>
 <section className="panel review"><div className="panel-head"><div><h2>Previous interviews</h2><p>Saved on this device only. Up to 30 sessions.</p></div><button className="text-button danger" onClick={onClear}>Clear all</button></div>{sessions.map(s=><div className="history-row" key={s.id}><div><strong>{s.mode} · {s.difficulty}</strong><small>{new Date(s.date).toLocaleString()} · {s.style} · {s.topics.length} questions</small></div><span className="pill">{s.score}/100</span><button className="text-button danger" onClick={()=>onDelete(s.id)} aria-label={"Delete session from "+new Date(s.date).toLocaleString()}>Delete</button></div>)}</section>
 <p className="meta">AI practice scores are approximate, not comparable hiring assessments. No résumé text or raw answers are stored in history; AI-generated topic names may include project details.</p>
 </>}
 </>;
}
