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
const now=Date.parse('2026-12-15T09:00:00+08:00');
const learner='103',other='104',byId=id=>questionBank.find(q=>q.id===id);
allUsers[learner]=createUserData();
assert.deepEqual(quickTopics.map(t=>quickItems.filter(q=>q.topic===t).length),[8,6,6,4,6,6]);
assert.equal(new Set(quickItems.map(q=>q.id)).size,36);
const lookup=(rows,id)=>rows.find(r=>r.questions.some(q=>q.id===id));
const at=(q,answer,t,sessionId='blind')=>({id:q.id+'-'+t,studentId:learner,questionId:q.id,path:q.path,session:sessionId,practice:q.topic,at:t,order:t-now,
  studentAnswer:answer,result:q.answer===answer?'正确':'答错',optionFeedback:q.misconceptions?.[answer],caseIndex:q.figureCase,first:true,independent:true});
let cases=0,checks=0;
for(const raw of quickItems){
  for(const i of raw.shortCases??[undefined]){
    const q=prepareQuestion(raw,i);cases++;
    assert.equal(q.options.length,4);assert.equal(new Set(q.options).size,4);
    assert(q.options.includes(q.answer));assert.equal(Object.keys(q.misconceptions).length,3);
    if(q.id==='k29'){
      const nums=q.prompt.match(/\d+/g).map(Number);
      assert(nums[1]<nums[0]&&nums[0]<nums[2]&&nums[2]<nums[0]*2);
      assert(q.otherMethods.includes(nums[0]*2+' cm'));
    }
    if(q.id==='k19')assert(q.answer.includes(q.numberParams.values[0]));
    for(const choice of q.options.filter(o=>o!==q.answer)){
      entries.clear();checks++;
      const miss=at(q,choice,now);
      entries.set(miss.id,miss);
      // All other items in this group were already answered correctly.
      for(const peer of quickItems.filter(p=>p.topic===q.topic&&p.id!==q.id)){
        const question=prepareQuestion(peer,0),correct=at(question,question.answer,now+peer.quickNumber);
        entries.set(correct.id,correct);
      }
      const rows=diagnosisRows(learner,now+100),row=lookup(rows,q.id);
      assert.equal(row.learningError?.event.id,miss.id,q.id);
      const plan=personalPractice(rows,row,miss,now+100);
      assert.equal(plan.practiceKind,'前置检测',q.id+' '+choice+' '+plan.question.id);
      assert.equal(plan.question.learningContext.sourceEvent,miss.id);
      const target=plan.question.id,edge=relationFor(q.id,target);
      assert(edge.exact&&edge.errors.includes(miss.optionFeedback));
      assert(!quickItems.some(p=>p.topic===q.topic&&p.id===target));
      assert.equal(targetedLearning(row,rows,now+100,new Set([raw.id])),null);
    }
  }
}
assert.equal(checks,153);assert.equal(cases,51);
entries.clear();
const src=prepareQuestion(byId('q186'));
for(const [answer,id] of [['改变电源电压','kb17'],['保护电路，保持待测电压不变','q66'],['调到灯泡的额定电压','kb19']]){
  entries.clear();
  const miss=at(src,answer,now);
  entries.set(miss.id,miss);
  const rows=diagnosisRows(learner,now+100),row=lookup(rows,src.id);
  assert.equal(personalPractice(rows,row,null,now+100).question.id,id);
  assert.equal(todayReviewPlan(rows,now+100)[0].question.id,id);
  const pool=questionBank.filter(q=>q.grade==='9');
  const draw=pool.filter(q=>q.questionType===byId(id).questionType&&q.id!==src.id&&q.id!==id).slice(0,10);
  const injected=nextChallengeQuestions(pool,draw,learner,now+100);
  assert(injected.some(q=>q.id===id&&q.learningContext?.from===src.id));
  assert(!nextChallengeQuestions(pool,draw,other,now+100).some(q=>q.reviewSelection));
  assert(!nextChallengeQuestions(pool.filter(q=>q.id!==id),draw,learner,now+100).some(q=>q.id===id));
}
entries.clear();
const timeout={...at(src,'',now),result:'超时'};
entries.set(timeout.id,timeout);
const rows=diagnosisRows(learner,now+200),row=lookup(rows,src.id);
assert.equal(row.timeout,1);assert.equal(row.wrong,0);assert(!row.learningError.confirmed);
const confirm=personalPractice(rows,row,timeout,now+200);
assert.equal(confirm.practiceKind,'不限时确认');assert.equal(confirm.question.id,'j-q186');
entries.clear();
const test=prepareQuestion(byId('k15')),source=at(test,test.answer,now);
entries.set(source.id,source);
const due=reviewDueAt(now,1),delayed=diagnosisRows(learner,due);
assert.equal(targetedLearning(lookup(delayed,test.id),delayed,due-1,null),null);
const transfer=targetedLearning(lookup(delayed,test.id),delayed,due,null);
assert.equal(transfer.practiceKind,'迁移验证');assert.equal(transfer.question.id,'kb15');
const pass=at(transfer.question,transfer.question.answer,due,'check');
const proof=events=>transferEvidence({events:[source]},[source,...events]);
assert.equal(proof([pass]).length,1);
for(const patch of [{hint:true},{first:false},{independent:false},{studentId:other},{at:due-1},{result:'超时'}])assert.equal(proof([{...pass,...patch}]).length,0);
assert.equal(proof([{...pass,at:now+200,first:false},pass]).length,0);
assert.equal(transferEvidence({events:[{...source,result:'超时'}]},[source,pass]).length,0);
console.log('6 groups, 36 items, 51 versions, 153 distractor routes, scope, timing and transfer checks passed.');
`)(window,document,localStorage,assert,fs,require,__dirname);
