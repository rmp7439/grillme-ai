"use client";
import {useState} from "react";
import {MODES,LEVELS,QUESTION_COUNT,endingScore} from "../lib/interview.mjs";
import type {InterviewResponse} from "../lib/interview.mjs";
type Turn={question:string;answer:string;feedback:string;improvement:string;score:number};
const sample="Computer engineering student. Built a React and Node.js employee onboarding app with resumable document uploads and PostgreSQL storage. Developed an Electron desktop inventory tool with SQLite reporting and Excel export. Skills: TypeScript, Python, SQL, REST APIs, Git.";
const descriptions=["Explain your project decisions and trade-offs.","Test the foundations behind your tech stack.","Practice against a specific job description.","Probe weak answers with tougher follow-ups."];
export default function Home(){
  const [resume,setResume]=useState(""),[job,setJob]=useState(""),[mode,setMode]=useState(MODES[0]),[difficulty,setDifficulty]=useState("Intermediate");
  const [stage,setStage]=useState<"setup"|"interview"|"report">("setup"),[loading,setLoading]=useState(false),[error,setError]=useState("");
  const [question,setQuestion]=useState(""),[topic,setTopic]=useState(""),[claims,setClaims]=useState<string[]>([]),[answer,setAnswer]=useState(""),[turns,setTurns]=useState<Turn[]>([]),[report,setReport]=useState<InterviewResponse|null>(null);
  const [consent,setConsent]=useState(false);
  async function send(action:"start"|"answer"){
    setLoading(true);setError("");
    try{
      const r=await fetch("/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,resume,job,mode,difficulty,history:turns.map(({question,answer})=>({question,answer})),question,answer})});
      const p=await r.json(); if(!r.ok)throw new Error(p.error||"Something went wrong.");
      const result=p as InterviewResponse;
      if(action==="start"){setClaims(result.claims??[]);setQuestion(result.question);setTopic(result.topic);setStage("interview");}
      else{
        const next=[...turns,{question,answer,feedback:result.feedback!,improvement:result.improvement!,score:result.score!}];
        setTurns(next);setAnswer("");
        if(next.length===QUESTION_COUNT){setReport(result);setStage("report");}
        else{setQuestion(result.question);setTopic(result.topic);}
      }
    }catch(e){setError(e instanceof Error?e.message:"Request failed. Please retry.");}finally{setLoading(false);}
  }
  function reset(){setStage("setup");setTurns([]);setQuestion("");setTopic("");setAnswer("");setReport(null);setClaims([]);setError("");}
  const step=stage==="setup"?0:stage==="interview"?1:2;
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><span className="mark">G<span>.</span></span><span>GrillMe<span className="accent"> AI</span></span></div>
      <div className="side-label">YOUR SESSION</div>
      <nav>{["Configure interview","Interview room","Performance report"].map((label,i)=><div key={label} className={"nav-item "+(i===step?"active":"")}><span className="nav-num">{i<step?"✓":String(i+1).padStart(2,"0")}</span>{label}</div>)}</nav>
      <div className="side-bottom"><div className="side-dot"/>Practice, not a hiring decision.<p>Take ownership of every project on your résumé.</p></div>
    </aside>
    <main className="main">
      <header className="topbar"><span>Interview workspace</span><span className="session"><i/> AI practice session</span></header>
      <div className="content">
        {stage==="setup"&&<>
          <div className="hero"><div className="eyebrow">TECHNICAL INTERVIEW PREP</div><h1>Defend your résumé.<br/><em>Own your projects.</em></h1><p>Practice specific, challenging questions based on the work you actually built.</p></div>
          <div className="setup-grid">
            <section className="panel resume-panel"><div className="panel-head"><div><h2>Your experience</h2><p>Paste project descriptions, skills and experience.</p></div><button className="text-button" onClick={()=>setResume(sample)} disabled={loading}>Use sample</button></div>
              <label htmlFor="resume">Résumé / project experience</label><textarea id="resume" rows={8} maxLength={12000} value={resume} onChange={e=>setResume(e.target.value)} placeholder="Paste your résumé text or describe your projects..." />
              <div className="char">{resume.length.toLocaleString()} / 12,000</div>
              <label htmlFor="job">Target job description <span className="muted">(optional)</span></label><textarea id="job" rows={3} maxLength={4000} value={job} onChange={e=>setJob(e.target.value)} placeholder="Paste a role description to tailor your interview."/>
              <label className="consent"><input type="checkbox" checked={consent} onChange={e=>setConsent(e.target.checked)}/> I understand the text and my answers are sent to the configured AI provider. I have removed personal or confidential information.</label>
            </section>
            <section className="panel options"><h2>Interview settings</h2><p>Choose your focus and challenge level.</p><label>Interview mode</label><div className="mode-list">{MODES.map((m,i)=><button type="button" key={m} onClick={()=>setMode(m)} aria-pressed={mode===m} className={"mode "+(mode===m?"selected":"")}><span className="radio"/><span><strong>{m}</strong><small>{descriptions[i]}</small></span></button>)}</div>
              <label>Difficulty</label><div className="segment">{LEVELS.map(d=><button key={d} aria-pressed={difficulty===d} onClick={()=>setDifficulty(d)} className={difficulty===d?"selected":""}>{d}</button>)}</div><div className="meta">5 questions · Adaptive feedback</div>
              <button className="primary" disabled={loading||resume.trim().length<30||!consent||(mode==="Role-specific"&&!job.trim())} onClick={()=>send("start")}>{loading?"Preparing your interview…":"Start interview →"}</button>
            </section>
          </div>
        </>}
        {stage==="interview"&&<>
          <div className="page-title"><div><div className="eyebrow">{mode} / {difficulty}</div><h1>Your interview</h1></div><span className="pill">Question {turns.length+1} of {QUESTION_COUNT}</span></div>
          <div className="progress"><div style={{width:((turns.length)/QUESTION_COUNT*100)+"%"}}/></div>
          <div className="interview-grid"><section className="panel question-panel"><div className="eyebrow">INTERVIEWER · {topic}</div><h2>{question}</h2><label htmlFor="answer">Your answer</label><textarea id="answer" rows={8} maxLength={4000} value={answer} onChange={e=>setAnswer(e.target.value)} placeholder="Explain your reasoning, design decisions and trade-offs."/><div className="actions"><button className="text-button" disabled={loading} onClick={()=>{if(window.confirm("End this interview and lose the current answers?"))reset();}}>End interview</button><button className="primary" disabled={loading||answer.trim().length<3} onClick={()=>send("answer")}>{loading?"Evaluating answer…":turns.length===QUESTION_COUNT-1?"Finish & see report →":"Submit answer →"}</button></div></section>
          <section className="panel detail-panel"><h2>Interview focus</h2><div className="tags">{claims.map(c=><span key={c}>{c}</span>)}</div>{turns.length>0&&<><hr/><div className="eyebrow">LAST ANSWER FEEDBACK</div><div className="score-small">{turns.at(-1)!.score}<span>/100</span></div><p>{turns.at(-1)!.feedback}</p><h3>Improve your answer</h3><p>{turns.at(-1)!.improvement}</p></>}</section></div>
        </>}
        {stage==="report"&&report&&<>
          <div className="page-title"><div><div className="eyebrow">INTERVIEW COMPLETE</div><h1>Performance report</h1><p>Review your answers and build your revision plan.</p></div><button className="secondary" onClick={reset}>New interview</button></div>
          <div className="report-grid"><section className="panel summary-panel"><div className="eyebrow">PRACTICE SCORE</div><div className="big-score">{endingScore(turns.map(t=>t.score))}<span>/100</span></div><p>{report.summary}</p><div className="meta">AI-generated practice feedback, not a hiring assessment.</div></section><section className="panel"><h2>Knowledge gaps</h2><ul>{report.gaps?.length?report.gaps.map(g=><li key={g}>{g}</li>):<li>No specific gaps identified in this practice session.</li>}</ul><h2>Revision roadmap</h2><ol>{report.revision?.map(r=><li key={r}>{r}</li>)}</ol></section></div>
          <section className="panel review"><h2>Answer review</h2>{turns.map((t,i)=><details key={i}><summary><span>{i+1}. {t.question}</span><span className="pill">{t.score}/100</span></summary><p><strong>Your answer:</strong> {t.answer}</p><p><strong>Feedback:</strong> {t.feedback}</p><p><strong>Improve:</strong> {t.improvement}</p></details>)}</section>
        </>}
        {error&&<div role="alert" className="error">{error}</div>}
      </div>
    </main>
  </div>;
}
