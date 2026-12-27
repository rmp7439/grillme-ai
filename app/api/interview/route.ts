import { NextRequest, NextResponse } from "next/server";
import { makePrompt, validateInput, normalizeResponse } from "../../../lib/interview.mjs";
export const runtime = "nodejs";
const hits = new Map<string,{count:number;until:number}>();
function limit(ip:string) {
  const now=Date.now();
  for (const [key,value] of hits) if(value.until <= now) hits.delete(key);
  const old=hits.get(ip);
  if(old && old.count>=24) return false;
  hits.set(ip,{count:(old?.count??0)+1,until:old?.until??now+10*60*1000});
  return true;
}
export async function POST(req:NextRequest) {
  const key=process.env.AI_API_KEY, model=process.env.AI_MODEL;
  if(!key || !model) return NextResponse.json({error:"Live AI is not configured. Set AI_API_KEY and AI_MODEL on the server."},{status:503});
  const body=await req.text();
  if(body.length>95000) return NextResponse.json({error:"Request too large."},{status:413});
  let input;
  try {input=validateInput(JSON.parse(body));} catch(e) {return NextResponse.json({error:e instanceof Error?e.message:"Invalid request."},{status:400});}
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0].trim()||"local";
  if(!limit(ip)) return NextResponse.json({error:"Too many requests. Try again in a few minutes."},{status:429});
  try {
    const base=(process.env.AI_BASE_URL||"https://api.openai.com/v1").replace(/\/+$/,"");
    const remote=await fetch(base+"/chat/completions",{
      method:"POST",headers:{"Content-Type":"application/json",Authorization:"Bearer "+key},
      body:JSON.stringify({model,messages:makePrompt(input),response_format:{type:"json_object"},max_tokens:2300}),
      signal:AbortSignal.timeout(45000),cache:"no-store"
    });
    if(!remote.ok) return NextResponse.json({error:"The AI provider could not complete this request. Check server configuration, model availability or usage limits."},{status:502});
    const payload=await remote.json();
    const content=payload?.choices?.[0]?.message?.content;
    if(typeof content!=="string") throw new Error("Missing response");
    const final=input.action==="answer"&&input.history.length===input.length-1;
    const normalized=normalizeResponse(JSON.parse(content),input.action,final,input.resume,(input.mode==="Role-specific"||input.mode==="Behavioral")&&!input.resume,input.job,input.mode,input.answer);
    return NextResponse.json(normalized,{headers:{"Cache-Control":"no-store"}});
  }catch {return NextResponse.json({error:"The AI response was unavailable or invalid. Please retry."},{status:502});}
}
