import test from "node:test";
import assert from "node:assert/strict";
import {validateInput,normalizeResponse,endingScore,makePrompt,rubricScore,aggregateRubric,normalizeCompetencies} from "../lib/interview.mjs";
const sample={action:"start",resume:"Built a React app with Node API and SQL storage.",mode:"Project defence",difficulty:"Intermediate",history:[]};
const rubric={accuracy:90,depth:80,evidence:70,clarity:100};
const feedback={feedback:"Good",improvement:"Examples",answerGuide:["Explain transactions"],rubric};
test("valid setup and rejected malformed data",()=>{assert.equal(validateInput(sample).resume,sample.resume);assert.equal(validateInput(sample).length,5);assert.throws(()=>validateInput({...sample,resume:"x"}));assert.throws(()=>validateInput({...sample,mode:"bad"}));assert.throws(()=>validateInput({...sample,length:10}));assert.throws(()=>validateInput({...sample,mode:"Role-specific"}));});
test("validate answer and configurable interview length",()=>{assert.throws(()=>validateInput({...sample,action:"answer"}));const input=validateInput({...sample,length:3,action:"answer",question:"Why SQL?",answer:"Transactions"});assert.equal(input.answer,"Transactions");assert.throws(()=>validateInput({...input,history:Array(3).fill({question:"Q",answer:"A"})}));});
test("normalize AI response and verify evidence exists in resume",()=>{const raw={question:"Why?",topic:"SQL",claims:["Database"],audit:[{claim:"Database",evidence:"SQL storage",probe:"Why SQL?"},{claim:"Invented",evidence:"Python",probe:"Why Python?"}]};assert.equal(normalizeResponse(raw,"start",false,sample.resume).audit.length,1);assert.throws(()=>normalizeResponse({},"start",false));assert.equal(normalizeResponse({...feedback,question:"Next?",topic:"SQL"},"answer",false).score,84);});
test("rubric scoring and malformed rubric",()=>{assert.equal(rubricScore(rubric),84);assert.equal(rubricScore({...rubric,accuracy:120}),88);assert.throws(()=>rubricScore({accuracy:90}));assert.deepEqual(aggregateRubric([{rubric},{rubric:{accuracy:70,depth:60,evidence:50,clarity:80}}]),{accuracy:80,depth:70,evidence:60,clarity:90});});
test("final report validation",()=>{const result=normalizeResponse({...feedback,summary:"Review",strengths:["SQL"],gaps:["transactions"],revision:["Read docs"]},"answer",true);assert.equal(result.summary,"Review");assert.equal(endingScore([70,80,90]),80);assert.throws(()=>normalizeResponse({...feedback,summary:"Review"},"answer",true));});
test("prompt separates untrusted resume and respects final length",()=>{const p=makePrompt(validateInput({...sample,focus:"databases",length:3}));assert.equal(p[0].role,"system");assert.match(p[0].content,/untrusted data/);assert.match(p[1].content,/databases/);const last=makePrompt(validateInput({...sample,action:"answer",length:3,question:"Q",answer:"Answer",history:[{question:"A",answer:"B"},{question:"C",answer:"D"}]}));assert.match(last[0].content,/entire interview/);});
test("final summary considers previous answers and allows no demonstrated strengths",()=>{
 const prompt=makePrompt(validateInput({...sample,action:"answer",length:3,question:"Last question",answer:"I do not know",history:[{question:"First",answer:"I do not know"},{question:"Second",answer:"I do not know"}]}));
 assert.match(prompt[0].content,/synthesize the entire interview/);
 assert.match(prompt[0].content,/empty strengths array is allowed/);
 const report=normalizeResponse({...feedback,summary:"Needs practice",strengths:[],gaps:["Transactions"],revision:["Practise SQL"]},"answer",true);
 assert.deepEqual(report.strengths,[]);
});
test("role-only mode works without imaginary résumé claims",()=>{
 const input=validateInput({...sample,resume:"",mode:"Role-specific",job:"Backend Developer",length:3});
 assert.equal(input.resume,"");assert.equal(input.job,"Backend Developer");
 assert.throws(()=>validateInput({...sample,resume:"",mode:"Project defence"}));
 assert.throws(()=>validateInput({...sample,resume:"",mode:"Role-specific",job:" "}));
 assert.throws(()=>validateInput({...sample,resume:"x",mode:"Role-specific",job:"Backend Developer"}));
 const prompt=makePrompt(input);
 assert.match(prompt[0].content,/No résumé was supplied/);
 assert.match(prompt[0].content,/"audit":\[\]/);
 assert.match(prompt[0].content,/do not presume/);
 const raw={question:"How would you design a safe retry?",topic:"API design",claims:["Retries"],audit:[{claim:"Invented",evidence:"Prior work",probe:"Why?"}]};
 assert.deepEqual(normalizeResponse(raw,"start",false,"",true).audit,[]);
 assert.throws(()=>normalizeResponse({...raw,claims:[]},"start",false,"",true));
 assert.throws(()=>normalizeResponse({...raw,audit:[]},"start",false,sample.resume));
});

