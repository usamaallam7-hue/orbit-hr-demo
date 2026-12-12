/* Orbit HR — Employees Dashboard demo (vanilla JS, no build step). Content and states follow Figma "05 · Final UI". */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ini = n => n.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();
const first = n => n.split(' ')[0];
const TODAY = 'Thu, 10 Dec';
const av = (n, c = '') => (typeof PHOTO_DATA !== 'undefined' && PHOTO_DATA[n]) ? `<img class="av ${c}" src="${PHOTO_DATA[n]}" alt="">` : PHOTO[n] ? `<img class="av ${c}" src="assets/people/${PHOTO[n]}.jpg" alt="">` : `<span class="av ${c}" aria-hidden="true">${ini(n)}</span>`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;

/* ---------- data ---------- */
const DEPTS = [['Engineering',72,3,5],['Operations',40,1,4],['Sales',28,1,12],['Marketing',20,1,3],['Other departments',26,1,4]]; // name, headcount, out today, open roles
const LEVELS = ['L1 · Associate','L2 · Engineer','L3 · Engineer II','L4 · Senior','L5 · Staff','L6 · Principal'];
const MANAGERS = ['Karim Mansour','Hana Fawzy','Laila Mahmoud','Mostafa Kamel','Sara Ibrahim'];
const ALL_DEPTS = ['Engineering','Operations','Sales','Marketing','Product & Design','Customer Support','HR & Finance'];
const TENURE = [['Under 1 year',54],['1–3 years',65],['3–5 years',42],['5+ years',25]];
const HEADCOUNT = [['Jul',149],['Aug',156],['Sep',160],['Oct',167],['Nov',174],['Dec',186]];
const TIMEOFF = [['Dec 14',5],['Dec 21',9],['Dec 28',4],['Jan 4',6]];

const emp = o => ({ phone:'+20 100 000 0000', city:'Cairo', type:'Full-time', tags:[], vac:{used:0,booked:0,upcoming:[],past:[]}, career:[], ...o });
const state = {
  role: 'hr',
  employees: [
    emp({id:'EMP-0142',name:'Nour Hassan',email:'nour.hassan@orbitsystems.com',title:'Senior Frontend Engineer',dept:'Engineering',status:'Active',start:'14 Mar 2021',level:'L4 · Senior',manager:'Karim Mansour',phone:'+20 100 482 7713',dob:'15 Apr 1996',tags:['Close to promotion'],
      vac:{used:11,booked:1,
        upcoming:[{d:'17',m:'Dec',t:'Annual leave · 1 day',s:'Approved by Sara on 5 Dec',st:'Approved'}],
        past:[{d:'6–8',m:'Oct',t:'Annual leave · 3 days',s:'2026',st:'Approved'},{d:'28–30',m:'Sep',t:'Annual leave · 3 days',s:'Reason: “Overlaps with the Q3 release freeze”',st:'Rejected'},{d:'10–14',m:'Aug',t:'Annual leave · 5 days',s:'2026',st:'Approved'},{d:'24–26',m:'Jan',t:'Annual leave · 3 days',s:'2026',st:'Approved'}]},
      career:[{t:'Senior Frontend Engineer (L4)',d:'Jan 2024 · Current',k:'Promoted',n:'“Led the move to the shared design system”',st:'now'},{t:'Frontend Engineer II (L3)',d:'Jul 2022',k:'Promoted',st:'done'},{t:'Frontend Engineer (L2)',d:'14 Mar 2021',k:'Joined',n:'Joined Engineering in Cairo',st:'done'}]}),
    emp({id:'EMP-0118',name:'Omar Farouk',email:'omar.farouk@orbitsystems.com',title:'Sales Executive',dept:'Sales',status:'Active',start:'2 Feb 2023',level:'L2 · Engineer',manager:'Laila Mahmoud',vac:{used:6,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0067',name:'Hana Fawzy',email:'hana.fawzy@orbitsystems.com',title:'Operations Lead',dept:'Operations',status:'Active',start:'10 Aug 2019',level:'L5 · Staff',manager:'Mostafa Kamel',vac:{used:9,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0101',name:'Ahmed Usama',email:'ahmed.usama@orbitsystems.com',title:'Account Manager',dept:'Sales',status:'On vacation',start:'7 Jun 2022',level:'L3 · Engineer II',manager:'Laila Mahmoud',vac:{used:14,booked:0,upcoming:[],past:[]}}),
    emp({id:'EMP-0139',name:'Mariam Fathy',email:'mariam.fathy@orbitsystems.com',title:'QA Engineer',dept:'Engineering',status:'Active',start:'1 Dec 2026',level:'L2 · Engineer',manager:'Karim Mansour',tags:['New']}),
    emp({id:'EMP-0088',name:'Laila Mahmoud',email:'laila.mahmoud@orbitsystems.com',title:'Product Designer',dept:'Product & Design',status:'On leave',start:'18 Jan 2022',level:'L3 · Engineer II',manager:'Mostafa Kamel'}),
    emp({id:'EMP-0054',name:'Rana Adel',email:'rana.adel@orbitsystems.com',title:'Accountant',dept:'HR & Finance',status:'Active',start:'3 Apr 2020',level:'L3 · Engineer II',manager:'Sara Ibrahim'}),
    emp({id:'EMP-0097',name:'Daniel Weber',email:'daniel.weber@orbitsystems.com',title:'DevOps Engineer',dept:'Engineering',status:'On vacation',start:'12 Sep 2022',level:'L3 · Engineer II',manager:'Karim Mansour'}),
  ],
  requests: [
    {id:'r1',emp:'EMP-0067',type:'Sick',dates:'11 Dec',days:1,when:'Tomorrow',reason:'Medical appointment',requested:'9 Dec',rec:{s:'yes',by:'Mostafa Kamel',note:'Covered by Ali in Operations.',date:'9 Dec'},d:'11',m:'Dec',team:'Mostafa’s team',size:18,cap:[['Fri 11 Dec',1,1]]},
    {id:'r2',emp:'EMP-0142',type:'Annual',dates:'21–23 Dec',days:3,when:'Starts in 11 days',reason:'Family trip to Dahab',requested:'2 Dec',covering:'Ahmed Samir',rec:{s:'no',by:'Karim Mansour',note:'Two people are already off on 22 Dec. 28–30 Dec would be easier.',date:'3 Dec'},d:'21–23',m:'Dec',team:'Karim’s team',size:9,cap:[['Mon 21 Dec',0,1],['Tue 22 Dec',2,1],['Wed 23 Dec',0,1]],peak:'3 of 9 off on 22 Dec if approved'},
    {id:'r4',emp:'EMP-0101',type:'Annual',dates:'21–23 Dec',days:3,when:'Starts in 11 days',reason:'Personal',requested:'4 Dec',rec:{s:'yes',by:'Laila Mahmoud',note:'Fine with me, the Q4 targets are closed.',date:'5 Dec'},d:'21–23',m:'Dec',team:'Laila’s team',size:6,cap:[['Mon 21 Dec',1,1],['Tue 22 Dec',1,1],['Wed 23 Dec',0,1]],peak:'2 of 6 off on 21 Dec if approved'},
    {id:'r3',emp:'EMP-0118',type:'Annual',dates:'28–31 Dec',days:4,when:'Starts in 18 days',reason:'New year with family',requested:'5 Dec',rec:{s:'wait',by:'Laila Mahmoud'},d:'28–31',m:'Dec',team:'Laila’s team',size:6,cap:[['Mon 28 Dec',1,1],['Tue 29 Dec',1,1],['Wed 30 Dec',0,1]],peak:'2 of 6 off on 28 Dec if approved'},
  ],
  // Karim's view (Figma D1)
  team: [
    {name:'Nour Hassan',title:'Senior Frontend Engineer',level:'L4 · Senior',status:'Active'},
    {name:'Ahmed Samir',title:'Backend Engineer',level:'L3 · Engineer II',status:'On vacation',off:'Back 14 Dec'},
    {name:'Daniel Weber',title:'DevOps Engineer',level:'L3 · Engineer II',status:'Active',off:'22 Dec'},
    {name:'Mariam Fathy',title:'QA Engineer',level:'L2 · Engineer',status:'Active'},
    {name:'Salma Nabil',title:'Frontend Engineer',level:'L2 · Engineer',status:'Active',off:'—'},
    {name:'Mostafa Hamdy',title:'Mobile Engineer',level:'L4 · Senior',status:'On leave',off:'28 Dec – 3 Jan'},
    {name:'Hossam Adel',title:'Backend Engineer',level:'L3 · Engineer II',status:'Active',off:'—'},
    {name:'Yara Mostafa',title:'Frontend Engineer',level:'L2 · Engineer',status:'Active',off:'—'},
    {name:'Karim Mansour',title:'Engineering Team Lead',level:'L5 · Staff',status:'Active',off:'22 Dec'},
  ],
  mariam: {state:'needs', note:''}, // needs → sent
  total: 186, pendingTotal: 12,
  view: {name:'dashboard'}, q:'', fDept:'All', fStatus:'All', lq:'', fLevel:'All', fOff:'All', leadAll:false, page:1, undo:null,
  range:[new Date(2026,11,10), new Date(2026,11,12)], leadDate:new Date(2026,11,10), unread:10,
};
/* the other 178 employees: deterministic fake data so search, filters and pages work on all 186 */
(function fillDirectory(){
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647; const pick = a => a[Math.floor(rnd() * a.length)];
  const F = ['Ahmed','Mohamed','Youssef','Omar','Karim','Mostafa','Hassan','Ali','Tarek','Khaled','Amr','Hossam','Sherif','Ziad','Adham','Bassel','Fady','Mina','Nader','Ramy','Salma','Mona','Nada','Heba','Dina','Reem','Farah','Habiba','Nourhan','Aya','Lina','Malak','Rana','Sara','Yara','Engy','Marwa','Shereen','Hagar','Jana'];
  const L = ['Adel','Saeed','Fouad','Mahmoud','Ibrahim','Nabil','Samir','Hamdy','Gamal','Lotfy','Ezzat','Zaki','Shawky','Hegazy','Ragab','Fathy','Sabry','Kamel','Ashraf','Wagdy','Hosny','Naguib','Abdelaziz','Salem','Morsy','Aziz','Tawfik','Rashad','Halim','Mansour'];
  const T = {Engineering:['Backend Engineer','Frontend Engineer','Mobile Engineer','QA Engineer','DevOps Engineer','Data Engineer','Engineering Manager'],Operations:['Operations Specialist','Logistics Coordinator','Operations Analyst','Facilities Lead'],Sales:['Sales Executive','Account Manager','Sales Lead','Business Developer'],Marketing:['Content Writer','Growth Marketer','Brand Designer','Marketing Lead'],'Product & Design':['Product Designer','Product Manager','UX Researcher'],'Customer Support':['Support Agent','Support Lead','Onboarding Specialist'],'HR & Finance':['Accountant','HR Specialist','Recruiter','Payroll Officer']};
  const PLAN = [['Engineering',69,2],['Operations',39,1],['Sales',26,0],['Marketing',20,1],['Product & Design',8,0],['Customer Support',9,1],['HR & Finance',7,0]]; // dept, count, on vacation today
  const M = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const used = new Set(state.employees.map(e => e.name)); let id = 200, decHires = 18;
  const LEAVE = {Operations:5, Marketing:4, 'Customer Support':3}; // 3 more on leave → 4 in total with Laila
  const rows = [];
  for (const [dept, n, vac] of PLAN) for (let i = 0; i < n; i++) {
    let name; do { name = pick(F) + ' ' + pick(L); } while (used.has(name)); used.add(name);
    const year = decHires > 0 && rnd() < .14 ? 2026 : 2017 + Math.floor(rnd() * 9);
    const dec = year === 2026 && decHires-- > 0;
    const start = dec ? `${1 + Math.floor(rnd() * 9)} Dec 2026` : `${1 + Math.floor(rnd() * 27)} ${pick(M)} ${year}`;
    const status = i < vac ? 'On vacation' : LEAVE[dept] === i ? 'On leave' : 'Active';
    const title = pick(T[dept]); const lv = Math.min(5, Math.max(0, 2026 - year > 6 ? 3 + Math.floor(rnd()*2) : Math.floor(rnd() * 3) + 1));
    const handle = name.toLowerCase().replace(/ /g, '.');
    rows.push(emp({id:`EMP-0${id++}`, name, email:`${handle}@orbitsystems.com`, title, dept, status, start, level:LEVELS[lv], manager: dept==='Engineering' ? 'Karim Mansour' : dept==='Sales' ? 'Laila Mahmoud' : 'Mostafa Kamel',
      phone:`+20 1${Math.floor(rnd()*3)} ${100+Math.floor(rnd()*899)} ${1000+Math.floor(rnd()*8999)}`, tags: dec ? ['New'] : [],
      vac:{used:Math.floor(rnd()*12), booked:0, upcoming:[], past:[]}, career:[{t:`${title} (${LEVELS[lv].split(' · ')[0]})`, d:`${start} · Current`, k:'Joined', st:'now'}]}));
  }
  rows.sort((a, b) => a.name.localeCompare(b.name));
  state.employees.push(...rows);
})();
const PER_PAGE = 8;
const DAYS = [['Thu','10'],['Fri','11'],['Mon','14'],['Tue','15'],['Wed','16'],['Thu','17'],['Fri','18'],['Mon','21'],['Tue','22'],['Wed','23'],['Thu','24']];
const daysOf = w => /Today/.test(w) ? 0 : /Tomorrow/.test(w) ? 1 : +((w.match(/(\d+) days?/) || [])[1] || 99);
const urg = w => { const d = daysOf(w); return d <= 2 ? 'u-now' : d <= 14 ? 'u-soon' : 'u-later'; };
const byId = id => state.employees.find(e => e.id === id);
const nour = () => byId('EMP-0142');
const nourReq = () => state.requests.find(r => r.id === 'r2');
const nourApproved = () => nour().vac.upcoming.some(v => v.d === '21–23');
const rem = e => 21 - e.vac.used - e.vac.booked;

/* ---------- icons ---------- */
const GALLERY = `<svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 22H15C20 22 22 20 22 15V9C22 4 20 2 15 2H9C4 2 2 4 2 9V15C2 20 4 22 9 22Z" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/><path opacity=".4" d="M11 8a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z" stroke="currentColor" stroke-width="1.5"/><path opacity=".4" d="M2.67 18.95 7.6 15.64c.79-.53 1.93-.47 2.64.14l.33.29c.78.67 2.04.67 2.82 0l4.16-3.57c.78-.67 2.04-.67 2.82 0L22 13.9" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const I = {
  plus:'<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 3v12M3 9h12"/></svg>',
  arrow:'<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 3l5 5-5 5"/></svg>',
  close:'<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l10 10M16 6 6 16"/></svg>',
  check:'<svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 7.5 6 10l5-6"/></svg>',
  warn:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke="#B42318" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  warnAmber:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" stroke="#B54708" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  yes:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M6 12.5l4 4L18 8.5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  no:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
  wait:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="13" r="7" stroke="currentColor" stroke-width="2"/><path d="M12 10v3.5M10 3h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
};
const statusChip = s => `<span class="chip ${({'Active':'active','On vacation':'vacation','On leave':'leave','Pending':'pending','Approved':'approved','Rejected':'rejected'})[s]}">${s}</span>`;

/* ---------- people (header + role switch) ---------- */
const ME = {
  hr:{name:'Sara Ibrahim',role:'HR Manager'},
  lead:{name:'Karim Mansour',role:'Team Lead · Engineering'},
};
function renderMe(){
  const m = ME[state.role];
  $('#meBtn').innerHTML = `${av(m.name)}<span class="me-t"><b>${m.name}</b><span>${m.role}</span></span><svg class="me-c" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#737373" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M19.92 8.95 13.4 15.47a1.98 1.98 0 0 1-2.8 0L4.08 8.95"/></svg>`;
  $('#meBtn').setAttribute('aria-label', `Account: ${m.name}, ${m.role}. Switch view`);
  $('#meMenu').innerHTML = `<span class="over">View the demo as</span>` + Object.entries(ME).map(([k,p]) =>
    `<button role="menuitemradio" aria-checked="${k===state.role}" data-act="role" data-role="${k}">${av(p.name)}<span><b>${p.name}</b><small>${p.role}</small></span></button>`).join('');
}

