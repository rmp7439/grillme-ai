import {test} from "node:test";
import assert from "node:assert/strict";
import {summarizeSession,parseHistory,topicStats} from "../lib/history.mjs";
const turn=(topic,score)=>({topic,score,rubric:{accuracy:score,depth:score,evidence:score,clarity:score},answer:"private answer",question:"private question"});
const session=summarizeSession({id:"a",date:"2026-12-26T12:00:00Z",mode:"Technical",difficulty:"Advanced",style:"Simulation",turns:[turn("Databases",40),turn("REST",80)]});
test("history only keeps aggregate metrics and topics",()=>{assert.equal(session.score,60);assert.equal(session.rubric.accuracy,60);assert.ok(!JSON.stringify(session).includes("private"));assert.deepEqual(parseHistory(JSON.stringify([session])),[session]);});
test("topic stats combine case variants and rank weakest first",()=>{assert.deepEqual(topicStats([session,{...session,topics:[{topic:"databases",score:60}]}]),[{topic:"Databases",score:50,count:2},{topic:"REST",score:80,count:1}]);});
test("malformed local storage is safe and capped",()=>{assert.deepEqual(parseHistory("{"),[]);assert.deepEqual(parseHistory(JSON.stringify([{...session,score:200}])),[]);assert.equal(parseHistory(JSON.stringify(Array(40).fill(session))).length,30);});
