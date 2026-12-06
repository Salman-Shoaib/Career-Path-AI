/* CareerPath AI — each screen = <section id> in index.html + R.<id>() renderer + actions in A.
   Teammates: add your section, then R.yourScreen and your actions below. Use go('id') to navigate. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const bar=p=>`<div class="bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>`;

/* ---------- Data ---------- */
const CAT=['Python','SQL','Flutter','PyTorch','Pygame','Git','Data structures','JavaScript','Java','React','Docker'];
const LV=['Beginner','Intermediate','Advanced'];
const LD={Beginner:'you know the basics and have followed tutorials.',Intermediate:'you have built projects on your own or finished advanced coursework.',Advanced:'you have shipped real work or can mentor others.'};
const C=[
['Backend Developer','Builds the server side of apps','Builds server logic, APIs and databases.','Medium','Web',63,'Python,Git,Data structures,REST APIs,Linux basics,SQL,Docker,Testing basics',5],
['Data Analyst','Turns data into answers','Finds patterns in data to guide decisions.','Easy','Data',55,'Python,Excel,Statistics,Data cleaning,SQL,Visualization,Git,Communication',4],
['AI / ML Engineer','Builds systems that learn from data','Trains and ships machine learning models.','Hard','AI',48,'Python,Math basics,Statistics,Machine learning,Data cleaning,Git,SQL,Deep learning',4],
['Frontend Developer','Builds what users see and tap','Builds the screens people use every day.','Medium','Web',41,'HTML,CSS,JavaScript,React,Git,Accessibility,Testing basics,Design basics',3],
['QA Engineer','Tests software to find problems','Finds bugs before users do.','Easy','Web',36,'Testing basics,Git,Test automation,SQL,API testing,Python,Bug reporting,CI basics',3]
].map(([name,tag,desc,diff,int,m,n,k])=>{n=n.split(',');return{name,tag,desc,diff,int,m,n,have:n.slice(0,k),h0:k}});
const mt=c=>Math.min(100,c.m+(c.have.length-c.h0)*12);
const TABS=[['dash','Dashboard','▦'],['explore','Explore','◎'],['compare','Compare','⇄'],['roadmap','Roadmap','⑂'],['progress','Progress','▥']];

/* ---------- State & core ---------- */
const S={cur:'skills',skills:[],q:'',err:'',target:null,pick:null,sel:[],f:{i:'Any',d:'Any',m:40},open:0,gr:false,dash:'load',calc:false,why:false,delta:null,fail:location.hash==='#error'};
const A={},R={};
let tm;
const hide=()=>$('#toast').classList.remove('show');
function toast(m,f){S.undo=f;const t=$('#toast');t.innerHTML=`<div class="ok"><span>✓ ${esc(m)}</span>${f?'<button data-a="undo">Undo</button>':''}</div>`;t.classList.add('show');clearTimeout(tm);tm=setTimeout(hide,6000)}
const closeM=()=>{$('#modal').innerHTML=''};
function modal(c,from){S.mc=[c,from];$('#modal').innerHTML=`<div class="ov"><div class="dlg" role="dialog" aria-modal="true" aria-labelledby="mt"><h2 id="mt" style="font-size:18px">Change your target?</h2><p class="sub">Your dashboard and roadmap will update to ${esc(c.name)}. You can switch back any time.</p><div class="two"><button class="btn out" data-a="mx">Cancel</button><button class="btn" data-a="mok">Change target</button></div></div></div>`;$('#modal button').focus()}

function go(id,a){
  if(id!==S.cur)S.prev=S.cur;
  S.cur=id;S.arg=a;hide();closeM();
  $$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));
  const t={dash:'dash',explore:'explore',role:'explore',soon:a}[id],nav=$('#tabs');
  nav.hidden=!t;
  nav.innerHTML=t?TABS.map(([k,l,i])=>`<button class="${k===t?'on':''}" aria-current="${k===t}" data-a="tab" data-v="${k}"><i>${i}</i>${l}</button>`).join(''):'';
  if(id==='choose')S.pick=S.target?C.indexOf(S.target):null;
  if(id==='dash'){S.dash='load';S.calc=S.why=false;setTimeout(()=>{if(S.cur==='dash'){S.dash=S.fail?'err':'ok';R.dash()}},900)}
  if(id==='role')S.delta=null;
  (R[id]||(()=>{}))();
  $('#'+id).scrollTop=0;
}

/* ---------- S-01 Skill profile ---------- */
const has=n=>S.skills.some(s=>s.n.toLowerCase()===n.toLowerCase());
function addSk(name){
  name=name.trim();if(!name)return;
  if(S.skills.length>=3){S.err='You can add up to 3 skills.';return drawSk()}
  if(has(name)){S.err=`${name} is already in your list.`;return drawSk()}
  S.skills.push({n:name,l:'Intermediate'});S.q='';S.err='';$('#sk-in').value='';drawSk();
}
function drawSk(){
  const n=S.skills.length,q=S.q.trim(),low=q.toLowerCase(),left=3-n;
  $('#sk-n').textContent=`${n} of 3 skills`;
  $('#sk-seg').innerHTML=[0,1,2].map(i=>`<i class="${i<n?'on':''}"></i>`).join('');
  $('#sk-in').classList.toggle('bad',!!S.err);$('#sk-in').setAttribute('aria-invalid',!!S.err);
  $('#sk-err').textContent=S.err;$('#sk-add').disabled=!q;
  const m=CAT.filter(c=>c.toLowerCase().includes(low)&&!has(c)).slice(0,3);
  $('#sk-sug').innerHTML=(!q||S.err)?`<p class="cap">Suggestions to get started</p><div class="chips">${['Python','SQL','Flutter'].map(s=>`<button class="chip ${has(s)?'on':''}" data-a="sug" data-v="${s}">${has(s)?'✓ ':''}${s}</button>`).join('')}</div>`
    :m.length?`<div class="dd">${m.map(c=>`<button data-a="addc" data-v="${c}">+ ${c}</button>`).join('')}<button class="lnk" data-a="addc" data-v="${esc(q)}">Add “${esc(q)}” as a custom skill</button></div>`
    :`<div class="dd none"><span aria-hidden="true">🔍</span><b>No skills match “${esc(q)}”</b><span class="cap">Check the spelling or add it yourself.</span><button class="lnk" data-a="addc" data-v="${esc(q)}">Add “${esc(q)}” as a custom skill</button></div>`;
  $('#sk-list').innerHTML=n?S.skills.map((s,i)=>`<div class="card"><div class="row"><b>${esc(s.n)}</b><button class="x" aria-label="Remove ${esc(s.n)}" data-a="rm" data-v="${i}">✕</button></div><div class="seg3">${LV.map(l=>`<button class="${s.l===l?'sel':''}" aria-pressed="${s.l===l}" data-a="lv" data-v="${i}|${l}">${l}</button>`).join('')}</div><p class="cap">${s.l}: ${LD[s.l]}</p></div>`).join('')+(n<3?'<div class="ghost">Your next skill will appear here</div>':'')
    :`<div class="empty"><b>No skills added yet</b><span class="cap">Add a skill, then choose your level.</span></div>`;
  $('#sk-go').disabled=n<3;
  $('#sk-hint').textContent=n<3?(n?`Add ${left} more skill${left>1?'s':''} to continue.`:'Add 3 skills to continue.'):'Great, you’re ready to continue.';
}
R.skills=drawSk;

