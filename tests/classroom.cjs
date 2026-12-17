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
assert.equal(questionBank.length,923);assert.equal(new Set(questionBank.map(x=>x.id)).size,923);
const pulleyReverse=questionBank.find(q=>q.id==='n341');
const pulleySection={sections:[challengeSectionKey(pulleyReverse)],grade:'8'};
assert(pulleyReverse.numberCases.some(c=>c.prompt.includes('动滑轮重力 160 N，效率 20 %')&&c.answer==='40 N'));
assert.equal(pulleyReverse.pkEligible,false);
assert(scopedChallengePool(challengeGradePool(pulleySection,'easy'),pulleySection).includes(pulleyReverse));
assert(scopedChallengePool(challengeGradePool(pulleySection,'hard'),pulleySection).includes(pulleyReverse));
assert(!scopedChallengePool(challengeGradePool(pulleySection,'hell'),pulleySection).includes(pulleyReverse));
assert(!timedQuestionPool(questionBank).includes(pulleyReverse));
assert(questionBank.filter(q=>['n342','n343'].includes(q.id)).every(q=>!q.untimedOnly));
const divergingRay=prepareQuestion(questionBank.find(q=>q.id==='n167'));
assert(divergingRay.prompt.includes('折射光线的反向延长线'));
assert.equal(divergingRay.answer,'入射侧焦点');
assert.equal(divergingRay.path.pointId,paths.get('n68').pointId);
const scope = {chapter:4,section:2};
const scoped = scopedChallengePool(questionBank,scope);
assert(scoped.length && scoped.every(q=>q.path.chapter===4&&q.path.section===2));
assert.equal(scopedChallengePool(questionBank).length,questionBank.length);
assert.deepEqual([0,39,40,79,80,149,150,219,220,299,300].map(n=>getExpressGrade(n).grade),
  ['C','C','B','B','A','A','S','S','SS','SS','SSS']);
assert.equal(rulerReadingResult('2.60','2.60',0,2.6,0.1),'正确');
assert.equal(rulerReadingResult('2.61','2.60',0,2.6,0.1),'读数错误');
assert.equal(rulerReadingResult('2.6','2.60',0,2.6,0.1),'读数格式不规范');
assert.equal(rulerReadingResult('2.64','2.65',0,2.65,0.1),'正确');
assert.equal(rulerReadingResult('2.6','2.6',0,2.6,1),'正确');
assert.equal(rulerReadingResult('2.60','2.6',0,2.6,1),'读数格式不规范');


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
// Normals stop at the reflecting surface. Rotated drawings use the same local geometry.
function opticalGeometry(svg){
  const normals=[...svg.matchAll(/data-normal="true" d="M(-?\d+) (-?\d+) L(-?\d+) (-?\d+)"/g)].map(m=>m.slice(1).map(Number));
  const corners=[...svg.matchAll(/data-right-angle="true" d="M(-?\d+) (-?\d+)v(-?\d+)h(-?\d+)"/g)].map(m=>m.slice(1).map(Number));
  return {normals,corners};
}
function assertMirrorSide(svg,number){
  const {normals,corners}=opticalGeometry(svg);
  assert.equal(normals.length,number);
  assert.equal(corners.length,number);
  for(const [i,[x,top,endX,y]] of normals.entries()){
    const [cornerX,cornerY,dy,dx]=corners[i];
    assert.equal(x,endX);
    assert(top<y);
    assert.equal(cornerY,y);
    assert(dx!==0&&dy<0&&cornerX+dx===x&&Math.abs(dx)===-dy);
    assert(!svg.includes('M'+x+' '+y+' L'+x+' '+(y+21)));
  }
}
assertMirrorSide(teachingDiagram('mirror'),1);
for(const q of dynamicOptics){
  for(const [i,variant] of q.opticsCases.entries()){
    const svg=prepareQuestion(q,i).figureSvg;
    if(variant.spec.startsWith('mirror '))assertMirrorSide(svg,1);
    else if(/^panels (reflect|arrow) /.test(variant.spec))assertMirrorSide(svg,3);
    else if(variant.spec.startsWith('panels ')){
      const {normals,corners}=opticalGeometry(svg);
      assert.equal(normals.length,3);
      assert(normals.every(([,top,,bottom])=>top<0&&bottom>0));
      assert(corners.every(([,y,dy])=>y===0&&dy<0));
    }
  }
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
assert.deepEqual([timed.level,timed.wrong,timed.timeout],[4,1,1]);
assert.equal(masteryFor([evidence('n109',0,'正确',{caseIndex:0}),evidence('n109',1,'正确',{caseIndex:1}),evidence('n109',4,'正确',{caseIndex:2})],testedAt+4*dayMs).level,5);
assert.equal(lookup('n148').answer,'34°');
assert(lookup('n148').figureSvg.includes('56°'));
assert.equal(lookup('n8').answer,'向下移');
assert(lookup('n15').figureSvg.includes('>25</text>'));
assert(lookup('n28').options.includes('传递信息'));
assert.equal(lookup('n33').prompt,'优美的音乐干扰了同学午休，它属于噪声吗？');
assert.equal(formulaHandbook.find(f=>f.id==='f20b').expr,'Q = W');
assert.deepEqual(heatItems.map(([id])=>prepareQuestion(questionBank.find(q=>q.id===id),-1).answer),['W','120 J','100 J','400 J']);
const everyday=questionBank.filter(q=>q.topic===everydayTopic);
assert.equal(everyday.length,15);
assert.equal(everyday.filter(q=>q.questionType==='judge').length,9);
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
  ['凸透镜','焦点以内','灯丝变细，电阻变大','小水滴，向下飘','质量不变，重力变小','不变']);
