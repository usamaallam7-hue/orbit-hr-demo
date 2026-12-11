/* Orbit HR — Employees Dashboard demo (vanilla JS, no build step) */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ini = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
const TODAY = 'Thu, 10 Dec';
const av = (n, c='') => PHOTO[n] ? `<img class="av ${c}" src="assets/people/${PHOTO[n]}.jpg" alt="">` : `<span class="av ${c}">${ini(n)}</span>`;

/* ---------- data ---------- */
const DEPTS = [['Engineering',72,3,5],['Operations',40,1,4],['Sales',28,1,12],['Marketing',20,1,3],['Other departments',26,1,4]]; // name, headcount, out today, open roles
const LEVELS = ['L1 · Junior','L2 · Engineer','L3 · Engineer II','L4 · Senior','L5 · Staff','L6 · Principal'];
const MANAGERS = ['Karim Mansour','Hana Fawzy','Omar Farouk','Laila Mahmoud','Sara Ibrahim'];
const ALL_DEPTS = ['Engineering','Operations','Sales','Marketing','Product & Design','Customer Support','HR & Finance'];

const emp = (o) => ({ phone:'+20 100 000 0000', city:'Cairo', type:'Full-time', tags:[], vac:{used:0,booked:0,upcoming:[],past:[]}, career:[], ...o });
const state = {
  employees: [
    emp({id:'EMP-0142',name:'Nour Hassan',email:'nour.hassan@orbitsystems.com',title:'Senior Frontend Engineer',dept:'Engineering',status:'Active',start:'14 Mar 2021',level:'L4 · Senior',manager:'Karim Mansour',phone:'+20 100 482 7713',dob:'15 Apr 1996',tags:['Close to promotion'],
      vac:{used:11,booked:1,upcoming:[{d:'17',m:'Dec',t:'Annual leave · 1 day',s:'Approved by Sara on 5 Dec',st:'Approved'}],
        past:[{d:'8',m:'Oct',t:'Annual leave · 1 day',s:'2026',st:'Approved'},{d:'28–30',m:'Sep',t:'Annual leave · 3 days',s:'Reason: “Overlaps with the Q3 release freeze”',st:'Rejected'},{d:'10–14',m:'Aug',t:'Annual leave · 5 days',s:'2026',st:'Approved'},{d:'25–26',m:'Jun',t:'Annual leave · 2 days',s:'2026',st:'Approved'}]},
      career:[{t:'Senior Frontend Engineer (L4)',d:'Jan 2024 · Current',k:'Promoted',n:'“Led the move to the shared design system”',st:'now'},{t:'Frontend Engineer II (L3)',d:'Jul 2022',k:'Promoted',st:'done'},{t:'Frontend Engineer (L2)',d:'14 Mar 2021',k:'Joined',n:'Joined Engineering in Cairo',st:'done'}]}),
    emp({id:'EMP-0118',name:'Omar Farouk',email:'omar.farouk@orbitsystems.com',title:'Sales Executive',dept:'Sales',status:'Active',start:'2 Feb 2023',level:'L2 · Engineer',manager:'Laila Mahmoud',vac:{used:6,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0067',name:'Hana Fawzy',email:'hana.fawzy@orbitsystems.com',title:'Operations Lead',dept:'Operations',status:'Active',start:'10 Aug 2019',level:'L5 · Staff',manager:'Sara Ibrahim',vac:{used:9,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0101',name:'Ahmed Usama',email:'ahmed.usama@orbitsystems.com',title:'Account Manager',dept:'Sales',status:'On vacation',start:'7 Jun 2022',level:'L3 · Engineer II',manager:'Laila Mahmoud',vac:{used:14,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0139',name:'Mariam Fathy',email:'mariam.fathy@orbitsystems.com',title:'QA Engineer',dept:'Engineering',status:'Active',start:'1 Dec 2026',level:'L2 · Engineer',manager:'Karim Mansour',tags:['New']}),
    emp({id:'EMP-0088',name:'Laila Mahmoud',email:'laila.mahmoud@orbitsystems.com',title:'Product Designer',dept:'Product & Design',status:'On leave',start:'18 Jan 2022',level:'L3 · Engineer II',manager:'Sara Ibrahim'}),
    emp({id:'EMP-0054',name:'Rana Adel',email:'rana.adel@orbitsystems.com',title:'Accountant',dept:'HR & Finance',status:'Active',start:'3 Apr 2020',level:'L3 · Engineer II',manager:'Sara Ibrahim'}),
    emp({id:'EMP-0097',name:'Daniel Weber',email:'daniel.weber@orbitsystems.com',title:'DevOps Engineer',dept:'Engineering',status:'On vacation',start:'12 Sep 2022',level:'L3 · Engineer II',manager:'Karim Mansour',tags:['4 yrs in role']}),
  ],
  requests: [
    {id:'r1',emp:'EMP-0067',type:'Sick',dates:'11 Dec',days:1,when:'Tomorrow',reason:'Medical appointment',requested:'9 Dec',rec:{s:'yes',by:'Sara Ibrahim',note:'Covered by Mostafa.',date:'9 Dec'},d:'11',m:'Dec',cap:'1 of 18 off on 11 Dec if approved'},
    {id:'r2',emp:'EMP-0142',type:'Annual',dates:'21–23 Dec',days:3,when:'Starts in 11 days',reason:'Family trip to Dahab',requested:'2 Dec',covering:'Ahmed Samir',rec:{s:'no',by:'Karim Mansour',note:'Two people are already off on the 22nd — 28–30 Dec would be easier.',date:'3 Dec'},d:'21–23',m:'Dec',cap:'3 of 9 off on 22 Dec if approved'},
    {id:'r3',emp:'EMP-0118',type:'Annual',dates:'28–31 Dec',days:4,when:'Starts in 18 days',reason:'New year with family',requested:'5 Dec',rec:{s:'wait',by:'Laila Mahmoud'},d:'28–31',m:'Dec',cap:'2 of 6 off on 29 Dec if approved'},
    {id:'r4',emp:'EMP-0101',type:'Annual',dates:'21–23 Dec',days:3,when:'Starts in 11 days',reason:'Personal',requested:'4 Dec',rec:{s:'yes',by:'Laila Mahmoud',note:'Fine with me.',date:'5 Dec'},d:'21–23',m:'Dec',cap:'2 of 6 off on 22 Dec if approved'},
  ],
  total: 186, pendingTotal: 12,
  view: {name:'dashboard'}, q:'', fDept:'All', fStatus:'All', undo:null,
};
const daysOf = w => /Today/.test(w)?0:/Tomorrow/.test(w)?1:+((w.match(/(\d+) days?/)||[])[1]||99);
const urg = w => { const d = daysOf(w); return d<=2?'u-now':d<=14?'u-soon':'u-later'; };
const byId = id => state.employees.find(e => e.id === id);

/* ---------- icons ---------- */
const I = {
  grid:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2"/></svg>',
  dept:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 10h1M14 10h1M9 14h1M14 14h1"/></svg>',
  mgr:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M12 2l8 4.5v11L12 22l-8-4.5v-11z"/><circle cx="12" cy="10" r="2.5"/><path d="M8 16c.8-1.8 2.3-2.7 4-2.7s3.2.9 4 2.7"/></svg>',
  people:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="8" r="3.5"/><path d="M3 20c.8-3.4 3.2-5 6-5s5.2 1.6 6 5"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 15c1.6.6 2.6 2.2 3 5"/></svg>',
  time:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>',
  rep:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 15v2M12 11v6M16 8v9"/></svg>',
  set:'<svg width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 0 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.6 1.6 0 0 0 3 14H3a2 2 0 0 1 0-4h.1A1.6 1.6 0 0 0 4.6 7l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 10 3V3a2 2 0 0 1 4 0v.1a1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.6 1.6 0 0 0 21 10h.1a2 2 0 0 1 0 4H21a1.6 1.6 0 0 0-1.6 1z"/></svg>',
  plus:'<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M9 3v12M3 9h12"/></svg>',
  arrow:'<svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 3l5 5-5 5"/></svg>',
  close:'<svg width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><path d="M6 6l10 10M16 6 6 16"/></svg>',
  edit:'<svg width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12.5 3.5l2 2L6 14H4v-2z"/></svg>',
  check:'<svg width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 7.5 6 10l5-6"/></svg>',
  up:'<svg width="18" height="18" fill="none" stroke="#067647" stroke-width="1.8" stroke-linecap="round"><path d="M9 4v10M5 8l4-4 4 4"/></svg>',
  down:'<svg width="18" height="18" fill="none" stroke="#737373" stroke-width="1.8" stroke-linecap="round"><path d="M9 14V4M5 10l4 4 4-4"/></svg>',
  clock:'<svg width="18" height="18" fill="none" stroke="#B54708" stroke-width="1.6"><circle cx="9" cy="9" r="7"/><path d="M9 5v4l2.5 1.5"/></svg>',
  warn:'<svg width="22" height="22" fill="none" stroke="#B42318" stroke-width="1.6"><path d="M11 3 2 19h18L11 3zM11 9v4M11 16v.5"/></svg>',
};
const statusChip = s => `<span class="chip ${({'Active':'active','On vacation':'vacation','On leave':'leave','Pending':'pending','Approved':'approved','Rejected':'rejected'})[s]}">${s}</span>`;

/* ---------- navigation ---------- */
const NAV = [['dashboard','Dashboard',FI.nav.dashboard],['people','Teams & People',FI.nav.people]];
const SOON = [['dept','Departments',FI.nav.dept],['mgr','Managers',FI.nav.mgr],['time','Time & Holidays',FI.nav.time],['rep','Reports',FI.nav.rep],['set','Settings',FI.nav.set]];
function renderNav(){
  const cur = state.view.name === 'dashboard' ? 'dashboard' : 'people';
  $('#nav').innerHTML = NAV.map(([k,l,ic]) => {
    const live = k === 'dashboard' || k === 'people';
    return `<button class="${k===cur?'on':''} ${live?'':'oos'}" data-nav="${k}" ${live?'':'aria-disabled="true"'} ${k===cur?'aria-current="page"':''}>${ic}<span>${l}</span></button>`;
  }).join('');
  $('#soon').innerHTML = SOON.map(([k,l,ic]) => `<span class="soon-item" aria-disabled="true">${ic}<span>${l}</span></span>`).join('');
}
function go(view){ state.view = view; render(); window.scrollTo({top:0,behavior:'smooth'}); $('#app').focus({preventScroll:true}); }

/* ---------- dashboard ---------- */
function filtered(){
  const q = state.q.trim().toLowerCase();
  return state.employees.filter(e =>
    (!q || [e.name,e.title,e.id,e.email].some(v => v.toLowerCase().includes(q))) &&
    (state.fDept === 'All' || e.dept === state.fDept) &&
    (state.fStatus === 'All' || e.status === state.fStatus));
}
function recLine(r){
  if (r.rec.s === 'yes') return `${I.up}<span class="small muted">Recommended</span>`;
  if (r.rec.s === 'no') return `${I.down}<span class="small muted">Not recommended</span>`;
  return `${I.clock}<span class="small muted">Awaiting Team Lead</span>`;
}
function viewDashboard(){
  const onVac = state.employees.filter(e => e.status === 'On vacation').length + 5;
  const max = DEPTS[0][1];
  const list = filtered();
  const filtersOn = state.q || state.fDept !== 'All' || state.fStatus !== 'All';
  const kpi = (cls, t, n, s, extra='') => `<div class="kpi ${cls}"><span class="kt">${t}</span><div class="kb"><div class="nrow"><span class="n">${n}</span>${extra}</div><span class="ks">${s}</span></div></div>`;
  const off = `<div class="offstack" aria-label="Off today: Ahmed Usama, Daniel Weber, Sara Kamal, Mona Rashad and 3 more"><img src="assets/people/ahmed.jpg" alt=""><span>DW</span><span>SK</span><span class="d-av">MR</span><span class="more d-av">+3</span><span class="more m-av">+4</span></div>`;
  return `
  <div class="dash fade">
    <div class="head">
      <div class="hello"><h1>Good morning <em>Sara</em> !</h1><p>${state.pendingTotal} vacation requests need your review · ${TODAY}</p></div>
      <div class="head-actions">
        <span class="date-btn">${FI.cal}<span>10 Dec 2026</span>${FI.circDown}</span>
        <button class="btn primary add" data-act="add">Add employee</button>
      </div>
    </div>
    <section class="kpis" aria-label="Summary">
      ${kpi('hero','Total employees',state.total,`${state.total-186+12>=0?'+':''}${state.total-186+12} net vs. November`)}
      ${kpi('plain','On vacation today',onVac,'Annual leave · 3% of employees',off)}
      ${kpi('plain','New this month',19 + (state.total - 186),'Joined so far in December')}
      ${kpi('plain','Open positions',28,'Sales 12 · Engineering 5 · Other departments 11')}
    </section>
    <section class="two">
      <div class="dcard"><div class="dhead"><h2>Pending requests <span class="brand">(${state.pendingTotal})</span></h2><button class="see" data-act="review" data-id="${state.requests[0]?.id||''}">See all Requests</button></div>
        <div class="reqs">${state.requests.length ? [...state.requests].sort((a,b)=>daysOf(a.when)-daysOf(b.when)).map(r => { const e = byId(r.emp); return `
          <div class="req">
            <button class="req-main" data-act="review" data-id="${r.id}" aria-label="Review ${esc(e.name)}'s request">
              ${av(e.name)}
              <span class="who"><b>${esc(e.name)}  ·  ${e.dept}</b><span>${r.type} · ${r.dates} · ${r.days} day${r.days>1?'s':''}</span><span class="tag ${urg(r.when)} m-only">${r.when}</span></span>
              <span class="tag ${urg(r.when)} d-only">${r.when}</span>
            </button>
            <div class="qa"><button class="qbtn ok" data-act="approve" data-id="${r.id}" aria-label="Approve ${esc(e.name)}'s request" title="Approve"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><button class="qbtn no" data-act="rejectStart" data-id="${r.id}" aria-label="Reject ${esc(e.name)}'s request" title="Reject"><svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button></div>
          </div>`; }).join('') : `<p class="muted" style="padding:24px 8px">All caught up — no requests waiting.</p>`}</div></div>

      <div class="dcard"><div class="dhead"><h2>Employees by department</h2><span class="meta">${state.total} people · 7 departments</span></div>
        <div class="alert" role="note"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke="#B42318" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg><p><b>Sales is understaffed.</b> 12 open roles for 28 people (43% gap), and 1 is out today.</p><button class="alink" data-act="toast" data-msg="The open roles page is not part of this demo.">View roles</button></div>
        <div class="dt" role="table" aria-label="Departments">
          <div class="dt-r dt-h" role="row"><span role="columnheader">Department</span><span role="columnheader">Headcount</span><span role="columnheader">Out today</span><span role="columnheader">Open</span><span role="columnheader">Gap</span></div>
          ${DEPTS.map(([d,v,o,op],i) => { const g=Math.round(op/v*100), hi=g>=25; return `<div class="dt-r${hi?' hi':''}" role="row"><span class="dn" role="cell">${d}</span><span class="dhc" role="cell"><span class="btrack"><span class="fill ${i?'':'first'}" style="width:${(v/max*100).toFixed(1)}%"></span></span><b>${v}</b></span><span class="dc" role="cell">${o}</span><span class="dc" role="cell">${op}</span><span class="dc" role="cell"><span class="gap">${g}%</span></span><span class="dm" aria-hidden="true">${o} out today · ${op} open · <em>${g}% gap</em></span></div>`; }).join('')}
        </div></div>
    </section>
    <section class="dcard table-card" aria-label="Employee directory">
      <div class="toolbar">
        <h2 class="grow">Employees <span class="brand">(${filtersOn ? `${list.length} of ${state.total}` : state.total})</span></h2>
        <label class="pill-in"><input id="q" value="${esc(state.q)}" placeholder="Search by name, job title or ID" aria-label="Search employees">${FI.search18}</label>
        <label class="filter">${'<select id="fDept" aria-label="Department filter"><option value="All">Department: All</option>'+ALL_DEPTS.map(d=>`<option ${state.fDept===d?'selected':''} value="${d}">${d}</option>`).join('')+'</select>'}${FI.down18}</label>
        <label class="filter">${'<select id="fStatus" aria-label="Status filter"><option value="All">Status: All</option>'+['Active','On vacation','On leave'].map(s=>`<option ${state.fStatus===s?'selected':''}>${s}</option>`).join('')+'</select>'}${FI.down18}</label>
      </div>
      ${list.length ? `
      <table class="table"><thead><tr><th>Employee</th><th>Job title</th><th>Department</th><th>Status</th><th>Start date</th><th></th></tr></thead><tbody>
        ${list.map(e => `<tr data-act="profile" data-id="${e.id}" tabindex="0"><td><div class="emp">${av(e.name)}<div class="nm"><b>${esc(e.name)}</b><span>${esc(e.email)}</span></div></div></td><td>${esc(e.title)}</td><td class="m">${e.dept}</td><td>${statusChip(e.status)}</td><td class="m">${e.start}</td><td class="mo">${FI.more}</td></tr>`).join('')}
      </tbody></table>
      <div class="foot"><span>Showing 1–${list.length} of ${filtersOn ? list.length : state.total} employees</span>${filtersOn?'':`<div class="pager"><button aria-label="Previous page">${FI.prev}</button><button class="on">1</button><button>2</button><button>3</button><button>…</button><button>24</button><button aria-label="Next page">${FI.next}</button></div>`}</div>`
      : `<div class="empty"><img src="assets/empty-search.png" alt=""><h3 class="h3">No employees match${state.q?` “${esc(state.q)}”`:' these filters'}</h3><p class="muted">Check the spelling, or clear the filters to see everyone.</p><div class="row" style="margin-top:8px"><button class="btn secondary" data-act="clear">Clear filters</button><button class="btn tertiary" data-act="add">${I.plus} Add employee</button></div></div>`}
    </section>
  </div>`;
}

/* ---------- review drawer ---------- */
function openReview(id, mode='review'){
  const r = state.requests.find(x => x.id === id); if (!r) return;
  const e = byId(r.emp); const rem = 21 - e.vac.used - e.vac.booked;
  const ic = { yes:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><path d="M6 12.5l4 4L18 8.5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>', no:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none"><path d="M7 7l10 10M17 7 7 17" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>', wait:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="13" r="7" stroke="#fff" stroke-width="2"/><path d="M12 10v3.5M10 3h4" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>' }[r.rec.s];
  const rec = `<div class="rec ${r.rec.s}"><span class="rec-ic">${ic}</span><span class="over">Team Lead Recommendation</span>`
    + (r.rec.s === 'yes' ? `<b>Recommended by ${r.rec.by}</b><span class="rq">“${esc(r.rec.note)}”</span><span class="small muted">For information only — you make the final decision.</span>`
    : r.rec.s === 'no' ? `<b>Not recommended by ${r.rec.by}</b><span class="rq">“${esc(r.rec.note)}”</span><span class="small muted">${r.rec.on ? r.rec.on + ' · ' : ''}For information only — you make the final decision.</span>`
    : `<b>Awaiting review from ${r.rec.by}</b><span class="rq">Requested ${r.requested || '2 Dec'} · ${r.rec.by.split(' ')[0]} hasn’t added a recommendation yet</span><span class="small muted">Not required — you can approve or reject now.</span>`) + `</div>`;
  const W = v => `${v/21*100}%`;
  $('#drawer').innerHTML = `
    <header><h2 class="h3" id="drawerTitle">${mode==='reject'?'Reject':'Review'} vacation request</h2><button class="icon-btn" data-act="closeDrawer" aria-label="Close">${I.close}</button></header>
    <div class="body">
      <div class="row">${av(e.name)}<div class="grow col" style="gap:0"><b style="font-size:16px">${esc(e.name)}</b><span class="muted">${esc(e.title)} · ${e.dept}</span></div>${statusChip('Pending')}</div>
      <dl class="box"><div class="kv"><dt>Dates</dt><dd>${r.dates} 2026 · ${r.days} working day${r.days>1?'s':''}</dd></div><div class="kv"><dt>Type</dt><dd>${r.type} leave</dd></div><div class="kv"><dt>Reason</dt><dd>“${esc(r.reason)}”</dd></div><div class="kv"><dt>Requested</dt><dd>${r.requested} 2026 by ${e.name.split(' ')[0]}</dd></div>${r.covering?`<div class="kv"><dt>Covering</dt><dd>${r.covering} <span class="tag n">Enhancement</span></dd></div>`:''}</dl>
      ${rec}
      ${mode==='reject' ? `
      <div class="col"><label for="reason"><b>Reason for ${e.name.split(' ')[0]}</b> <span class="muted">(optional)</span></label><textarea class="ta" id="reason" placeholder="e.g. Two people are already off that day — could you move it?"></textarea><span class="small muted">${e.name.split(' ')[0]} sees this with the decision. ${r.rec.by} is copied.</span></div>` : `
      <div class="col" style="gap:10px"><span class="over">Annual leave · 2026</span><div class="row" style="align-items:baseline"><span class="h3" style="font-size:24px">${rem} days</span><span class="brand" style="font-weight:600">→ ${rem - r.days} days after approval</span></div>
        <div class="track"><i style="width:${W(e.vac.used)};background:var(--bar)"></i><i style="width:${W(e.vac.booked)};background:var(--brand-300)"></i><i style="width:${W(r.days)};background:var(--brand-100)"></i></div>
        <span class="small muted">${e.vac.used} used · ${e.vac.booked} booked · ${r.days} in this request — not deducted until you approve</span></div>
      <div class="col" style="gap:10px"><span class="over">Team capacity · ${e.dept}</span><b>${r.cap}</b>
        <div class="row small muted" style="gap:16px"><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--ink-2);display:inline-block"></i>Approved time off</span><span class="row" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--brand-300);display:inline-block"></i>This request (pending)</span></div></div>
      <div class="row"><button class="btn tertiary sm" data-act="toast" data-msg="Asking ${e.name.split(' ')[0]} is a Potential Enhancement — not part of this version.">Ask ${e.name.split(' ')[0]}</button><span class="tag n">Enhancement</span></div>`}
    </div>
    <footer>${mode==='reject'
      ? `<button class="btn tertiary md" data-act="review" data-id="${r.id}">Back</button><span class="grow"></span><button class="btn secondary md" data-act="reject" data-id="${r.id}" data-skip="1">Skip reason</button><button class="btn danger md" data-act="reject" data-id="${r.id}">Reject request</button>`
      : `<button class="btn primary md grow" data-act="approve" data-id="${r.id}">Approve</button><button class="btn secondary md grow" data-act="rejectStart" data-id="${r.id}">Reject</button>`}</footer>`;
  showLayer('#drawer');
  setTimeout(() => (mode==='reject' ? $('#reason') : $('#drawer [data-act=approve]'))?.focus(), 320);
}
let lastFocus = null;
function showLayer(sel){ lastFocus = lastFocus || document.activeElement; $('#scrim').classList.add('show'); $(sel).classList.add('show'); }
function closeLayers(){ $('#scrim').classList.remove('show'); document.querySelector('.side').classList.remove('open'); $('#menuBtn')?.setAttribute('aria-expanded','false'); $('#drawer').classList.remove('show'); $('#dialog').classList.remove('show'); lastFocus?.focus?.(); lastFocus = null; }

function decide(id, approved, reason){
  const i = state.requests.findIndex(x => x.id === id); const r = state.requests[i]; const e = byId(r.emp);
  const snapshot = JSON.stringify({requests:state.requests, emp:e, pending:state.pendingTotal});
  state.requests.splice(i, 1); state.pendingTotal--;
  if (approved){ e.vac.booked += r.days; e.vac.upcoming.push({d:r.d,m:r.m,t:`${r.type} leave · ${r.days} day${r.days>1?'s':''}`,s:`“${r.reason}” · Approved by Sara just now${r.rec.s==='no'?' · Team Lead did not recommend':''}`,st:'Approved',hl:true}); }
  else { e.vac.past.unshift({d:r.d,m:r.m,t:`${r.type} leave · ${r.days} days`,s:reason?`Reason: “${reason}”`:'Rejected by Sara — no reason given',st:'Rejected'}); }
  state.undo = () => { const s = JSON.parse(snapshot); state.requests = s.requests; Object.assign(e, s.emp); state.pendingTotal = s.pending; render(); toast('Decision undone','The request is pending again.'); };
  closeLayers(); render();
  const first = e.name.split(' ')[0];
  toast(approved ? 'Vacation approved' : 'Request rejected', approved ? `${first} will be off ${r.dates}. Balance is now ${21 - e.vac.used - e.vac.booked} days. ${first} and ${r.rec.by} are notified.` : `${first} is notified${reason?' with your reason':''}.`, 'Undo');
}

/* ---------- profile ---------- */
function viewProfile(){
  const e = byId(state.view.id); const tab = state.view.tab || 'Vacations';
  const pend = state.requests.filter(r => r.emp === e.id);
  const rem = 21 - e.vac.used - e.vac.booked; const W = v => `${v/21*100}%`;
  const notStarted = e.startsLater;
  const head = `
    <nav class="crumb" aria-label="Breadcrumb"><button data-act="home">Teams &amp; People</button>${I.arrow}<b>${esc(e.name)}</b></nav>
    <section class="card acc-brand" style="padding:24px">
      <div class="row" style="gap:20px">${av(e.name,'lg')}
        <div class="grow col"><div class="row" style="gap:10px;flex-wrap:wrap"><h1 class="h1" style="font-size:24px">${esc(e.name)}</h1>${notStarted?'':statusChip(e.status)}${e.tags.map(t=>`<span class="tag ${t.startsWith('Promotion')||t.startsWith('Starts')?'':'n'}">${t}</span>`).join('')}</div><span class="muted" style="font-size:16px">${esc(e.title)} · ${e.dept}</span></div>
        <div class="col" style="align-items:flex-end"><button class="btn secondary md" data-act="edit" data-id="${e.id}">${I.edit} Edit profile</button><span class="small muted">${e.updated || 'Last updated by Sara · 5 Dec'}</span></div></div>
      <div class="facts">${[['Department',e.dept],['Level',e.level],['Reports to',e.manager],['Start date',e.start],['Employee ID',e.id]].map(([k,v])=>`<div class="col" style="gap:4px"><span class="over">${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
    </section>
    <div class="tabs" role="tablist">${['Overview','Vacations','Career path'].map(t=>`<button role="tab" aria-selected="${t===tab}" class="tab ${t===tab?'on':''}" data-act="tab" data-tab="${t}">${t}${t==='Vacations'&&pend.length?` <span class="cnt">${pend.length}</span>`:''}</button>`).join('')}</div>`;
  let body = '';
  if (tab === 'Vacations'){
    const vrow = v => `<div class="vrow ${v.hl?'hl':''}"><div class="date"><b>${v.d}</b><span>${v.m}</span></div><div class="grow col" style="gap:2px"><b>${v.t}</b><span class="small muted">${esc(v.s)}</span></div>${statusChip(v.st)}</div>`;
    body = `<div class="cols"><div class="stack">
      ${pend.map(r => `<section class="card acc-brand"><div class="row between"><h2 class="h4">Needs your decision</h2>${statusChip('Pending')}</div>
        <div class="row" style="gap:16px"><div class="date"><b>${r.d}</b><span>${r.m}</span></div><div class="col" style="gap:2px"><b style="font-size:16px">${r.type} leave · ${r.days} days</b><span class="muted">“${esc(r.reason)}” · Requested ${r.requested}</span></div></div>
        <div class="row"><div class="box grow"><span class="over">Balance</span><b>${rem} → ${rem-r.days} days after approval</b></div><div class="box grow"><span class="over">Team capacity</span><b>${r.cap}</b></div></div>
        <div class="row"><button class="btn primary md" data-act="approve" data-id="${r.id}">Approve</button><button class="btn secondary md" data-act="rejectStart" data-id="${r.id}">Reject</button><button class="btn tertiary md" data-act="review" data-id="${r.id}">See details</button></div></section>`).join('')}
      ${e.vac.upcoming.length||e.vac.past.length ? `
      <section class="card acc-blue" style="gap:4px"><h2 class="h4">Upcoming</h2>${e.vac.upcoming.length?e.vac.upcoming.map(vrow).join(''):'<p class="muted" style="padding:12px 0">Nothing booked.</p>'}</section>
      <section class="card" style="gap:4px"><h2 class="h4">Past</h2>${e.vac.past.length?e.vac.past.map(vrow).join(''):'<p class="muted" style="padding:12px 0">No past vacations.</p>'}</section>`
      : `<section class="card"><div class="empty"><img src="assets/no-vacations.png" alt=""><h3 class="h3">No vacation requests yet</h3><p class="muted">Requests ${e.name.split(' ')[0]} submits will appear here for ${e.manager.split(' ')[0]}’s recommendation and your decision.</p></div></section>`}
    </div><div class="stack">
      <section class="card acc-blue" style="gap:12px"><h2 class="h4">Annual leave ${notStarted?'2027':'2026'}</h2><span class="small muted">21 days per year · company policy</span>
        <div class="row" style="align-items:baseline"><span style="font-size:56px;font-weight:700;line-height:1">${rem}</span><span class="muted">days ${notStarted?'available':'remaining'}</span></div>
        <div class="track"><i style="width:${W(e.vac.used)};background:var(--bar)"></i><i style="width:${W(e.vac.booked)};background:var(--brand-200)"></i></div>
        ${[['Used',e.vac.used],['Booked (approved, upcoming)',e.vac.booked],['Remaining',rem]].map(([k,v])=>`<div class="row between"><span class="muted">${k}</span><b>${v} day${v===1?'':'s'}</b></div>`).join('')}
        <span class="small muted">${pend.length?`Pending (${pend.reduce((a,r)=>a+r.days,0)} days) is not deducted until you approve.`:notStarted?`Available from ${e.start} (start date).`:'No pending requests.'}</span></section>
    </div></div>`;
  } else if (tab === 'Career path'){
    const lvl = LEVELS.indexOf(e.level); const sched = e.career.find(c => c.st === 'sched');
    body = `<div class="cols"><div class="stack">
      <section class="card acc-brand"><div class="row between"><h2 class="h4">Engineering ladder</h2><span class="muted">${e.id==='EMP-0142'?'2 yrs 11 mo at L4':''}</span></div>
        <div class="ladder">${LEVELS.map((l,i)=>`<div class="${i<lvl?'done':i===lvl?'now':(sched&&i===lvl+1)?'sched':''}"><b>${l.split(' · ')[0]}</b><div class="small">${l.split(' · ')[1]}</div></div>`).join('')}</div></section>
      <section class="card"><div class="row between"><h2 class="h4">Timeline</h2><span class="small muted">Newest first</span></div>
        <div class="tl">${e.career.length?e.career.map(c=>`<div class="ev"><span class="dot ${c.st}"></span><div class="col" style="gap:4px"><div class="row" style="gap:8px;flex-wrap:wrap"><b style="font-size:16px">${c.t}</b><span class="tag ${c.st==='done'?'n':''}">${c.k}</span></div><span class="small muted">${c.d}</span>${c.n?`<span class="muted">${esc(c.n)}</span>`:''}</div></div>`).join(''):`<p class="muted">Joins as ${esc(e.title)} (${e.level}) on ${e.start}.</p>`}</div></section>
    </div><div class="stack">
      <section class="card acc-blue"><span class="over">Next step</span><h2 class="h3">${LEVELS[Math.min(lvl+1,5)].split(' · ')[1]} (${LEVELS[Math.min(lvl+1,5)].split(' · ')[0]})</h2>
        <span class="muted">${sched?'Promotion recorded · effective 1 Jul 2027':'2 of 4 done · earliest review Jul 2027'}</span>
        <div class="track"><i style="width:${sched?100:50}%;background:var(--bar)"></i></div>
        ${[['Design-system contribution accepted','Done'],['Mentor 2 engineers','1 of 2'],['Lead a cross-team project','In progress'],['Manager + skip-level recommendation','Not started']].map(([t,s])=>`<div class="row between"><span>${t}</span><span class="tag ${s==='Done'?'':'n'}">${s}</span></div>`).join('')}
        <span class="small muted">Promotions are recorded from Edit (“Is this a promotion?”), not here.</span></section>
    </div></div>`;
  } else {
    body = `<div class="cols"><section class="card"><h2 class="h4">Contact</h2>${[['Work email',e.email],['Phone',e.phone],['City',e.city],['Employment type',e.type]].map(([k,v])=>`<div class="row between"><span class="muted">${k}</span><b>${esc(v)}</b></div>`).join('')}</section>
      <section class="card acc-blue"><h2 class="h4">At a glance</h2><div class="row between"><span class="muted">Vacation days left</span><b>${rem}</b></div><div class="row between"><span class="muted">Pending requests</span><b>${pend.length}</b></div></section></div>`;
  }
  return `<div class="stack fade">${head}${body}</div>`;
}

/* ---------- form ---------- */
const FIELDS = [
  ['Personal info','Legal name, as on official documents.',[['first','First name',1,'text','e.g. Youssef'],['last','Last name',1,'text','e.g. Tarek'],['dob','Date of birth',0,'date','']]],
  ['Job info','Where they sit and who they report to.',[['title','Job title',1,'text','e.g. Data Analyst'],['level','Level',1,'select',LEVELS],['dept','Department',1,'select',ALL_DEPTS],['manager','Manager',1,'select',MANAGERS],['start','Start date',1,'date',''],['type','Employment type',0,'select',['Full-time','Part-time','Contract']]]],
  ['Contact','Used for HR notices and emergencies.',[['email','Work email',1,'email','name@orbitsystems.com'],['phone','Phone',1,'tel','+20 1XX XXX XXXX'],['city','City',0,'text','e.g. Cairo']]],
];
const toISO = s => { const d = new Date(s + ' 12:00'); return isNaN(d) ? '' : d.toISOString().slice(0,10); };
const fromISO = s => { if(!s) return ''; const d = new Date(s + 'T12:00'); return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); };
function viewForm(){
  const v = state.view; const e = v.id ? byId(v.id) : null; const val = v.values;
  const errs = v.errors || {};
  const ctrl = ([k,l,req,type,opt]) => {
    const value = val[k] ?? '';
    let input;
    if (type === 'select') input = `<select id="f_${k}" name="${k}" ${req?'required':''}><option value="">Select ${l.toLowerCase()}</option>${opt.map(o=>`<option ${o===value?'selected':''}>${o}</option>`).join('')}</select>`;
    else if (type === 'ro') input = `<input id="f_${k}" name="${k}" readonly value="${esc(value)}" placeholder="${opt}">`;
    else if (type === 'date') input = `<input id="f_${k}" name="${k}" type="date" value="${toISO(value)}" ${req?'required':''}>`;
    else input = `<input id="f_${k}" name="${k}" type="${type}" value="${esc(value)}" placeholder="${opt}" ${req?'required':''} ${k==='nid'?'inputmode="numeric" maxlength="14"':''} ${k==='email'?'autocomplete="email"':''}>`;
    const help = errs[k] || (k==='dob'?'Optional':k==='manager'?'Gives recommendations on vacation requests':'');
    return `<div class="field ${errs[k]?'err':''}"><label for="f_${k}">${l}${req?' <span class="rq">*</span>':''}</label>${input}${help?`<span class="help" id="h_${k}">${errs[k]?'⚠ ':''}${esc(help)}</span>`:''}</div>`;
  };
  const changedJob = e && (val.title !== e.title || val.level !== e.level);
  const errCount = Object.keys(errs).length;
  return `<form class="stack fade" id="empForm" novalidate>
    <nav class="crumb"><button type="button" data-act="home">Teams &amp; People</button>${I.arrow}${e?`<button type="button" data-act="profile" data-id="${e.id}">${esc(e.name)}</button>${I.arrow}<b>Edit</b>`:'<b>Add employee</b>'}</nav>
    <div><h1 class="h1">${e?`Edit <em>${esc(e.name)}</em>`:'Add employee'}</h1><p class="sub">${e?'Same form as Add employee, pre-filled.':'Create a profile. You can edit any of this later.'}</p></div>
    ${errCount?`<div class="banner" role="alert">${I.warn}<div><b style="color:var(--red-ink)">Fix ${errCount} field${errCount>1?'s':''} to continue</b><div class="muted">${Object.keys(errs).map(k=>FIELDS.flatMap(s=>s[2]).find(f=>f[0]===k)[1]).join(' · ')}. Nothing was saved yet.</div></div></div>`:''}
    ${FIELDS.map(([t,d,fs]) => `<section class="card fsec ${t==='Job info'&&changedJob?'acc-brand':''}" style="padding:24px"><div class="col"><h2 class="h4">${t}</h2><p class="muted">${d}</p></div><div class="fgrid">${fs.map(ctrl).join('')}
      ${t==='Job info'&&changedJob?`<div class="promo"><b style="font-size:16px">Job title or level changed — is this a promotion?</b>
        <label class="radio"><input type="radio" name="promo" value="yes" ${val.promo!=='no'?'checked':''}><span><b>Yes, record it in Career path</b><br><span class="small muted">Adds “${esc(val.title)} (${(val.level||'').split(' · ')[0]}) · Promoted” to the timeline, effective 1 Jul 2027.</span></span></label>
        <label class="radio"><input type="radio" name="promo" value="no" ${val.promo==='no'?'checked':''}><span><b>No, fixing a mistake</b><br><span class="small muted">Updates the profile only. Career path is not changed.</span></span></label></div>`:''}</div></section>`).join('')}
    <div class="factions">${v.dirty?'<span class="row small muted" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--amber);display:inline-block"></i>Unsaved changes</span>':'<span class="small muted">Fields marked * are required.</span>'}<span class="grow"></span>
      <button type="button" class="btn secondary" data-act="cancelForm">Cancel</button><button type="submit" class="btn primary">${e?'Save changes':'Add employee'}</button></div>
  </form>`;
}
function readForm(){
  const f = $('#empForm'); const v = state.view.values;
  for (const el of f.elements){ if(!el.name) continue; if(el.type==='radio'){ if(el.checked) v[el.name]=el.value; continue; } v[el.name] = el.type==='date' ? fromISO(el.value) : el.value.trim(); }
  if (false){ const c = v.nid[0]==='3'?2000:1900; const y=c+ +v.nid.slice(1,3), m=+v.nid.slice(3,5), d=+v.nid.slice(5,7); if(m>=1&&m<=12&&d>=1&&d<=31) v.dob = new Date(y,m-1,d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); }
}
function validate(v){
  const e = {};
  for (const [k,l,req] of FIELDS.flatMap(s=>s[2])) if (req && !v[k]) e[k] = `${FIELDS.flatMap(s=>s[2]).find(f=>f[0]===k)[3]==='select'?'Select':'Enter'} ${l.toLowerCase()}`;
  if (v.email && !/^[^@\s]+@orbitsystems\.com$/i.test(v.email)) e.email = 'Enter a full work email, like name@orbitsystems.com';
  if (v.phone && v.phone.replace(/\D/g,'').length < 11) e.phone = 'Enter a full phone number, like +20 111 305 2289';
  if (v.manager && !e.manager && !v.level) e.level = 'Select level';
  return e;
}
function submitForm(){
  readForm(); const v = state.view.values; const errs = validate(v);
  if (Object.keys(errs).length){ state.view.errors = errs; render(); const k = Object.keys(errs)[0]; $(`#f_${k}`)?.focus(); return; }
  if (state.view.id){
    const e = byId(state.view.id); const promo = (v.title!==e.title||v.level!==e.level) && v.promo !== 'no';
    Object.assign(e,{name:`${v.first} ${v.last}`,email:v.email,phone:v.phone,city:v.city,dept:v.dept,manager:v.manager,start:v.start,type:v.type,dob:v.dob,updated:'Last updated by Sara · just now'});
    if (promo){ e.career.unshift({t:`${v.title} (${v.level.split(' · ')[0]})`,d:'Effective 1 Jul 2027 · Scheduled',k:'Promotion · scheduled',n:'Recorded by Sara · just now — from Edit (“Is this a promotion?”)',st:'sched'}); e.tags = [`Promotion to ${v.level.split(' · ')[0]} · 1 Jul 2027`]; }
    else { e.title = v.title; e.level = v.level; }
    go({name:'profile',id:e.id,tab:promo?'Career path':'Vacations'});
    toast(promo?'Changes saved · promotion recorded':'Changes saved', promo?`${e.name.split(' ')[0]} becomes ${v.title} on 1 Jul 2027.`:'The profile is up to date.');
  } else {
    const id = `EMP-0${143 + state.total - 186}`;
    const e = emp({id,name:`${v.first} ${v.last}`,email:v.email,title:v.title,dept:v.dept,status:'Active',start:v.start,level:v.level,manager:v.manager,phone:v.phone,city:v.city||'Cairo',type:v.type,dob:v.dob,tags:[`Starts ${v.start}`],startsLater:true,updated:'Added by Sara · just now'});
    state.employees.unshift(e); state.total++;
    go({name:'profile',id,tab:'Vacations'});
    toast(`${e.name} was added`, `${e.dept} · starts ${e.start}. ${e.manager} is the manager.`, 'Add another', () => openAdd());
  }
}
function openAdd(){ go({name:'form',values:{type:'Full-time'},dirty:false}); }
function openEdit(id){ const e = byId(id); const [first,...rest] = e.name.split(' ');
  go({name:'form',id,dirty:false,values:{first,last:rest.join(' '),dob:e.dob||'',title:e.title,level:e.level,dept:e.dept,manager:e.manager,start:e.start,type:e.type,email:e.email,phone:e.phone,city:e.city}}); }
function cancelForm(){
  if (!state.view.dirty){ return state.view.id ? go({name:'profile',id:state.view.id}) : go({name:'dashboard'}); }
  const n = Object.values(state.view.values).filter(Boolean).length;
  $('#dialog').innerHTML = `<div style="width:48px;height:48px;border-radius:50%;background:var(--amber-bg);display:grid;place-items:center">${I.warn}</div>
    <h2 class="h3" id="dlgTitle">Discard your changes?</h2><p class="muted" style="font-size:16px">${state.view.id?'You changed this profile.':`You filled in ${n} field${n>1?'s':''}.`} If you leave now, ${state.view.id?'the changes':'they'}’ll be lost.</p>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn secondary" data-act="discard">Discard</button><button class="btn primary" data-act="keep">Keep editing</button></div>`;
  showLayer('#dialog'); setTimeout(()=>$('#dialog [data-act=keep]').focus(),50);
}

/* ---------- toast ---------- */
let tTimer;
function toast(title, msg, action, fn){
  const t = $('#toast');
  t.innerHTML = `<span class="ok">${I.check}</span><div class="grow col" style="gap:2px"><b>${esc(title)}</b><span class="small muted">${esc(msg)}</span></div>${action?`<button class="btn tertiary sm" id="tAct">${action}</button>`:''}<button class="icon-btn" style="width:28px;height:28px;background:none" id="tClose" aria-label="Dismiss">${I.close}</button>`;
  t.classList.add('show'); clearTimeout(tTimer); tTimer = setTimeout(()=>t.classList.remove('show'), 6000);
  $('#tClose').onclick = () => t.classList.remove('show');
  if (action) $('#tAct').onclick = () => { t.classList.remove('show'); (fn || state.undo)?.(); };
}
$('#toast').addEventListener('mouseenter', () => clearTimeout(tTimer));
$('#toast').addEventListener('mouseleave', () => { tTimer = setTimeout(()=>$('#toast').classList.remove('show'), 3000); });

/* ---------- render + events ---------- */
function render(){
  renderNav();
  const v = state.view.name;
  $('#app').innerHTML = v === 'dashboard' ? viewDashboard() : v === 'profile' ? viewProfile() : viewForm();
  document.title = (v==='dashboard'?'Dashboard':v==='profile'?byId(state.view.id).name:(state.view.id?'Edit employee':'Add employee')) + ' — Orbit HR';
}
document.addEventListener('click', ev => {
  if (ev.target.closest('#menuBtn')){ const sd=document.querySelector('.side'); sd.classList.add('open'); $('#scrim').classList.add('show'); $('#menuBtn').setAttribute('aria-expanded','true'); return; }
  if (ev.target.closest('.side [data-nav]')) closeLayers();
  const b = ev.target.closest('[data-act],[data-nav]'); if (!b) return;
  if (b.dataset.nav){ if (b.dataset.nav==='dashboard') go({name:'dashboard'}); else if (b.dataset.nav==='people') go({name:'profile',id:'EMP-0142',tab:'Vacations'}); return; }
  const {act,id} = b.dataset;
  ({
    add: openAdd, home: () => go({name:'dashboard'}),
    review: () => id && openReview(id), rejectStart: () => openReview(id,'reject'),
    approve: () => decide(id,true), reject: () => decide(id,false, b.dataset.skip ? '' : ($('#reason')?.value.trim()||'')),
    closeDrawer: closeLayers, profile: () => go({name:'profile',id,tab:'Vacations'}),
    tab: () => { state.view.tab = b.dataset.tab; render(); },
    edit: () => openEdit(id), cancelForm, keep: closeLayers,
    discard: () => { closeLayers(); state.view.id ? go({name:'profile',id:state.view.id}) : go({name:'dashboard'}); },
    clear: () => { state.q=''; state.fDept='All'; state.fStatus='All'; render(); },
    toast: () => toast('Not in this version', b.dataset.msg),
  })[act]?.();
});
$('#scrim').addEventListener('click', () => { if ($('#dialog').classList.contains('show')) return; closeLayers(); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && $('#scrim').classList.contains('show')) closeLayers();
  if (ev.key === 'Enter' && ev.target.matches('tr[data-act]')) ev.target.click();
});
document.addEventListener('input', ev => {
  if (ev.target.id === 'q' || ev.target.id === 'globalSearch'){ state.q = ev.target.value; if (state.view.name!=='dashboard') state.view={name:'dashboard'}; const pos = ev.target.selectionStart; const fromGlobal = ev.target.id==='globalSearch'; render(); if(!fromGlobal){ const q=$('#q'); q.focus(); q.setSelectionRange(pos,pos); } }
  if (ev.target.closest('#empForm')){ state.view.dirty = true; const before = !!state.view.id && (state.view.values.title!==byId(state.view.id).title || state.view.values.level!==byId(state.view.id).level); readForm(); const after = !!state.view.id && (state.view.values.title!==byId(state.view.id).title || state.view.values.level!==byId(state.view.id).level); const ind = $('.factions span'); if(ind && !ind.classList.contains('row')) ind.outerHTML='<span class="row small muted" style="gap:6px"><i style="width:8px;height:8px;border-radius:50%;background:var(--amber);display:inline-block"></i>Unsaved changes</span>'; if (ev.target.name==='nid' && state.view.values.dob) $('#f_dob').value = state.view.values.dob; if (state.view.errors && state.view.errors[ev.target.name]){ delete state.view.errors[ev.target.name]; const f=ev.target.closest('.field'); f.classList.remove('err'); const h=f.querySelector('.help'); if(h) h.textContent=''; } if (before!==after || (after && ['title','level'].includes(ev.target.name))){ const id=ev.target.id; const pos=ev.target.selectionStart; render(); const el=$('#'+id); if(el){ el.focus(); if(pos!=null&&el.setSelectionRange) el.setSelectionRange(pos,pos); } } }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'fDept'){ state.fDept = ev.target.value; render(); $('#fDept').focus(); }
  if (ev.target.id === 'fStatus'){ state.fStatus = ev.target.value; render(); $('#fStatus').focus(); }
  if (ev.target.closest('#empForm') && ev.target.tagName==='SELECT'){ ev.target.dispatchEvent(new Event('input',{bubbles:true})); }
});
document.addEventListener('submit', ev => { if (ev.target.id==='empForm'){ ev.preventDefault(); submitForm(); } });

render();