/* ---------- S-02 Dashboard ---------- */
const tries=d=>`<p class="cap">Try these</p><div class="tries"><button data-a="startCompare"><b>⇄ Compare careers</b><small>See side by side</small></button><button ${d?'disabled':''} data-a="openWhatIf"><b>What if?</b><small>Test a new skill</small></button><button ${d?'disabled':''} data-a="startPriorities"><b>My priorities</b><small>Interest, demand, ease</small></button></div>`;
R.dash=()=>{
  const el=$('#dash-b'),t=S.target;
  if(S.dash==='load'){el.setAttribute('aria-busy','true');el.innerHTML=`<div class="card"><div class="row"><b>My target career</b><span class="lnk">Change</span></div><div class="sh"></div></div><div class="card"><b>Match with this role</b><p class="cap">Calculating your match…</p><div class="sh"></div></div><div class="card hi"><span class="tag">Next best step</span><div class="sh"></div><div class="sh"></div></div>${tries(1)}`;return}
  el.removeAttribute('aria-busy');
  if(S.dash==='err'){el.innerHTML=`<div class="card c"><b>We couldn’t load your match.</b><p class="cap">Check your connection and try again.</p><button class="btn" data-a="retry">Retry</button></div>${tries(1)}`;return}
  if(!t){el.innerHTML=`<div class="card gray"><b>My target career</b><p class="sub">Not chosen yet</p><button class="btn" data-a="go" data-v="choose">Choose a target career</button></div><div class="card gray"><b>Match with this role</b><p class="cap">Choose a career to see how your skills match.</p></div><div class="ghost">Your next step will appear here once you choose a career.</div>${tries(1)}<p class="cap">What if? and My priorities unlock after you choose a career.</p>`;return}
  const m=mt(t),miss=t.n.filter(s=>!t.have.includes(s)),nx=miss[0],i=C.indexOf(t);
  el.innerHTML=`<div class="card gray"><div class="row"><b>My target career</b><button class="lnk" data-a="go" data-v="choose">Change</button></div><p class="big">${t.name}</p></div>
  <div class="card"><div class="row"><b>Match with this role</b><b>${m}%</b></div>${bar(m)}<p class="cap">You have ${t.have.length} of the ${t.n.length} skills this role needs</p><div class="row"><button class="lnk" data-a="calc">ⓘ How is this calculated?</button><button class="lnk" data-a="open" data-v="${i}">${miss.length} skills to learn ›</button></div>${S.calc?`<p class="note">Match = skills you have ÷ skills the role needs (${t.have.length} of ${t.n.length}).</p>`:''}</div>
  ${nx?`<div class="card hi"><div class="row"><span class="tag">Next best step</span><button class="lnk" data-a="why">Why this?</button></div><b>Learn ${nx}${nx==='SQL'?' and database basics':''}</b><p class="cap">${nx} is your biggest missing skill for ${t.name}.${S.why?' It appears in the most job listings you don’t yet match.':''}</p><p class="cap">About 4 hours</p><button class="btn" data-a="startGap">Start this step</button></div>`:`<div class="ok">✓ You have every skill this role needs.</div>`}
  ${tries(0)}`;
};
A.retry=()=>{S.fail=false;go('dash')};
A.calc=()=>{S.calc=!S.calc;R.dash()};
A.why=()=>{S.why=!S.why;R.dash()};

/* ---------- S-03 Choose target ---------- */
R.choose=()=>{
  $('#ch-l').innerHTML=C.map((c,i)=>i).sort((a,b)=>mt(C[b])-mt(C[a])).map(i=>{const c=C[i],on=S.pick===i;return `<button class="opt ${on?'sel':''}" role="radio" aria-checked="${on}" data-a="pickc" data-v="${i}"><span class="rad"></span><span><b>${c.name}</b><small>${c.tag}</small></span><b>${mt(c)}% match</b></button>`}).join('');
  const b=$('#ch-set');b.disabled=S.pick==null;b.textContent=S.pick==null?'Choose a career to continue':`Set ${C[S.pick].name} as my target`;
};
A.pickc=v=>{S.pick=+v;R.choose()};
const chg=(c,from)=>S.target&&S.target!==c?modal(c,from):applyT(c,from);
function applyT(c,from){
  const o=S.target;S.target=c;
  if(from==='choose'){go('dash');toast(`${o?'Target changed to':'Target set to'} ${c.name}.`,()=>{S.target=o;go('dash')})}else R.role();
}
A.setc=()=>chg(C[S.pick],'choose');
A.sett=()=>chg(C[S.open],'role');
A.mx=closeM;
A.mok=()=>{const[c,f]=S.mc;closeM();applyT(c,f)};

/* ---------- S-04 Explore ---------- */
const syncF=()=>{$('#fi').value=S.f.i;$('#fd').value=S.f.d;$('#fm').value=S.f.m};
R.explore=()=>{
  const f=S.f,l=C.map((c,i)=>i).filter(i=>{const c=C[i];return(f.i==='Any'||c.int===f.i)&&(f.d==='Any'||c.diff===f.d)&&mt(c)>=f.m}).sort((a,b)=>mt(C[b])-mt(C[a]));
  const ch=[['i',f.i!=='Any'&&`Interest: ${f.i}`],['d',f.d!=='Any'&&`Difficulty: ${f.d.toLowerCase()}`],['m',f.m>0&&`Match: over ${f.m}%`]].filter(x=>x[1]);
  $('#ex-n').textContent=`Showing ${l.length} of ${C.length} careers`;
  $('#ex-c').innerHTML=ch.map(([k,t])=>`<div class="fchip"><span>${t}</span><button data-a="rmf" data-v="${k}" aria-label="Remove filter ${t}">✕</button></div>`).join('')+(ch.length?'<button class="lnk" data-a="clrf" style="align-self:flex-end">Clear filters</button>':'');
  $('#ex-l').innerHTML=l.length?l.map(i=>{const c=C[i],on=S.sel.includes(i),mx=!on&&S.sel.length>=3;return `<div class="card ${on?'hi':''}" data-a="open" data-v="${i}" tabindex="0"><div class="row"><b>${c.name}</b><small class="cap">Difficulty: ${c.diff}</small><button class="cb ${on?'on':''}" role="checkbox" aria-checked="${on}" aria-label="Select ${c.name} to compare" data-a="selc" data-v="${i}" ${mx?'disabled':''}>✓</button></div><div class="row"><b>${mt(c)}% match</b><div style="flex:1">${bar(mt(c))}</div>${mx?'<small class="cap">Max 3</small>':''}</div></div>`}).join('')
    :`<div class="card c" style="border-style:dashed"><span aria-hidden="true">🔍</span><b>No careers match these filters</b><p class="cap">Try a lower minimum match or a different difficulty.</p><button class="btn" data-a="clrf">Clear filters</button></div>`;
  const n=S.sel.length;
  $('#ex-f').innerHTML=`<div class="row"><b>${n} of 3 selected</b>${n?'<button class="lnk" data-a="clrsel">Clear selection</button>':''}<button class="btn" style="width:auto;padding:0 18px" data-a="compareSelected" ${n<2?'disabled':''}>Compare${n?` (${n})`:''}</button></div><p class="cap">${n===3?'Max 3 reached. Clear one to pick another.':n<2?'Pick at least 2 careers to compare.':''}</p>`;
};
A.selc=v=>{const i=+v,k=S.sel.indexOf(i);k>=0?S.sel.splice(k,1):S.sel.length<3&&S.sel.push(i);R.explore()};
A.clrsel=()=>{S.sel=[];R.explore()};
A.clrf=()=>{S.f={i:'Any',d:'Any',m:0};syncF();R.explore()};
A.rmf=v=>{S.f[v]=v==='m'?0:'Any';syncF();R.explore()};

