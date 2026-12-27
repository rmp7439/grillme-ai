// Test live Next.js route with a controlled provider; no API credits used.
import test from "node:test";
import assert from "node:assert/strict";
import {createServer} from "node:http";
import {spawn} from "node:child_process";
test("five-question server flow with mocked AI provider", {timeout:30000}, async()=>{
 const requests=[];
 const mock=createServer(async(req,res)=>{
   let body="";for await(const chunk of req)body+=chunk;
   const messages=JSON.parse(body).messages;const input=JSON.parse(messages[1].content);requests.push({input,prompt:messages[0].content});
   const data=input.action==="start"?{claims:["React","SQL"],audit:[{claim:"SQL",evidence:"SQL storage",probe:"Why SQL?"}],question:"Why SQL?",topic:"Database",competencies:[{skill:"SQL",roleEvidence:"SQL storage",resumeEvidence:"SQL storage"},{skill:"Docker",roleEvidence:"Docker",resumeEvidence:"invented"}]}:input.history.length===input.length-1?{rubric:{accuracy:80,depth:80,evidence:80,clarity:80},answerGuide:["Explain the trade-off"],feedback:"Good",improvement:"Add details",communicationTip:"State the main point first.",summary:"Good foundation",strengths:["SQL"],gaps:["Concurrency"],revision:["Review transactions."]}:{rubric:{accuracy:80,depth:80,evidence:80,clarity:80},answerGuide:["Explain the trade-off"],feedback:"Good",improvement:"Add details",communicationTip:"State the main point first.",question:"Follow-up "+(input.history.length+1),topic:"Architecture"};
   if(input.mode==="Behavioral"&&input.action==="answer")data.star=Object.fromEntries(["situation","task","action","result"].map(k=>[k,{evidence:k==="action"?"I wrote the tests":"invented",tip:"Add detail"}]));
   res.writeHead(200,{"content-type":"application/json"});res.end(JSON.stringify({choices:[{message:{content:JSON.stringify(data)}}]}));
 });
 await new Promise(r=>mock.listen(0,"127.0.0.1",r));
 const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-H","127.0.0.1","-p","4317"],{env:{...process.env,AI_BASE_URL:"http://127.0.0.1:"+mock.address().port,AI_API_KEY:"mock-only",AI_MODEL:"mock-model"},stdio:"ignore"});
 try{
  let ready=false;for(let i=0;i<40;i++){try{if((await fetch("http://127.0.0.1:4317",{signal:AbortSignal.timeout(1000)})).ok){ready=true;break;}}catch{}await new Promise(r=>setTimeout(r,200));}assert.ok(ready,"Next server started");
  const invoke=async body=>{const r=await fetch("http://127.0.0.1:4317/api/interview",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(5000)});const data=await r.json();assert.equal(r.status,200,JSON.stringify(data));return data;};
  const setup={resume:"Developed React and Node.js app with SQL storage.",mode:"Project defence",difficulty:"Intermediate",job:"SQL storage and Docker",persona:"Skeptical",history:[]};
  let output=await invoke({...setup,action:"start"});assert.equal(output.question,"Why SQL?");assert.equal(output.competencies[0].resumeEvidence,"SQL storage");assert.equal(output.competencies[1].resumeEvidence,"");
  const history=[];for(let i=0;i<5;i++){const question=output.question,answer="SQL supports transactions.";output=await invoke({...setup,history,action:"answer",question,answer});assert.equal(output.score,80);assert.equal(output.communicationTip,"State the main point first.");history.push({question,answer});}
  assert.equal(output.summary,"Good foundation");assert.deepEqual(output.revision,["Review transactions."]);
  const roleSetup={...setup,resume:"",job:"Backend Developer",mode:"Role-specific",persona:"Supportive",length:3};
  let role=await invoke({...roleSetup,action:"start"});assert.deepEqual(role.audit,[]);assert.ok(role.claims.length);assert.ok(role.competencies.every(c=>!c.resumeEvidence));
  const roleHistory=[];for(let i=0;i<3;i++){const question=role.question,answer="I would use transactions to enforce consistency.";role=await invoke({...roleSetup,history:roleHistory,action:"answer",question,answer});assert.equal(role.score,80);assert.equal(role.communicationTip,"State the main point first.");roleHistory.push({question,answer});}
  assert.equal(role.summary,"Good foundation");assert.equal(requests.length,10);assert.ok(requests.slice(0,6).every(r=>r.input.persona==="Skeptical"&&r.prompt.includes("respectfully skeptical")));assert.ok(requests.slice(6).every(r=>r.input.persona==="Supportive"&&r.prompt.includes("warm, encouraging")));
  const behaviorSetup={...roleSetup,mode:"Behavioral"};let behavior=await invoke({...behaviorSetup,action:"start"});assert.deepEqual(behavior.audit,[]);
  const behaviorHistory=[];for(let i=0;i<3;i++){const question=behavior.question,answer="I wrote the tests.";behavior=await invoke({...behaviorSetup,history:behaviorHistory,action:"answer",question,answer});assert.equal(behavior.star.action.evidence,"I wrote the tests");assert.equal(behavior.star.result.evidence,"");behaviorHistory.push({question,answer});}
  assert.equal(behavior.summary,"Good foundation");assert.equal(requests.length,14);
 }finally{server.kill();mock.close();}
});