/* ---------- navigation (Figma "Sidebar") ---------- */
const SIDE = [
  ['General',[['dashboard','Dashboard'],['employees','Employees'],['timeoff','Time Off'],['attendance','Attendance']]],
  ['Organization',[['departments','Departments'],['recruitment','Recruitment',1],['onboarding','Onboarding'],['performance','Performance',1]]],
  ['Insights',[['reports','Reports'],['payroll','Payroll',1]]],
  ['System',[['settings','Settings']]],
];
function activeNav(){ const v = state.view.name; return v === 'dashboard' ? 'dashboard' : 'employees'; }
function renderNav(){
  const cur = activeNav();
  $('#sideNav').innerHTML = SIDE.map(([h, items]) => `<h6>${h}</h6><nav class="nav" aria-label="${h}">${items.map(([k,l,soon]) =>
    soon ? `<button class="soon" aria-disabled="true" title="Out of scope for this task">${FI.side[k]}<span class="lbl">${l}</span><span class="soon-tag">Soon</span></button>`
         : `<button class="${k===cur?'on':''}" data-nav="${k}" ${k===cur?'aria-current="page"':''}>${FI.side[k]}<span class="lbl">${l}</span></button>`).join('')}</nav>`).join('');
}
function go(view){ state.view = view; render(); window.scrollTo({top:0}); $('#app').focus({preventScroll:true}); }

/* ---------- shared pieces ---------- */
function recCard(r){
  const by = r.rec.by;
  const body = r.rec.s === 'yes'
    ? `<b>Recommended by ${by}</b><span class="rq">“${esc(r.rec.note)}”</span><span class="small muted">${r.rec.date} · For information only — you make the final decision.</span>`
    : r.rec.s === 'no'
    ? `<b>Not recommended by ${by}</b><span class="rq">“${esc(r.rec.note)}”</span><span class="small muted">${r.rec.date} · For information only — you make the final decision.</span>`
    : `<b>Awaiting review from ${by}</b><span class="rq">Requested ${r.requested} · ${first(by)} hasn’t added a recommendation yet</span><span class="small muted">Not required — you can approve or reject now.</span>`;
  return `<div class="rec ${r.rec.s}"><span class="rec-ic">${I[r.rec.s]}</span><span class="lbl">Team Lead Recommendation</span>${body}</div>`;
}
const W = v => `${v / 21 * 100}%`;