assert(!canCoexist(lookup('n130'),lookup('n141')));
assert(!canCoexist(lookup('n134'),lookup('q277')));
const visionSteps=visionPracticeIds.map(id=>lookup(id));
assert.deepEqual(visionSteps.map(q=>q.answer),
  ['远视','视网膜后方','凸透镜','近视','视网膜前方','凹透镜']);
assert(visionSteps.every(q=>q.pkEligible&&q.options.filter(o=>o===q.answer).length===1));
assert.equal(new Set(visionSteps.map(q=>q.path.pointId)).size,4);
const visionPool=[...visionSteps,...['q276','q277','j-q276'].map(id=>lookup(id))];
assert(visionPool.every((q,i)=>visionPool.slice(i+1).every(r=>!canCoexist(q,r))));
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
assert.equal(mixedVariations.length,32);
assert.equal(new Set(mixedVariations.map(q=>q.variationType)).size,5);
assert.equal(evidenceTemplate('n191'),evidenceTemplate('n94'));
assert.equal(paths.get('n191').pointId,paths.get('n94').pointId);
assert.notEqual(paths.get('n211').pointId,paths.get('n53').pointId);
assert.notEqual(paths.get('n210').pointId,paths.get('n127').pointId);
assert.equal(variationCoverage(['n127','n205'].map(id=>questionBank.find(q=>q.id===id))).label,'仅可换参数或图面');
assert.equal(lookup('n203').answer,'R₂');
assert(lookup('n204').figureSvg.includes('cx="421"'));
const coveredFormulaIds=new Set(formulaFamilies.flatMap(row=>row[0].split(' '))
  .concat(['q1','q2','q3','q4','q5','q16','q17','q18','n49']));
assert(questionBank.filter(q=>q.questionType==='formula').every(q=>coveredFormulaIds.has(q.id)));
const pressureTemplate=questionBank.find(q=>q.id==='q204');
assert.equal(prepareQuestion(pressureTemplate,3).answer,'5625 Pa');
assert(!pressureTemplate.shortCases.includes(3));
assert(diagnosisCandidates({questions:[pressureTemplate],source:{questionId:'q204',caseIndex:3},used:new Set()})
  .some(c=>c.index===3&&c.isOriginal));
