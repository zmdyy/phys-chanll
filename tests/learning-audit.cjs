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

const snapshot=questionBank.map(q=>({id:q.id,path:q.path,prompt:q.prompt,type:q.questionType,answer:q.blanks[0].answer,
  anchor:q.variationAnchor,change:q.change,variation:q.variationType,diagram:q.diagram,figure:q.figure,
  cases:(q.numberCases||q.opticsCases||q.plotCases||[]).map((c,i)=>({i,prompt:c.prompt,params:c.params,answer:c.answer})),
  misconceptions:q.blanks[0].misconceptions}));
fs.writeFileSync(require('node:path').resolve(__dirname,'../learning-question-review-snapshot.json'),JSON.stringify(snapshot,null,2));
const report={syllabus,version:learningRelationVersion,questionCount:questionBank.length,relations:learningRelations,points:learningCoverage()};
const pointRelations=[];
for(const row of report.points){
  for(const from of row.questions)for(const to of row.questions){
    if(from!==to&&!relationFor(from,to))pointRelations.push({from,to,kind:'同考查点候选',transfer:false,reviewed:false});
  }
}
report.consolidationCandidates=pointRelations;
const adjudication=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname,'../learning-candidate-review.json'),'utf8'));
report.originalCandidateReview={total:adjudication.baselineCandidates,completed:adjudication.reviewedCount,
  kinds:adjudication.review.reduce((counts,e)=>(counts[e.kind]=(counts[e.kind]||0)+1,counts),{})};

fs.writeFileSync(require('node:path').resolve(__dirname,'../learning-relations.json'),JSON.stringify(report,null,2));
console.log(JSON.stringify({questions:report.questionCount,points:report.points.length,reviewedRelations:report.relations.length,transferRelations:report.relations.filter(e=>e.transfer).length,consolidationCandidates:pointRelations.length,transferPoints:report.points.filter(p=>p.transfers.length).length,singleFormPoints:report.points.filter(p=>p.candidates===1).length}));
`)(window,document,localStorage,assert,fs,require,__dirname);