/* ---------- HR dashboard (Figma A1, A4, T1, M1) ---------- */
function filtered(){
  const q = state.q.trim().toLowerCase();
  return state.employees.filter(e =>
    (!q || [e.name, e.title, e.id, e.email].some(v => v.toLowerCase().includes(q))) &&
    (state.fDept === 'All' || e.dept === state.fDept) &&
    (state.fStatus === 'All' || e.status === state.fStatus));
}
function reqRow(r){
  const e = byId(r.emp);
  return `<div class="req">
    <button class="req-main" data-act="review" data-id="${r.id}" aria-label="Review ${esc(e.name)}’s request, ${r.type} leave ${r.dates}">
      ${av(e.name)}
      <span class="who"><b>${esc(e.name)} · ${e.dept}</b><span>${r.type} · ${r.dates} · ${plural(r.days,'day')}</span></span>
      <span class="when"><span class="tag ${urg(r.when)}">${r.when}</span></span>
    </button>
    <span class="req-acts">
      <button class="qa ok" data-act="approve" data-id="${r.id}" aria-label="Approve ${esc(e.name)}’s request" title="Approve"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
      <button class="qa no" data-act="rejectStart" data-id="${r.id}" aria-label="Reject ${esc(e.name)}’s request" title="Reject"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5l7 7M11.5 4.5l-7 7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
    </span></div>`;
}
function analytics(){
  const tmax = state.total;
  const bmax = Math.max(...TIMEOFF.map(t => t[1]));
  return `<section class="analytics" aria-label="People analytics">
    <div class="an-head"><h2>People Analytics</h2><span class="tag n">Potential Enhancements · beyond the assignment</span></div>
    <div class="charts">
      <div class="card chart c-ten"><h2 class="t">Employee tenure</h2><span class="cs">Length of service · ${tmax} employees</span>
        <div class="ten">${TENURE.map(([l,v]) => `<div class="ten-r"><div class="row"><span>${l}</span><b>${v} · ${Math.round(v/186*100)}%</b></div><div class="track"><i style="width:${(v/65*100).toFixed(1)}%"></i></div></div>`).join('')}</div></div>
      <div class="card chart"><h2 class="t">Headcount trend</h2><span class="cs">Monthly employees · Jul–Dec 2026</span>
        <div class="line" id="hcLine" role="img" aria-label="Headcount grew from 149 in July to 186 in December"></div>
        <span class="cfoot">+12 vs. Nov (174 → 186) · +37 since Jul</span></div>
      <div class="card chart"><h2 class="t">Upcoming time off</h2><span class="cs">Approved absences · Next 4 weeks</span>
        <div class="col" style="gap:8px;flex:1;justify-content:flex-end">
          <div class="bars" role="img" aria-label="People off per week: ${TIMEOFF.map(t=>t[0]+' '+t[1]).join(', ')}">${TIMEOFF.map(([l,v]) => `<div class="${v===bmax?'hi':''}"><b>${v}</b><i style="height:${(v/bmax*82).toFixed(0)}%"></i></div>`).join('')}</div>
          <div class="bar-x">${TIMEOFF.map(([l]) => `<span>${l}</span>`).join('')}</div>
        </div>
        <span class="small muted">Approved only · pending requests are excluded until Sara decides.</span></div>
    </div></section>`;
}
function viewDashboard(){
  const list = filtered();
  const filtersOn = state.q || state.fDept !== 'All' || state.fStatus !== 'All';
  const reqs = [...state.requests].sort((a,b) => daysOf(a.when) - daysOf(b.when));
  const kpi = (cls, t, n, s, extra = '') => `<div class="kpi ${cls}"><span class="kt">${t}</span><div class="kb"><div class="nrow"><span class="n">${n}</span>${extra}</div><span class="ks">${s}</span></div></div>`;
  const off = `<div class="offstack" aria-label="Off today: Ahmed Usama, Daniel Weber, Sara Kamal, Mona Rashad and 3 more"><img src="assets/people/ahmed.jpg" alt=""><span>DW</span><span>SK</span><span class="d-av">MR</span><span class="more">+3</span></div>`;
  const net = state.total - 174;
  const chipF = (k, label) => `<span class="tag">${label}<button type="button" data-act="clearOne" data-k="${k}" aria-label="Remove ${label} filter" style="display:inline-flex">${I.close.replace(/22/g,'12')}</button></span>`;
  return `
  <div class="dash fade">
    <div class="head">
      <div class="hello"><h1>Good morning <em>Sara!</em></h1><p>${state.pendingTotal} time-off requests need your review · ${TODAY}</p></div>
      <div class="head-actions">
        <button class="date-btn" data-act="range" aria-haspopup="dialog">${FI.cal}<span>${fmt(state.range[0])}${state.range[1]&&+state.range[1]!==+state.range[0]?` <em>To ${fmt(state.range[1])}</em>`:''}</span>${FI.circDown}</button>
        <button class="btn primary add" data-act="add">Add employee</button>
      </div>
    </div>
    <section class="kpis" aria-label="Summary">
      ${kpi('hero','Total employees',state.total,`+${net} net vs. November`)}
      ${kpi('plain','On vacation today',7,'Annual leave · 4% of employees',off)}
      ${kpi('plain','New this month',19 + (state.total - 186),'Joined so far in December')}
      ${kpi('plain','Open positions',28,'Sales 12 · Engineering 5 · Other 11')}
    </section>
    <section class="two">
      <div class="card"><div class="dhead"><h2>Pending requests <span class="brand">(${state.pendingTotal})</span></h2><button class="see" data-act="allReqs">See all requests</button></div>
        <div class="reqs">${reqs.length ? reqs.slice(0,4).map(reqRow).join('') : `<p class="muted" style="padding:24px 8px">All caught up — no requests waiting.</p>`}</div></div>
      <div class="card"><div class="dhead"><h2>Employees by department</h2><span class="meta">${state.total} people · 7 departments</span></div>
        <div class="alert" role="note">${I.warn}<p>Sales is understaffed: 12 open roles on a team of 28, equal to 43% of the team. 1 person is out today.</p></div>
        <div class="dt" role="table" aria-label="Employees by department">
          <div class="dt-r dt-h" role="row"><span role="columnheader">Department</span><span role="columnheader">Headcount</span><span role="columnheader">Out today</span><span role="columnheader">Open</span><span role="columnheader">Open %</span></div>
          ${DEPTS.map(([d,v,o,op],i) => { const g = Math.round(op/v*100), hi = g >= 25; return `<div class="dt-r${hi?' hi':''}" role="row"><span class="dn" role="cell">${d}</span><span class="dhc" role="cell"><span class="btrack"><span class="fill ${i?'':'first'}" style="width:${(v/72*100).toFixed(1)}%"></span></span><b>${v}</b></span><span class="dc" role="cell">${o}</span><span class="dc" role="cell">${op}</span><span class="dc" role="cell"><span class="pct">${g}%</span></span><span class="dm" aria-hidden="true">${o} out today · ${op} open · <em>${g}% open</em></span></div>`; }).join('')}
        </div></div>
    </section>
    ${analytics()}
    <section class="card table-card" aria-label="Employee directory">
      <div class="toolbar">
        <h2>Employees <span class="brand">(${filtersOn ? `${list.length} of ${state.total}` : state.total})</span></h2>
        <label class="pill-in"><input id="q" value="${esc(state.q)}" placeholder="Search by name, job title or ID" aria-label="Search employees">${FI.search18}</label>
        <button class="filter fbtn" data-act="dd" data-k="fDept" aria-haspopup="listbox">Department: ${state.fDept}${FI.down18}</button>
        <button class="filter fbtn" data-act="dd" data-k="fStatus" aria-haspopup="listbox">Status: ${state.fStatus}${FI.down18}</button>
      </div>
      ${state.fDept!=='All'||state.fStatus!=='All' ? `<div class="fchips">Filtered by ${state.fDept!=='All'?chipF('fDept','Department: '+state.fDept):''}${state.fStatus!=='All'?chipF('fStatus','Status: '+state.fStatus):''}<button class="clr" data-act="clear">Clear all</button></div>` : ''}
      ${list.length ? `
      <table class="table"><colgroup><col class="c-emp"><col class="c-title"><col class="c-dept"><col class="c-st"><col class="c-start"><col class="c-more"></colgroup>
        <thead><tr><th>Employee</th><th class="h-title">Job title</th><th>Department</th><th>Status</th><th class="h-start">Start date</th><th><span class="sr">Actions</span></th></tr></thead><tbody>
        ${pageOf(list).map(e => `<tr class="click" data-act="profile" data-id="${e.id}" tabindex="0" aria-label="Open ${esc(e.name)}’s profile"><td class="c1"><div class="emp">${av(e.name)}<div class="nm"><b>${esc(e.name)}</b><span>${esc(e.email)}</span></div></div></td><td class="c2 h-title">${esc(e.title)}</td><td class="c3 m">${e.dept}</td><td class="c4">${statusChip(e.status)}</td><td class="c5 m h-start">${e.start}</td><td class="c6 mo">${FI.more}</td></tr>`).join('')}
      </tbody></table>
      ${pager(list)}`
      : `<div class="empty"><img src="assets/empty-search.png" alt=""><h3 class="h3">No employees match${state.q?` “${esc(state.q)}”`:' these filters'}</h3><p class="muted">Check the spelling, or clear the filters to see everyone.</p><div class="row wrap" style="justify-content:center;margin-top:8px"><button class="btn secondary md" data-act="clear">Clear filters</button><button class="btn tertiary md" data-act="add">${I.plus} Add employee</button></div></div>`}
    </section>
  </div>`;
}