test("personas affect question style without changing scoring or validation",()=>{
 assert.equal(validateInput(sample).persona,"Balanced");
 assert.throws(()=>validateInput({...sample,persona:"Hostile"}),/valid interviewer/);
 for(const [persona,wording] of [["Balanced","direct, professional"],["Supportive","warm, encouraging"],["Skeptical","respectfully skeptical"]]){
  const prompt=makePrompt(validateInput({...sample,persona}));
  assert.match(prompt[0].content,new RegExp(wording));
  assert.match(prompt[0].content,/same objective scoring rubric/);
  assert.equal(JSON.parse(prompt[1].content).persona,persona);
 }
});
test("competency map checks both sources and never credits invented evidence",()=>{
 const job="Backend Developer: SQL storage, API design, Docker.";
 const mapped=normalizeCompetencies([
  {skill:"SQL",roleEvidence:"SQL storage",resumeEvidence:"SQL storage"},
  {skill:"Docker",roleEvidence:"Docker",resumeEvidence:"I used Docker"},
  {skill:"SQL",roleEvidence:"SQL storage",resumeEvidence:"SQL storage"},
  {skill:"Caching",roleEvidence:"not in job",resumeEvidence:"not in résumé"},
  {skill:"",roleEvidence:"API design",resumeEvidence:"Node API"}],sample.resume,job);
 assert.deepEqual(mapped,[{skill:"SQL",roleEvidence:"SQL storage",resumeEvidence:"SQL storage"},{skill:"Docker",roleEvidence:"Docker",resumeEvidence:""},{skill:"Caching",roleEvidence:"",resumeEvidence:""}]);
 assert.deepEqual(normalizeCompetencies(mapped,"",job).map(x=>x.resumeEvidence),["","",""]);
 assert.deepEqual(normalizeCompetencies(mapped,sample.resume,""),[]);
 assert.deepEqual(normalizeCompetencies(null,sample.resume,job),[]);
 const prompt=makePrompt(validateInput({...sample,job,persona:"Skeptical"}));
 assert.match(prompt[0].content,/competencies/);assert.match(prompt[0].content,/never invent résumé evidence/);
});
test("optional mapping cannot break a valid existing interview",()=>{
 const raw={question:"Why SQL?",topic:"SQL",claims:["SQL"],audit:[{claim:"SQL",evidence:"SQL storage",probe:"Why SQL?"}]};
 const result=normalizeResponse(raw,"start",false,sample.resume,false,"Backend Developer");
 assert.deepEqual(result.competencies,[]);assert.equal(result.question,"Why SQL?");
});
test("behavioral interviews support role-only and résumé mode, and verify STAR evidence",()=>{
 const input=validateInput({...sample,mode:"Behavioral",resume:"",job:"Software Engineer",action:"answer",question:"Describe teamwork",answer:"I wrote the tests and shared the results."});
 assert.match(makePrompt(input)[0].content,/STAR/);
 assert.match(makePrompt(input)[0].content,/relevance to the question/);
 assert.throws(()=>validateInput({...input,job:""}));
 assert.equal(validateInput({...sample,mode:"Behavioral"}).resume,sample.resume);
 const star={situation:{evidence:"invented",tip:"Give context"},task:{evidence:"",tip:"Explain the task"},action:{evidence:"I wrote the tests",tip:"Explain how"},result:{evidence:"shared the results",tip:"Describe impact"}};
 const raw={...feedback,question:"Next?",topic:"Teamwork",star};
 const normalized=normalizeResponse(raw,"answer",false,"",true,input.job,input.mode,input.answer);
 assert.equal(normalized.star.situation.evidence,"");
 assert.equal(normalized.star.action.evidence,"I wrote the tests");
 assert.equal(normalized.star.result.evidence,"shared the results");
 assert.equal(normalizeResponse(raw,"answer",false).star,undefined);
 assert.equal(normalizeResponse({...raw,star:{action:star.action}},"answer",false,"",true,input.job,input.mode,input.answer).star,undefined);
});
