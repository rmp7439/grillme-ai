"use client";
import {useEffect,useRef,useState} from "react";
import {combineDictation,dictationStats,estimatedRate} from "../lib/voice.mjs";
import type {DictationStats} from "../lib/voice.mjs";

type RecognitionResult={isFinal:boolean;0:{transcript:string}};
type RecognitionEvent={results:ArrayLike<RecognitionResult>};
type Recognition={
 lang:string;continuous:boolean;interimResults:boolean;
 onstart:(()=>void)|null;onend:(()=>void)|null;
 onresult:((event:RecognitionEvent)=>void)|null;
 onerror:((event:{error:string})=>void)|null;
 start:()=>void;stop:()=>void;abort:()=>void;
};
type SpeechWindow=Window&{SpeechRecognition?:new()=>Recognition;webkitSpeechRecognition?:new()=>Recognition};
type Capture={recognition:Recognition;started:number|null;final:string;timeout:ReturnType<typeof setTimeout>|null;watchdog:ReturnType<typeof setTimeout>|null};

export function VoiceControls({question,answer,disabled,onAnswer,onCapture,onBusyChange}:{question:string;answer:string;disabled:boolean;onAnswer:(text:string)=>void;onCapture:(stats:DictationStats)=>void;onBusyChange:(active:boolean)=>void}){
 const [supported,setSupported]=useState(false),[canSpeak,setCanSpeak]=useState(false),[speaking,setSpeaking]=useState(false);
 const [phase,setPhase]=useState<"idle"|"starting"|"listening"|"stopping">("idle"),[message,setMessage]=useState(""),[interim,setInterim]=useState("");
 const active=useRef<Capture|null>(null),utterance=useRef<SpeechSynthesisUtterance|null>(null);
 useEffect(()=>{
  const w=window as SpeechWindow;setSupported(!!(w.SpeechRecognition||w.webkitSpeechRecognition));
  setCanSpeak("speechSynthesis" in w&&"SpeechSynthesisUtterance" in w);
  return ()=>{
   const c=active.current;active.current=null;
   if(c){if(c.timeout)clearTimeout(c.timeout);if(c.watchdog)clearTimeout(c.watchdog);c.recognition.onend=null;c.recognition.onerror=null;c.recognition.onresult=null;c.recognition.onstart=null;try{c.recognition.abort();}catch{}}
   if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;window.speechSynthesis.cancel();utterance.current=null;}
  };
 },[]);
 function stopReading(){if(utterance.current){utterance.current.onend=null;utterance.current.onerror=null;utterance.current=null;window.speechSynthesis.cancel();}setSpeaking(false);}
 function readQuestion(){
  if(speaking){stopReading();return;}
  if(!canSpeak||disabled||active.current)return;
  setMessage("");const u=new SpeechSynthesisUtterance(question);u.lang="en-IN";u.rate=.95;
  // Use a local English voice when available; otherwise retain the browser default.
  const local=window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang==="en-IN")||window.speechSynthesis.getVoices().find(v=>v.localService&&v.lang.startsWith("en"));
  if(local)u.voice=local;
  utterance.current=u;setSpeaking(true);
  u.onend=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);}};
  u.onerror=()=>{if(utterance.current===u){utterance.current=null;setSpeaking(false);setMessage("Question audio is unavailable. You can read the question instead.");}};
  try{window.speechSynthesis.speak(u);}catch{utterance.current=null;setSpeaking(false);setMessage("Question audio is unavailable.");}
 }
 function finish(c:Capture,reason=""){
  if(active.current!==c)return;
  active.current=null;if(c.timeout)clearTimeout(c.timeout);if(c.watchdog)clearTimeout(c.watchdog);
  const elapsed=c.started===null?0:Math.max(0,(performance.now()-c.started)/1000);
  if(c.final.trim()){onCapture(dictationStats(c.final,elapsed));}
  c.recognition.onend=null;c.recognition.onerror=null;c.recognition.onstart=null;c.recognition.onresult=null;
  setPhase("idle");setInterim("");onBusyChange(false);
  setMessage(reason||(c.final.trim()?"Dictation complete. Review your answer before submitting.":"No speech was recognized. Try again or type your answer."));
 }
 function stopDictation(){
  const c=active.current;if(!c)return;
  setPhase("stopping");if(c.timeout)clearTimeout(c.timeout);
  if(c.started===null){try{c.recognition.abort();}catch{}finish(c,"Microphone cancelled.");return;}
  c.watchdog=setTimeout(()=>{try{c.recognition.abort();}catch{}finish(c,"Dictation ended. Review the recognized text.");},2500);
  try{c.recognition.stop();}catch{finish(c,"Dictation ended. Review the recognized text.");}
 }
 function startDictation(){
  if(disabled||active.current)return;
  const w=window as SpeechWindow,Ctor=w.SpeechRecognition||w.webkitSpeechRecognition;
  if(!Ctor)return;
  stopReading();setMessage("");setInterim("");
  const base=answer.trimEnd();
  if(base.length>=4000){setMessage("Answer limit reached. Edit your answer before recording more.");return;}
  let recognition:Recognition;
  try{recognition=new Ctor();}catch{setMessage("Microphone dictation is unavailable. Type your answer instead.");return;}
  recognition.lang="en-IN";recognition.continuous=true;recognition.interimResults=true;
  const c:Capture={recognition,started:null,final:"",timeout:null,watchdog:null};active.current=c;
  setPhase("starting");onBusyChange(true);
  recognition.onstart=()=>{if(active.current!==c)return;if(c.timeout)clearTimeout(c.timeout);c.started=performance.now();setPhase("listening");c.timeout=setTimeout(stopDictation,120000);};
  recognition.onresult=e=>{
   if(active.current!==c)return;
   const finals:string[]=[],partials:string[]=[];
   for(let i=0;i<e.results.length;i++){const result=e.results[i];(result.isFinal?finals:partials).push(result[0].transcript);}
   const prefix=base?base+" ":"";c.final=finals.map(s=>s.trim()).join(" ").trim().slice(0,4000-prefix.length);
   if(c.final)onAnswer(prefix+c.final);
   setInterim(partials.join(" ").trim());
   if(prefix.length+c.final.length>=4000&&c.watchdog===null)stopDictation();
  };
  recognition.onerror=e=>{
   const messages:Record<string,string>={"not-allowed":"Microphone access was denied. You can still type.","service-not-allowed":"Speech service is unavailable. You can still type.","network":"Speech service could not connect. You can still type.","no-speech":"No speech detected. Try again or type your answer.","audio-capture":"No microphone is available. You can still type.","aborted":"Dictation cancelled."};
   try{recognition.abort();}catch{}finish(c,messages[e.error]||"Dictation stopped. You can type your answer.");
  };
  recognition.onend=()=>finish(c);
  try{c.timeout=setTimeout(()=>{try{recognition.abort();}catch{}finish(c,"Microphone did not start. Check permission or type your answer.");},15000);recognition.start();}catch{finish(c,"Microphone could not start. You can still type.");}
 }
 return <div className="voice-controls">
  <div className="voice-buttons">
   {canSpeak&&<button type="button" className="secondary voice-button" disabled={disabled||phase!=="idle"} onClick={readQuestion}>{speaking?"Stop reading":"▶ Read question"}</button>}
   {supported&&<button type="button" className={"secondary voice-button "+(phase!=="idle"?"voice-active":"")} disabled={disabled||phase==="stopping"} onClick={phase==="idle"?startDictation:stopDictation}>{phase==="idle"?"● Speak answer":phase==="starting"?"Cancel mic":phase==="stopping"?"Finishing…":"■ Stop speaking"}</button>}
  </div>
  {supported?<p className="voice-note">Browser speech services may process your audio or question text. GrillMe receives only your submitted answer text; review it first.</p>:<p className="voice-note">Voice input is unavailable in this browser. Type your answer instead.</p>}
  {phase!=="idle"&&<p className="voice-status" role="status">{phase==="starting"?"Waiting for microphone…":phase==="stopping"?"Finalizing transcript…":"Listening…"}{interim&&<span className="voice-interim">{interim}</span>}</p>}
  {message&&<p className="voice-status" role="status">{message}</p>}
 </div>;
}

