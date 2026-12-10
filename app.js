const STORE='apicontrol_v1';
const emptyData={apiaries:[],hives:[],harvests:[],finances:[],events:[]};
let data=loadData(), currentForm='';
function loadData(){try{return {...emptyData,...JSON.parse(localStorage.getItem(STORE)||'{}')}}catch{return {...emptyData}}}
function save(){localStorage.setItem(STORE,JSON.stringify(data));render()}
const $=id=>document.getElementById(id);
const money=n=>Number(n||0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const dateBR=s=>s?new Date(s+'T12:00:00').toLocaleDateString('pt-BR'):'';
function esc(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function go(page){
 if(page==='mais'){showToast('Escolha uma seção: Calendário, Financeiro ou Relatórios.');return}
 document.querySelectorAll('.page').forEach(p=>p.classList.toggle('active',p.id==='page-'+page));
 document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('selected',b.dataset.page===page));
 window.scrollTo({top:0,behavior:'smooth'});
}
document.querySelectorAll('[data-page]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.page)));
document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>go(b.dataset.go)));
$('todayButton').textContent=new Date().toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
const fields={
 apiary:[['name','Nome do apiário','text',true],['location','Localização','text',true],['notes','Observações','textarea']],
 hive:[['code','Identificação da colmeia','text',true],['apiaryId','Apiário','apiary',true],['status','Situação','status',true],['notes','Observações','textarea']],
 harvest:[['date','Data da colheita','date',true],['apiaryId','Apiário','apiary',true],['quantity','Quantidade de mel (kg)','number',true],['notes','Observações','textarea']],
 finance:[['type','Tipo','financetype',true],['description','Descrição','text',true],['amount','Valor (R$)','number',true],['date','Data','date',true]],
 event:[['title','Atividade','text',true],['date','Data','date',true],['category','Tipo de atividade','category',true],['notes','Observações','textarea']]
};
const titles={apiary:'Cadastrar apiário',hive:'Cadastrar colmeia',harvest:'Registrar colheita',finance:'Nova movimentação',event:'Agendar atividade'};
function fieldHTML(f){
 const [name,label,type,required]=f;let input='';
 if(type==='apiary') input=`<select name="${name}" required><option value="">Selecione</option>${data.apiaries.map(a=>`<option value="${a.id}">${esc(a.name)}</option>`).join('')}</select>`;
 else if(type==='status') input=`<select name="${name}" required><option>Ativa</option><option>Em observação</option><option>Inativa</option></select>`;
 else if(type==='financetype') input=`<select name="${name}" required><option value="entrada">Entrada</option><option value="despesa">Despesa</option></select>`;
 else if(type==='category') input=`<select name="${name}" required><option>Inspeção</option><option>Colheita</option><option>Manejo</option><option>Manutenção</option><option>Outro</option></select>`;
 else if(type==='textarea') input=`<textarea name="${name}" placeholder="Escreva aqui (opcional)"></textarea>`;
 else input=`<input name="${name}" type="${type}" ${required?'required':''} ${type==='number'?'min="0" step="0.01"':''} ${type==='date'?'value="'+new Date().toISOString().slice(0,10)+'"':''}>`;
 return `<div class="field"><label>${label}</label>${input}</div>`;
}
function openForm(type){
 currentForm=type;$('modalTitle').textContent=titles[type];
 $('formFields').innerHTML=fields[type].map(fieldHTML).join('');
 $('modalBackdrop').hidden=false;
}
document.querySelectorAll('[data-open]').forEach(b=>b.addEventListener('click',()=>openForm(b.dataset.open)));
$('closeModal').onclick=()=> $('modalBackdrop').hidden=true;
$('modalBackdrop').addEventListener('click',e=>{if(e.target===$('modalBackdrop'))$('modalBackdrop').hidden=true});
$('recordForm').addEventListener('submit',e=>{
 e.preventDefault();const fd=new FormData(e.target),o=Object.fromEntries(fd.entries());o.id=Date.now().toString();
 if(currentForm==='hive' && !data.apiaries.length){showToast('Cadastre um apiário antes de cadastrar colmeias.');return}
 if(currentForm==='harvest' && !data.apiaries.length){showToast('Cadastre um apiário antes de registrar colheitas.');return}
 if(currentForm==='harvest')o.quantity=Number(o.quantity);
 if(currentForm==='finance')o.amount=Number(o.amount);
 const bucket={apiary:'apiaries',hive:'hives',harvest:'harvests',finance:'finances',event:'events'}[currentForm];
 data[bucket].unshift(o);$('modalBackdrop').hidden=true;e.target.reset();save();showToast('Registro salvo com sucesso!');
});
function apiaryName(id){return data.apiaries.find(a=>a.id===id)?.name||'Apiário não identificado'}
function card(title,sub,value=''){return `<article class="record-card"><div><h3>${esc(title)}</h3><p>${esc(sub)}</p></div>${value?`<strong class="record-value">${esc(value)}</strong>`:''}</article>`}
function render(){
 $('statApiaries').textContent=data.apiaries.length;
 $('statHives').textContent=data.hives.length;
 const kg=data.harvests.reduce((s,x)=>s+Number(x.quantity||0),0);
 $('statHoney').textContent=kg.toLocaleString('pt-BR')+' kg';
 const inc=data.finances.filter(x=>x.type==='entrada').reduce((s,x)=>s+Number(x.amount||0),0);
 const out=data.finances.filter(x=>x.type==='despesa').reduce((s,x)=>s+Number(x.amount||0),0);
 $('statBalance').textContent=money(inc-out);
 $('productionTotal').textContent=kg.toLocaleString('pt-BR')+' kg';
 $('incomeTotal').textContent=money(inc);$('expenseTotal').textContent=money(out);$('financeBalance').textContent=money(inc-out);
 $('apiaryList').innerHTML=data.apiaries.length?data.apiaries.map(a=>card(a.name,a.location+(a.notes?' • '+a.notes:''))).join(''):'<div class="empty-state">Nenhum apiário cadastrado ainda.</div>';
 $('hiveList').innerHTML=data.hives.length?data.hives.map(h=>card(h.code,apiaryName(h.apiaryId)+' • '+h.status+(h.notes?' • '+h.notes:''))).join(''):'<div class="empty-state">Nenhuma colmeia cadastrada ainda.</div>';
 $('harvestList').innerHTML=data.harvests.length?data.harvests.map(h=>card(apiaryName(h.apiaryId),dateBR(h.date),h.quantity+' kg')).join(''):'<div class="empty-state">Nenhuma colheita registrada ainda.</div>';
 $('financeList').innerHTML=data.finances.length?data.finances.map(f=>card(f.description,dateBR(f.date)+' • '+(f.type==='entrada'?'Entrada':'Despesa'),(f.type==='entrada'?'+ ':'− ')+money(f.amount))).join(''):'<div class="empty-state">Nenhuma movimentação financeira cadastrada.</div>';
 $('eventList').innerHTML=data.events.length?data.events.slice().sort((a,b)=>a.date.localeCompare(b.date)).map(x=>card(x.title,x.category+' • '+dateBR(x.date)+(x.notes?' • '+x.notes:''))).join(''):'<div class="empty-state">Nenhuma atividade agendada.</div>';
 const upcoming=data.events.filter(x=>x.date>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 $('homeEvents').innerHTML=upcoming.length?upcoming.map(x=>card(x.title,x.category+' • '+dateBR(x.date))).join(''):'Nenhuma atividade cadastrada. Adicione tarefas no calendário.';
 $('reportApiaries').textContent=data.apiaries.length;$('reportHives').textContent=data.hives.length;$('reportHarvests').textContent=data.harvests.length;$('reportEvents').textContent=data.events.length;
 $('reportProduction').innerHTML=data.harvests.length?data.harvests.map(h=>`<div class="record-card"><div><h3>${esc(apiaryName(h.apiaryId))}</h3><p>${dateBR(h.date)}</p></div><strong class="record-value">${h.quantity} kg</strong></div>`).join(''):'Ainda não há colheitas registradas.';
}
let toastTimer;function showToast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),2400)}
render();