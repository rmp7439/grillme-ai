import test from "node:test";
import assert from "node:assert/strict";
import {buildStudyPlan} from "../lib/analytics.mjs";
const turn=(topic,score,exercise)=>({topic,score,improvement:exercise,answerGuide:["Review concept"],question:"Explain "+topic});
test("study plan ranks unique topics by mean score and keeps the weakest grounded exercise",()=>{
 const original=[turn("SQL",90,"High score"),turn(" sql ",30,"Review locking"),turn("React",55,"Review state"),turn("API",80,"Review validation"),turn("Git",65,"Review rebasing")];
 const result=buildStudyPlan(original);
 assert.deepEqual(result.map(x=>[x.topic,x.score,x.count]),[["React",55,1],["SQL",60,2],["Git",65,1]]);
 assert.equal(result[1].exercise,"Review locking");assert.equal(result[1].question,"Explain  sql ");
 assert.equal(original.length,5);
});
test("study plan handles no data and ignores invalid scores",()=>{assert.deepEqual(buildStudyPlan([]),[]);assert.deepEqual(buildStudyPlan([turn("",60,"x"),turn("SQL",NaN,"x")]),[]);});