/* ---------- S-05 Career detail ---------- */
R.role=()=>{
  const c=C[S.open],m=mt(c),d=S.delta,isT=S.target===c;
  $('#role-b').innerHTML=`<h1>${c.name}</h1><p class="sub">${c.desc}</p><p class="cap">Difficulty: ${c.diff}</p>
  <div class="card"><div class="row"><b>Profile match</b><b>${m}% match</b></div>${bar(m)}<p class="cap">Match = skills you have ÷ skills the role needs (${c.have.length} of ${c.n.length})</p></div>
  ${d?`<div class="ok"><span>✓ Match updated: ${d[0]}% → ${d[1]}%</span><button data-a="undo">Undo</button></div>`:''}
  <div class="row"><b>Skills this role needs</b><b>${c.have.length} of ${c.n.length}</b></div><p class="cap">Tap a skill to mark whether you have it.</p>
  <div class="grid2">${c.n.map(s=>{const h=c.have.includes(s);return `<button class="pill ${h?'sel':''}" aria-pressed="${h}" data-a="tog" data-v="${esc(s)}">${h?'✓':'+'} ${s}</button>`}).join('')}</div>
  <button class="card" data-a="gr" aria-expanded="${S.gr}"><div class="row"><b>Career growth</b><span>${S.gr?'⌃':'›'}</span></div></button>
  ${S.gr?`<div class="card"><p class="cap">Typical roles from entry level to senior.</p><ol class="ladder"><li class="now">Junior ${c.name}</li><li>${c.name}</li><li>Senior ${c.name}</li></ol></div>`:''}`;
  $('#role-f').innerHTML=isT?`<div class="ok">✓ ${c.name} is now your target</div><button class="btn" data-a="go" data-v="dash">Go to dashboard</button>`:`<button class="btn" data-a="sett">Set ${c.name} as my target</button>`;
};
A.open=v=>{S.open=+v;S.gr=false;go('role')};
A.gr=()=>{S.gr=!S.gr;R.role()};
A.tog=s=>{
  const c=C[S.open],h=c.have,had=h.includes(s),o=mt(c);
  had?h.splice(h.indexOf(s),1):h.push(s);
  S.delta=[o,mt(c)];
  S.undo=()=>{had?h.push(s):h.splice(h.indexOf(s),1);S.delta=null;R.role()};
  R.role();
};

/* ---------- Placeholder for teammates' screens ---------- */
R.soon=()=>{$('#soon-t').textContent=TABS.find(t=>t[0]===S.arg)[1]};

/* ---------- Shared actions & events ---------- */
A.go=v=>go(v);
A.back=()=>go(S.prev&&S.prev!=='soon'?S.prev:'dash');
A.tab=v=>{
  if(v==='compare') return A.startCompare();
  if(v==='roadmap'||v==='progress') return cpStart(v);
  return ['dash','explore'].includes(v)?go(v):go('soon',v);
};
A.soon=v=>go('soon',v);
A.add=()=>addSk($('#sk-in').value);
A.addc=v=>addSk(v);
A.sug=v=>{$('#sk-in').value=S.q=v;addSk(v)};
A.lv=v=>{const[i,l]=v.split('|');S.skills[i].l=l;drawSk()};
A.rm=v=>{const[s]=S.skills.splice(+v,1);drawSk();toast(`${s.n} removed.`,()=>{S.skills.splice(+v,0,s);drawSk()})};
A.cont=()=>go('dash');
A.undo=()=>{const f=S.undo;S.undo=null;hide();f&&f()};

document.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(t&&!t.disabled&&A[t.dataset.a])A[t.dataset.a](t.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id==='sk-in'){S.q=e.target.value;S.err='';drawSk()}});
document.addEventListener('change',e=>{if(e.target.closest('.filters')){S.f={i:$('#fi').value,d:$('#fd').value,m:+$('#fm').value};R.explore()}});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape')closeM();
  if(e.key==='Enter'){if(e.target.id==='sk-in')A.add();else if(e.target.matches('[tabindex="0"]'))e.target.click()}
});

go('skills');

/* ===== Member 2 | Figma 05–08 ===== */
const careerFlow = {
  first:3, second:1, choice:1, third:null, role:3, skill:'CSS layout',
  plan:new Set(), draft:[3,2,1], saved:[3,2,1], trail:[], origin:'dash',
  timer:null
};
const facts = [
  ['Backend','Python · SQL','APIs and servers','REST API','Git · Node.js','Learn APIs'],
  ['Data','SQL · Python','Data insights','Dashboards','Excel · Python','Learn SQL'],
  ['AI / ML','Python · Math','Machine learning','Prediction model','Python · Git','Learn Python'],
  ['Frontend','HTML · CSS · JS','Web interfaces','Website UI','Git · React','Learn CSS'],
  ['QA','Testing · SQL','Quality assurance','Test suite','Git · Selenium','Learn testing']
];
const factors=['Personal interest','Career opportunity','Learning effort'];
const levels=['','Low','Medium','High'];
const frontendSkills=[
  ['HTML basics','Markup'],['Git basics','Version control'],['CSS layout','Style layouts'],
  ['JavaScript','Web logic'],['React','UI components'],['Responsive UI','Mobile layouts']
];
function cpButton(label,action,value='',kind='btn'){
  return `<button class="${kind}" data-a="${action}" data-v="${esc(value)}">${esc(label)}</button>`;
}
function cpHeader(title,subtitle=''){
  return `<header class="cp-header"><div class="cp-heading"><button class="back" aria-label="Back" data-a="cpBack">‹</button><h1>${esc(title)}</h1></div>${subtitle?`<span class="cp-label">Career Path AI</span><p class="sub">${esc(subtitle)}</p>`:''}</header>`;
}
function cpRender(id,title,subtitle,body){
  $('#'+id).innerHTML=cpHeader(title,subtitle)+body;
  const active=id.startsWith('compare')?'compare':'roadmap';
  const nav=$('#tabs');
  nav.hidden=false;
  nav.innerHTML=TABS.map(([key,label,icon])=>`<button class="${key===active?'on':''}" aria-current="${key===active?'page':'false'}" data-a="tab" data-v="${key}"><i aria-hidden="true">${icon}</i>${label}</button>`).join('');
}
function cpStart(id){
  clearTimeout(careerFlow.timer);
  if(!$('#'+S.cur).hasAttribute('data-career-screen')) careerFlow.origin=S.cur==='soon'?'dash':S.cur;
  careerFlow.trail=[];
  go(id);
}
A.cpNext=id=>{
  clearTimeout(careerFlow.timer);
  if(S.cur!==id) careerFlow.trail.push(S.cur);
  go(id);
};
A.cpBack=()=>{
  clearTimeout(careerFlow.timer);
  go(careerFlow.trail.pop()||careerFlow.origin);
};
A.startCompare=()=>cpStart(careerFlow.second===null?'compareEmpty':'compare');
A.compareSelected=()=>{
  if(S.sel.length<2) return;
  [careerFlow.first,careerFlow.second]=S.sel;
  careerFlow.third=S.sel[2]??null;
  A.startCompare();
};
A.startGap=()=>{
  careerFlow.role=S.target?C.indexOf(S.target):careerFlow.first;
  cpStart('gap');
};
A.openGap=()=>{careerFlow.role=careerFlow.first;A.cpNext('gap')};
A.startPriorities=()=>{careerFlow.draft=[...careerFlow.saved];cpStart('priorities')};
A.editPriorities=()=>{careerFlow.draft=[...careerFlow.saved];A.cpNext('priorities')};
A.openWhatIf=()=>{
  if(S.cur==='applied') A.cpNext('whatif');
  else cpStart('whatif');
};

