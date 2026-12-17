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
const day=dayNo(),id="777",group=dayGroup(id),grade='9',paths2=dayBlueprint(day,grade);
allUsers[id]=createUserData();
const old={day,grade,paths:paths2,paper:'P/'+day+'/'+paths2.join(','),players:{},project:true};
room.rings={[group]:old};
const r=dayViewState(dayBoard(id),'8',true,25000);
assert.equal(r.limit,15000);assert.equal(r.grade,'9');assert.deepEqual(r.deck,daySeatDeck(old,0));
room.rings={};
const fresh=dayViewState(dayBoard(id),'9',true);
assert.equal(fresh.limit,25000);
const resume=dayViewState(dayBoard(id),'8',false,15000);
assert.equal(resume.limit,25000);assert.deepEqual(fresh.deck,resume.deck);
console.log("Legacy and locked timer PASS");
`)(window,document,localStorage,assert,fs,require,__dirname);