function drawLine(){
  const el = $('#hcLine'); if (!el) return;
  const w = Math.max(240, el.clientWidth), h = 170, L = 34, R = w - 14, T = 22, B = 130;
  const X = i => L + i * ((R - L) / 5), Y = v => B - (v - 140) / 50 * (B - T);
  const pts = HEADCOUNT.map(([,v],i) => [X(i), Y(v)]);
  const path = pts.map((p,i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = path + ` L${pts[5][0].toFixed(1)} ${B} L${pts[0][0].toFixed(1)} ${B} Z`;
  el.innerHTML = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">
    <defs><linearGradient id="hcg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#D95414" stop-opacity=".22"/><stop offset="1" stop-color="#D95414" stop-opacity="0"/></linearGradient></defs>
    ${[140,160,180].map(v => `<line x1="${L}" x2="${R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#F0F0F0"/><text x="${L-8}" y="${Y(v)+4}" font-size="11" fill="#737373" text-anchor="end">${v}</text>`).join('')}
    <path d="${area}" fill="url(#hcg)"/><path d="${path}" fill="none" stroke="#D95414" stroke-width="2.2" stroke-linejoin="round"/>
    ${pts.map((p,i) => `<circle cx="${p[0]}" cy="${p[1]}" r="${i===5?4.5:3.5}" fill="${i===5?'#D95414':'#fff'}" stroke="#D95414" stroke-width="2"/><text x="${p[0]}" y="${p[1]-10}" font-size="11" font-weight="${i===5?700:500}" fill="${i===5?'#D95414':'#525252'}" text-anchor="middle">${HEADCOUNT[i][1]}</text><text x="${p[0]}" y="${h-14}" font-size="11" fill="#737373" text-anchor="middle">${HEADCOUNT[i][0]}</text>`).join('')}
  </svg>`;
}
let rz; window.addEventListener('resize', () => { cancelAnimationFrame(rz); rz = requestAnimationFrame(drawLine); });

function pageOf(list){ const pages = Math.max(1, Math.ceil(list.length / PER_PAGE)); if (state.page > pages) state.page = pages; return list.slice((state.page - 1) * PER_PAGE, state.page * PER_PAGE); }
function pager(list){
  const pages = Math.ceil(list.length / PER_PAGE), p = state.page;
  const a = (p - 1) * PER_PAGE + 1, b = Math.min(list.length, p * PER_PAGE);
  let nums = [1, p - 1, p, p + 1, pages].filter(n => n >= 1 && n <= pages); if (p <= 3) nums.push(2, 3); if (p >= pages - 2) nums.push(pages - 1, pages - 2);
  nums = [...new Set(nums)].filter(n => n >= 1 && n <= pages).sort((x, y) => x - y);
  let html = '', last = 0; for (const n of nums){ if (n - last > 1) html += `<span class="gapdots" aria-hidden="true">…</span>`; html += `<button class="${n===p?'on':''}" data-act="page" data-p="${n}" ${n===p?'aria-current="page"':''} aria-label="Page ${n}">${n}</button>`; last = n; }
  return `<div class="foot"><span>Showing ${a}–${b} of ${list.length} employees</span>${pages > 1 ? `<div class="pager" aria-label="Pages"><button data-act="page" data-p="${p-1}" ${p===1?'disabled':''} aria-label="Previous page">${FI.prev}</button>${html}<button data-act="page" data-p="${p+1}" ${p===pages?'disabled':''} aria-label="Next page">${FI.next}</button></div>` : ''}</div>`;
}

/* ---------- popovers: date pickers, filters, notifications (Figma "Overlays & Popups") ---------- */
const fmt = d => d.toLocaleDateString('en-GB', {day:'numeric', month:'short', year:'numeric'});
const parseD = s => { const d = new Date(s + ' 12:00'); return isNaN(d) ? null : d; };
const sameD = (a, b) => a && b && a.toDateString() === b.toDateString();
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const PK = {}; // picker state
const isPhone = () => matchMedia('(max-width:640px)').matches;
function openPop(anchor, html, {align='right', label='Dialog', sheet=true} = {}){
  const p = $('#pop'); p.innerHTML = html; p.setAttribute('aria-label', label);
  p.className = 'pop show' + (isPhone() && sheet ? ' sheet' : '');
  if (isPhone() && sheet){ p.style.cssText = ''; $('#scrim').classList.add('show','light'); }
  else {
    const r = anchor.getBoundingClientRect(); const w = p.offsetWidth, h = p.offsetHeight;
    let x = align === 'right' ? r.right - w : r.left; x = Math.max(12, Math.min(x, innerWidth - w - 12));
    let y = r.bottom + 8; if (y + h > innerHeight - 12) y = Math.max(12, r.top - h - 8);
    p.style.cssText = `left:${x}px;top:${y}px`;
  }
  PK.anchor = anchor; setTimeout(() => p.querySelector('[data-focus]')?.focus(), 30);
}
function closePop(){ const p = $('#pop'); if (!p.classList.contains('show')) return; p.className = 'pop'; $('#scrim').classList.remove('light'); if (!$('#drawer').classList.contains('show') && !$('#dialog').classList.contains('show') && !$('.side').classList.contains('open')) $('#scrim').classList.remove('show'); PK.anchor?.focus?.(); }
function calHTML(){
  const {y, m, mode, a, b} = PK; const first = new Date(y, m, 1); const lead = (first.getDay() + 6) % 7; const days = new Date(y, m + 1, 0).getDate();
  const years = []; for (let i = 1950; i <= 2030; i++) years.push(i);
  let cells = ''; for (let i = 0; i < lead; i++) cells += '<span></span>';
  for (let d = 1; d <= days; d++){ const dt = new Date(y, m, d); const sel = sameD(dt, a) || sameD(dt, b); const inr = mode==='range' && a && b && dt > a && dt < b;
    cells += `<button class="${sel?'sel':''} ${inr?'inr':''} ${sameD(dt,new Date(2026,11,10))?'today':''}" data-act="pickDay" data-d="${d}" aria-label="${fmt(dt)}" ${sel?'aria-pressed="true"':''}>${d}</button>`; }
  const summary = mode==='range' ? (a ? `${a.getDate()}${b && !sameD(a,b) ? ' – ' + fmt(b) : ' ' + fmt(a).slice(String(a.getDate()).length + 1)}` : 'Pick a start date') : (a ? a.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}) : 'Pick a date');
  return `<div class="cal-head"><div class="cal-title"><select id="calM" aria-label="Month">${MONTHS.map((n,i)=>`<option value="${i}" ${i===m?'selected':''}>${n}</option>`).join('')}</select><select id="calY" aria-label="Year">${years.map(v=>`<option ${v===y?'selected':''}>${v}</option>`).join('')}</select></div>
    <div class="row" style="gap:4px"><button class="cal-nav" data-act="calNav" data-dir="-1" aria-label="Previous month">‹</button><button class="cal-nav" data-act="calNav" data-dir="1" aria-label="Next month">›</button></div></div>
    <div class="cal-grid">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(d=>`<span class="dow">${d}</span>`).join('')}${cells}</div>
    <div class="cal-foot"><span class="small" style="color:var(--ink-3)">${summary}</span><span class="grow"></span><button class="btn secondary md" data-act="popClose">Cancel</button><button class="btn primary md" data-act="pickApply" ${a?'':'disabled'}>Apply</button></div>`;
}
function openCal(anchor, opts){ Object.assign(PK, opts); const base = PK.a || new Date(2026, 11, 10); PK.y = base.getFullYear(); PK.m = base.getMonth(); openPop(anchor, `<div class="cal" role="dialog" aria-label="${PK.mode==='range'?'Choose a date range':'Choose a date'}">${calHTML()}</div>`, {align: opts.align || 'right', label:'Date picker'}); }
function refreshCal(){ const c = $('#pop .cal'); if (c) c.innerHTML = calHTML(); }
function pickDay(d){
  const dt = new Date(PK.y, PK.m, d);
  if (PK.mode === 'range'){ if (!PK.a || PK.b){ PK.a = dt; PK.b = null; } else if (dt < PK.a){ PK.b = PK.a; PK.a = dt; } else PK.b = dt; }
  else PK.a = dt;
  refreshCal();
}
function applyPick(){
  if (PK.mode === 'range'){ state.range = [PK.a, PK.b || PK.a]; closePop(); render(); toast('Date range updated', `Showing ${fmt(state.range[0])}${sameD(state.range[0],state.range[1])?'':' to '+fmt(state.range[1])}.`); return; }
  if (PK.target === 'lead'){ state.leadDate = PK.a; closePop(); render(); return; }
  const inp = $('#f_' + PK.target); if (inp){ inp.value = fmt(PK.a); closePop(); inp.dispatchEvent(new Event('input', {bubbles:true})); $('#f_' + PK.target)?.focus(); }
}
const DD = {
  fDept:{title:'Department', all:'All departments', opts:ALL_DEPTS, field:'dept'},
  fStatus:{title:'Status', all:'All statuses', opts:['Active','On vacation','On leave'], field:'status', dots:{'Active':'var(--green)','On vacation':'var(--blue)','On leave':'var(--amber)'}},
  fLevel:{title:'Level', all:'All levels', opts:['L2 · Engineer','L3 · Engineer II','L4 · Senior','L5 · Staff'], field:'level', team:true},
  fOff:{title:'Time off', all:'Everyone', opts:['At work','On vacation','On leave'], field:'offState', team:true, dots:{'At work':'var(--green)','On vacation':'var(--blue)','On leave':'var(--amber)'}},
};
const teamRow = t => ({...t, offState: t.status==='Active' ? 'At work' : t.status});
function ddHTML(k){
  const d = DD[k]; const cur = state[k];
  const row = (v, label, n) => `<button class="dd-opt ${cur===v?'on':''}" role="option" aria-selected="${cur===v}" data-act="ddPick" data-k="${k}" data-v="${v}" ${cur===v?'data-focus':''}>${d.dots&&d.dots[v]?`<i class="dot" style="background:${d.dots[v]}"></i>`:''}<span class="grow">${label}</span><span class="dd-n">${n}</span><svg class="dd-ck" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5l3 3 6-7" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`;
  const list = d.team ? state.team.map(teamRow) : state.employees;
  return `<div class="dd dd-${k}" role="listbox" aria-label="${d.title}"><span class="dd-title">${d.title}</span>${row('All', d.all, list.length)}${d.opts.map(v => row(v, v, list.filter(e => e[d.field] === v).length)).join('')}</div>`;
}
const NOTIFS = [
  {who:'Nour Hassan', rest:' requested annual leave · 21–23 Dec', meta:'Karim: Not recommended · 2h ago', req:'r2'},
  {who:'Hana Fawzy', rest:' requested sick leave · 11 Dec', meta:'Starts tomorrow · 4h ago', req:'r1'},
  {who:'Laila Mahmoud', rest:' recommended Ahmed Usama’s leave', meta:'21–23 Dec · Yesterday', req:'r4', av:'Ahmed Usama'},
  {who:'Omar Farouk', rest:' requested annual leave · 28–31 Dec', meta:'Awaiting Laila’s review · 5 Dec', req:'r3'},
  {who:'Mariam Fathy', rest:' joined Engineering as QA Engineer', meta:'New employee · 1 Dec', emp:'EMP-0139', read:true},
];
function notifHTML(){
  const unread = state.unread;
  return `<div class="notifs" role="dialog" aria-label="Notifications"><div class="row between"><div class="col" style="gap:2px"><h2 class="h4" style="font-size:18px">Notifications</h2><span class="small muted">${unread ? unread + ' unread' : 'All caught up'}</span></div>${unread?'<button class="see" data-act="markRead" style="font-size:13px">Mark all as read</button>':''}</div>
    <div class="nlist">${NOTIFS.map((n,i) => { const un = unread && !n.read; const live = !n.req || state.requests.some(r => r.id === n.req);
      return `<button class="nitem ${un?'un':''}" data-act="notif" data-i="${i}" ${live?'':'disabled'}>${av(n.av||n.who)}<span class="grow col" style="gap:2px"><span><b>${n.who}</b>${n.rest}</span><span class="small muted">${live?n.meta:'Decided · no action needed'}</span></span>${un?'<i class="ndot" aria-label="Unread"></i>':''}</button>`; }).join('')}</div>
    <button class="btn secondary" data-act="notifAll" data-focus>See all requests</button></div>`;
}
function openUpload(){
  $('#dialog').innerHTML = `<h2 class="h3" id="dlgTitle">Upload photo</h2>
    <label class="drop" id="dropZone" tabindex="0"><span class="drop-ic">+</span><b>Drag a photo here, or choose one from your device</b><span class="small muted">JPG or PNG. A square photo looks best.</span></label>
    <div class="row" style="justify-content:flex-end;margin-top:4px"><button class="btn secondary md" data-act="keep">Cancel</button><button class="btn primary md" data-act="choosePhoto">Choose photo</button></div>`;
  showLayer('#dialog');
  const z = $('#dropZone');
  z.onclick = () => $('#photoInput').click(); z.onkeydown = e => { if (e.key==='Enter'||e.key===' '){ e.preventDefault(); $('#photoInput').click(); } };
  z.ondragover = e => { e.preventDefault(); z.classList.add('over'); }; z.ondragleave = () => z.classList.remove('over');
  z.ondrop = e => { e.preventDefault(); z.classList.remove('over'); const f = e.dataTransfer.files[0]; if (f) readPhoto(f); };
}
function readPhoto(f){
  if (state.view.name !== 'form') return;
  if (!/image\/(png|jpe?g)/.test(f.type)) return toast('Photo not added','Choose a JPG or PNG file.');
  if (f.size > 5 * 1024 * 1024) return toast('Photo too large','Choose a JPG or PNG up to 5 MB.');
  const rd = new FileReader(); rd.onload = () => { state.view.values.photo = rd.result; state.view.dirty = true; const p = $('#phPrev'); if (p) { p.innerHTML = `<img src="${rd.result}" alt="">`; p.parentElement.classList.add('has'); } closeLayers(); const ind = $('.factions .note'); if (ind) ind.innerHTML = '<span class="row small muted" style="gap:6px"><i class="dot" style="background:var(--amber)"></i>Unsaved changes</span>'; }; rd.readAsDataURL(f);
}

/* ---------- review drawer (Figma A2, A2b, A2c, A3 · M2, M3) ---------- */
function openReview(id, mode = 'review'){
  const r = state.requests.find(x => x.id === id); if (!r) return;
  const e = byId(r.emp); const left = rem(e); const f = first(e.name);
  const capCards = r.cap.map(([day, a, p]) => `<div class="${a + p === Math.max(...r.cap.map(c => c[1] + c[2])) && a ? 'hi' : ''}"><b>${day}</b><div class="dots" aria-label="${a} off, ${p} in this request">${Array.from({length:r.size>9?9:r.size},(_,i)=>`<i class="${i<a?'a':i<a+p?'p':''}"></i>`).join('')}</div></div>`).join('');
  $('#drawer').innerHTML = `
    <header><h2 class="h3" id="drawerTitle">${mode==='reject'?'Reject':'Review'} time-off request</h2><button class="icon-btn" data-act="closeDrawer" aria-label="Close">${I.close}</button></header>
    <div class="body">
      <div class="row">${av(e.name)}<div class="grow col" style="gap:0"><b style="font-size:16px">${esc(e.name)}</b><span class="muted">${esc(e.title)} · ${e.dept}</span></div>${statusChip('Pending')}</div>
      <dl class="box"><div class="kv"><dt>Dates</dt><dd>${r.dates} 2026 · ${plural(r.days,'working day')}</dd></div><div class="kv"><dt>Type</dt><dd>${r.type} leave</dd></div><div class="kv"><dt>Reason</dt><dd>“${esc(r.reason)}”</dd></div><div class="kv"><dt>Requested</dt><dd>${r.requested} 2026 by ${f}</dd></div>${r.covering?`<div class="kv"><dt>Covering</dt><dd>${r.covering}</dd></div>`:''}</dl>
      ${recCard(r)}
      ${mode==='reject' ? `
      <div class="col"><label for="reason"><b>Reason for ${f}</b> <span class="muted">(optional)</span></label><textarea class="ta" id="reason" placeholder="e.g. Two people are already off that day. Could you move it?">${r.rec.s==='no'?'Two people are already off on 22 Dec. Could you move it to 28–30 Dec? I’ll approve those dates.':''}</textarea><span class="small muted">${f} sees this with the decision. ${r.rec.by.split(' ')[0]} is copied.</span></div>` : `
      <div class="col" style="gap:8px"><span class="over">${r.type==='Sick'?'Sick leave':'Annual leave'} · 2026</span><div class="row wrap" style="align-items:baseline;gap:10px"><span class="h3" style="font-size:24px">${left} days</span><span class="brand" style="font-weight:600">→ ${left - r.days} days after approval</span></div>
        <div class="track"><i style="width:${W(e.vac.used)};background:var(--bar)"></i><i style="width:${W(e.vac.booked)};background:var(--brand-300)"></i><i style="width:${W(r.days)};background:var(--brand-100)"></i></div>
        <span class="small muted">${e.vac.used} used · ${e.vac.booked} booked · ${r.days} in this request — not deducted until you approve</span></div>
      <div class="col" style="gap:10px"><span class="over">${r.team} · ${r.size} people</span><b>${r.peak || `${r.cap[0][1]+1} of ${r.size} off on ${r.cap[0][0].slice(4)} if approved`}</b>
        <div class="cap">${capCards}</div>
        <div class="legend"><span><i class="dot" style="background:var(--ink-2)"></i>Approved time off</span><span><i class="dot" style="background:var(--brand-300)"></i>This request (pending)</span></div></div>`}
    </div>
    <footer>${mode==='reject'
      ? `<button class="btn tertiary md back" data-act="review" data-id="${r.id}">Back</button><span class="grow"></span><button class="btn danger md" data-act="reject" data-id="${r.id}">Reject request</button>`
      : `<button class="btn secondary md half" data-act="rejectStart" data-id="${r.id}">Reject</button><button class="btn primary md half" data-act="approve" data-id="${r.id}">Approve</button>`}</footer>`;
  showLayer('#drawer');
  setTimeout(() => (mode==='reject' ? $('#reason') : $('#drawer [data-act=approve]'))?.focus(), 320);
}
function openAllRequests(){
  const reqs = [...state.requests].sort((a,b) => daysOf(a.when) - daysOf(b.when));
  $('#drawer').innerHTML = `<header><h2 class="h3" id="drawerTitle">Pending requests <span class="brand">(${state.pendingTotal})</span></h2><button class="icon-btn" data-act="closeDrawer" aria-label="Close">${I.close}</button></header>
    <div class="body"><p class="small muted">Soonest first. ${reqs.length} of ${state.pendingTotal} requests are in this demo.</p><div class="list-req">${reqs.length ? reqs.map(reqRow).join('') : '<p class="muted">All caught up — no requests waiting.</p>'}</div></div>`;
  showLayer('#drawer');
}
let lastFocus = null;
function showLayer(sel){ lastFocus = lastFocus || document.activeElement; $('#scrim').classList.add('show'); $(sel).classList.add('show'); }
function closeLayers(){ $('#scrim').classList.remove('show'); $('.side').classList.remove('open'); $('#menuBtn').setAttribute('aria-expanded','false'); $('#drawer').classList.remove('show'); $('#dialog').classList.remove('show'); lastFocus?.focus?.(); lastFocus = null; }

function decide(id, approved, reason, stay){
  const i = state.requests.findIndex(x => x.id === id); const r = state.requests[i]; const e = byId(r.emp);
  const snapshot = JSON.stringify({requests:state.requests, emp:e, pending:state.pendingTotal});
  state.requests.splice(i, 1); state.pendingTotal--;
  if (approved){ e.vac.booked += r.days; e.vac.upcoming.push({d:r.d,m:r.m,t:`${r.type} leave · ${plural(r.days,'day')}`,s:`“${r.reason}” · Approved by Sara just now`,st:'Approved',hl:true}); }
  else { e.vac.past.unshift({d:r.d,m:r.m,t:`${r.type} leave · ${plural(r.days,'day')}`,s:reason?`Rejected by Sara just now · Reason: “${reason}”`:'Rejected by Sara just now · no reason given',st:'Rejected'}); }
  state.undo = () => { const s = JSON.parse(snapshot); state.requests = s.requests; Object.assign(e, s.emp); state.pendingTotal = s.pending; render(); toast('Decision undone','The request is pending again.'); };
  closeLayers();
  if (state.view.name === 'dashboard' && !stay) go({name:'profile', id:e.id, tab:'Vacations'}); else render();
  const f = first(e.name);
  toast(approved ? 'Vacation approved' : 'Request rejected',
    approved ? `${f} will be off ${r.dates}. Balance is now ${rem(e)} days. ${f} and ${first(r.rec.by)} are notified.`
             : `${f} is notified${reason?' with your reason':''}. The balance stays at ${rem(e)} days.`, 'Undo');
}

/* ---------- profile (Figma A5, A5b, A6, A7, B4, C2, E1) ---------- */
function teamMonth(e){
  if (e.id !== 'EMP-0142') return '';
  const ok = nourApproved();
  return `<section class="card o-team"><h2 class="t">Karim’s team · this month</h2><b style="font-size:16px">${ok?3:2} people off on 22 Dec</b><span class="small muted">${ok?'Daniel Weber, Karim Mansour and Nour Hassan.':'Daniel Weber and Karim Mansour. Nour would be the 3rd.'}</span></section>`;
}
function viewProfile(){
  const e = byId(state.view.id); const tab = state.view.tab || 'Vacations';
  const pend = state.requests.filter(r => r.emp === e.id);
  const left = rem(e); const later = e.startsLater;
  const head = `
    <nav class="crumb" aria-label="Breadcrumb"><button data-act="home">Employees</button>${I.arrow}<b>${esc(e.name)}</b></nav>
    <section class="card phead">
      <div class="top-row">${av(e.name,'lg')}
        <div class="grow col" style="gap:2px"><div class="name"><h1>${esc(e.name)}</h1>${later?'':statusChip(e.status)}${e.tags.map(t=>`<span class="tag ${/^(Promotion|Starts)/.test(t)?'':'n'}">${t}</span>`).join('')}</div><span class="muted" style="font-size:15px">${esc(e.title)} · ${e.dept}</span></div>
        <div class="act"><button class="btn secondary md" data-act="edit" data-id="${e.id}">Edit profile</button><span class="small muted">${e.updated || 'Last updated by Sara · 5 Dec'}</span></div></div>
      <div class="facts">${[['Department',e.dept],['Level',e.level],['Reports to',e.manager],['Start date',e.start],['Employee ID',e.id]].map(([k,v])=>`<div class="col" style="gap:4px"><span class="over">${k}</span><b>${esc(v)}</b></div>`).join('')}</div>
    </section>
    <div class="tabbar"><div class="tabs" role="tablist" aria-label="Profile sections">${['Overview','Vacations','Career path'].map(t=>`<button role="tab" aria-selected="${t===tab}" class="tab ${t===tab?'on':''}" data-act="tab" data-tab="${t}">${t}${t==='Vacations'&&pend.length?` <span class="cnt">${String(pend.length).padStart(2,'0')}</span>`:''}</button>`).join('')}</div>
      ${tab==='Vacations'?`<button class="btn tertiary md" data-act="toast" data-msg="Logging time off on behalf of an employee is a Potential Enhancement.">${I.plus} Log time off</button>`:''}</div>`;
  let body = '';
  if (tab === 'Vacations'){
    const vrow = v => `<div class="vrow ${v.hl?'hl':''}"><div class="date"><b>${v.d}</b><span>${v.m}</span></div><div class="grow col" style="gap:2px"><b>${v.t}</b><span class="small muted">${esc(v.s)}</span></div>${statusChip(v.st)}</div>`;
    const has = e.vac.upcoming.length || e.vac.past.length || pend.length;
    body = `<div class="cols vac"><div class="stack-s">
      ${pend.map(r => `<section class="card o-need"><div class="row between"><h2 class="t">Needs your decision</h2>${statusChip('Pending')}</div>
        <div class="row" style="gap:14px;align-items:flex-start"><div class="date"><b>${r.d}</b><span>${r.m}</span></div><div class="col" style="gap:2px"><b style="font-size:15px">${r.type} leave · ${plural(r.days,'day')}</b><span class="small muted">“${esc(r.reason)}” · Requested ${r.requested}${r.covering?` · Covering: ${r.covering}`:''}</span></div></div>
        ${recCard(r)}
        <div class="row wrap" style="align-items:stretch"><div class="box grow" style="min-width:180px"><span class="over">Balance</span><b>${left} → ${left-r.days} days after approval</b></div><div class="box grow" style="min-width:180px"><span class="over">Team capacity · ${r.team}</span><b>${r.peak||'—'}</b></div></div>
        <div class="row need-acts"><button class="btn secondary md" data-act="rejectStart" data-id="${r.id}">Reject</button><button class="btn primary md" data-act="approve" data-id="${r.id}">Approve</button></div></section>`).join('')}
      ${has ? `
      <section class="card o-up" style="gap:4px"><h2 class="t">Upcoming</h2>${e.vac.upcoming.length?e.vac.upcoming.map(vrow).join(''):'<p class="muted" style="padding:12px 0">Nothing booked.</p>'}</section>
      <section class="card o-past" style="gap:4px"><h2 class="t">Past</h2>${e.vac.past.length?e.vac.past.map(vrow).join(''):'<p class="muted" style="padding:12px 0">No past time off.</p>'}</section>`
      : `<section class="card o-up" style="min-height:320px"><div class="empty"><img src="assets/no-vacations.png" alt=""><h3 class="h3">No time-off requests yet</h3><p class="muted">Requests ${first(e.name)} submits will appear here for ${first(e.manager)}’s recommendation and your decision.</p></div></section>`}
    </div><div class="stack-s">
      <section class="card o-bal" style="gap:12px"><h2 class="t">Annual leave ${later?'2027':'2026'}</h2><span class="small muted" style="margin-top:-8px">21 days per year · company policy</span>
        <div class="row" style="align-items:baseline;gap:10px"><span style="font-size:56px;font-weight:700;line-height:1">${left}</span><span class="muted">days ${later?'available':'remaining'}</span></div>
        ${later ? '' : `<div class="track"><i style="width:${W(e.vac.used)};background:var(--bar)"></i><i style="width:${W(e.vac.booked)};background:var(--brand-200)"></i></div>`}
        ${[['Used',e.vac.used,'var(--brand)'],['Booked (approved, upcoming)',e.vac.booked,'var(--brand-200)'],...(later?[]:[['Remaining',left,'var(--line-2)']])].map(([k,v,c])=>`<div class="kvl"><span class="muted">${later?'':`<i class="dot" style="background:${c}"></i>`}${k}</span><b>${plural(v,'day')}</b></div>`).join('')}
        <span class="small muted">${pend.length?`Pending (${pend.reduce((a,r)=>a+r.days,0)} days) is not deducted until you approve.`:later?`Available from ${e.start} (start date).`:'No pending requests.'}</span></section>
      ${teamMonth(e)}
    </div></div>`;
  } else if (tab === 'Career path'){
    const lvl = LEVELS.indexOf(e.level); const sched = e.career.find(c => c.st === 'sched');
    const nxt = LEVELS[Math.min(lvl+1,5)];
    const steps = [['Design-system contribution accepted','Done'],['Mentor 2 engineers','1 of 2'],['Lead a cross-team project','In progress'],['Manager + skip-level recommendation','Not started']];
    body = `<div class="cols"><div class="stack-s">
      <section class="card"><div class="row between wrap"><h2 class="t">${e.dept==='Engineering'?'Engineering':e.dept} ladder</h2><span class="small muted">${e.id==='EMP-0142'?'2 yrs 11 mo at L4':''}</span></div>
        <div class="ladder">${LEVELS.map((l,i)=>`<div class="${i<lvl?'done':i===lvl?'now':(sched&&i===lvl+1)?'sched':''}"><b>${l.split(' · ')[0]}</b><span class="small">${l.split(' · ')[1]}</span></div>`).join('')}</div></section>
      <section class="card"><div class="row between"><h2 class="t">Timeline</h2><span class="small muted">Newest first</span></div>
        <div class="tl">${e.career.length?e.career.map(c=>`<div class="ev"><span class="pt ${c.st}"></span><div class="col" style="gap:4px"><div class="row wrap" style="gap:8px"><b style="font-size:15px">${c.t}</b><span class="tag ${c.st==='done'||c.k==='Joined'?'n':''}">${c.k}</span></div><span class="small muted">${c.d}</span>${c.n?`<span class="muted">${esc(c.n)}</span>`:''}</div></div>`).join(''):`<p class="muted">Joins as ${esc(e.title)} (${e.level}) on ${e.start}.</p>`}</div></section>
    </div><div class="stack-s">
      <section class="card"><span class="over">Next step</span><h2 class="h3" style="margin-top:-8px">${e.dept==='Engineering'?nxt.split(' · ')[1]+' Engineer':nxt.split(' · ')[1]} (${nxt.split(' · ')[0]})</h2>
        <span class="muted">${sched?'Promotion recorded · effective 1 Jul 2027':'1 of 4 done · earliest review Jul 2027'}</span>
        <div class="track"><i style="width:${sched?100:25}%;background:var(--bar)"></i></div>
        ${steps.map(([t,s])=>`<div class="check"><span class="ci ${s==='Done'?'done':''}">${s==='Done'?I.check.replace(/14/g,'12'):''}</span><span class="t">${t}</span><span class="tag ${s==='Done'?'g':'n'}">${s}</span></div>`).join('')}
        <span class="small muted">*Promotions can only be added through Edit (“Is this a promotion?”).</span></section>
    </div></div>`;
  } else {
    body = `<section class="card"><div class="row between"><h2 class="t">Contact</h2><span class="small muted">Used for HR notices</span></div>${[['Work email',e.email],['Phone',e.phone],['City',e.city],['Employment type',e.type]].map(([k,v])=>`<div class="kvl" style="padding:8px 0;border-top:1px solid var(--line)"><span class="muted">${k}</span><b style="text-align:right;overflow-wrap:anywhere">${esc(v)}</b></div>`).join('')}</section>`;
  }
  return `<div class="stack fade">${head}${body}</div>`;
}

/* ---------- add / edit form (Figma B1, B2, B3, C1 · M7) ---------- */
const FIELDS = [
  ['Personal info','Legal name, as on official documents.',[['first','First name',1,'text','e.g. Youssef'],['last','Last name',1,'text','e.g. Tarek'],['dob','Date of birth',0,'date','']]],
  ['Job info','Where they sit and who they report to.',[['title','Job title',1,'text','e.g. Data Analyst'],['level','Level',1,'select',LEVELS],['dept','Department',1,'select',ALL_DEPTS],['manager','Manager',1,'select',MANAGERS],['start','Start date',1,'date',''],['type','Employment type',0,'select',['Full-time','Part-time','Contract']]]],
  ['Contact','Used for HR notices and emergencies.',[['email','Work email',1,'email','name@orbitsystems.com'],['phone','Phone',1,'tel','+20 1XX XXX XXXX'],['city','City',0,'text','e.g. Cairo']]],
];
const ALLF = FIELDS.flatMap(s => s[2]);
const toISO = s => { const d = new Date(s + ' 12:00'); return isNaN(d) ? '' : d.toISOString().slice(0,10); };
const fromISO = s => { if (!s) return ''; const d = new Date(s + 'T12:00'); return d.toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}); };
function viewForm(){
  const v = state.view; const e = v.id ? byId(v.id) : null; const val = v.values; const errs = v.errors || {};
  const ctrl = ([k,l,req,type,opt,full]) => {
    const value = val[k] ?? ''; const was = e && (k==='title'||k==='level') && value !== e[k] ? e[k] : '';
    let input;
    if (type === 'select') input = `<select id="f_${k}" name="${k}" ${req?'required aria-required="true"':''} aria-describedby="h_${k}"><option value="">Select ${l.toLowerCase()}</option>${opt.map(o=>`<option ${o===value?'selected':''}>${o}</option>`).join('')}</select>`;
    else if (type === 'date') input = `<span class="dfield"><input id="f_${k}" name="${k}" value="${esc(value)}" placeholder="DD MMM YYYY" readonly data-act="datePick" data-k="${k}" ${req?'required aria-required="true"':''} aria-describedby="h_${k}" aria-haspopup="dialog">${FI.cal}</span>`;
    else input = `<input id="f_${k}" name="${k}" type="${type}" value="${esc(value)}" placeholder="${opt}" ${req?'required aria-required="true"':''} ${k==='email'?'autocomplete="email"':''} aria-describedby="h_${k}">`;
    const help = errs[k] || (was ? `Was: ${was}` : k==='manager' ? 'Gives recommendations on vacation requests' : '');
    return `<div class="field ${errs[k]?'err':''} ${was?'chg':''} ${full?'full':''}"><label for="f_${k}">${l}${req?' <span class="rq">*</span>':' <span class="opt">(optional)</span>'}</label>${input}<span class="help" id="h_${k}">${errs[k]?'⚠ ':''}${esc(help)}</span></div>`;
  };
  const changedJob = e && (val.title !== e.title || val.level !== e.level);
  const errCount = Object.keys(errs).length;
  const hasPic = val.photo || (e && PHOTO[e.name]);
  const photo = `<div class="photo full ${hasPic?'has':''}"><span class="ph" id="phPrev">${val.photo?`<img src="${val.photo}" alt="">`:e&&PHOTO[e.name]?`<img src="assets/people/${PHOTO[e.name]}.jpg" alt="">`:GALLERY}</span><div class="col grow" style="gap:4px"><span class="pt">Photo <span class="opt">(optional)</span></span><span class="small muted">JPG or PNG, up to 5 MB</span></div><button type="button" class="btn primary sm up" data-act="upload">Upload photo</button></div>`;
  const stepped = !e; const step = v.step || 0; const STEPS = FIELDS.map(f => f[0]);
  const stepper = stepped ? `<div class="stepper" aria-label="Step ${step+1} of 3"><div class="st-top"><b>Step ${step+1} of 3</b><span class="grow">${STEPS[step]}</span><span class="small muted">${step<2?`Next: ${STEPS[step+1]}`:'Last step'}</span></div><div class="st-bars">${[0,1,2].map(i=>`<i class="${i<=step?'on':''}"></i>`).join('')}</div></div>` : '';
  return `<form class="stack fade ${stepped?'stepped':''}" id="empForm" novalidate>
    <nav class="crumb" aria-label="Breadcrumb"><button type="button" data-act="home">Employees</button>${I.arrow}${e?`<button type="button" data-act="profile" data-id="${e.id}">${esc(e.name)}</button>${I.arrow}<b>Edit</b>`:'<b>Add employee</b>'}</nav>
    <div><h1 class="h1">${e?`Edit <em>${esc(e.name)}</em>`:'Add employee'}</h1><p class="sub">${e?'Same form as Add employee, pre-filled. Last saved 5 Dec by Sara.':'Create a profile. You can edit any of this later.'}</p></div>
    ${errCount?`<div class="banner" role="alert">${I.warn}<div><b style="color:var(--red-ink)">Fix ${plural(errCount,'field')} to continue</b><div class="small muted">${Object.keys(errs).map(k=>ALLF.find(f=>f[0]===k)[1]).join(' · ')}. Nothing was saved yet.</div></div></div>`:''}
    ${stepper}
    ${FIELDS.map(([t,d,fs],si) => `<section class="card fsec ${stepped&&si===step?'cur':''}"><div class="col"><h2 class="t">${t}</h2><p class="small muted">${d}</p></div><div class="fgrid ${t==='Personal info'?'p3':''}">${fs.slice(0, t==='Job info'?2:fs.length).map(ctrl).join('')}${t==='Personal info'?photo:''}
      ${t==='Job info'&&changedJob?`<div class="promo" role="group" aria-labelledby="promoT"><b id="promoT" style="font-size:15px">Job title and level changed — is this a promotion?</b>
        <label class="radio"><input type="radio" name="promo" value="yes" ${val.promo!=='no'?'checked':''}><span><b>Yes, record it in Career path</b><br><span class="small muted">Adds “${esc(val.title)} (${(val.level||'').split(' · ')[0]}) · Promoted” to ${first(e.name)}’s timeline.</span></span></label>
        ${val.promo!=='no'?`<div class="field"><label for="f_eff">Effective date <span class="rq">*</span></label><span class="dfield"><input id="f_eff" name="eff" value="${esc(val.eff||'1 Jul 2027')}" readonly data-act="datePick" data-k="eff" aria-haspopup="dialog">${FI.cal}</span><span class="help">Matches the earliest promotion review (Jul 2027)</span></div>`:''}
        <label class="radio"><input type="radio" name="promo" value="no" ${val.promo==='no'?'checked':''}><span><b>No, fixing a mistake</b><br><span class="small muted">Updates the profile only. Career path is not changed.</span></span></label></div>`:''}
      ${t==='Job info'?fs.slice(2).map(ctrl).join(''):''}</div></section>`).join('')}
    <div class="factions"><span class="note">${v.dirty?'<span class="row small muted" style="gap:6px"><i class="dot" style="background:var(--amber)"></i>Unsaved changes</span>':'<span class="small muted">Fields marked * are required.</span>'}</span><span class="grow"></span>
      <button type="button" class="btn secondary dk-btn" data-act="cancelForm">Cancel</button><button type="submit" class="btn primary dk-btn">${e?'Save changes':'Add employee'}</button>
      ${stepped?`<button type="button" class="btn secondary st-btn" data-act="stepPrev">${step===0?'Cancel':'Back'}</button>${step<2?'<button type="button" class="btn primary st-btn" data-act="stepNext">Next</button>':'<button type="submit" class="btn primary st-btn">Add employee</button>'}`:''}</div>
  </form>`;
}
function readForm(){
  const f = $('#empForm'); if (!f) return; const v = state.view.values;
  for (const el of f.elements){ if (!el.name) continue; if (el.type === 'radio'){ if (el.checked) v[el.name] = el.value; continue; } v[el.name] = el.value.trim(); }
}
function validate(v){
  const e = {};
  for (const [k,l,req,type] of ALLF) if (req && !v[k]) e[k] = `${type==='select'?'Select':'Enter'} ${l.toLowerCase()}`;
  if (v.email && !/^[^@\s]+@orbitsystems\.com$/i.test(v.email)) e.email = 'Enter a full work email, like name@orbitsystems.com';
  if (v.phone && v.phone.replace(/\D/g,'').length < 11) e.phone = 'Enter a full phone number, like +20 111 305 2289';
  return e;
}
function submitForm(){
  readForm(); const v = state.view.values; const errs = validate(v);
  if (Object.keys(errs).length){ state.view.errors = errs; if (!state.view.id){ const k0 = Object.keys(errs)[0]; state.view.step = Math.max(0, FIELDS.findIndex(f => f[2].some(x => x[0] === k0))); } render(); $(`#f_${Object.keys(errs)[0]}`)?.focus(); return; }
  if (state.view.id){
    const e = byId(state.view.id); const promo = (v.title !== e.title || v.level !== e.level) && v.promo !== 'no';
    const eff = v.eff || '1 Jul 2027';
    Object.assign(e,{name:`${v.first} ${v.last}`,email:v.email,phone:v.phone,city:v.city,dept:v.dept,manager:v.manager,start:v.start,type:v.type,dob:v.dob,updated:'Last updated by Sara · just now'});
    if (promo){ e.career.unshift({t:`${v.title} (${v.level.split(' · ')[0]})`,d:`Effective ${eff} · Scheduled`,k:'Promotion · scheduled',n:'Recorded by Sara · just now — from Edit (“Is this a promotion?”)',st:'sched'}); e.tags = [`Promotion to ${v.level.split(' · ')[0]} · ${eff}`]; }
    else { e.title = v.title; e.level = v.level; }
    go({name:'profile',id:e.id,tab:promo?'Career path':'Overview'});
    toast(promo?'Changes saved · promotion recorded':'Changes saved', promo?`${first(e.name)} becomes ${v.title} (${v.level.split(' · ')[0]}) on ${eff}.`:'The profile is up to date.', promo?'Undo':null);
  } else {
    const id = `EMP-0${143 + state.total - 186}`;
    const e = emp({id,name:`${v.first} ${v.last}`,email:v.email,title:v.title,dept:v.dept,status:'Active',start:v.start,level:v.level,manager:v.manager,phone:v.phone,city:v.city||'Cairo',type:v.type,dob:v.dob,tags:[`Starts ${v.start}`],startsLater:true,updated:'Added by Sara · just now'});
    if (v.photo) PHOTO_DATA[e.name] = v.photo;
    state.employees.unshift(e); state.total++;
    go({name:'profile',id,tab:'Vacations'});
    toast(`${e.name} was added`, `${e.dept} · starts ${e.start}. ${e.manager} is the manager.`, 'Add another', () => openAdd());
  }
}
const PHOTO_DATA = {};
function openAdd(){ go({name:'form',values:{type:'Full-time'},dirty:false}); }
function openEdit(id){ const e = byId(id); const [f,...rest] = e.name.split(' ');
  go({name:'form',id,dirty:false,values:{first:f,last:rest.join(' '),dob:e.dob||'',title:e.title,level:e.level,dept:e.dept,manager:e.manager,start:e.start,type:e.type,email:e.email,phone:e.phone,city:e.city}}); }