function cpCareerCard(index,side){
  const title=C[index].name;
  const body=`<div class="row"><span class="cp-label">Career ${side}</span><span class="cp-pill">Selected</span></div><strong>${title}</strong><small class="cap">${C[index].tag}</small>`;
  return side==='B'?`<button class="card cp-career" data-a="chooseCompare" aria-label="Change career B, ${title}">${body}</button>`:`<div class="card cp-career">${body}</div>`;
}
R.compare=()=>{
  if(careerFlow.second===null) return go('compareEmpty');
  const {first,second,third}=careerFlow;
  const rows=['Skills','Main focus','Projects','Tools','Next step'].map((s,i)=>`<tr><td>${s}</td><td>${facts[first][i+1]}</td><td>${facts[second][i+1]}</td></tr>`).join('');
  cpRender('compare','Compare careers','Review two career paths side by side.',
    `<div class="cp-columns">${cpCareerCard(first,'A')}${cpCareerCard(second,'B')}</div>${third!==null?cpButton('Compare with '+C[third].name,'swapThird','','lnk'):''}<h2 class="cp-label">Comparison overview</h2><div class="card"><table class="cp-table"><thead><tr><th>Criteria</th><th>${facts[first][0]}</th><th>${facts[second][0]}</th></tr></thead><tbody>${rows}</tbody></table></div><p class="cap">Example career information for UI demonstration.</p><div class="cp-actions">${cpButton('View skill gap →','openGap')}</div>`);
};
A.swapThird=()=>{[careerFlow.second,careerFlow.third]=[careerFlow.third,careerFlow.second];R.compare()};
A.chooseCompare=()=>{careerFlow.choice=careerFlow.second;A.cpNext('compareChoose')};
R.compareChoose=()=>{
  const {first,choice}=careerFlow;
  const options=C.map((c,i)=>i===first?'':`<button class="opt ${choice===i?'sel':''}" data-a="pickCompare" data-v="${i}" aria-pressed="${choice===i}"><span><b>${c.name}</b><small>${c.tag} · ${mt(c)}% match</small></span></button>`).join('');
  cpRender('compareChoose','Choose a career','Choose a career to compare with '+C[first].name+'.',
    `<div class="card"><strong>${C[first].name}</strong><p class="cap">Your selected career stays fixed while you choose Career B.</p></div><h2 class="cp-label">Choose career B</h2><div class="cp-stack">${options}</div><button class="btn" data-a="applyCompare" ${choice===null?'disabled':''}>Update comparison →</button><div class="cp-actions">${cpButton('Clear career selection','clearCompare','','btn out')}</div>`);
};
A.pickCompare=v=>{careerFlow.choice=Number(v);R.compareChoose()};
A.applyCompare=()=>{
  const next=careerFlow.choice;
  if(next===null||next===careerFlow.first) return;
  if(next===careerFlow.third) careerFlow.third=careerFlow.second;
  careerFlow.second=next;careerFlow.trail=[];go('compare');
};
A.clearCompare=()=>{careerFlow.second=careerFlow.choice=null;careerFlow.third=null;careerFlow.trail=[];go('compareEmpty')};

