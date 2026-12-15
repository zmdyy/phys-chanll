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


const review=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname,'../learning-candidate-review.json'),'utf8'));
const points=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname,'../learning-point-analysis.json'),'utf8'));
const baseline=JSON.parse(fs.readFileSync(require('node:path').resolve(__dirname,'fixtures/k1-baseline.json'),'utf8'));
const keys=xs=>new Set(xs.map(e=>e.from+'>'+e.to));
assert.equal(review.review.length,762);assert.deepEqual(keys(review.review),keys(baseline.consolidationCandidates));
assert.equal(keys(learningRelations).size,learningRelations.length);
for(const e of review.review){const live=relationFor(e.from,e.to);assert(live);assert.equal(live.kind,e.kind);assert.equal(live.transfer,e.transfer);assert.equal(e.reviewed,true)}
for(const e of learningRelations){
 assert(questionBank.some(q=>q.id===e.from));assert(questionBank.some(q=>q.id===e.to));assert(e.step.trim());
 assert(['C','T0','T1','T2','T3','T4','T5'].includes(e.kind));assert.equal(e.transfer,e.kind==='T5');
}
assert.equal(points.length,547);assert.equal(new Set(points.map(p=>p.pointId)).size,547);
assert(points.every(p=>p.nextAction&&p.draftingBrief&&p.completionBoundary));
assert.equal(learningRelations.filter(e=>e.transfer).length,54);
for(const [a,b] of [['n384','n385'],['n386','n387'],['n385','n134'],['n387','n388'],['n143','n95'],['n95','n143'],['q80','n75'],['q107','n138']])assert(!reviewedTransfer(a,b));
assert.equal(relationFor('q27','n235').kind,'T3');
assert.equal(relationFor('n235','q27').kind,'T0');
// Recovery of a prerequisite must remove the old failed prerequisite barrier.
const t=Date.parse('2026-12-15T10:00:00+08:00');
const ev=(qid,h,result)=>({questionId:qid,id:qid+h,at:t+h*3600000,independent:true,first:true,result,caseIndex:0,path:paths.get(qid)});
const miss=ev('n53',0,'答错');
let log=[miss,ev('n50',1,'答错'),ev('n50',2,'正确'),ev('n52',3,'正确')];
const all=diagnosisRows('unused',t+reviewDay);
for(const row of all)row.events=log.filter(e=>e.path.pointId===row.path.pointId);
const origin=all.find(r=>r.questions.some(q=>q.id==='n53'));
Object.assign(origin,{source:miss,dueNow:true,used:new Set(),last:miss,level:1,total:1});
assert.equal(targetedLearning(origin,all,t+reviewDay,null).practiceKind,'迁移验证');
log.push(ev('n50',4,'答错'));
for(const row of all)row.events=log.filter(e=>e.path.pointId===row.path.pointId);
const blocked=targetedLearning(origin,all,t+reviewDay,null);
assert(!blocked||blocked.practiceKind!=='迁移验证');
console.log('All 762 candidate decisions and 547 point analyses verified.');
`)(window,document,localStorage,assert,fs,require,__dirname);
