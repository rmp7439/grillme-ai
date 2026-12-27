import test from "node:test";
import assert from "node:assert/strict";
import {combineDictation,dictationStats,estimatedRate} from "../lib/voice.mjs";
import {makePrompt,normalizeResponse,validateInput} from "../lib/interview.mjs";
test("only finalized recognized words and explicit hesitations are counted",()=>{
 assert.deepEqual(dictationStats("Um, I use SQL, uh, and a well-tested API.",12),{words:9,fillers:2,seconds:12});
 assert.equal(dictationStats("Human, umbrella, like, hmm",4).fillers,1);
 assert.equal(dictationStats("",NaN).seconds,0);
});
test("dictation totals combine without claiming a true speaking rate",()=>{
 const total=combineDictation(dictationStats("I use SQL",5),dictationStats("A database validates the constraints",5));
 assert.deepEqual(total,{words:8,fillers:0,seconds:10});
 assert.equal(estimatedRate(total),48);
 assert.equal(estimatedRate(dictationStats("hi",2)),null);
});
test("communication feedback is optional, bounded and about submitted text",()=>{
 const input=validateInput({action:"answer",mode:"Role-specific",difficulty:"Intermediate",job:"Developer",question:"What is SQL?",answer:"A database language",history:[]});
 assert.match(makePrompt(input)[0].content,/Never infer accent, pronunciation/);
 const data={question:"Next?",topic:"SQL",feedback:"Good",improvement:"Explain",answerGuide:["Give an example"],rubric:{accuracy:80,depth:80,evidence:80,clarity:80}};
 assert.equal(normalizeResponse(data,"answer",false).communicationTip,undefined);
 assert.equal(normalizeResponse({...data,communicationTip:"x".repeat(800)},"answer",false).communicationTip.length,500);
});
