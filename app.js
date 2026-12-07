const CATEGORIES = {
  expense: [
    {name:'Ərzaq',icon:'◉',color:'#4051e9'},{name:'Nəqliyyat',icon:'↗',color:'#20b887'},
    {name:'Alış-veriş',icon:'◇',color:'#f0b84b'},{name:'Təhsil',icon:'▤',color:'#9b88f4'},
    {name:'Sağlamlıq',icon:'✚',color:'#ed7b88'},{name:'Əyləncə',icon:'♫',color:'#55a8df'},
    {name:'Kommunal',icon:'⌂',color:'#e99a55'},{name:'Digər',icon:'•',color:'#a5aabd'}
  ],
  income: [
    {name:'Maaş',icon:'₼',color:'#20b887'},{name:'Freelance',icon:'⌘',color:'#4051e9'},
    {name:'Hədiyyə',icon:'◇',color:'#f0b84b'},{name:'İnvestisiya',icon:'↗',color:'#9b88f4'},
    {name:'Digər gəlir',icon:'•',color:'#a5aabd'}
  ]
};
const STORAGE_KEY='zeynep_finance_v1_data';
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const today=()=>new Date().toISOString().slice(0,10);
const monthKey=d=>String(d).slice(0,7);
const money=n=>new Intl.NumberFormat('az-AZ',{style:'currency',currency:state.currency||'AZN',minimumFractionDigits:2,maximumFractionDigits:2}).format(Number(n)||0);
const monthName=d=>new Date(d+'-02').toLocaleDateString('az-AZ',{month:'short'});
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const seed=()=>({
 currency:'AZN',
 transactions:[
  {id:uid(),name:'Aylıq əməkhaqqı',type:'income',category:'Maaş',amount:1450,date:offsetDate(-1),note:'Aylıq gəlir'},
  {id:uid(),name:'Market alış-verişi',type:'expense',category:'Ərzaq',amount:86.40,date:offsetDate(-1),note:''},
  {id:uid(),name:'Freelance layihə',type:'income',category:'Freelance',amount:320,date:offsetDate(-4),note:''},
  {id:uid(),name:'Yanacaq',type:'expense',category:'Nəqliyyat',amount:45,date:offsetDate(-3),note:''},
  {id:uid(),name:'Onlayn kurs',type:'expense',category:'Təhsil',amount:39.90,date:offsetDate(-6),note:''},
  {id:uid(),name:'Kafe',type:'expense',category:'Əyləncə',amount:24,date:offsetDate(-8),note:''},
  {id:uid(),name:'Dizayn işi',type:'income',category:'Freelance',amount:180,date:offsetDate(-12),note:''},
  {id:uid(),name:'Telefon və internet',type:'expense',category:'Kommunal',amount:32,date:offsetDate(-13),note:''}
 ],
 budgets:[
  {id:uid(),category:'Ərzaq',limit:300},{id:uid(),category:'Nəqliyyat',limit:120},
  {id:uid(),category:'Alış-veriş',limit:200},{id:uid(),category:'Əyləncə',limit:100},
  {id:uid(),category:'Kommunal',limit:120}
 ],
 goals:[{id:uid(),name:'Yeni noutbuk',target:3000,saved:850,deadline:'2027-06-01'}]
});
function offsetDate(days){const d=new Date();d.setDate(d.getDate()+days);return d.toISOString().slice(0,10)}
let state=loadState();
function loadState(){try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):seed()}catch(e){return seed()}}
function save(){localStorage.setItem(STORAGE_KEY,JSON.stringify(state))}
function toast(msg){const el=$('#toast');el.textContent=msg;el.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>el.classList.remove('show'),2400)}
function sum(list,type){return list.filter(t=>!type||t.type===type).reduce((a,t)=>a+Number(t.amount),0)}
function monthTx(date=new Date()){const key=date.toISOString().slice(0,7);return state.transactions.filter(t=>monthKey(t.date)===key)}
function iconFor(cat){return [...CATEGORIES.expense,...CATEGORIES.income].find(c=>c.name===cat)?.icon||'•'}
function colorFor(cat){return [...CATEGORIES.expense,...CATEGORIES.income].find(c=>c.name===cat)?.color||'#a5aabd'}
function safe(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function render(){
 const totalIn=sum(state.transactions,'income'),totalOut=sum(state.transactions,'expense'),balance=totalIn-totalOut;
 const mt=monthTx(),mi=sum(mt,'income'),mo=sum(mt,'expense'),rate=mi?Math.max(0,Math.round((mi-mo)/mi*100)):0;
 $('#totalBalance').textContent=money(balance);$('#totalIncome').textContent=money(totalIn);$('#totalExpense').textContent=money(totalOut);
 $('#monthIncome').textContent=money(mi);$('#monthExpense').textContent=money(mo);$('#savingRate').textContent=rate+'%';$('#savingProgress').style.width=Math.min(rate,100)+'%';
 $('#transactionCount').textContent=state.transactions.length;
 renderRecent();renderAllTransactions();renderCategories();renderBudgets();renderGoals();renderInsights();drawChart();
 $('#donutTotal').textContent=money(mo).replace(/\s/g,' ');
 $('#currencySelect').value=state.currency;
}
function renderRecent(){
 const rows=[...state.transactions].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5);
 $('#recentTransactions').innerHTML=rows.length?rows.map(t=>`<tr><td><div class="transaction-title"><span class="transaction-symbol" style="color:${colorFor(t.category)}">${iconFor(t.category)}</span>${safe(t.name)}</div></td><td>${safe(t.category)}</td><td>${formatDate(t.date)}</td><td class="${t.type==='income'?'amount-income':'amount-expense'}">${t.type==='income'?'+':'−'}${money(t.amount)}</td></tr>`).join(''):`<tr><td colspan="4">Hələ əməliyyat yoxdur.</td></tr>`;
}
function formatDate(d){return new Date(d+'T12:00:00').toLocaleDateString('az-AZ',{day:'2-digit',month:'short',year:'numeric'})}
function renderAllTransactions(){
 const type=$('#typeFilter').value,cat=$('#categoryFilter').value,sort=$('#sortFilter').value,q=($('#globalSearch').value||'').toLowerCase().trim();
 let list=state.transactions.filter(t=>(type==='all'||t.type===type)&&(cat==='all'||t.category===cat)&&(!q||t.name.toLowerCase().includes(q)||t.category.toLowerCase().includes(q)||String(t.amount).includes(q)));
 if(sort==='newest')list.sort((a,b)=>b.date.localeCompare(a.date));if(sort==='oldest')list.sort((a,b)=>a.date.localeCompare(b.date));if(sort==='highest')list.sort((a,b)=>b.amount-a.amount);
 $('#allTransactions').innerHTML=list.map(t=>`<tr><td><div class="transaction-title"><span class="transaction-symbol" style="color:${colorFor(t.category)}">${iconFor(t.category)}</span>${safe(t.name)}</div></td><td><span class="type-chip ${t.type}">${t.type==='income'?'Gəlir':'Xərc'}</span></td><td>${safe(t.category)}</td><td>${formatDate(t.date)}</td><td class="${t.type==='income'?'amount-income':'amount-expense'}">${t.type==='income'?'+':'−'}${money(t.amount)}</td><td><button class="muted-action delete-tx" data-id="${t.id}" title="Sil">×</button></td></tr>`).join('');
 $('#emptyTransactions').classList.toggle('hidden',list.length>0);
 $('#categoryFilter').innerHTML='<option value="all">Bütün kateqoriyalar</option>'+[...new Set(state.transactions.map(t=>t.category))].sort().map(c=>`<option>${safe(c)}</option>`).join('');
}
function renderCategories(){
 const totals={};monthTx().filter(t=>t.type==='expense').forEach(t=>totals[t.category]=(totals[t.category]||0)+Number(t.amount));
 const entries=Object.entries(totals).sort((a,b)=>b[1]-a[1]);const total=entries.reduce((s,e)=>s+e[1],0);
 let deg=0,parts=[];entries.forEach(([cat,val])=>{const pct=total?val/total*100:0;parts.push(`${colorFor(cat)} ${deg}% ${deg+pct}%`);deg+=pct});
 $('#categoryDonut').style.background=total?`conic-gradient(${parts.join(',')})`:'conic-gradient(#edf0f6 0 100%)';
 $('#categoryLegend').innerHTML=entries.length?entries.slice(0,5).map(([cat,val])=>`<div class="category-line"><span class="category-name"><i class="category-dot" style="background:${colorFor(cat)}"></i>${safe(cat)}</span><strong>${money(val)}</strong></div>`).join(''):'<div class="category-line"><span class="category-name">Bu ay xərc qeydi yoxdur</span></div>';
}
function renderBudgets(){
 const m=monthTx().filter(t=>t.type==='expense');$('#budgetList').innerHTML=state.budgets.map(b=>{const spent=m.filter(t=>t.category===b.category).reduce((s,t)=>s+t.amount,0),pct=b.limit?spent/b.limit*100:0;return `<article class="budget-card"><div class="budget-card-top"><span class="budget-icon" style="color:${colorFor(b.category)}">${iconFor(b.category)}</span><button class="muted-action delete-budget" data-id="${b.id}" title="Sil">···</button></div><h3>${safe(b.category)}</h3><p>Aylıq xərc limiti</p><div class="budget-numbers"><strong>${money(spent)}</strong><span>/ ${money(b.limit)}</span></div><div class="progress-track"><span style="width:${Math.min(pct,100)}%;background:${pct>100?'#ed6b75':colorFor(b.category)}"></span></div><div class="budget-meta"><span>${Math.round(pct)}% istifadə olunub</span><span>${money(Math.max(0,b.limit-spent))} qalıb</span></div></article>`}).join('')||'<div class="empty-state">Hələ büdcə yaradılmayıb.</div>';
}
function renderGoals(){
 const goal=state.goals[0];if(goal){const pct=goal.target?Math.min(100,goal.saved/goal.target*100):0;$('#goalName').textContent=goal.name;$('#goalAmount').innerHTML=`${money(goal.saved)} <small>/ ${money(goal.target)}</small>`;$('#goalProgress').style.width=pct+'%';$('#goalPercent').textContent=Math.round(pct)+'% tamamlandı'}
 $('#goalList').innerHTML=state.goals.map(g=>{const pct=g.target?Math.min(100,g.saved/g.target*100):0;return `<article class="goal-card"><div class="goal-card-top"><span class="budget-icon">✧</span><button class="muted-action delete-goal" data-id="${g.id}" title="Sil">···</button></div><h3>${safe(g.name)}</h3><p>Hədəf tarixi: ${g.deadline?formatDate(g.deadline):'Təyin edilməyib'}</p><div class="budget-numbers"><strong>${money(g.saved)}</strong><span>/ ${money(g.target)}</span></div><div class="progress-track"><span style="width:${pct}%"></span></div><div class="budget-meta"><span>${Math.round(pct)}% tamamlandı</span><span>${money(Math.max(0,g.target-g.saved))} qalıb</span></div></article>`}).join('')||'<div class="empty-state">Hələ maliyyə məqsədi yoxdur.</div>';
}
function renderInsights(){
 const mt=monthTx(),inc=sum(mt,'income'),exp=sum(mt,'expense'),top={};mt.filter(t=>t.type==='expense').forEach(t=>top[t.category]=(top[t.category]||0)+t.amount);
 const biggest=Object.entries(top).sort((a,b)=>b[1]-a[1])[0];
 $('#insightCards').innerHTML=`<article class="insight-card"><span>Bu ay gəlir</span><strong>${money(inc)}</strong><small>Qeydə alınmış gəlirlər</small></article><article class="insight-card"><span>Bu ay xərc</span><strong>${money(exp)}</strong><small>Qeydə alınmış xərclər</small></article><article class="insight-card"><span>Xalis nəticə</span><strong>${money(inc-exp)}</strong><small>Gəlir və xərc fərqi</small></article>`;
 $('#insightTip').textContent=biggest?`Bu ay ən çox xərc etdiyin kateqoriya “${biggest[0]}” olub (${money(biggest[1])}). Bu kateqoriya üçün büdcə limiti təyin etməyi düşün.`:'Əməliyyatlarını qeyd etdikcə xərcləmə vərdişlərin və faydalı tövsiyələr burada görünəcək.';
}
function drawChart(){
 const canvas=$('#financeChart');if(!canvas)return;const rect=canvas.getBoundingClientRect(),dpr=window.devicePixelRatio||1;canvas.width=Math.max(1,rect.width*dpr);canvas.height=Math.max(1,rect.height*dpr);
 const ctx=canvas.getContext('2d');ctx.scale(dpr,dpr);const w=rect.width,h=rect.height,p={l:38,r:12,t:12,b:28},cw=w-p.l-p.r,ch=h-p.t-p.b;
 const count=Number($('#chartPeriod').value||6),now=new Date(),labels=[];for(let i=count-1;i>=0;i--){const d=new Date(now.getFullYear(),now.getMonth()-i,1);labels.push({key:d.toISOString().slice(0,7),label:d.toLocaleDateString('az-AZ',{month:'short'})})}
 const vals=labels.map(l=>{const tx=state.transactions.filter(t=>monthKey(t.date)===l.key);return {income:sum(tx,'income'),expense:sum(tx,'expense')}});const max=Math.max(100,...vals.flatMap(v=>[v.income,v.expense]))*1.18;
 ctx.font='9px DM Sans';ctx.fillStyle='#a4a8b7';ctx.strokeStyle='#f0f1f6';ctx.lineWidth=1;
 for(let i=0;i<=4;i++){const y=p.t+ch*i/4;ctx.beginPath();ctx.moveTo(p.l,y);ctx.lineTo(w-p.r,y);ctx.stroke();ctx.textAlign='right';ctx.fillText(Math.round(max*(1-i/4)),p.l-8,y+3)}
 const x=i=>p.l+(count===1?cw/2:cw*i/(count-1)),y=v=>p.t+ch-(v/max)*ch;
 function line(key,color){ctx.beginPath();vals.forEach((v,i)=>{i?ctx.lineTo(x(i),y(v[key])):ctx.moveTo(x(i),y(v[key]))});ctx.strokeStyle=color;ctx.lineWidth=2.5;ctx.lineJoin='round';ctx.lineCap='round';ctx.stroke();vals.forEach((v,i)=>{ctx.beginPath();ctx.arc(x(i),y(v[key]),3,0,Math.PI*2);ctx.fillStyle=color;ctx.fill()})}
 line('income','#4051e9');line('expense','#20b887');
 labels.forEach((l,i)=>{ctx.fillStyle='#a4a8b7';ctx.textAlign='center';ctx.fillText(l.label,x(i),h-7)});
 $('#chartNet').textContent=money(vals.reduce((s,v)=>s+v.income-v.expense,0))+' xalis fərq';
}
function populateCategorySelect(type){const opts=CATEGORIES[type];$('#transactionCategory').innerHTML=opts.map(c=>`<option value="${c.name}">${c.icon} ${c.name}</option>`).join('')}
function openModal(){setType('expense');$('#transactionForm').reset();$('#transactionDate').value=today();populateCategorySelect('expense');$('#modalBackdrop').classList.remove('hidden');setTimeout(()=>$('#transactionName').focus(),50)}
function closeModal(){$('#modalBackdrop').classList.add('hidden')}
function setType(type){$('#transactionType').value=type;$$('.type-option').forEach(b=>b.classList.toggle('selected',b.dataset.type===type));populateCategorySelect(type)}
function navigate(view){
 const titles={overview:'İcmal',transactions:'Əməliyyatlar',budgets:'Büdcələr',goals:'Məqsədlər',insights:'Analitika',settings:'Tənzimləmələr'};
 $$('.view-panel').forEach(p=>p.classList.add('hidden'));$('#'+view+'View').classList.remove('hidden');
 $$('.nav-item[data-view]').forEach(b=>b.classList.toggle('active',b.dataset.view===view));
 $('#pageTitle').textContent=titles[view]||'İcmal';$('#pageCrumb').textContent=titles[view]||'İcmal';
 $('#pageSubtitle').textContent=({overview:'Maliyyə vəziyyətinə ümumi baxış.',transactions:'Bütün gəlir və xərclərini bir yerdə izlə.',budgets:'Aylıq limitlərini qur və xərclərinə nəzarət et.',goals:'Maliyyə hədəflərini planlaşdır və izləy.',insights:'Maliyyə vərdişlərin haqqında daha çox öyrən.',settings:'Hesab və tətbiq parametrlərini idarə et.'})[view];
 $('#sidebar').classList.remove('open');if(view==='transactions')renderAllTransactions();if(view==='budgets')renderBudgets();if(view==='goals')renderGoals();if(view==='insights')renderInsights();
}
function addBudget(){const category=prompt('Büdcə kateqoriyasını yaz (məsələn, Ərzaq):');if(!category)return;const limit=Number(prompt('Aylıq limit (₼):'));if(!limit||limit<=0)return toast('Düzgün limit daxil et.');state.budgets.push({id:uid(),category:category.trim(),limit});save();render();toast('Büdcə yaradıldı.')}
function addGoal(){const name=prompt('Məqsədin adı:');if(!name)return;const target=Number(prompt('Hədəf məbləği:'));if(!target||target<=0)return toast('Düzgün məbləğ daxil et.');const saved=Number(prompt('İndiyə qədər yığılmış məbləğ:',0))||0;state.goals.push({id:uid(),name:name.trim(),target,saved,deadline:''});save();render();toast('Məqsəd yaradıldı.')}
function exportCSV(){const rows=[['Ad','Növ','Kateqoriya','Tarix','Məbləğ','Qeyd'],...state.transactions.map(t=>[t.name,t.type==='income'?'Gəlir':'Xərc',t.category,t.date,t.amount,t.note||''])];const csv='\ufeff'+rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\n');const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8;'}));a.download='zeyneb-finance-emeliyyatlar.csv';a.click();URL.revokeObjectURL(a.href);toast('CSV hesabatı hazırlandı.')}
$$('[data-view]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.view)));
$$('[data-action="add-transaction"]').forEach(b=>b.addEventListener('click',openModal));
$('#mobileMenu').addEventListener('click',()=>$('#sidebar').classList.toggle('open'));
$('#closeModal').addEventListener('click',closeModal);$('#modalBackdrop').addEventListener('click',e=>{if(e.target===$('#modalBackdrop'))closeModal()});
$$('.type-option').forEach(b=>b.addEventListener('click',()=>setType(b.dataset.type)));
$('#transactionForm').addEventListener('submit',e=>{e.preventDefault();const tx={id:uid(),name:$('#transactionName').value.trim(),type:$('#transactionType').value,category:$('#transactionCategory').value,amount:Number($('#transactionAmount').value),date:$('#transactionDate').value,note:$('#transactionNote').value.trim()};if(!tx.name||!tx.amount||tx.amount<=0)return;state.transactions.push(tx);save();render();closeModal();toast('Əməliyyat uğurla əlavə edildi.')});
['typeFilter','categoryFilter','sortFilter'].forEach(id=>$('#'+id).addEventListener('change',renderAllTransactions));
$('#globalSearch').addEventListener('input',()=>{renderAllTransactions();if(!$('#transactionsView').classList.contains('hidden'))return;});
$('#allTransactions').addEventListener('click',e=>{const b=e.target.closest('.delete-tx');if(b&&confirm('Bu əməliyyatı silmək istəyirsən?')){state.transactions=state.transactions.filter(t=>t.id!==b.dataset.id);save();render();toast('Əməliyyat silindi.')}});
$('#budgetList').addEventListener('click',e=>{const b=e.target.closest('.delete-budget');if(b&&confirm('Büdcə silinsin?')){state.budgets=state.budgets.filter(x=>x.id!==b.dataset.id);save();render();toast('Büdcə silindi.')}});
$('#goalList').addEventListener('click',e=>{const b=e.target.closest('.delete-goal');if(b&&confirm('Məqsəd silinsin?')){state.goals=state.goals.filter(x=>x.id!==b.dataset.id);save();render();toast('Məqsəd silindi.')}});
$('#chartPeriod').addEventListener('change',drawChart);window.addEventListener('resize',()=>{clearTimeout(window.resizeTimer);window.resizeTimer=setTimeout(drawChart,100)});
$('#exportButton').addEventListener('click',exportCSV);$('#addBudgetButton').addEventListener('click',addBudget);$('#addGoalButton').addEventListener('click',addGoal);
$('#currencySelect').addEventListener('change',e=>{state.currency=e.target.value;save();render();toast('Valyuta dəyişdirildi.')});
$('#resetData').addEventListener('click',()=>{if(confirm('Demo məlumatları bərpa edilsin?')){state=seed();save();render();toast('Demo məlumatları bərpa olundu.')}});
$('#clearData').addEventListener('click',()=>{if(confirm('Bütün əməliyyat, büdcə və məqsədlər silinsin?')){state={currency:state.currency,transactions:[],budgets:[],goals:[]};save();render();toast('Məlumatlar silindi.')}});
$('#notificationButton').addEventListener('click',()=>toast('Hazırda yeni bildiriş yoxdur.'));
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#globalSearch').focus()}if(e.key==='Escape')closeModal()});

// Login gate: username Zeynəb, access code 2008.
const AUTH_KEY='zeynep_finance_authenticated';
const loginScreen=$('#loginScreen');
let loginInProgress=false;

function revealDashboard(){
  sessionStorage.setItem(AUTH_KEY,'1');
  document.body.classList.remove('auth-locked');
  const shell=$('.app-shell');
  shell.classList.add('entering');
  loginScreen.classList.add('leaving');
  setTimeout(()=>{
    loginScreen.style.display='none';
    setTimeout(()=>shell.classList.remove('entering'),950);
  },760);
}

if(sessionStorage.getItem(AUTH_KEY)==='1'){
  document.body.classList.remove('auth-locked');
  loginScreen.style.display='none';
}

$('#loginForm').addEventListener('submit',e=>{
  e.preventDefault();
  if(loginInProgress)return;
  const username=$('#loginUsername').value.trim().normalize('NFC').toLocaleLowerCase('az');
  const password=$('#loginPassword').value;
  if(username==='zeynəb' && password==='2008'){
    loginInProgress=true;
    $('#loginError').textContent='';
    $('#loginCard').classList.add('success-state');
    setTimeout(revealDashboard,1050);
  }else{
    $('#loginError').textContent='İstifadəçi adı və ya giriş kodu yanlışdır.';
    $('#loginCard').classList.remove('shake');
    void $('#loginCard').offsetWidth;
    $('#loginCard').classList.add('shake');
    $('#loginPassword').value='';
    $('#loginPassword').focus();
  }
});
$('#togglePassword').addEventListener('click',()=>{
  const field=$('#loginPassword');
  const visible=field.type==='password';
  field.type=visible?'text':'password';
  $('#togglePassword').textContent=visible?'Gizlət':'Göstər';
});
$('#logoutButton').addEventListener('click',()=>{
  sessionStorage.removeItem(AUTH_KEY);
  document.body.classList.add('auth-locked');
  loginScreen.style.display='grid';
  loginInProgress=false;
  $('#loginCard').classList.remove('success-state');
  loginScreen.classList.remove('leaving');
  requestAnimationFrame(()=>loginScreen.classList.remove('leaving'));
  $('#loginPassword').value='';
  $('#loginError').textContent='';
  $('#loginUsername').focus();
});

$('#todayLabel').textContent=new Date().toLocaleDateString('az-AZ',{weekday:'long',day:'numeric',month:'long',year:'numeric'}).toUpperCase();
render();