const numericTemplates=questionBank.filter(q=>q.numberCases&&!q.quickNumber&&q.topic!==conditionVariationTopic);
assert.equal(numericTemplates.length,185);
for(const q of numericTemplates){
  const original=prepareQuestion(q,-1);
  assert.equal(original.answer,q.blanks[0].answer,q.id);
  assert.equal(original.prompt,q.prompt,q.id);
  assert(q.numberCases.length>=3,q.id);
  assert.equal(new Set(q.numberCases.map(item=>item.answer)).size,q.numberCases.length,q.id);
  const rule=numericalRules[q.id];
  for(const [i,c] of q.numberCases.entries()){
    const version=prepareQuestion(q,i);
    assert.equal(version.answer,(typeof rule.answer(c.params)==='number'?rounded(rule.answer(c.params)):rule.answer(c.params))+' '+rule.unit,q.id);
    assert.equal(version.prompt,rule.prompt(c.params),q.id);
    assert.equal(new Set(version.options).size,4,q.id);
    assert(version.options.includes(version.answer),q.id);
    assert(version.otherMethods.includes(version.answer),q.id);
    if(q.diagram)assert(wrongFigure({questionId:q.id,figureCase:i}).includes(version.figureSvg),q.id);
    if(q.id==='n81'||q.id==='n86')assert(version.figureSvg.includes('拉力 '+c.params.pull+' N'),q.id);
    if(q.id==='n86')assert(version.figureSvg.includes('合力 '+c.params.net+' N'),q.id);
  }
  graphDraws.delete(q.id);
  const active=q.shortCases??q.numberCases.map((_,i)=>i);
  assert(active.length>=3,q.id);
  const drawn=Array.from({length:active.length},()=>prepareQuestion(q).figureCase);
  assert.deepEqual(new Set(drawn),new Set(active),q.id);
  if(q.shortCases)assert(active.every(i=>shortRoundCases[q.id](q.numberCases[i].params)),q.id);
}
// Condition variants are assessed at the original point, with reproducible figures.
assert.equal(conditionVariants.length,139);
assert.equal(conditionVariants.filter(q=>q.numberCases).length,34);
for(const q of conditionVariants){
  assert.equal(q.path.pointId,paths.get(q.id.slice(2)).pointId,q.id);
  for(let index=0;index<(q.numberCases?.length??1);index++){
    const prepared=prepareQuestion(q,index);
    assert.equal(new Set(prepared.options).size,4,q.id);
    assert(prepared.options.includes(prepared.answer),q.id);
    if(q.numberCases)assert.equal(prepared.figureCase,index,q.id);
    assert.equal(prepared.options.filter(x=>x===prepared.answer).length,1,q.id);
    assert(prepared.prompt.trim()&&prepared.otherMethods.trim(),q.id);
    assert(prepared.prompt.length<=72&&prepared.options.every(x=>x.length<=30),q.id);
    assert(!/NaN|Infinity|undefined/.test(prepared.prompt),q.id);
    if(q.diagram){
      assert(prepared.figureSvg.startsWith('<svg'),q.id);
      assert(!/NaN|Infinity|undefined/.test(prepared.figureSvg),q.id);
      assert(wrongFigure({questionId:q.id,figureCase:index}).includes(prepared.figureSvg),q.id);
    }
    const params=prepared.numberParams;
    if(q.id==='j-n38')assert.equal(prepared.answer,10/params.divisions+' mm');
    if(q.id==='j-q194')assert.equal(prepared.answer,params.reverse?params.speed+' m/s':+(params.speed*3.6).toFixed(1)+' km/h');
    if(q.id==='j-q271'){
      const {first,second}=params;
      assert.equal(prepared.answer,first===second?(first===0?'全程静止':'两个时段速度相同'):
        first<second?'前一时段速度较小':'前一时段速度较大');
      assert(prepared.figureSvg.includes('cx="254" cy="'+(187-16*first)+'"'));
      assert(prepared.figureSvg.includes('cx="412" cy="'+(187-16*(first+second))+'"'));
    }
    if(q.id==='j-n8'){
      const {offset,target}=q.numberCases[index].params;
      assert.equal(prepared.answer,'向'+(target==='凸透镜'?oppositeDirection[offset]:offset)+'移');
      assert(prepared.figureSvg.includes('烛焰像'),q.id);
      assert(wrongFigure({questionId:q.id,figureCase:index}).includes(prepared.figureSvg),q.id);
    }
  }
}
const ninthGradeRows=diagnosisRows('unused').filter(row=>row.path.chapter>=13&&row.questions.length);
assert.equal(ninthGradeRows.length,203);
assert(ninthGradeRows.every(row=>diagnosisCandidates(row).length>=2));
assert.equal(conditionVariants.filter(q=>q.path.chapter>=13).length,71);
for(const [key,student,correct,params,error] of [
  ['e02','2.6','2.60',{rulerLeft:2,rulerMode:'mm1'},'estimate'],
  ['e02','4.60','2.60',{rulerLeft:2},'origin'],
  ['e03','8','-8',{thermoMode:'lab'},'negative'],
  ['e06',['20','35','35'],[20,35,15],{before:20,after:35},'cylinderDifference'],
  ['e46','1.0','0.2',{range:.6},'meterRange'],
  ['e48','30','32.4',{weights:[20,10],reading:2.4},'rider'],
  ['rTime','12.5','72.5',{},'watchMinute'],
  ['rEnergy','1234','123.4',{},'energyPoint']
]){
  assert.equal(readingError(key,student,correct,params),error);
  const request=readingReviewRequest({questionId:key,studentAnswer:student,correctAnswer:correct,params});
  assert.equal(request.error,error);
  assert.equal(request.tab,readingReviewTabs[key]);
}
const timedMeter=readingReviewRequest({questionId:'e46',caseIndex:0,correctAnswer:'0.24'});
assert.equal(timedMeter.range,.6);
const readingE=(value,day,result,hint=false)=>({
  id:'reader-'+day,questionId:'rEnergy',mode:'独立读数',at:testedAt+day*dayMs,
  first:true,independent:!hint,hint,correctAnswer:value,result
});
const readingMiss=readingE('3.20',0,'答错');
const readingRepeat=readingE('3.2',1,'正确');
const readingFresh=readingE('4.22',1,'正确');
assert.equal(evidenceVariant(readingMiss),evidenceVariant(readingRepeat));
assert.equal(masteryFor([readingMiss,readingRepeat],readingRepeat.at).level,1);
assert.equal(masteryFor([readingMiss,readingFresh],readingFresh.at).level,3);
assert.equal(masteryFor([readingMiss,readingE('4.22',1,'正确',true)],readingFresh.at).level,1);
const focusChapters=new Set([1,2,3,4,5,6]);
assert(diagnosisRows('unused').filter(r=>focusChapters.has(r.path.chapter)&&r.questions.length)
  .every(r=>diagnosisCandidates(r).length>=2));