function cpStatus(id,title,tag,headline,copy,kind,primary,secondary){
  cpRender(id,title,'',`<div class="card cp-state ${kind}" role="status"><span class="cp-label">${tag}</span><h2>${esc(headline)}</h2><p class="sub">${esc(copy)}</p></div>${primary}${secondary}`);
}
R.compareEmpty=()=>cpStatus('compareEmpty','Compare careers','Empty state','No second career selected','Choose a second career to compare skills, tools and next steps.','',cpButton('Choose a career','chooseCompare'),cpButton('Return to previous screen','chooseCompare','','lnk'));
function cpSkills(){
  const role=C[careerFlow.role];
  if(careerFlow.role!==3) return role.n.map(name=>({name,detail:'',known:role.have.includes(name)}));
  return frontendSkills.map(([name,detail],i)=>({name,detail,known:i<2}));
}
R.gap=()=>{
  const skills=cpSkills(),known=skills.filter(s=>s.known),missing=skills.filter(s=>!s.known);
  const list=(items,canOpen)=>items.map(s=>{
    const body=`<i class="cp-dot ${canOpen?'':'known'}"></i><span><strong>${esc(s.name)}</strong><small>${esc(s.detail)}</small></span>`;
    return canOpen?`<button class="cp-skill" data-a="inspectSkill" data-v="${esc(s.name)}">${body}</button>`:`<div class="cp-skill">${body}</div>`;
  }).join('');
  const step=missing.slice(0,2).map(s=>s.name).join(', then ');
  cpRender('gap','Skill gap analysis','See what you know and what to learn next.',
    `<div class="card gray"><span class="cp-label">Target career</span><strong class="big">${C[careerFlow.role].name}</strong><div><span class="cp-pill">${known.length} skills known</span> <span class="cp-pill">${missing.length} to learn</span></div></div><h2 class="cp-label">Your current skill snapshot</h2><div class="cp-columns"><div class="card"><b class="cp-label">Already have</b>${list(known,false)||'No skills marked yet'}</div><div class="card"><b class="cp-label">To learn</b>${list(missing,true)||'All listed skills covered'}</div></div><div class="card gray"><b class="cp-label">Recommended first step</b><strong>${step?'Start with '+step+'.':'Review your learning plan.'}</strong></div><p class="cap">Illustrative skills based on a sample profile.</p><div class="cp-actions">${cpButton('Why this path is suggested →','cpNext','reasons')}</div>`);
};
A.inspectSkill=v=>{careerFlow.skill=v;A.cpNext('skillDetail')};
function cpSkillKey(){return careerFlow.role+'|'+careerFlow.skill}
R.skillDetail=()=>{
  const skill=careerFlow.skill,css=skill==='CSS layout',added=careerFlow.plan.has(cpSkillKey());
  cpRender('skillDetail','Skill details','Explore a skill before adding it to your learning plan.',
    `<div class="card"><strong class="big">${esc(skill)}</strong><p class="sub">${css?'Build responsive layouts with CSS.':'Practise '+esc(skill)+' in a small project.'}</p></div><div class="card"><strong>For ${C[careerFlow.role].name}s</strong><p class="sub">${css?'Arrange content and adapt pages to screens.':'Build a practical foundation for this role.'}</p></div><div class="card">${(css?['CSS Flexbox','CSS Grid','Responsive layouts']:['Review the basics','Follow a guided example','Practise independently']).map(x=>'<b>'+x+'</b>').join('')}</div><div class="card"><strong>${css?'Build a responsive card layout':'Complete a practice project'}</strong><p class="sub">${css?'Build a small page and test it on mobile.':'Use the skill in a small example and check the result.'}</p></div>${cpButton(added?'View plan confirmation →':'Add to learning plan →','addPlan')}`);
};
A.addPlan=()=>{careerFlow.plan.add(cpSkillKey());A.cpNext('skillAdded')};
A.undoPlan=()=>{careerFlow.plan.delete(cpSkillKey());go('skillDetail');if(careerFlow.trail.at(-1)==='skillDetail')careerFlow.trail.pop();toast('Skill removed from your plan.')};
R.skillAdded=()=>cpStatus('skillAdded','Skill gap analysis','Success','Skill added to your plan',careerFlow.skill+' is now in your learning plan. You can review the recommended next steps or undo this change.','success',cpButton('Continue to recommendation','cpNext','reasons'),cpButton('Undo','undoPlan','','lnk'));
function cpReasonDetails(){
  if(careerFlow.role===3) return ['You selected web and interface design.','Your HTML basics provide a starting point.','CSS, JavaScript, then React are next.'];
  const role=C[careerFlow.role],missing=cpSkills().filter(s=>!s.known);
  return [role.tag+'.',role.have.length+' relevant skills are already marked.',missing.length?'Start with '+missing[0].name+'.':'Review the skills you already know.'];
}
const reasonNames=['Interest alignment','Existing foundation','Clear learning sequence'];
R.reasons=()=>{
  const details=cpReasonDetails();
  cpRender('reasons','Why this career?','Understand the reasons behind the suggestion.',
    `<div class="card gray"><span class="cp-pill">Suggested path</span><b class="big">${C[careerFlow.role].name}</b><p class="cap">An example recommendation for your profile.</p></div><h2 class="cp-label">Reasons behind the suggestion</h2>${reasonNames.map((name,i)=>`<button class="card" data-a="cpNext" data-v="insights"><span class="cp-label">0${i+1}</span><b>${name}</b><span class="sub">${details[i]}</span></button>`).join('')}<div class="card gray"><b class="cp-label">About this explanation</b><p class="cap">Demo logic only: no verified AI score or prediction.</p></div><div class="cp-actions">${cpButton('Adjust what matters to you →','editPriorities')}</div>`);
};
R.insights=()=>{
  const role=careerFlow.role,details=role===3?['Web design aligns with building websites and apps.','HTML and Git give you a useful starting point.','CSS, then JavaScript, followed by React.']:cpReasonDetails();
  const titles=role===3?['Strong match','2 relevant skills','3 stages']:reasonNames;
  cpRender('insights','Recommendation insights','How your interests and skills shape this path.',
    details.map((s,i)=>`<div class="card"><b>${titles[i]}</b><p class="sub">${s}</p></div>`).join('')+
    `<div class="card gray"><b>Illustrative recommendation</b><p class="cap">Prototype example only, not a verified prediction.</p></div>${cpButton('Adjust my priorities →','editPriorities')}<div class="cp-actions">${cpButton('Preview connection error','cpNext','reasonError','btn out')}</div>`);
};
A.returnInsights=()=>{clearTimeout(careerFlow.timer);while(careerFlow.trail.length&&careerFlow.trail.at(-1)!=='insights')careerFlow.trail.pop();if(careerFlow.trail.at(-1)==='insights')careerFlow.trail.pop();go('insights')};
R.reasonError=()=>cpStatus('reasonError','Why this career?','Connection error','Could not load your explanation','Your profile is safe. Check your internet connection and try again to see the reasons for your recommendation.','error',cpButton('Try again','cpNext','reasonLoading'),cpButton('Return to previous screen','returnInsights','','lnk'));
R.reasonLoading=()=>{
  cpStatus('reasonLoading','Why this career?','Loading','Loading your recommendation…','We are preparing the reasons based on your current skills and interests.','',cpButton('Cancel loading','returnInsights'),cpButton('Back to insights','returnInsights','','lnk'));
  clearTimeout(careerFlow.timer);
  careerFlow.timer=setTimeout(()=>{
    if(S.cur!=='reasonLoading') return;
    while(['reasonError','insights','reasons'].includes(careerFlow.trail.at(-1)))careerFlow.trail.pop();
    go('reasons');
  },1300);
};


// Illustrative weights for the three careers in the Figma ranking preview.
const rankingExamples=[
  {index:3,weights:[4,2,1]},
  {index:1,weights:[2,3,3]},
  {index:2,weights:[1,4,2]}
];
function cpRanking(values){
  const score=entry=>entry.weights.reduce((sum,w,i)=>sum+w*values[i],0);
  return [...rankingExamples].sort((a,b)=>score(b)-score(a)).map(entry=>entry.index);
}
function cpRankList(values){
  return '<ol class="cp-rank">'+cpRanking(values).map(index=>'<li>'+C[index].name+'</li>').join('')+'</ol>';
}
R.priorities=()=>{
  const controls=factors.map((name,i)=>{
    const v=careerFlow.draft[i];
    return `<label class="card"><span class="row"><b class="cp-label">${name}</b><output id="priorityValue${i}" class="cp-pill">${levels[v]}</output></span><input class="cp-range" type="range" aria-label="${name}" aria-valuetext="${levels[v]}" min="1" max="3" step="1" value="${v}" data-factor="${i}"><span class="row cap"><span>Less</span><span>More</span></span></label>`;
  }).join('');
  cpRender('priorities','Adjust priorities','Choose which factors matter most to you.',
    controls+`<h2 class="cp-label">Updated career order / preview</h2><div class="card" id="priorityPreview" aria-live="polite">${cpRankList(careerFlow.draft)}</div><p class="cap">Preview only; rankings are illustrative.</p><div class="cp-actions">${cpButton('Apply priorities →','applyPriorities')}</div>`);
};
document.addEventListener('input',event=>{
  const input=event.target;
  if(!input.matches('#priorities [data-factor]'))return;
  const i=Number(input.dataset.factor),v=Number(input.value);
  careerFlow.draft[i]=v;
  input.setAttribute('aria-valuetext',levels[v]);
  $('#priorityValue'+i).textContent=levels[v];
  $('#priorityPreview').innerHTML=cpRankList(careerFlow.draft);
});
A.applyPriorities=()=>{
  if(!navigator.onLine) return A.cpNext('saveError');
  careerFlow.saved=[...careerFlow.draft];
  A.cpNext('applied');
};
R.applied=()=>cpRender('applied','Priorities updated','Your preferences now shape the career comparison.',
  `<div class="card">${factors.map((name,i)=>`<b>${name} · ${levels[careerFlow.saved[i]]}</b>`).join('')}</div><h2 class="cp-label">Updated career order</h2><div class="card">${cpRankList(careerFlow.saved)}</div><div class="card"><strong>Explore What-if scenarios</strong><p class="sub">Next, explore how adding or removing a skill changes your profile.</p></div>${cpButton('Continue to What-if →','openWhatIf')}<div class="cp-actions">${cpButton('Preview offline state','cpNext','saveError','btn out')}</div>`);