function cancelForm(){
  if (!state.view.dirty) return state.view.id ? go({name:'profile',id:state.view.id}) : go({name:'dashboard'});
  const vals = state.view.values; const n = Object.entries(vals).filter(([k,x]) => x && !['type','promo','eff','photo'].includes(k)).length;
  const who = `${vals.first||''} ${vals.last||''}`.trim();
  $('#dialog').innerHTML = `<div style="width:48px;height:48px;border-radius:50%;background:var(--amber-bg);display:grid;place-items:center">${I.warnAmber}</div>
    <h2 class="h3" id="dlgTitle">Discard your changes?</h2><p class="muted" style="font-size:15px">${state.view.id?'You changed this profile.':`You filled in ${plural(n,'field')}${who?` for ${esc(who)}`:''}.`} If you leave now, ${state.view.id?'the changes':'they'}’ll be lost.</p>
    <div class="row" style="justify-content:flex-end;margin-top:8px"><button class="btn secondary md" data-act="discard">Discard</button><button class="btn primary md" data-act="keep">Keep editing</button></div>`;
  showLayer('#dialog'); setTimeout(() => $('#dialog [data-act=keep]').focus(), 50);
}

/* ---------- Team Lead view (Figma D1, D1b) ---------- */
function viewLead(){
  const ok = nourApproved(); const nourPending = !!nourReq(); const sent = state.mariam.state === 'sent';
  const offRows = [
    ['Ahmed Samir',{a:[0,1]}],['Daniel Weber',{a:[8]}],['Karim Mansour',{a:[8]}],
    ['Nour Hassan', ok ? {a:[7,8,9]} : nourPending ? {p:[7,8,9]} : {}],
    ['Mariam Fathy', sent ? {p:[10]} : {n:[10]}],
  ];
  const offNames = offRows.filter(([,o]) => o.a || o.p || o.n).map(([n]) => n);
  const atWork = state.team.map(t => t.name).filter(n => !offNames.includes(n));
  const rows = state.leadAll ? [...offRows, ...atWork.map(n => [n,{}])] : offRows.filter(([,o]) => o.a || o.p || o.n);
  const perDay = DAYS.map((_,i) => { let a=0,p=0; for (const [,o] of offRows){ if (o.a?.includes(i)) a++; else if (o.p?.includes(i) || o.n?.includes(i)) p++; } return [a,p]; });
  const outCell = ([a,p]) => { const cls = a>=2 ? (a+p>=3?'r':'w') : a===1 ? 'o' : p ? 'd' : ''; const t = a===0 && !p ? '–' : a===0 ? `+${p}` : `${a}${p?` +${p}`:''}`; return `<span class="oc ${cls}" aria-label="${a} off${p?`, ${p} pending`:''}">${t}</span>`; };
  const L = state.lq.trim().toLowerCase();
  const leadFiltered = !!L || state.fLevel !== 'All' || state.fOff !== 'All';
  const teamList = state.team.map(teamRow).filter(t => (!L || t.name.toLowerCase().includes(L) || t.title.toLowerCase().includes(L)) && (state.fLevel==='All' || t.level===state.fLevel) && (state.fOff==='All' || t.offState===state.fOff));
  const shown = leadFiltered ? teamList : teamList.slice(0, 6);
  const cell = (o,i) => o.a?.includes(i) ? 'a' : o.p?.includes(i) ? 'p' : o.n?.includes(i) ? 'n' : '';
  const kpi = (cls, t, n, s) => `<div class="kpi ${cls}"><span class="kt">${t}</span><div class="kb"><span class="n">${n}</span><span class="ks">${s}</span></div></div>`;
  const offNote = ok ? 'Tue 22 Dec: 3 off (Nour’s request was approved).' : nourPending ? 'Tue 22 Dec: 2 off now, 3 if Nour’s request is approved. Pending days are not counted as time off.' : 'Tue 22 Dec: 2 off.';
  const teamOff = n => n==='Nour Hassan' ? (ok?'<span class="m">21–23 Dec</span>':nourPending?'<span class="brand">21–23 Dec · pending</span>':'—') : n==='Mariam Fathy' ? (sent?'<span class="brand">24 Dec · pending</span>':'<span class="brand" style="font-weight:600">24 Dec · needs you</span>') : null;
  return `<div class="dash fade">
    <div class="head">
      <div class="hello"><h1>Good morning <em>Karim!</em></h1><p>Your team · 9 people · ${ok?3:2} off on 22 Dec · ${TODAY}</p></div>
      <div class="head-actions"><button class="date-btn" data-act="range" aria-haspopup="dialog">${FI.cal}<span>${fmt(state.range[0])}${state.range[1]&&+state.range[1]!==+state.range[0]?` <em>To ${fmt(state.range[1])}</em>`:''}</span>${FI.circDown}</button></div>
    </div>
    <section class="kpis" aria-label="Team summary">
      ${kpi('hero','My team',9,'Engineering · Cairo')}
      ${kpi('plain','Off today',1,'Ahmed Samir · back 14 Dec')}
      ${kpi('plain','Needs your recommendation',sent?0:1,sent?'All done for today':'Mariam Fathy · 24 Dec')}
      ${kpi('plain','Open positions',5,'In Engineering')}
    </section>
    <section class="lead-two">
      <div class="card"><div class="dhead"><h2>Who’s off · next 2 weeks</h2><button class="link-b" data-act="leadAll" aria-expanded="${state.leadAll}">${state.leadAll?'Show fewer':`Show everyone (${state.team.length}) →`}</button></div>
        <div class="grid-wrap"><div class="who-grid" role="table" aria-label="Who is off in the next two weeks">
          <span></span>${DAYS.map(([w,d],i)=>`<span class="dh ${i===8?'hi':''}" role="columnheader">${w}<b>${d}</b></span>`).join('')}
          <span class="nm out" role="rowheader">Out per day</span>${perDay.map(outCell).join('')}
          ${rows.map(([n,o])=>`<span class="nm" role="rowheader">${av(n)}${n}</span>${DAYS.map((_,i)=>{ const c = cell(o,i); return `<span class="c ${c}" ${c?`aria-label="${n}: ${c==='a'?'approved':c==='p'?'pending, Sara decides':'needs your recommendation'}"`:''}></span>`; }).join('')}`).join('')}
        </div></div>
        <div class="legend"><span><i class="dot" style="background:var(--brand)"></i>Approved</span><span><i class="dot" style="background:var(--brand-100);border:1px dashed var(--brand-300)"></i>Pending — Sara decides</span><span><i class="dot" style="border:1.5px dashed var(--ink-6)"></i>Needs your recommendation</span></div>
        <span class="small muted">${offNote}</span>
        <span class="small muted">${state.leadAll ? `Showing all ${state.team.length} people in the team.` : `Only the ${offNames.length} people with time off in these 2 weeks are shown. ${state.team.length - offNames.length} others are at work every day.`}</span></div>
      <div class="card rec-card">${sent ? '<img class="sent-ill" src="assets/rec-sent.png" alt="">' : '<div class="dhead"><h2>Your recommendation needed</h2></div>'}
        <div class="row">${av('Mariam Fathy')}<div class="grow col" style="gap:0"><b>Mariam Fathy</b><span class="small muted">QA Engineer · Annual · 24 Dec · 1 day</span></div>${statusChip('Pending')}</div>
        ${sent ? `<div class="sent" role="status"><b>Recommendation sent to Sara</b><span class="small">${state.mariam.rec==='yes'?'Recommended':'Not recommended'} · Mariam Fathy · 24 Dec. Sara makes the final decision.</span></div>`
        : `<div class="field note"><label for="leadNote">Note for Sara</label><input id="leadNote" placeholder="e.g. Release is done by then" value="${esc(state.mariam.note)}"><span class="help">Optional. Sara sees it with your recommendation.</span></div>
          <div class="row"><button class="btn primary md grow" data-act="leadRec" data-v="yes">Recommend</button><button class="btn secondary md grow" data-act="leadRec" data-v="no">Not recommend</button></div>
          <span class="small muted">Sara (HR) makes the final decision. Your recommendation doesn’t approve or reject the request.</span>`}
      </div>
    </section>
    <section class="card table-card" aria-label="Engineering team">
      <div class="toolbar"><h2>Engineering team <span class="brand">(${state.team.length})</span></h2>
        <label class="pill-in"><input id="lq" value="${esc(state.lq)}" placeholder="Search by name or job title" aria-label="Search the team">${FI.search18}</label>
        <button class="filter fbtn" data-act="dd" data-k="fLevel" aria-haspopup="listbox">Level: ${state.fLevel==='All'?'All':state.fLevel.split(' · ')[0]}${FI.down18}</button>
        <button class="filter fbtn" data-act="dd" data-k="fOff" aria-haspopup="listbox">Time off: ${state.fOff}${FI.down18}</button></div>
      ${shown.length ? `<table class="table lead-t"><colgroup><col style="width:26%"><col style="width:22%"><col style="width:15%"><col style="width:16%"><col style="width:21%"></colgroup>
        <thead><tr><th>Employee</th><th class="h-title">Job title</th><th class="h-lvl">Level</th><th>Status</th><th>Time off</th></tr></thead><tbody>
        ${shown.map(t=>`<tr><td class="c1"><div class="emp">${av(t.name)}<div class="nm"><b>${t.name}</b></div></div></td><td class="c2 h-title">${t.title}</td><td class="h-lvl">${t.level}</td><td class="c4">${statusChip(t.status)}</td><td class="c-lead m">${teamOff(t.name) ?? t.off ?? '—'}</td></tr>`).join('')}
      </tbody></table>` : `<div class="empty" style="padding:24px 0"><img src="assets/empty-search.png" alt=""><h3 class="h3">No team members match</h3><p class="muted">Try another name, or clear the filters.</p><button class="btn secondary md" data-act="leadClear">Clear filters</button></div>`}
      <div class="foot"><span>Showing ${shown.length} of ${state.team.length} · Read-only for Team Leads</span></div>
    </section>
  </div>`;
}
function leadRecommend(v){
  const note = $('#leadNote')?.value.trim() || '';
  state.mariam = {state:'sent', rec:v, note};
  state.requests.push({id:'r5',emp:'EMP-0139',type:'Annual',dates:'24 Dec',days:1,when:'Starts in 14 days',reason:'Family event',requested:'8 Dec',rec:{s:v,by:'Karim Mansour',note:note || (v==='yes'?'Coverage is fine that day.':'Testing for the release runs that week.'),date:'10 Dec'},d:'24',m:'Dec',team:'Karim’s team',size:9,cap:[['Wed 23 Dec',0,0],['Thu 24 Dec',0,1],['Fri 25 Dec',0,0]],peak:'1 of 9 off on 24 Dec if approved'});
  render();
  toast('Recommendation sent', `Sara sees “${v==='yes'?'Recommended':'Not recommended'}” on Mariam’s request.`);
}

