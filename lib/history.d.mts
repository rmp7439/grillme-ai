import type {Rubric} from "./interview.mjs";
export type Session={id:string;date:string;mode:string;difficulty:string;style:string;score:number;rubric:Rubric;topics:{topic:string;score:number}[]};
export const HISTORY_KEY:string;
export function summarizeSession(input:{id:string;date:string;mode:string;difficulty:string;style:string;turns:{topic:string;score:number;rubric:Rubric}[]}):Session;
export function parseHistory(raw:string|null):Session[];
export function topicStats(sessions:Pick<Session,"topics">[]):{topic:string;score:number;count:number}[];
