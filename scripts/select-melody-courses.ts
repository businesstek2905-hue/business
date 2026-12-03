import fs from "node:fs";
import { getMelodyCandidates, courseMeters, suppliedMelodySources, courses as currentCourses } from "../src/engine/melodyCurriculum";
import { melodyIdentity } from "../src/engine/melodyIdentity";
const baseline=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],"utf8")).courses:currentCourses;
const supplied=new Set(Object.values(suppliedMelodySources).map(melodyIdentity));
const candidatePools=Object.fromEntries((["major","minor","hicaz","kurdi"] as const).flatMap(mode=>(["easy","medium","hard"] as const).flatMap(level=>courseMeters(mode).map(meter=>[`${mode}-${level}-${meter}`,getMelodyCandidates(mode,level,meter)]))));
const pools=Object.entries(candidatePools).map(([key,candidates])=>{
  const preferred=new Set((baseline[key]??[]).map(melodyIdentity));
  const groups=new Map<string,{index:number;id:string}[]>();
  const seen=new Set<string>();
  candidates.forEach((candidate,index)=>{
    const id=melodyIdentity(candidate.notes);if(supplied.has(id))return;
    const origin=`${candidate.origin.source}/${candidate.origin.exercise}`;
    if(seen.has(`${origin}:${id}`))return;seen.add(`${origin}:${id}`);
    const group=groups.get(origin)??[];group.push({index,id});groups.set(origin,group);
  });
  for(const group of groups.values())group.sort((a,b)=>Number(preferred.has(b.id))-Number(preferred.has(a.id))||a.index-b.index);
  return {key,candidates,groups,preferred};
});
type Edge={to:number;reverse:number;capacity:number};
function solve(sourceLimit:number){
  const graph:Edge[][]=[];const node=()=>{graph.push([]);return graph.length-1;};
  const start=node(),end=node();
  const edge=(from:number,to:number,capacity:number)=>{const a={to,reverse:graph[to]!.length,capacity};const b={to:from,reverse:graph[from]!.length,capacity:0};graph[from]!.push(a);graph[to]!.push(b);return a;};
  const identities=new Map<string,number>();
  const choices:{edge:Edge;course:string;index:number;id:string}[]=[];
  const pending:{from:number;to:number;course:string;index:number;id:string}[]=[];
  for(const pool of pools){const course=node();edge(start,course,40);
    for(const group of pool.groups.values()){
      const source=node();edge(course,source,sourceLimit);
      for(const candidate of group){let identity=identities.get(candidate.id);if(identity===undefined){identity=node();identities.set(candidate.id,identity);edge(identity,end,1);}
        if(pool.preferred.has(candidate.id))choices.push({edge:edge(source,identity,1),course:pool.key,index:candidate.index,id:candidate.id});
        else pending.push({from:source,to:identity,course:pool.key,index:candidate.index,id:candidate.id});
      }
    }
  }
  let flow=0;const levels=new Int32Array(graph.length),next=new Int32Array(graph.length);
  function augment(){
  while(true){levels.fill(-1);levels[start]=0;const queue=[start];for(let i=0;i<queue.length;i++)for(const e of graph[queue[i]!]!)if(e.capacity&&levels[e.to]===-1){levels[e.to]=levels[queue[i]!]!+1;queue.push(e.to);}if(levels[end]===-1)break;next.fill(0);
    function send(v:number,amount:number):number{if(v===end)return amount;for(;next[v]!<graph[v]!.length;next[v]=next[v]!+1){
      const e=graph[v]![next[v]!]!;if(!e.capacity||levels[e.to]!==levels[v]!+1)continue;
      const sent=send(e.to,Math.min(amount,e.capacity));if(sent){e.capacity-=sent;graph[e.to]![e.reverse]!.capacity+=sent;return sent;}
    }return 0;}
    let sent=0;while((sent=send(start,2640)))flow+=sent;
  }
  }
  // Retain suitable existing melodies first. Only then fill the gaps; residual
  // paths may release an old choice when needed to satisfy global uniqueness.
  augment();
  for(const c of pending)choices.push({edge:edge(c.from,c.to,1),course:c.course,index:c.index,id:c.id});
  augment();
  return {flow,choices:choices.filter(c=>c.edge.capacity===0)};
}
let solution=solve(4),limit=4;
while(solution.flow<2640&&limit<6){solution=solve(++limit);}
if(solution.flow!==2640)throw Error(`Only ${solution.flow}/2640 unique exercises fit the musical constraints`);
const result:Record<string,number[]>={};for(const pool of pools){result[pool.key]=solution.choices.filter(c=>c.course===pool.key).map(c=>c.index).sort((a,b)=>pool.candidates[a]!.order-pool.candidates[b]!.order||a-b);if(result[pool.key]!.length!==40)throw Error(pool.key);}
const unique=new Set(solution.choices.map(c=>c.id));if(unique.size!==2640)throw Error(`Unique count ${unique.size}`);
fs.writeFileSync("src/engine/melodyCourseSelection.json",JSON.stringify(result,null,2)+"\n");
console.log(JSON.stringify({collections:pools.length,unique:unique.size,maxVariationsPerSource:limit}));