const conditionMiss={id:'j-smoke',questionId:'n8',at:Date.parse('2026-12-15T15:00:00+08:00'),result:'答错',independent:true};
const conditionDue=reviewDueAt(conditionMiss.at,1);
const screenQuestions=questionBank.filter(q=>q.path.pointId===paths.get('n8').pointId);
const screenReview={path:paths.get('n8'),questions:screenQuestions,events:[conditionMiss],...masteryFor([conditionMiss],conditionDue)};
const screenRetake=personalPractice([screenReview],screenReview,null,conditionDue);
assert.equal(screenRetake.question.id,'j-n8');
assert.equal(screenRetake.practiceKind,'换题复测');
// Limited content must still support spaced review through mastery.
const reviewStudent='limited-vision';
const reviewPoint=paths.get('q277');
const reviewBank=questionBank.filter(q=>q.path.pointId===reviewPoint.pointId);
const saveReview=(id,day,result='正确',extra={})=>{
  const row=evidence(id,day,result,{studentId:reviewStudent,path:reviewPoint,...extra});
  entries.set(row.id,row);
  return row;
};
const reviewAt=day=>testedAt+day*dayMs;
const visionAt=day=>diagnosisRows(reviewStudent,reviewAt(day)).find(row=>row.path.pointId===reviewPoint.pointId);
saveReview('q277',0,'超时');
const visionNew=visionAt(1);
assert.equal(personalPractice([visionNew],visionNew,null,reviewAt(1)).practiceKind,'换题复测');
saveReview('n134',1);
assert.deepEqual([visionAt(2).level,visionAt(2).dueNow,visionAt(2).timeout],[3,false,1]);
assert.equal(visionAt(2).due,reviewAt(7));
assert.equal(todayReviewPlan([visionAt(2)],reviewAt(2)).length,0);
const visionFirstRepeat=todayReviewPlan([visionAt(7)],reviewAt(7))[0];
assert.equal(visionFirstRepeat.practiceKind,'原题复测');
assert.equal(visionFirstRepeat.question.id,'q277');
saveReview('q277',7);
assert.equal(visionAt(7).level,4);
const visionSecondRepeat=todayReviewPlan([visionAt(10)],reviewAt(10))[0];
assert.equal(visionSecondRepeat.practiceKind,'原题复测');
assert.equal(visionSecondRepeat.question.id,'n134');
saveReview('n134',10);
assert.equal(visionAt(10).level,5);
assert.equal(visionAt(10).transferAt,null); // Same-point correction alone does not prove transfer.
assert.equal(visionAt(10).lastRepeatedRetest.at,reviewAt(10));
const earlierMiss=evidence('q277',0,'答错');
const earlyRepeat=evidence('q277',2);
const lateRepeat=evidence('q277',9);
assert.equal(masteryFor([earlierMiss,earlyRepeat],reviewAt(2),[reviewBank[0]]).level,1);
const singleTemplate=reviewBank.filter(q=>q.id==='q277');
assert.equal(masteryFor([earlierMiss,lateRepeat],reviewAt(9),reviewBank).level,1);
const lateState=masteryFor([earlierMiss,lateRepeat],reviewAt(9),singleTemplate);
assert.equal(lateState.level,3);
assert.equal(lateState.transferAt,null);
for(const row of [...entries.values()].filter(row=>row.studentId===reviewStudent))entries.delete(row.id);