A.retryPriorities=()=>{
  if(!navigator.onLine){toast('Still offline. Reconnect and try again.');return}
  careerFlow.saved=[...careerFlow.draft];
  while(['applied','saveError'].includes(careerFlow.trail.at(-1)))careerFlow.trail.pop();
  go('applied');
};
R.saveError=()=>cpStatus('saveError','Adjust priorities','Offline','Your priorities were not saved','You are offline. Reconnect and try again. Your previous priorities have not been changed.','error',cpButton('Retry saving','retryPriorities'),cpButton('Return to previous screen','cpBack','','lnk'));


/* ===== Member 3 | 09 What-if, 10 Roadmap, 11 Learn & build, 12 Progress ===== */
(() => {
const M = (() => {
const steps=[['HTML & CSS basics','Learn semantic HTML and responsive CSS.'],['Build a web page','Apply layout skills in a practical page.'],['JavaScript basics','JavaScript adds the interactive behavior needed for frontend applications.'],['React components','React turns JavaScript skills into reusable UI components.'],['Portfolio project','Combine the skills into a complete portfolio.']];const categories=['Opportunity','Technical','Creative','Domain','Portfolio'];const weights=[.42,.25,.15,.08,.1];function score(values){return Math.round(values.reduce((s,v,i)=>s+v*weights[i],0));}// Illustrative skill model: each completed learning milestone contributes once.
const starting=[85,60,40,40,20];
const gains=[[0,8,3,2,2],[0,4,7,3,10],[0,12,3,5,4],[0,10,8,8,8],[0,6,15,12,30]];
function profile(done=[0,1]){const v=starting.slice();for(const i of new Set(done)){if(!Number.isInteger(i)||!gains[i])continue;gains[i].forEach((g,j)=>v[j]=Math.min(100,v[j]+g));}return v;}
function scenario(mode,done=[0,1]){const base=profile(done),v=base.slice();if(mode==='add'){v[1]=Math.min(100,v[1]+8);v[2]=Math.min(100,v[2]+6);}if(mode==='remove')v[1]=Math.max(0,v[1]-8);return {values:v,score:score(v),delta:score(v)-score(base)}}
function completion(done){return Math.round(new Set(done.filter(i=>Number.isInteger(i)&&i>=0&&i<steps.length)).size/steps.length*100)}function next(done,order=steps.map((_,i)=>i)){return order.find(i=>!done.includes(i))??-1}
return {steps,categories,scenario,completion,next};
})();
const storageKey = 'careerpath-member3-v1';
const sample = () => ({done:[0,1], order:[0,1,2,3,4], saved:[], target:true});
let data = sample();
try {
  const previous = JSON.parse(localStorage.getItem(storageKey));
  const valid = list => Array.isArray(list) && list.every(i => Number.isInteger(i) && i >= 0 && i < 5) && new Set(list).size === list.length;
  if(previous && valid(previous.done) && valid(previous.order) && previous.order.length===5 && Array.isArray(previous.saved)){
    data={done:previous.done,order:previous.order,saved:previous.saved.filter(x=>typeof x==='string'),target:true};
  }
} catch { /* The static app can still run in memory. */ }
let mode='current', tab='Courses', filters={time:'all',cost:'all',saved:'all'};
let state='normal', page='', lastDone=null, pendingTimer=null, dialogTrigger=null;
const persist=()=>{try{localStorage.setItem(storageKey,JSON.stringify(data));return true}catch{return false}};
const titles={whatif:'What-if scenarios',roadmap:'Your roadmap',learn:'Learn & build',progress:'Progress & readiness',dashboard:'Dashboard',explore:'Explore careers',compare:'Compare careers'};
const descriptions={whatif:'Explore how changing a skill changes your profile.',roadmap:'Follow a practical sequence toward your goal.',learn:'Browse example resources for your next step.',progress:'Track milestones and highlight weak areas.'};
const resources=[
{id:'c1',type:'Courses',name:'HTML & CSS essentials',time:4,cost:0,url:'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content',desc:'Learn semantic HTML and page structure.'},
{id:'c2',type:'Courses',name:'JavaScript fundamentals',time:3,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',desc:'Study variables, functions and events.'},
{id:'c3',type:'Courses',name:'Responsive web design',time:4,cost:0,url:'https://www.freecodecamp.org/learn/',desc:'Practice responsive layouts.'},
{id:'c4',type:'Courses',name:'React components',time:2,cost:0,url:'https://react.dev/learn',desc:'Build and reuse interface components.'},
{id:'p1',type:'Projects',name:'Personal portfolio page',time:6,cost:0,url:'https://developer.mozilla.org/en-US/docs/Learn_web_development',desc:'Create a personal portfolio with semantic HTML and CSS.'},
{id:'p2',type:'Projects',name:'Interactive to-do app',time:5,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/API/Document_Object_Model',desc:'Build a task list with DOM events and local storage.'},
{id:'p3',type:'Projects',name:'Weather dashboard',time:4,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API',desc:'Practice fetching and rendering data.'},
{id:'p4',type:'Projects',name:'Responsive landing page',time:3,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_media_queries',desc:'Build a page that adapts to smaller screens.'},
{id:'g1',type:'Guides',name:'CSS layout cheat sheet',time:1,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_flexible_box_layout',desc:'Review flexbox and layout fundamentals.'},
{id:'g2',type:'Guides',name:'Git for beginners',time:2,cost:0,url:'https://git-scm.com/book/en/v2',desc:'Learn version control fundamentals.'},
{id:'g3',type:'Guides',name:'JavaScript roadmap guide',time:2,cost:0,url:'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide',desc:'Review the JavaScript learning path.'},
{id:'g4',type:'Guides',name:'Frontend interview prep',time:3,cost:0,url:'https://developer.mozilla.org/en-US/docs/Learn_web_development',desc:'Review key web-development concepts.'}];
const btn=(text,action,cls='primary wide',disabled=false)=>`<button class="${cls.includes('primary')?'btn':cls.includes('danger')?'btn m3-danger':'btn out'}" data-a="m3" data-v="${action}" ${disabled?'disabled':''}>${text}</button>`;
const ring=p=>`<div class="ring" style="--pct:${p}" aria-label="${p} percent"><span>${p}%</span></div>`;
const bar=p=>`<div class="m3-bar" role="progressbar" aria-valuenow="${p}" aria-valuemin="0" aria-valuemax="100"><span style="width:${p}%"></span></div>`;
function metrics(v){return M.categories.map((c,i)=>`<div class="metric"><span>${c}</span><b>${v[i]}%</b></div>`).join('')}
function tabs(items,active,action){return `<div class="m3-switch" role="group" aria-label="View options">${items.map(([v,l])=>`<button class="${active===v?'active':''}" aria-pressed="${active===v}" data-a="m3" data-v="${action}:${v}">${l}</button>`).join('')}</div>`}
function whatif(){if(!data.target)return stateView('empty');const base=M.scenario('current',data.done),sim=M.scenario(mode,data.done);return tabs([['current','Current'],['add','Add skill'],['remove','Remove']],mode,'scenario')+`<div class="comparison ${mode==='current'?'single-profile':''}"><section class="card"><h2>CURRENT PROFILE</h2>${ring(base.score)}${metrics(base.values)}</section>${mode==='current'?'':`<section class="card"><h2>${mode==='add'?'AFTER ADDING':'AFTER REMOVING'}</h2>${ring(sim.score)}${metrics(sim.values)}</section>`}</div>${mode==='current'?'<div class="notice">Choose a scenario to explore a hypothetical skill change.</div>':`<div class="notice ${sim.delta<0?'error':'success'}"><strong>${mode==='add'?'Added skill: Machine Learning':'Removed skill: Python'}</strong><div class="${sim.delta<0?'bad':'good'}">${sim.delta>0?'+':''}${sim.delta} readiness points</div></div>`}${btn('↶ Revert to current profile','revert','wide',mode==='current')}<p class="caption">Illustrative weighted estimate based on completed milestones. Simulations do not change your saved profile.</p>${btn('Continue to roadmap →','go:roadmap')}`}
function roadmap(){if(!data.target)return stateView('empty');const n=M.next(data.done,data.order);return `<div class="between"><button class="link" data-a="m3" data-v="reprioritize">↻ Re-prioritize</button><button class="link bad" data-a="m3" data-v="reset">Reset roadmap</button></div>${data.order.map((i)=>{const done=data.done.includes(i),next=i===n;return `<section class="card step ${done?'done':''} ${next?'next':''}"><div class="num">${done?'✓':i+1}</div><div class="body"><div class="between"><h3>${M.steps[i][0]}</h3></div><div class="status">${done?'DONE':next?'NEXT STEP':'UPCOMING'}</div>${next?`<p class="caption"><strong>WHY THIS STEP?</strong></p><p>${M.steps[i][1]}</p>${i===2?'<p class="caption"><strong>KEY BENEFIT</strong></p><p>Build interactive UI features →</p>':''}<div class="stack">${btn('✓ Mark step as done','complete:'+i)}${btn('Learn & build →','go:learn','wide')}</div>`:''}</div></section>`}).join('')}${n===-1?'<div class="notice success">All five milestones completed.</div>'+btn('Learn & build →','go:learn','wide'):''}${lastDone!==null?btn('↶ Undo last change','undo','wide'):''}${btn('View progress →','go:progress','wide')}`}
function selectFilter(name,opts){return `<label>${name[0].toUpperCase()+name.slice(1)}<select data-filter="${name}">${opts.map(([v,l])=>`<option value="${v}" ${filters[name]===v?'selected':''}>${l}</option>`).join('')}</select></label>`}
function learn(){let list=resources.filter(r=>r.type===tab&&(filters.time==='all'||(filters.time==='short'?r.time<=2:r.time>2))&&(filters.cost==='all'||(filters.cost==='free'?r.cost===0:r.cost>0))&&(filters.saved==='all'||data.saved.includes(r.id)));return tabs([['Courses','Courses'],['Projects','Projects'],['Guides','Guides']],tab,'tab')+`<div class="m3-filters">${selectFilter('saved',[['all','All'],['saved','Saved']])}${selectFilter('time',[['all','Any'],['short','≤ 2 h'],['long','> 2 h']])}${selectFilter('cost',[['all','Any'],['free','Free'],['paid','Paid']])}</div>${list.length?list.map(r=>`<article class="card resource"><div class="description"><h3>${r.name}</h3><small>${r.time} h · ${r.cost?'$'+r.cost:'Free'} · estimated</small><br><button class="link" data-a="m3" data-v="preview:${r.id}">Preview →</button></div><button aria-label="${data.saved.includes(r.id)?'Unsave':'Save'} ${r.name}" aria-pressed="${data.saved.includes(r.id)}" data-a="m3" data-v="save:${r.id}">${data.saved.includes(r.id)?'★ Saved':'☆ Save'}</button></article>`).join(''):`<div class="notice"><h2>No matching resources</h2><p>Try another category or clear your filters to see more resources.</p>${btn('Clear filters','clear')}</div>`}<p class="caption">Estimated study times; links lead to external learning material.</p>${btn('View progress →','go:progress')}`}
function progress(){if(!data.target)return stateView('empty');const s=M.scenario('current',data.done),p=M.completion(data.done);return `<section class="card overview"><div><h2 class="caption">OVERALL</h2>${ring(s.score)}<small>Readiness estimate</small></div><div><h2>Readiness by category</h2>${metrics(s.values)}</div></section><section class="card"><h2>Roadmap completion · ${p}%</h2><p>${data.done.length} of 5 milestones completed</p>${bar(p)}</section><section class="card"><h2>Milestones</h2><ul class="milestones">${M.steps.map((s,i)=>`<li><span class="${data.done.includes(i)?'good':'muted'}">${data.done.includes(i)?'✓':'○'}</span>${s[0]}</li>`).join('')}</ul><h2>Weak areas</h2>${M.categories.map((name,i)=>({name,value:s.values[i]})).sort((a,b)=>a.value-b.value).slice(0,2).map(x=>`<div class="metric"><span>${x.name}</span><b>${x.value}%</b></div>`).join('')}${btn('Go to roadmap →','go:roadmap','wide')}</section><p class="caption">Readiness is a weighted estimate of skills gained from completed milestones, not a job prediction. Roadmap completion tracks the number of tasks finished.</p>`}
function stateView(s){let title,body,action='retry',label='Try again';if(s==='loading'){title=page==='whatif'?'Calculating your scenario…':'Loading progress…';body=page==='whatif'?'We are checking how the skill change affects your profile.':'Retrieving your saved milestones and readiness estimate.';label='Cancel';}else if(s==='error'){title=({whatif:'Could not calculate readiness',learn:'Resources could not load',progress:'Progress could not load',roadmap:'Roadmap could not load'})[page]||'Could not load';body='Check your connection and try again. Your saved data has not changed.';}else if(s==='offline'){title='No internet connection';body='Your locally saved progress is available. Return to the local view or try again.';label='Return to local view';}else{[title,body,label,action]=({whatif:['No skill profile yet','Choose a target career to explore skill scenarios.','Restore sample profile','sample'],roadmap:['No roadmap yet','Choose a target career to see your recommended learning steps.','Choose career','choose'],learn:['No matching resources','Try another category or clear your filters to see more resources.','Clear filters','clear'],progress:['No progress yet','Complete your first roadmap milestone to start tracking progress.','Go to roadmap','go:roadmap']})[page]||['Nothing to display','Return to your roadmap.','Go to roadmap','go:roadmap'];}return `<section class="notice state ${s==='error'||s==='offline'?'error':''}"><div class="caption">${s==='loading'?'Please wait':s==='error'?'Connection error':s==='offline'?'Offline':'Getting started'}</div><h2>${title}</h2><p>${body}</p>${s==='loading'?'<div aria-hidden="true"><div class="skeleton"></div><div class="skeleton"></div><div class="skeleton"></div></div>':''}${btn(label,action)}</section>`}

const views={whatif,roadmap,learn,progress};
const demoStates={
  whatif:['normal','loading','error','offline'],
  roadmap:['normal','empty','offline'],
  learn:['normal','empty','error','offline'],
  progress:['normal','loading','empty','error','offline']
};
function render(){
  if(!views[S.cur])return;
  page=S.cur;
  const options=demoStates[page].map(s=>'<option value="'+s+'" '+(s===state?'selected':'')+'>'+s[0].toUpperCase()+s.slice(1)+'</option>').join('');
  const controls='<details class="m3-demo"><summary>Preview screen states</summary><label>Screen state<select data-m3-state>'+options+'</select></label></details>';
  cpRender(page,titles[page],descriptions[page],(state==='normal'?views[page]():stateView(state))+controls);
  const active=page==='whatif'?'compare':page==='progress'?'progress':'roadmap';
  for(const button of $('#tabs').querySelectorAll('button')){
    const selected=button.dataset.v===active;
    button.classList.toggle('on',selected);
    button.setAttribute('aria-current',selected?'page':'false');
  }
}
for(const id of Object.keys(views)){
  R[id]=()=>{clearTimeout(pendingTimer);state='normal';render()};
}
function closeDialog(){
  closeM();
  if(dialogTrigger?.isConnected)dialogTrigger.focus();
  dialogTrigger=null;
}
function dialog(title,body,buttons){
  dialogTrigger=document.activeElement;
  $('#modal').innerHTML='<div class="ov"><dialog open class="dlg m3-dialog" aria-modal="true" aria-labelledby="m3-title"><h2 id="m3-title">'+title+'</h2><p class="sub">'+body+'</p><div class="stack">'+buttons+'</div></dialog></div>';
  $('#modal button')?.focus();
}
function undoMilestone(){
  if(lastDone===null)return;
  data.done=lastDone;
  lastDone=null;
  persist();
  render();
  toast('Last milestone change undone.');
}
function retry(){
  clearTimeout(pendingTimer);
  if(state==='error'&&(page==='whatif'||page==='progress')){
    const origin=page;
    state='loading';render();
    pendingTimer=setTimeout(()=>{
      if(S.cur===origin&&state==='loading'){state='normal';render()}
    },900);
  }else{state='normal';render()}
}
A.m3=value=>{
  const [action,arg]=value.split(':');
  switch(action){
    case 'go':
      A.cpNext(arg);break;
    case 'scenario':
      mode=arg;render();break;
    case 'revert':
      mode='current';render();toast('Scenario reverted.');break;
    case 'tab':
      tab=arg;render();break;
    case 'clear':
      filters={time:'all',cost:'all',saved:'all'};state='normal';render();break;
    case 'save': {
      const saved=data.saved.includes(arg);
      data.saved=saved?data.saved.filter(id=>id!==arg):[...data.saved,arg];
      render();
      toast(persist()?(saved?'Resource removed from saved list.':'Resource saved.'):'Change kept for this session.');
      break;
    }
    case 'preview': {
      const resource=resources.find(r=>r.id===arg);
      if(resource)dialog(resource.name,resource.desc+' · '+resource.time+' h · Free',
        '<div class="m3-preview"><span aria-hidden="true">▷</span><small>Resource preview · '+resource.type+'</small></div><a class="lnk" href="'+resource.url+'" target="_blank" rel="noopener noreferrer">Open learning resource ↗</a>'+btn('Close preview','close','wide'));
      break;
    }
    case 'complete': {
      const index=Number(arg);
      if(index!==M.next(data.done,data.order)||index===-1)break;
      lastDone=[...data.done];data.done.push(index);
      render();
      toast(persist()?'Milestone completed.':'Milestone completed for this session.',undoMilestone);
      break;
    }
    case 'undo': undoMilestone();break;
    case 'reset':
      dialog('Reset your roadmap?','All five learning steps will remain. Your completed milestones will be cleared.',
        btn('Cancel','close','wide')+btn('Reset roadmap','confirmreset','danger wide'));break;
    case 'confirmreset':
      lastDone=[...data.done];data.done=[];persist();closeDialog();render();toast('Roadmap reset.',undoMilestone);break;
    case 'reprioritize':
      dialog('Re-prioritize roadmap','Choose the recommended sequence or practise JavaScript before building the first web page. Completed steps stay saved.',
        btn('Recommended sequence','order:default','wide')+btn('Prioritize JavaScript basics','order:practical')+btn('Cancel','close','wide'));break;
    case 'order':
      data.order=arg==='practical'?[0,2,1,3,4]:[0,1,2,3,4];
      persist();closeDialog();render();toast('Roadmap priorities updated.');break;
    case 'close': closeDialog();break;
    case 'choose': state='normal';A.cpNext('choose');break;
    case 'sample': state='normal';render();break;
    case 'retry': retry();break;
  }
};
document.addEventListener('change',event=>{
  if(!views[S.cur])return;
  const input=event.target;
  if(input.hasAttribute('data-m3-state')){
    clearTimeout(pendingTimer);state=input.value;render();
  }else if(input.dataset.filter){
    filters[input.dataset.filter]=input.value;render();
  }
});
document.addEventListener('keydown',event=>{
  const dlg=$('.m3-dialog');
  if(!dlg)return;
  if(event.key==='Escape'){event.preventDefault();closeDialog();return}
  if(event.key!=='Tab')return;
  const items=[...dlg.querySelectorAll('button,a')];
  if(event.shiftKey&&document.activeElement===items[0]){
    event.preventDefault();items[items.length-1].focus();
  }else if(!event.shiftKey&&document.activeElement===items[items.length-1]){
    event.preventDefault();items[0].focus();
  }
},true);
window.addEventListener('offline',()=>{if(views[S.cur]){state='offline';render()}});
window.addEventListener('online',()=>{if(views[S.cur]&&state==='offline'){state='normal';render()}});
})();
