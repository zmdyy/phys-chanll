// Extract the self-contained classroom implementation into an isolated simulation.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const body = fs.readFileSync(require('node:path').resolve(__dirname,'../index.html'),'utf8');
const reader = Buffer.from(body.match(/id="readingModePayload">([^<]*)/)[1],'base64').toString();
for (const app of [body,reader]) {
  for (const m of app.matchAll(/<script>([\s\S]*?)<\/script>/g)) new Function(m[1]);
}
const window={addEventListener(){}};
const document={createElement:()=>({addEventListener(){}}),body:{appendChild(){}}};
const store=new Map(),localStorage={setItem:(k,s)=>store.set(k,s),getItem:k=>store.get(k)};
const start=body.indexOf('function shuffleArray('),end=body.indexOf('    function init() {');
assert(start>0&&end>start);
new Function('window','document','localStorage','assert',body.slice(start,end)+String.raw`
openRoom=()=>{};showToast=()=>{};updateAllUI=()=>{};
assert.equal(questionBank.length,381);assert.equal(new Set(questionBank.map(x=>x.id)).size,381);
let c=0;
for(const q of questionBank)for(let i=0;i<(q.figure?instrumentCases[q.figure].length:1);i++){
 const p=prepareQuestion(q,i);
 assert(p.path.pointId&&p.answer&&p.answerGroup&&p.variantGroup&&p.source.length,q.id);
 if(!p.numeric)assert(p.options.filter(x=>x===p.answer).length===1,q.id);
 if(p.figure||p.diagram)assert(p.figureSvg.includes('<svg')&&!/NaN|undefined/.test(p.figureSvg),q.id);
 c++;
}
for(const g of ['8','9','all'])for(let i=0;i<100;i++){
 window.currentGradeFilter=g;let a=balancedDraw(getFilteredQuestions(),20,{round:1,items:{}});
 assert(a.length===20);
}
console.log("Bank forms",c,"conversions",unitConversionQuestions.length,"classes",new Set(questionBank.map(q=>q.path.pointId)).size);
let header=['班级','学号','姓名'];
let rows=[header,...Array.from({length:50},(_,i)=>['801',String(i+1).padStart(3,'0'),i?'学生'+i:'曾晨']),['802','001','曾晨']];
applyPlans(planImport(rows));let ids=rosterIDs().slice(0,50);
assert.equal(rosterIDs().length,51);applyPlans(planImport(rows));assert.deepEqual(ids,rosterIDs().slice(0,50));
assert(searchKey(profile(ids[0])).includes('zengchen'));assert.equal(csvRows('班级,姓名,学号\r\n801,林一,001')[1][2],'001');
currentUsername=ids[0];
for(let i=0;i<50;i++){
 const [id]=drawStudents(ids,1,true);assert(!room.votes['c:801']?.last[id]);participant(id,session('闯关',id))
}
assert.equal(room.votes['c:801'].serial,50);
let sorted=ids.toSorted((a,b)=>room.votes['c:801'].last[b]-room.votes['c:801'].last[a]);
assert.deepEqual([1,5,15,25,35,45,50].map(i=>roll(sorted[i-1],ids).weight),[0,.1,.5,1,3,8,20])
participant(sorted[2],session('闯关'));assert.equal(drawStudents(ids,1,true)[0],sorted[49]);
let s=session('闯关');
for(let i=0;i<10;i++){
 let q=prepareQuestion(questionBank[i]);mark(s,q,{limitMs:6000});
 assert(record(q,i<7?q.answer:'错误',i<7,{timeout:i===9,elapsedMs:i<7?2000:10}));
 mark(s,q);assert(!record(q,'',false));
}
let st=statsFor([...entries.values()]);console.log(st,statsFor([]));
assert.equal(st.accuracy,'70%');assert.equal(st.fast,'2.00 s');assert.equal(st.timeout,1);assert.equal(entries.size,10);
const get=(id,i=0)=>prepareQuestion(questionBank.find(q=>q.id===id),i);
assert.equal(canCoexist(get('q1'),get('n49')),true);
assert.equal(canCoexist(get('q74'),get('q143')),false);
assert.equal(canCoexist(get('e46'),get('e46',1)),true);
assert.equal(canCoexist(get('e46'),get('e46')),false);
assert.equal(canCoexist(get('q185'),get('n1')),false);
assert.equal(canCoexist(get('n1'),get('n2')),true);
assert.equal(canCoexist(get('q1'),{...get('q1'),options:shuffleArray(get('q1').options)}),false);
assert.deepEqual(statsFor([]).avg,'—');
assert.equal(statsFor([...entries.values()]).errors,3);
assert(planImport([header,['801','010','甲'],['801','011','甲']]).every(p=>p.reason));
const before=entries.size,review=session('错题重练'),q=get('q1');
mark(review,q);record(q,q.answer,true);
assert.equal(entries.size,before+1);assert.equal(statsFor([...entries.values()]).total,10);
console.log('Classroom checks passed.');
`)(window,document,localStorage,assert);