// 北京时间跨日复测，晚间出错还须留出至少八小时。
const schoolAfternoon=Date.parse('2026-12-15T16:00:00+08:00');
const schoolEvening=Date.parse('2026-12-15T23:00:00+08:00');
assert.equal(reviewDueAt(schoolAfternoon,1),Date.parse('2026-12-16T00:00:00+08:00'));
assert.equal(reviewDueAt(schoolEvening,1),Date.parse('2026-12-16T07:00:00+08:00'));
const itemAt=(id,at,caseIndex,result='正确')=>
  ({id:id+'@'+at,questionId:id,at,caseIndex,result,independent:true,first:true});
const versions=[itemAt('n109',schoolAfternoon,0),itemAt('n109',schoolAfternoon+dayMs,1),itemAt('n109',schoolAfternoon+4*dayMs,2)];
assert.equal(masteryFor(versions,schoolAfternoon+4*dayMs).transferAt,null);
const eveningMiss=itemAt('n109',schoolEvening,0,'答错');
const tooEarly=itemAt('n109',schoolEvening+7*reviewHour,1);
const onTime=itemAt('n109',schoolEvening+9*reviewHour,2);
assert.equal(masteryFor([eveningMiss,tooEarly],tooEarly.at).level,1);
assert.equal(masteryFor([eveningMiss,tooEarly,onTime],onTime.at).level,3);
const relapse=itemAt('n109',schoolAfternoon+5*dayMs,3,'超时');
const relapseAgain=itemAt('n109',schoolAfternoon+5*dayMs+1,4,'答错');
assert.equal(masteryFor([...versions,relapse],relapse.at).level,4);
assert.equal(masteryFor([...versions,relapse,relapseAgain],relapseAgain.at).level,1);
const fixedEarlyLog=[itemAt('n104',schoolEvening,undefined,'答错')];
const fixedQuestions=questionBank.filter(q=>['n104','n217'].includes(q.id));
const fixedRow={path:fixedQuestions[0].path,questions:fixedQuestions,events:fixedEarlyLog,...masteryFor(fixedEarlyLog,tooEarly.at)};
assert.equal(personalPractice([fixedRow],fixedRow,null,tooEarly.at).practiceKind,'原题订正');
const dueRow={...fixedRow,...masteryFor(fixedEarlyLog,onTime.at)};
assert.equal(todayReviewPlan([dueRow],onTime.at)[0].practiceKind,'换题复测');
assert.equal(wrongReviewStatus({timestamp:schoolEvening},dueRow),'待复测');
const wrongStatusResolved={...dueRow,...masteryFor([...fixedEarlyLog,itemAt('n217',onTime.at)],onTime.at)};
assert.equal(wrongReviewStatus({timestamp:schoolEvening},wrongStatusResolved),'已巩固');
for(const key of new Set(questionBank.map(challengeSectionKey))){
  const pool=scopedChallengePool(questionBank,{sections:[key]});
  assert(scopedConversionPool(pool).every(q=>challengeSectionKey(q)===key),key);
}
assert.deepEqual(scopedConversionPool(scopedChallengePool(questionBank,{sections:['2.1','4.2']})),[]);

