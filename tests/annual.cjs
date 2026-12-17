// Extract the self-contained classroom implementation into an isolated simulation.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const body = fs.readFileSync(require('node:path').resolve(__dirname,'../index.html'),'utf8');
const reader = Buffer.from(body.match(/id="readingModePayload">([^<]*)/)[1],'base64').toString();
for (const app of [body,reader]) {
  for (const m of app.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
}
const window={addEventListener(){}};
const document={createElement:()=>({addEventListener(){},
  get innerHTML(){return (this.textContent??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
}),body:{appendChild(){}}};
const store=new Map(),localStorage={setItem:(k,s)=>store.set(k,s),getItem:k=>store.get(k)};
const start=body.indexOf('function shuffleArray('),end=body.indexOf('    function init() {');
assert(start>0&&end>start);
new Function('window','document','localStorage','assert','fs','require','__dirname',body.slice(start,end)+String.raw`
openRoom=()=>{};showToast=()=>{};updateAllUI=()=>{};
console.log([...dayTypes].map(([k,v])=>[k,v.length]));
for(const grade of ['8','9','all']){
let fails=0,tot=0,repeat=0,last=[],coverage=new Set(),fallback=[0,0,0],min=5,counts={};
for(let day=20790;day<20790+Number(process.argv[2]||365);day++){
let paths=dayBlueprint(day,grade),plan=dayPlan(day,grade,paths,100),seen=new Set(),sheet={day,project:true,players:{},paths,plan,paper:'test'+day+grade};
for(let student=0;student<100;student++){
 const seat=dayFreeSeat(sheet,student,last[student]||[]);assert(seat<100);sheet.players[student]={seat};
 const cards=daySeatDeck(sheet,seat);
 const points=cards.map(c=>dayBank.get(c.id).path.pointId);
 assert.equal(new Set(points).size,5);
 if(last[student])repeat+=last[student].filter(e=>e.dailyDay===day-1&&points.includes(dayBank.get(e.questionId).path.pointId)).length;
 last[student]=cards.map(c=>({studentId:student,mode:dayMode,dailyDay:day,questionId:c.id})).concat((last[student]||[]).slice(0,10));
 let t=new Set();
 for(const c of cards){
 const raw=dayBank.get(c.id);assert(grade==='all'||grade===raw.grade);
 coverage.add(c.id);
 let k=raw.dayUnit?'unit':c.ix>=100000?'math':raw.figure&&raw.numeric?'reading':raw.figure||raw.diagram||raw.plotCases||raw.opticsCases?'figure':['method','experiment'].includes(raw.questionType)?'exp':'concept';
 counts[k]=(counts[k]||0)+1;t.add(k);
 if(k==='math')continue;
 const q=dayQuestion(c,'s');assert(q.options.includes(q.answer));assert(!seen.has(q.prompt+(q.figureSvg||'')));seen.add(q.prompt+(q.figureSvg||''));
 }
 min=Math.min(min,t.size);if(t.size<3)fails++;tot++;
 plan[seat].forEach((x,i)=>{if(!x)fallback[i]++});
}
}
console.log(grade,{fails,tot,repeat,min,coverage:coverage.size,fallback,counts});
}
`)(window,document,localStorage,assert,fs,require,__dirname);