type VoiceTurn={voice?:DictationStats;communicationTip?:string;rubric:{clarity:number}};
export function VoiceReport({turns}:{turns:VoiceTurn[]}){
 const spoken=turns.map((t,i)=>({...t,index:i+1})).filter(t=>t.voice&&t.voice.words>0);
 if(!spoken.length)return null;
 const total=spoken.reduce((acc,t)=>combineDictation(acc,t.voice!),{words:0,fillers:0,seconds:0});
 const rate=estimatedRate(total);
 return <section className="panel review voice-report"><h2>Communication practice</h2><div className="voice-metrics">
  <div><strong>{total.words}</strong><small>Recognized words</small></div>
  <div><strong>{rate??"—"}</strong><small>Words/min during dictation</small></div>
  <div><strong>{total.fillers}</strong><small>Detected hesitation words</small></div>
 </div><p className="meta">Estimates include only recognized speech and elapsed dictation time, including pauses and service delay. Recognition may omit hesitation words. These are not pronunciation, accent or fluency scores.</p>
 <h3>Answer delivery tips</h3><ul>{spoken.map(t=><li key={t.index}><strong>Q{t.index} · Clarity {t.rubric.clarity}/100:</strong> {t.communicationTip||"Lead with your main point, explain your reasoning, then finish with a concrete example or outcome."}</li>)}</ul>
 <p className="meta">The AI assesses the submitted text for organization and clarity, not the audio. Practice your improved answer aloud again.</p></section>;
}
