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
new Function('window','document','localStorage','assert',body.slice(start,end)+String.raw`
openRoom=()=>{};showToast=()=>{};updateAllUI=()=>{};
assert.equal(questionBank.length,522);assert.equal(new Set(questionBank.map(x=>x.id)).size,522);

assert.equal(sceneCards.length,76);
assert.equal(new Set(sceneCards.map(q=>q.topic)).size,11);
for(const [i,q] of sceneCards.entries()){
  assert.equal(q.id,'n'+(i+50));
  assert(q.pkEligible&&q.path.sectionTitle&&q.path.core&&q.path.point,q.id);
  const p=prepareQuestion(q);
  assert.equal(new Set(p.options).size,4,q.id);
  assert(p.figureSvg.includes('data-scene=')&&!/Infinity|<script|<image|href=/.test(p.figureSvg),q.id);
}
const dynamicOptics=questionBank.filter(q=>q.opticsCases);
assert.equal(dynamicOptics.length,24);
for(const template of dynamicOptics){
  const cases=template.opticsCases.map((params,index)=>prepareQuestion(template,index));
  assert(cases.length>=6,template.id);
  for(const q of cases){
    assert.equal(q.options.length,4,template.id);
    assert.equal(new Set(q.options).size,4,template.id);
    assert(q.options.includes(q.answer),template.id);
    assert(q.options.filter(o=>o!==q.answer).every(o=>q.misconceptions[o]),template.id);
    assert(!q.misconceptions[q.answer],template.id);
    assert(!/NaN|Infinity/.test(q.figureSvg),template.id);
    assert(wrongFigure({questionId:q.id,figureCase:q.figureCase}).includes(q.figureSvg),template.id);
  }
  assert(new Set(cases.map(q=>q.figureSvg)).size>1,template.id);
}
assert.equal(evidenceVariant({questionId:'n53',caseIndex:0}),evidenceVariant({questionId:'n53'}));
assert.equal(prepareQuestion(dynamicOptics.find(q=>q.id==='n53'),2).answer,'34°');
assert.equal(heatItems.length,4);
const lookup=id=>prepareQuestion(questionBank.find(q=>q.id===id),0);
const dayMs=86400000, testedAt=1700000000000;
const evidence=(id,day,result='正确',extra={})=>({id:id+'_'+day,questionId:id,at:testedAt+day*dayMs,first:true,independent:true,result,...extra});
const missed=evidence('n53',0,'答错');
const corrected=evidence('n53',0.1,'正确',{independent:false,correctionOf:missed.id});
const replay=evidence('n53',1);
const delayed=[evidence('n55',1),evidence('n147',2),evidence('n148',5)];
assert.equal(masteryFor([missed,corrected,replay],testedAt+dayMs).level,2);
assert.equal(masteryFor([missed,corrected,...delayed],testedAt+dayMs).level,3);
assert.equal(masteryFor([missed,corrected,...delayed],testedAt+2*dayMs).level,4);
assert.equal(masteryFor([missed,corrected,...delayed],testedAt+5*dayMs).level,5);
const timed=masteryFor([missed,...delayed,evidence('n148',6,'超时')],testedAt+6*dayMs);
assert.deepEqual([timed.level,timed.wrong,timed.timeout],[1,1,1]);
assert.equal(masteryFor([evidence('n109',0,'正确',{caseIndex:0}),evidence('n109',1,'正确',{caseIndex:1}),evidence('n109',4,'正确',{caseIndex:2})],testedAt+4*dayMs).level,4);
assert.equal(lookup('n148').answer,'34°');
assert(lookup('n148').figureSvg.includes('56°'));
assert.equal(lookup('n8').answer,'向下移');
assert(lookup('n15').figureSvg.includes('>25</text>'));
assert(lookup('n28').options.includes('传递信息'));
assert.equal(lookup('n33').prompt,'优美的音乐干扰了同学午休，它属于噪声吗？');
assert.equal(formulaHandbook.find(f=>f.id==='f20b').expr,'Q = W');
assert.deepEqual(heatItems.map(([id])=>lookup(id).answer),['W','120 J','100 J','400 J']);
const everyday=questionBank.filter(q=>q.topic===everydayTopic);
assert.equal(everyday.length,15);
assert.equal(everyday.filter(q=>q.questionType==='judge').length,10);
for(const [k,raw] of everyday.entries()){
  const q=lookup('n'+(130+k));
  assert.equal(q.id,raw.id);
  assert(q.intuition && q.otherMethods && q.pkEligible && q.path.sectionTitle,q.id);
  assert(!q.prompt.includes(q.intuition),q.id);
  assert.equal(q.options.length,q.questionType==='judge'?2:4);
  assert.equal(q.options.length,new Set(q.options).size);
  assert(formulaHandbook.find(f=>f.id===q.handbookRef)?.otherMethods.includes(q.intuition),q.id);
  if(q.questionType==='judge')assert.equal(q.answer,'错误');
}
assert.deepEqual(everyday.filter(q=>q.questionType==='basic').map(q=>lookup(q.id).answer),
  ['焦点以内','灯丝变细，电阻变大','小水滴，向下飘','质量不变，重力变小','不变']);
assert(!canCoexist(lookup('n130'),lookup('n141')));
assert(!canCoexist(lookup('n134'),lookup('q277')));
assert(!canCoexist(lookup('n135'),lookup('n6')));
const camera=lookup('n146');
assert.equal(camera.answer,'焦距不变，远离被摄物体');
assert.equal(camera.options.length,4);
assert.equal(lookup('n15').answer,'10.0 cm');
assert(lookup('n1').figureSvg.includes('data-mask="front"'));
for(const id of [46,...Array.from({length:14},(_,i)=>50+i),72,73,74,75,76,77,78,79,87]){
  const svg=lookup('n'+id).figureSvg;
  assert(svg.includes('data-right-angle='),id);
  if(id<=63)assert(svg.includes('stroke-dasharray'),id);
}
assert(lookup('n81').figureSvg.includes('M260 103 L62 103'));
const readFocus=questionBank.find(q=>q.id==='n145');
assert(!canCoexist(lookup('n15'),lookup('n145')));
assert(readFocus.numeric&&readFocus.pkEligible&&readFocus.answerUnit==='cm');
for(const [i,[o,p]] of instrumentCases.focalScale.entries()){
  const q=prepareQuestion(readFocus,i);
  assert.equal(q.answer,(p-o).toFixed(1));
  assert.equal(q.figureSvg,wrongFigure({questionId:q.id,figureCase:i}).slice('<div class="instrument-figure">'.length,-6));
  assert.equal(q.figureSvg.match(/data-ray-arrow=/g).length,4);
  assert(q.otherMethods.includes(q.answer+' cm'));
  assert(matchesReading(q,q.answer));
  assert(!matchesReading(q,q.answer+'0'));
  assert(!matchesReading(q,''));assert(!matchesReading(q,'oops'));
  assert(!matchesReading(q,(p-o).toFixed(0)));
  assert(!matchesReading(q,(p-o+.2).toFixed(1)));
  assert.equal(matchesReading(q,(p-o-.1).toFixed(1)),!Number.isInteger(p));
}


const plots=questionBank.filter(q=>q.plotCases);
assert.equal(plots.length,16);
for(const q of plots){
  const prepared=q.plotCases.map((params,i)=>{
    const p=prepareQuestion(q,i);
    assert.equal(p.figureCase,i);
    assert.deepEqual(p.graphParams,params);
    assert.equal(new Set(p.options).size,4);
    assert.equal(p.options.filter(o=>o===p.answer).length,1);
    assert(p.otherMethods && !/NaN|undefined|Infinity/.test(p.figureSvg+p.otherMethods));
    assert(wrongFigure({questionId:q.id,figureCase:i}).includes(p.figureSvg));
    return p;
  });
  assert.equal(new Set(prepared.map(p=>p.figureSvg)).size,8);
  assert(new Set(prepared.map(p=>p.answer)).size>1,q.id);
  graphDraws.delete(q.id);
  assert.equal(new Set(Array.from({length:8},()=>prepareQuestion(q).figureCase)).size,8);
  const original=prepareQuestion(q,-1);
  assert.equal(original.answer,q.blanks[0].answer);
  assert(wrongFigure({questionId:q.id}).includes(original.figureSvg));
}
assert.equal(prepareQuestion(plots.find(q=>q.id==='n109'),0).answer,'2.7 g/cm³');
assert.equal(prepareQuestion(plots.find(q=>q.id==='n109'),1).answer,'2.4 g/cm³');
assert.equal(prepareQuestion(plots.find(q=>q.id==='n110'),1).answer,'1∶3');
assert.equal(prepareQuestion(plots.find(q=>q.id==='n122'),1).answer,'9.8 N/kg');

assert.equal(paths.get('n170').pointId,paths.get('n135').pointId);
assert.equal(paths.get('n171').pointId,paths.get('n135').pointId);
assert.equal(pathForRecord({questionId:'n170',path:paths.get('n130')}).chapter,5);
assert.equal(pathForRecord({questionId:'n130',path:paths.get('n130')}).chapter,6);
assert(!lookup('n149').prompt.includes('红箭头'));
assert(lookup('q283').prompt.includes('水平容器底'));
assert.equal(lookup('q62').options.includes('汇聚'),false);
let c=0;
for(const q of questionBank){
  assert(q.prompt&&q.otherMethods,q.id);
  for(const blank of q.blanks)for(const options of [blank.options,...(blank.variants||[])]){
    assert.equal(options.length,new Set(options.map(x=>x.trim())).size,q.id);
    if(options.length)assert.equal(options.filter(x=>x===blank.answer).length,1,q.id);
  }
  const cases=q.opticsCases??q.plotCases??instrumentCases[q.figure];
  for(let i=0;i<(cases?.length??q.blanks.length);i++){
    const p=prepareQuestion(q,cases?i:undefined,q.blanks[i]?.idx);
    assert(p.path.pointId&&p.answer&&p.answerGroup&&p.variantGroup&&p.source.length&&p.otherMethods,q.id);
    if(!p.numeric){
      assert.equal(p.options.filter(x=>x===p.answer).length,1,q.id);
      assert.equal(new Set(p.options.map(x=>x.trim())).size,p.options.length,q.id);
    }
    if(p.figure||p.diagram)assert(p.figureSvg.includes('<svg')&&!/NaN|undefined|Infinity/.test(p.figureSvg),q.id);
    c++;
  }
}
for(const g of ['8','9','all'])for(let i=0;i<100;i++){
 window.currentGradeFilter=g;let a=balancedDraw(getFilteredQuestions(),20,{round:1,items:{}});
 assert(a.length===20);
}
assert.equal(unitConversionQuestions.length,22);
const powers='⁰¹²³⁴⁵⁶⁷⁸⁹';
const numberOf=answer=>Number(answer.replace('×10','e').replaceAll('⁻','-').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g,d=>powers.indexOf(d)));
const factors={'cm²':1e-4,'m²':1,'kW·h':3.6e6,J:1,cm:.01,m:1,mm:1e-3,nm:1e-9,'μm':1e-6,'cm³':1e-6,'m³':1,mL:1e-6,L:1e-3,g:.001,kg:1,t:1000,'g/cm³':1000,'kg/m³':1,A:1,mA:.001};
for(const q of unitConversionQuestions){
  const [,amount,from,to]=q.prompt.match(/^([^ ]+) ([^ ]+) 等于多少 ([^？]+)？$/);
  const expected=numberOf(amount)*factors[from]/factors[to];
  assert(Math.abs(numberOf(q.answer)-expected)<=Math.abs(expected)*1e-12,q.id);
  assert.equal(new Set(q.options.map(numberOf)).size,q.options.length,q.id);
}
for(const template of unitConversionQuestions){
  const prompts=new Set();
  for(let digit=11;digit<=99;digit++){
    const q=conversionVariant(template,digit);
    const {amount,from,to}=q.conversionParams;
    const exact=amount*factors[from]/factors[to];
    assert(Math.abs(numberOf(q.answer)-exact)<=Math.abs(exact)*1e-12,q.id);
    assert(q.options.includes(q.answer)&&new Set(q.options.map(numberOf)).size===4,q.id);
    prompts.add(q.prompt);
  }
  assert.equal(prompts.size,89,template.id);
}
for(const id of ['e01','e02']){
  const q=questionBank.find(q=>q.id===id);
  for(let i=0;i<35;i++){
    const index=prepareQuestion(q).figureCase, value=instrumentCases[q.figure][index];
    const [left,right]=q.figure==='ruler0'?[0,value]:value;
    assert((left%10===0)!==(right%10===0),id);
  }
}
assert(prepareQuestion(questionBank.find(q=>q.id==='e02'),12).figureSvg.includes('起点局部放大'));
assert(renderFormulaText('9.8 N/kg').includes('9.8 N/kg'));
assert(!renderFormulaText('9.8 N/kg').includes('class="frac"'));
assert(renderFormulaText('m/V').includes('class="frac"'));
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
assert(!canCoexist(get('n64'),get('n67')));
assert(!canCoexist(get('n88'),get('n89')));
assert(canCoexist(get('n96'),get('n97')));
assert.deepEqual(statsFor([]).avg,'—');
assert.equal(statsFor([...entries.values()]).errors,3);
assert(planImport([header,['801','010','甲'],['801','011','甲']]).every(p=>p.reason));
const before=entries.size,review=session('错题重练'),q=get('q1');
mark(review,q);record(q,q.answer,true);
assert.equal(entries.size,before+1);assert.equal(statsFor([...entries.values()]).total,10);
const eligible=questionBank.filter(q=>q.pkEligible);
const scopes=[eligible,eligible.filter(q=>q.path.chapter===5&&[2,3].includes(q.path.section)),eligible.filter(q=>q.grade==='9')];
for(const scope of scopes){
 const pairs=planPVPPairs(scope);
 assert(pairs.length>0);
 const used=[];
 for(const [a,b] of pairs){
   assert.equal(a.questionType,b.questionType);
   for(const q of [a,b]){
     assert(scope.includes(q));
     assert(used.every(p=>p.id!==q.id&&canCoexist(p,q)));
     used.push(q);
   }
 }
}
assert.deepEqual(planPVPPairs([]),[]);
assert.deepEqual(planPVPPairs([eligible[0]]),[]);
assert.deepEqual(playStats([{result:'正确',ms:1000,order:2,peak:1},
  {result:'正确',ms:3000,order:4,peak:2},{result:'超时',ms:25000,order:6,peak:2}]),
  {right:2,total:3,streak:2,fast:1000,fastOrder:2,avg:2000});

const taggedQuestion=()=>prepareQuestion(questionBank.find(q=>q.id==='n53'),2);
const tagged=taggedQuestion(),pickedDistractor=tagged.options.find(x=>x!==tagged.answer);
mark(session('练习'),tagged);
assert(record(tagged,pickedDistractor,false));
assert.equal([...entries.values()].at(-1).optionFeedback,tagged.misconceptions[pickedDistractor]);
assert.equal([...entries.values()].at(-1).params.spec,tagged.opticsParams.spec);
const timedOptic=taggedQuestion();
mark(session('练习'),timedOptic);
assert(record(timedOptic,pickedDistractor,false,{timeout:true}));
assert.equal([...entries.values()].at(-1).optionFeedback,undefined);
console.log('Classroom checks passed.');
`)(window,document,localStorage,assert);
