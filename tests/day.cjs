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
const ids=Object.values(dayPaths).flat(2);
for(const id of ids){
 const q=dayBank.get(id),seen=new Set();
 let last;
 for(const index of dayOrder('class-simulation',id)){
  const item=prepareQuestion(q,index);
  assert.equal(new Set(item.options).size,4,id);
  assert.equal(item.options.length,4);
  assert(item.options.includes(item.answer));
  assert.equal(Object.keys(item.misconceptions).length,3,id);
  assert(item.otherMethods&&!/undefined|NaN|Infinity/.test(item.prompt+item.options.join('')));
  assert.equal(item.figureCase,index);
  assert.notEqual(item.answer,last,id);last=item.answer;
  assert(!seen.has(item.prompt),id);seen.add(item.prompt);
 }
 assert.equal(seen.size,100);
}
for(const grade of ['8','9','all']){
 const recent=[],covered=new Set();
 for(let d=20790;d<21155;d++){
   const ids=dayBlueprint(d,grade);
   assert.deepEqual(ids,dayBlueprint(d,grade));
   assert(!ids.some(id=>recent.flat().includes(id)));
   assert(new Set(ids.map(id=>dayBank.get(id).path.chapter)).size>=4);
   if(grade==='all')assert([2,3].includes(ids.filter(id=>dayBank.get(id).grade==='8').length));
   ids.forEach(id=>covered.add(id));
   recent.push(ids);
   if(recent.length>(grade==='all'?6:3))recent.shift();
 }
 assert.equal(covered.size,grade==='all'?ids.length:dayPaths[grade].flat().length);
 for(let d=20000;d<20100;d++){
  const deck=dayDeck(d,grade);
  const practice=dayPracticeDeck(d,grade);
  const paths=dayBlueprint(d,grade);
  for(const list of [deck,practice,paths.map(id=>({id}))]){
   assert.equal(new Set(list.map(x=>x.id)).size,5);
   assert(list.every(c=>grade==='all'||dayBank.get(c.id).grade===grade));
  }
  for(const card of deck){
   const a=dayQuestion(card,'original'),b=dayQuestion(card,'peer');
   assert.equal(a.prompt,b.prompt);
   assert.equal(a.answer,b.answer);
   assert(a.options.includes(a.answer));
  }
  for(const g of ['8','9','all']){
   const skip=dayBlueprint(d,g).concat(dayDeck(d,g).map(c=>c.id));
   assert(practice.every(c=>skip.every(id=>dayBank.get(id).path.pointId!==dayBank.get(c.id).path.pointId)));
  }
 }
 const sheet={paper:'P/test'+grade,paths:dayBlueprint(dayNo(),grade)};
 const all=new Set(),last={};
 for(let seat=0;seat<100;seat++){
  const cards=daySeatDeck(sheet,seat);
  assert.deepEqual(cards,daySeatDeck(sheet,seat));
  assert.equal(cards[4].id,sheet.paths[4]);
  for(const card of cards){
   const q=dayQuestion(card,'player'+seat);
   assert.notEqual(last[q.id],q.answer);
   last[q.id]=q.answer;all.add(q.prompt);
  }
 }
 assert.equal(all.size,500);
}
const now=dayNo();
assert.equal(dayMonday(dayNo(Date.parse('2026-12-13T16:00:00Z'))),dayNo(Date.parse('2026-12-14T00:00:00Z')));
const add=(id,c)=>{allUsers[id]=createUserData();allUsers[id].roster={name:id,className:c}};
add('a','801');add('b','801');add('c','802');
const runFor=id=>dayViewState(dayBoard(id),'8',true);
function testSubmit(r,idx){
 const q=dayQuestion(r.deck[idx],r.s.id);
 mark(r.s,q,{dailyProject:true,dailyGrade:r.grade,dailyDay:r.day,dailyGroup:r.group,dailyPaper:r.paper,limitMs:dayLimit});
 r.turn.step++;
 assert(record(q,idx===0?q.options.find(x=>x!==q.answer):idx===1?'':q.answer,idx>=2,{elapsedMs:2100,timeout:idx===1}));
 assert(!record(q,q.answer,true));
}
const first=runFor('a');testSubmit(first,0);
assert.equal(dayBoard('a').rows.length,0);
const resumed=runFor('a');assert.equal(resumed.index,1);assert.deepEqual(resumed.deck,first.deck);
for(let i=1;i<5;i++)testSubmit(resumed,i);
assert.equal(runFor('a'),null);
assert.equal(dayBoard('a').me.time,33400);
assert.equal(dayBoard('a').me.hits,3);
assert.equal(dayBoard('a').me.log[1].result,'超时');
assert.equal(wrongHistoryFor('a').length,0);
assert(!diagnosisRows('a').some(r=>r.events.length));
assert.equal(dayBoard('c').rows.length,0);
const second=runFor('b');
for(let i=0;i<5;i++)testSubmit(second,i);
assert.deepEqual(dayBoard('b').rows.map(r=>r.rank),[1,1]);
const old=structuredClone(room.rings);
dayBoard('a').sheet.closed=true;
assert(dayMerge(old,room.rings)[first.group].closed);
assert.equal(wrongHistoryFor('a').length,2);
const seen=diagnosisRows('a');
assert.equal(seen.flatMap(r=>r.events).length,5);
for(const e of dayBoard('a').me.log.slice(0,2)){
 assert.equal(prepareQuestion(dayBank.get(e.questionId),e.caseIndex).prompt,e.prompt);
 const row=seen.find(r=>r.events.some(x=>x.id===e.id));
 assert(personalPractice(seen,row,e));
}
assert.equal(dayBoard('b',now+1).locked,false);
assert.equal(dayWeekly(dayBoard('b').days,dayMonday(now))[0].hits,3);
add('d','801');assert.equal(runFor('d'),null);
console.log('PASS',ids.length*100,'projector variations, 300 daily papers, practice separation, resuming, results, review, ranks and class boundaries');
`)(window,document,localStorage,assert,fs,require,__dirname);