const emptyHeatmap=mapRows(diagnosisRows('never-attempted'));
assert.equal(emptyHeatmap.length,548);
assert.equal(emptyHeatmap.filter(row=>row.path.chapter===5).length,33);
assert(!emptyHeatmap.some(row=>row.path.point.endsWith('辨错')&&!row.questions.length));
assert.equal(mapAction(emptyHeatmap.find(row=>row.path.point==='电能表读数'),Date.now()).label,'练习电能表读数');
const heatTemplate=questionBank.find(q=>q.id==='n127');
const oldMiss=evidence('n127',0,'答错');
const newMiss=evidence('n127',0,'答错',{caseIndex:6});
for(const miss of [oldMiss,newMiss]){
  const reviewTime=testedAt+dayMs/2;
  const row={...masteryFor([miss],reviewTime),questions:[heatTemplate]};
  const retake=personalPractice([row],row,null,reviewTime);
  assert.equal(retake.practiceKind,'巩固练习');
  assert.notEqual(retake.question.answer,prepareQuestion(heatTemplate,miss.caseIndex??-1).answer);
  const retest=personalPractice([row],{...row,dueNow:true},null,testedAt+dayMs);
  assert.equal(retest.practiceKind,'换参复测');
  assert.notEqual(retest.question.answer,prepareQuestion(heatTemplate,miss.caseIndex??-1).answer);
}
const echo=lookup('n20');
assert(echo.figureSvg.includes('往返 '+echo.numberParams.t+' s'));
assert.equal(paths.get('n223').pointId,paths.get('q5').pointId);
assert.notEqual(paths.get('n224').pointId,paths.get('n44').pointId);
const polarity=questionBank.filter(q=>['n104','n217'].includes(q.id));
const polarityMiss=evidence('n104',0,'答错');
const sameDay=evidence('n217',0.5,'正确',{independent:false,practiceKind:'巩固练习'});
const polarityLog=[polarityMiss,sameDay];
const polarityRow={path:polarity[0].path,questions:polarity,events:polarityLog,...masteryFor(polarityLog,testedAt+dayMs)};
assert.equal(personalCandidates(polarityRow,null,testedAt+dayMs).length,0);
assert.equal(personalPractice([polarityRow],polarityRow,null,testedAt+dayMs).practiceKind,'原题订正');
assert.equal(personalPractice([polarityRow],polarityRow,null,testedAt+8*dayMs).practiceKind,'原题复测');
assert.equal(masteryFor([...polarityLog,evidence('n217',8)],testedAt+8*dayMs).level,3);
const modes=['PK','独立读数','专项训练','单位换算'];
const wrongIds=['n104','rEnergy','n219','unit1'];
for(const [i,id] of wrongIds.entries()){
  const row=evidence(id,i,'答错',{studentId:'mistake-pupil',mode:modes[i],path:paths.get(id)});
  entries.set(row.id,row);
}
assert.deepEqual(wrongHistoryFor('mistake-pupil').map(w=>w.mode),modes);
assert.equal(wrongHistoryFor('other-pupil').length,0);
entries.clear();
assert.equal(paths.get('n217').pointId,paths.get('n104').pointId);
assert.equal(paths.get('n218').pointId,paths.get('n105').pointId);
assert(lookup('n217').figureSvg.includes('data-scene="wire"'));
const scopeForReview=questionBank.filter(q=>q.grade==='8');
const baselineForReview=scopeForReview.filter(q=>['basic','calculation'].includes(q.questionType)&&
  !['n53','n140','n95','n79'].some(id=>paths.get(id).pointId===q.path.pointId)).slice(0,20);
