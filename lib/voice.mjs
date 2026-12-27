/** Metrics from finalized recognition text and elapsed dictation time, not audio. */
export function dictationStats(text,seconds){
 const words=(String(text).match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)||[]).map(w=>w.toLowerCase());
 const fillers=words.filter(w=>/^(um+|uh+|erm+|hmm+|uhm+)$/.test(w)).length;
 return {words:words.length,fillers,seconds:Number.isFinite(seconds)?Math.max(0,seconds):0};
}
export function combineDictation(a,b){
 return {words:(a?.words??0)+b.words,fillers:(a?.fillers??0)+b.fillers,seconds:(a?.seconds??0)+b.seconds};
}
export function estimatedRate(stats){
 return stats.words>=5&&stats.seconds>=5?Math.round(stats.words*60/stats.seconds):null;
}
