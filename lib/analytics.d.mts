export type StudyTask={topic:string;score:number;count:number;exercise:string;guide:string[];question:string};
export function buildStudyPlan(turns:{topic:string;score:number;improvement:string;answerGuide:string[];question:string}[]):StudyTask[];