for(const id of ['n53','n140','n95','n79']){
  const row=evidence(id,0,'答错',{studentId:'review-pupil',path:paths.get(id)});
  entries.set(row.id,row);
}
const blankRound=nextChallengeQuestions(scopeForReview,baselineForReview,'other-pupil',testedAt+2*dayMs);
const reviewRound=nextChallengeQuestions(scopeForReview,baselineForReview,'review-pupil',testedAt+2*dayMs);
assert(!blankRound.some(q=>q.reviewSelection));
assert(reviewRound.some(q=>q.reviewSelection));
assert(reviewRound.filter(q=>q.reviewSelection).length<=3);
assert.deepEqual(reviewRound.map(q=>q.questionType),baselineForReview.map(q=>q.questionType));
assert.equal(new Set(reviewRound.map(q=>q.id)).size,reviewRound.length);
assert(!nextChallengeQuestions([],baselineForReview,'review-pupil',testedAt+2*dayMs).some(q=>q.reviewSelection));
entries.clear();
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
  for(const division of [0.1,1]){
    const fractions=new Set();
    for(const i of rulerPracticeCases[q.figure]){
      const card=prepareQuestion(q,i);
      const {left,right,division:step}=card.rulerSpec;
      if(step!==division)continue;
      const aligned=value=>Math.abs(value/step-Math.round(value/step))<1e-8;
      assert(aligned(left)||aligned(right),id);
      fractions.add(Math.round(Number(card.answer)/step*10)%10);
      assert(matchesReading(card,card.answer));
      assert(!matchesReading(card,card.answer+'0'));
      assert.equal(readingReviewRequest({questionId:id,caseIndex:i,correctAnswer:card.answer,params:card.numberParams}).rulerMode,division===1?'cm1':'mm1');
    }
    assert.equal(fractions.size,10,id+' '+division);
  }
}
for(const [id,kind,count] of [['rTime','watch',49],['rEnergy','energy-meter',116]]){
  const q=questionBank.find(item=>item.id===id);
  const cases=instrumentCases[kind];
  assert.equal(cases.length,count);
  assert.equal(new Set(cases.map((_,i)=>prepareQuestion(q,i).answer)).size,count);
  graphDraws.delete(id);
  assert.equal(new Set(cases.map(()=>prepareQuestion(q).figureCase)).size,count);
  for(const [i,c] of cases.entries()){
    const card=prepareQuestion(q,i);
    const expected=id==='rTime'?c.minute*60+c.second:c.ticks/(c.kind==='mechanical'?10:100);
    assert.equal(Number(card.answer),expected);
    assert(matchesReading(card,card.answer));
    assert(!matchesReading(card,String(expected+1)));
    assert.equal(readingReviewRequest({questionId:id,caseIndex:i,correctAnswer:card.answer,params:card.numberParams}).tab,kind);
    assert(wrongFigure({questionId:id,figureCase:i}).includes(card.figureSvg));
  }
}
const thermometer=questionBank.find(q=>q.id==='e03');
assert.equal(prepareQuestion(thermometer,0).answer,'27');
const thermometers=instrumentCases.thermo.map((_,i)=>prepareQuestion(thermometer,i));
const belowZero=thermometers.find(card=>Number(card.answer)<0);
assert(matchesReading(belowZero,belowZero.answer));
assert(!matchesReading(belowZero,belowZero.answer.slice(1)));
assert(readingReviewRequest({questionId:'e03',caseIndex:belowZero.figureCase,correctAnswer:belowZero.answer}).negative);
const clinical=thermometers.find(card=>card.numberParams.thermoMode==='clinical');
assert(matchesReading(clinical,clinical.answer));
assert(!matchesReading(clinical,clinical.answer+'0'));
assert.equal(readingReviewRequest({questionId:'e03',caseIndex:clinical.figureCase,correctAnswer:clinical.answer}).thermoMode,'clinical');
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
// K-stage transfer requires an authored relation, delayed first exposure and
// independent first answer. Keep source and target mastery separate.
assert(!reviewedTransfer('n55','n148'));
assert(!reviewedTransfer('q277','n134'));
assert(reviewedTransfer('n53','n54'));
assert(learningRelations.every(e=>questionBank.some(q=>q.id===e.from)&&questionBank.some(q=>q.id===e.to)));
const kNow=Date.parse('2026-12-15T10:00:00+08:00');
const kEvent=(id,day,result='正确',extra={})=>({id:id+'-'+day,studentId:'k-student',questionId:id,path:paths.get(id),at:kNow+day*reviewDay,first:true,independent:true,result,caseIndex:0,...extra});
const kSource=kEvent('n53',0,'答错',{optionFeedback:'混淆镜面角和法线角'});
const kTarget=kEvent('n54',1);
const kRow={events:[kSource],source:kSource,questions:questionBank.filter(q=>q.path.pointId===kSource.path.pointId),used:new Set(),total:1,level:1,dueNow:true};
assert.equal(transferEvidence(kRow,[kSource,kTarget]).length,1);
assert.equal(transferEvidence(kRow,[kSource,{...kTarget,at:kNow+3600000}]).length,0);
assert.equal(transferEvidence(kRow,[kSource,{...kTarget,hint:true}]).length,0);
assert.equal(transferEvidence(kRow,[kSource,{...kTarget,independent:false}]).length,0);
assert.equal(transferEvidence(kRow,[kSource,{...kTarget,result:'超时'}]).length,0);
assert.equal(transferEvidence(kRow,[kSource,{...kTarget,at:kNow-1000,result:'答错'},kTarget]).length,0);
assert.equal(transferEvidence(kRow,[kSource,kEvent('n148',1)]).length,0);
entries.set(kSource.id,kSource);
let kRows=diagnosisRows('k-student',kNow+reviewDay);
let kOrigin=kRows.find(r=>r.path.pointId===kSource.path.pointId);
let kPlan=personalPractice(kRows,kOrigin,null,kNow+reviewDay);
assert.equal(kPlan.practiceKind,'前置检测');assert.equal(kPlan.question.id,'n50');
assert.equal(kPlan.question.learningContext.from,'n53');
assert.equal(kPlan.question.path.pointId,paths.get('n50').pointId);
const kPrereq=kEvent('n50',.1);entries.set(kPrereq.id,kPrereq);
const kPrereq2=kEvent('n52',.2);entries.set(kPrereq2.id,kPrereq2);
kRows=diagnosisRows('k-student',kNow+reviewDay);kOrigin=kRows.find(r=>r.path.pointId===kSource.path.pointId);
kPlan=personalPractice(kRows,kOrigin,null,kNow+reviewDay);
assert.equal(kPlan.practiceKind,'迁移验证');assert.equal(kPlan.question.id,'n54');
assert.equal(targetedLearning(kOrigin,kRows,kNow+reviewDay,new Set(['n53'])),null);
entries.set(kTarget.id,kTarget);
kRows=diagnosisRows('k-student',kNow+reviewDay);kOrigin=kRows.find(r=>r.path.pointId===kSource.path.pointId);
assert.equal(kOrigin.transferProofs.length,1);
assert.equal(kOrigin.total,1); // No cross-point answer imported into source correctness.
assert.equal(kOrigin.level,1);
assert.equal(kRows.find(r=>r.path.pointId===kTarget.path.pointId).right,1);
assert.equal(learningError({...kOrigin,last:{independent:true,result:'正确'}}),null);
assert(!learningError(kOrigin).confirmed);
assert(learningError({...kOrigin,events:[kSource,{...kSource,caseIndex:1,id:'other'}]}).confirmed);
for(const e of [kSource,kTarget,kPrereq,kPrereq2])entries.delete(e.id);
assert.equal(learningCoverage().length,548);
console.log('K-stage relation and recommendation checks passed.');

console.log('Classroom checks passed.');
`)(window,document,localStorage,assert);
