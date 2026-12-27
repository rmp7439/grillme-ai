export type DictationStats={words:number;fillers:number;seconds:number};
export function dictationStats(text:string,seconds:number):DictationStats;
export function combineDictation(a:DictationStats|null|undefined,b:DictationStats):DictationStats;
export function estimatedRate(stats:DictationStats):number|null;