/* ---------- toast ---------- */
let tTimer;
function toast(title, msg, action, fn){
  const t = $('#toast');
  t.innerHTML = `<span class="ok">${I.check}</span><div class="grow col" style="gap:2px"><b>${esc(title)}</b><span class="small muted">${esc(msg)}</span></div>${action?`<button class="btn tertiary sm" id="tAct">${action}</button>`:''}<button class="icon-btn" style="width:28px;height:28px;background:none" id="tClose" aria-label="Dismiss">${I.close}</button>`;
  t.classList.add('show'); clearTimeout(tTimer); tTimer = setTimeout(() => t.classList.remove('show'), 6000);
  $('#tClose').onclick = () => t.classList.remove('show');
  if (action) $('#tAct').onclick = () => { t.classList.remove('show'); (fn || state.undo)?.(); };
}
$('#toast').addEventListener('mouseenter', () => clearTimeout(tTimer));
$('#toast').addEventListener('mouseleave', () => { tTimer = setTimeout(() => $('#toast').classList.remove('show'), 3000); });

/* ---------- render + events ---------- */
function render(){
  renderMe(); renderNav();
  const bd = $('#bellBtn .badge'); if (bd){ bd.textContent = state.unread; bd.hidden = !state.unread; $('#bellBtn').setAttribute('aria-label', `Notifications, ${state.unread} unread`); }
  const v = state.view.name;
  if (state.role === 'lead' && v === 'dashboard') $('#app').innerHTML = viewLead();
  else $('#app').innerHTML = v === 'dashboard' ? viewDashboard() : v === 'profile' ? viewProfile() : viewForm();
  drawLine();
  // keep the uploaded photo preview
  if (v === 'form' && state.view.values.photo) { const p = $('#phPrev'); if (p) p.innerHTML = `<img src="${state.view.values.photo}" alt="">`; }
  document.title = (state.role==='lead'&&v==='dashboard' ? 'Team view' : v==='dashboard' ? 'Dashboard' : v==='profile' ? byId(state.view.id).name : (state.view.id ? 'Edit employee' : 'Add employee')) + ' — Orbit HR';
}
function toggleMenu(open){ const m = $('#meMenu'); const o = open ?? !m.classList.contains('show'); m.classList.toggle('show', o); $('#meBtn').setAttribute('aria-expanded', String(o)); }
document.addEventListener('click', ev => {
  if (!ev.target.closest('.me-wrap')) toggleMenu(false);
  if (!ev.target.closest('#pop') && !ev.target.closest('[data-act=range],[data-act=leadDate],[data-act=datePick],[data-act=dd],[data-act=notifs]')) closePop();
  if (ev.target.closest('#meBtn')){ toggleMenu(); return; }
  if (ev.target.closest('#menuBtn')){ $('.side').classList.add('open'); $('#scrim').classList.add('show'); $('#menuBtn').setAttribute('aria-expanded','true'); return; }
  const b = ev.target.closest('[data-act],[data-nav]'); if (!b) return;
  if (b.dataset.nav){
    const k = b.dataset.nav; closeLayers();
    if (k === 'dashboard') go({name:'dashboard'});
    else if (k === 'employees'){ if (state.role === 'lead') return toast('Not in this view','Team Leads see their own team on the dashboard.'); go({name:'dashboard'}); setTimeout(() => $('.table-card')?.scrollIntoView({behavior:'smooth',block:'start'}), 30); }
    else if (k === 'timeoff' && state.role === 'hr'){ go({name:'dashboard'}); setTimeout(openAllRequests, 30); }
    else toast('Not in this demo', `${b.textContent.trim()} is outside the brief. The navigation shows where it would live in the full product.`);
    return;
  }
  const {act, id} = b.dataset;
  ({
    add: openAdd, home: () => go({name:'dashboard'}),
    review: () => id && openReview(id), rejectStart: () => openReview(id,'reject'), allReqs: openAllRequests,
    approve: () => decide(id, true, '', !!b.closest('.req')), reject: () => decide(id,false, b.dataset.skip ? '' : ($('#reason')?.value.trim() || '')),
    closeDrawer: closeLayers, profile: () => { if (state.role==='hr') go({name:'profile',id,tab:'Vacations'}); },
    tab: () => { state.view.tab = b.dataset.tab; render(); },
    edit: () => openEdit(id), cancelForm, keep: closeLayers,
    discard: () => { closeLayers(); state.view.id ? go({name:'profile',id:state.view.id}) : go({name:'dashboard'}); },
    clear: () => { state.q=''; state.fDept='All'; state.fStatus='All'; state.page=1; const g=$('#globalSearch'); if(g) g.value=''; render(); },
    clearOne: () => { state[b.dataset.k] = 'All'; state.page = 1; render(); },
    role: () => { state.role = b.dataset.role; toggleMenu(false); go({name:'dashboard'}); toast(`Viewing as ${ME[state.role].name}`, state.role==='lead' ? 'Team Lead view: who is off, and requests waiting for a recommendation.' : 'HR view: the full dashboard.'); },
    leadRec: () => leadRecommend(b.dataset.v),
    leadAll: () => { state.leadAll = !state.leadAll; render(); $('[data-act=leadAll]')?.focus(); },
    leadClear: () => { state.lq=''; state.fLevel='All'; state.fOff='All'; render(); },
    leadUndo: () => { state.mariam = {state:'needs', note:state.mariam.note}; state.requests = state.requests.filter(r => r.id !== 'r5'); render(); },
    toast: () => toast('Not in this demo', b.dataset.msg),
    page: () => { const p = +b.dataset.p; if (!p) return; state.page = p; render(); $('.table-card')?.scrollIntoView({block:'start'}); },
    range: () => openCal(b, {mode:'range', a:state.range[0], b:state.range[1], target:'range'}),
    leadDate: () => openCal(b, {mode:'single', a:state.leadDate, b:null, target:'lead'}),
    datePick: () => openCal(b.closest('.dfield') || b, {mode:'single', a:parseD(b.value), b:null, target:b.dataset.k, align:'left'}),
    calNav: () => { PK.m += +b.dataset.dir; if (PK.m < 0){ PK.m = 11; PK.y--; } if (PK.m > 11){ PK.m = 0; PK.y++; } refreshCal(); },
    pickDay: () => pickDay(+b.dataset.d), pickApply: applyPick, popClose: closePop,
    dd: () => openPop(b, ddHTML(b.dataset.k), {label: DD[b.dataset.k].title, align:'left'}),
    ddPick: () => { state[b.dataset.k] = b.dataset.v; state.page = 1; closePop(); render(); $(`[data-act=dd][data-k=${b.dataset.k}]`)?.focus(); },
    notifs: () => openPop(b, notifHTML(), {label:'Notifications'}),
    markRead: () => { state.unread = 0; $('#pop').innerHTML = notifHTML(); render(); },
    notif: () => { const n = NOTIFS[+b.dataset.i]; closePop(); if (state.unread && !n.read) state.unread = Math.max(0, state.unread - 1); if (state.role === 'lead'){ state.role = 'hr'; } if (n.req){ go({name:'dashboard'}); openReview(n.req); } else go({name:'profile', id:n.emp, tab:'Overview'}); },
    notifAll: () => { closePop(); if (state.role === 'lead') state.role = 'hr'; go({name:'dashboard'}); openAllRequests(); },
    stepNext: () => { readForm(); const st = state.view.step || 0; const keys = FIELDS[st][2].map(x => x[0]); const all = validate(state.view.values); const errs = Object.fromEntries(Object.entries(all).filter(([k]) => keys.includes(k)));
      if (Object.keys(errs).length){ state.view.errors = errs; render(); $(`#f_${Object.keys(errs)[0]}`)?.focus(); return; }
      state.view.errors = {}; state.view.step = st + 1; render(); window.scrollTo(0,0); $('.fsec.cur input, .fsec.cur select')?.focus({preventScroll:true}); },
    stepPrev: () => { readForm(); const st = state.view.step || 0; if (!st) return cancelForm(); state.view.errors = {}; state.view.step = st - 1; render(); window.scrollTo(0,0); },
    upload: openUpload, choosePhoto: () => $('#photoInput').click(),
  })[act]?.();
});
$('#photoInput').addEventListener('change', ev => { const f = ev.target.files[0]; if (f) readPhoto(f); ev.target.value = ''; });
$('#scrim').addEventListener('click', () => { if ($('#pop').classList.contains('show')){ closePop(); return; } if ($('#dialog').classList.contains('show')) return; closeLayers(); });
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape'){ toggleMenu(false); if ($('#pop').classList.contains('show')){ closePop(); return; } if ($('#scrim').classList.contains('show')) closeLayers(); }
  if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('tr[data-act]')){ ev.preventDefault(); ev.target.click(); }
});
document.addEventListener('input', ev => {
  const t = ev.target;
  if (t.id === 'q' || t.id === 'globalSearch'){
    state.q = t.value; state.page = 1; if (state.role === 'lead') state.role = 'hr';
    if (state.view.name !== 'dashboard') state.view = {name:'dashboard'};
    const pos = t.selectionStart; const fromGlobal = t.id === 'globalSearch'; render();
    if (!fromGlobal){ const q = $('#q'); q.focus(); q.setSelectionRange(pos,pos); } else $('.table-card')?.scrollIntoView({block:'start'});
  }
  if (t.id === 'leadNote') state.mariam.note = t.value;
  if (t.id === 'lq'){ state.lq = t.value; const pos = t.selectionStart; render(); const q = $('#lq'); q.focus(); q.setSelectionRange(pos,pos); }
  if (t.closest('#empForm')){
    state.view.dirty = true;
    const e = state.view.id && byId(state.view.id);
    const changed = () => !!e && (state.view.values.title !== e.title || state.view.values.level !== e.level);
    const before = changed(); const promoBefore = state.view.values.promo; readForm(); const after = changed();
    const ind = $('.factions .note'); if (ind) ind.innerHTML = '<span class="row small muted" style="gap:6px"><i class="dot" style="background:var(--amber)"></i>Unsaved changes</span>';
    if (state.view.errors?.[t.name]){ delete state.view.errors[t.name]; const f = t.closest('.field'); f.classList.remove('err'); const h = f.querySelector('.help'); if (h) h.textContent = ''; }
    if (before !== after || (after && ['title','level'].includes(t.name)) || promoBefore !== state.view.values.promo){
      const id = t.id; const pos = t.selectionStart; render(); const el = $('#' + id);
      if (el){ el.focus(); if (pos != null && el.setSelectionRange && el.type !== 'date') try { el.setSelectionRange(pos,pos); } catch(_){} }
    }
  }
});
document.addEventListener('change', ev => {
  if (ev.target.id === 'calM' || ev.target.id === 'calY'){ PK.m = +$('#calM').value; PK.y = +$('#calY').value; refreshCal(); return; }
  if (ev.target.id === 'fDept'){ state.fDept = ev.target.value; render(); $('#fDept').focus(); }
  if (ev.target.id === 'fStatus'){ state.fStatus = ev.target.value; render(); $('#fStatus').focus(); }
  if (ev.target.closest('#empForm') && (ev.target.tagName === 'SELECT' || ev.target.type === 'radio' || ev.target.type === 'date')) ev.target.dispatchEvent(new Event('input',{bubbles:true}));
});
document.addEventListener('submit', ev => { if (ev.target.id === 'empForm'){ ev.preventDefault(); submitForm(); } });

render();
