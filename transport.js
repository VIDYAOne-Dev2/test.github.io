// app.js

const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)],E=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'),day=new Date(Date.now()+19800000).toISOString().slice(0,10)
const names=['Dashboard','Stoppage','Vehicle','Route Planner','Bus Pass','Trip Attendance'],icons=['layout-dashboard','map-pin','bus','route','id-card','clipboard-check']
let stops='Golghar|Civil Lines|Basharatpur|Betiahata|Mohaddipur|Rustampur|Medical Road|Taramandal|Asuran Chowk|Rapti Nagar|GKP|Shahpur'.split('|').map((name,i)=>({id:i+1,name,m:i?i*500:200,fare:800+i*100,status:'Active'}))
let buses=['Tata Starbus','Ashok Leyland Sunshine','Eicher Skyline','Force Traveller'].map((name,i)=>({id:i+1,name,number:'UP 53 AT 402'+i,brand:name.split(' ')[0],seats:40-i*5,owner:i===2?'Contract':'School owned',status:i===3?'Under maintenance':'Active',color:'Yellow'}))
let students='Aarav Sharma|Ishita Singh|Kabir Gupta|Ananya Mishra|Arjun Yadav|Diya Verma|Vivaan Rai|Aditi Patel|Rohan Kumar|Myra Pandey|Dhruv Das|Ira Kapoor|Dev Mehra|Pari Jain|Shaurya Singh|Meera Rao|Kavya Gupta|Vihaan Shah|Aryan Roy|Nitya Singh|Yash Rana|Riya Sen|Ayaan Verma|Anvi Dubey'.split('|').map((name,i)=>({id:101+i,name,grade:'Class '+(i%6+1),section:i%2?'A':'B',address:(i+10)+', '+stops[i%12].name+', Gorakhpur',stop:i<20?i%12+1:'',bus:i<20?1+Math.floor(i%12/4):''}))
for(let [i,k] of [1,1,1,1,4,4,4,7].entries()){Object.assign(students[i+12],{stop:k,bus:Math.ceil(k/4),address:(22+i)+', '+stops[k-1].name+', Gorakhpur'})}
const dirs=['Pickup','Drop-off']
let trips=buses.slice(0,3).flatMap((b,i)=>dirs.map((dir,j)=>({id:i*2+j+1,name:['City Centre','East Line','North Line'][i],bus:b.id,shift:'General',dir,driver:['Raj Kumar','Anil Singh','Ajay Rai'][i],attendant:['Neha Rai','Sita Verma','Asha Singh'][i],points:[0,1,2,3].map(k=>({stop:i*4+(j?4-k:k+1),time:(j?'14':'07')+':'+(10+k*10)}))})))
const key='transport.v1'
let d=JSON.parse(localStorage.getItem(key))||{stops,buses,students,trips,expenses:[],marks:{},bands:[{m:200,fare:2000},{m:6000,fare:2500}],cfg:{school:'Vidya Public School',unit:'Metres',shift:'General',category:'Parking,Toll,Tax,Repair,Other',valid:'2027-03-31'}}
let p=1,t=0,q={},page=0,sel=new Set(),pending={},timer
const dlg=$('dialog'),form=$('#editor'),persist=()=>localStorage.setItem(key,JSON.stringify(d)),get=(l,id)=>d[l].find(x=>x.id==id),sn=id=>get('stops',id)?.name||'—',bn=id=>get('buses',id)?.number||'—'
const fee=x=>d.cfg.distance?d.bands.find(b=>x.m!==''&&+x.m<=b.m)?.fare:x.fare,rs=n=>n==null?'Uncovered':'₹'+(+n).toLocaleString('en-IN')
const unique=a=>[...new Set(a)],ic=n=>n?`<i data-lucide="${n}"></i>`:'',refresh=()=>lucide.createIcons()
const btn=(n,fn,i='',c='')=>`<button type="button" class="${c}" onclick="${fn}" aria-label="${n||i}">${ic(n==='Cancel'?'x':i)}${n}</button>`,edit=fn=>rowActions(fn),pill=v=>`<span class="pill ${['Active','Issued'].includes(v)?'':'warn'}">${E(v)}</span>`
const opts=(a,v)=>a.map(x=>{let [id,n]=Array.isArray(x)?x:[x,x];return `<option value="${E(id)}" ${String(id)==String(v)?'selected':''}>${E(n)}</option>`}).join('')
function f(l,n,v='',type='text',req=false,extra='',wide=false){
if(type==='date')extra+=' data-label="'+(v?displayDate(v):'DD-MMM-YYYY')+'" oninput="this.dataset.label=this.value?displayDate(this.value):\'DD-MMM-YYYY\'"'
let a=`name="${n}" ${req?'required':''} ${extra}`
return `<label class="${wide?'wide':''}">${l}${req?' <span class="text-red-600">*</span>':''}${Array.isArray(type)?`<select ${a}>${opts(type,v)}</select>`:`<input type="${type}" value="${E(v)}" ${a} ${type==='number'?'min="0"':''}>`}</label>`}
const section=l=>`<h2>${l}</h2>`,check=(n,l,v,value="on")=>`<label class="wide row"><input type="checkbox" value="${E(value)}" name="${n}" ${v?'checked':''}>${l}</label>`
function drawer(title,body,save,action='Save'){document.getElementById("toast")?.remove();
form.oninput=null
form.innerHTML=`<div class="head"><div class="row"><span class="mark">${ic(icons[p])}</span><div><h1>${title}</h1><p>Transport / ${names[p]}</p></div></div>${btn('','dlg.close()','x')}</div><div class="fields">${body}</div><div class="foot"><button class="green">${ic('check')}${action}</button>${btn('Cancel','dlg.close()','','red')}</div>`
form.onsubmit=async e=>{e.preventDefault();let a=Object.fromEntries(new FormData(form));for(let k in a)if(typeof a[k]==='string')a[k]=a[k].trim()
try{if(await save(a)===false)return;persist();dlg.close();resetGrid();render();fail('Saved successfully')}catch(e){fail(e.message)}}
dlg.showModal();refresh()}
function up(l,id,a){if(id)Object.assign(get(l,id),a);else d[l].unshift({id:Date.now(),...a})}
function go(i,j=0){document.getElementById("toast")?.remove();resetGrid();p=i;t=j;q={};page=0;sel.clear();pending={};render()}
const head=(title,sub,actions='')=>`<div class="head"><div><h1>${title}</h1>${crumbs()}</div><div class="tools">${actions}</div></div>`
const tabs=a=>`<div class="tabs">${a.map((v,i)=>btn(v,`go(${p},${i})`,'',i===t?'on':'')).join('')}</div>`
const filter=(l,n,items,hint='')=>f(l,n,q[n],items?[['','All'],...items]:'search',false,`placeholder="${hint}" ${items?'onchange':'oninput'}="filterBy(this)"`)
function filterBy(x){q[x.name]=x.value;page=0;sel.clear();let pos=x.selectionStart;render();let el=$('#page [name="'+x.name+'"]');if(el&&pos!=null){el.focus();el.setSelectionRange(pos,pos)}}
const match=(v,k)=>!q[k]||v==q[k],has=(v,k='q')=>String(v).toLowerCase().includes((q[k]||'').toLowerCase()),bar=h=>`<div class="filters">${h}${btn('Clear',`go(${p},${t})`,'rotate-ccw','red')}</div>`
const title=(s,i)=>`<div class="title"><span class="mark">${ic(i)}</span><b>${E(s)}</b></div>`,list=(k,active=false)=>d[k].filter(x=>!active||x.status==='Active').map(x=>[x.id,x.number||x.name]),riders=(k,id)=>d.students.filter(s=>s[k]==id)
function render(){
$('#menu').innerHTML=[0,1,2,3,4,5,7,6].map(i=>!available(i)?"":btn(names[i],`go(${i})`,icons[i],p===i?'on':'')).join('')
$('#menu').lastElementChild.insertAdjacentHTML('beforebegin',btn('Flow Diagram',"location.href='flow.html'",'workflow'))
$('#page').innerHTML=[dashboard,stoppage,vehicle,planner,()=>head('Bus Pass','Generate individual or bulk passes for allotted students.')+allot(true),attendance,settings,reports][p]()
refresh()}





function displayDate(v){if(!v)return '—';let [year,month,date]=v.split('-');return date+'-'+['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][+month-1]+'-'+year}

const demoFathers='Rajesh Manish Amit Sandeep Ajay Rakesh Sunil Prakash Anil Nitin Sanjay Ashok Deepak Mukesh Harish Vijay Dinesh Pankaj Suresh Arvind Mohan Abhay Kunal Gaurav'.split(' ')
for(let child of d.students){
let i=child.id-101
if(students[i]?.name!==child.name)continue
if(!child.fatherName&&!child.father)child.fatherName=demoFathers[i]+' '+child.name.split(' ').at(-1)
if(!child.contact&&!child.mobile)child.contact='+91 98XXX XX'+child.id
}

;
// stops.js

function stoppage(){
let h=head('Stoppage','Manage boarding points, fares and student allotments.',t===0?btn('Create Stoppage','stopForm()','plus','blue'):'')+tabs(['Stoppage Entry','Student Allotment','Distance Fare'])
if(t===1)return h+allot()
if(t===2)return h+distanceCards()
return h+bar(filter('Status','status',['Active','Inactive'])+filter('Allotment','assigned',['Allotted','Unassigned']))+table(['Stoppage name','Distance from school','Stoppage fare','Applicable fare',...(enabled('planner')||enabled('vehicle')?['Route','Vehicle']:[]),'Students','Status','Action'],d.stops.filter(x=>has(x.name)&&match(x.status,'status')&&match(riders('stop',x.id).length?'Allotted':'Unassigned','assigned')).map(x=>[title(x.name,'map-pin'),x.m===''?'—':d.cfg.unit==='Kilometres'?x.m/1000+' km':x.m+' m',rs(x.fare),`<b>${rs(fee(x))}</b>`,...(enabled('planner')||enabled('vehicle')?stopLinks(x):[]),btn(String(riders('stop',x.id).length),`go(1,1);q.stop=${x.id};render()`,'users'),switcher('stops',x),edit(`stopForm(${x.id})`)]))}
function stopForm(id){
let x=get('stops',id)||{},locked=id&&riders('stop',id).length
let suffix=['II','III','IV','V','VI'].find(n=>!d.stops.some(y=>y.name===x.name+'-'+n))||Date.now()
let warn=`Students are allotted here. To change the fare, create a new stoppage named ${x.name}-${suffix}.`
drawer(id?'Edit Stoppage':'Create Stoppage','<div class="wide statusLine">'+section('Stoppage details')+setSwitch('active','Active',x.status!=='Inactive')+'</div>'+f('Stoppage name','name',x.name,'text',true,'placeholder="e.g. Golghar"',true)+f('Stoppage fare (₹)','fare',x.fare,'number',true,'step=".01"')+f('Distance from school (m)','m',x.m,'number',!!d.cfg.distance)+(locked?`<p>${E(warn)}</p>`:'')+(d.cfg.distance?'<p>Distance fares override the stoppage fare.</p>':''),a=>{
a.status=a.active?'Active':'Inactive';if(!a.name||d.stops.some(s=>s.id!==id&&s.name.toLowerCase()===a.name.toLowerCase()))return fail('Enter a unique stoppage name.')
if(locked&&+a.fare!==+x.fare)return fail(warn)
if(a.status==='Inactive'&&(locked||d.routes.some(r=>r.stops.includes(String(id)))||d.trips.some(y=>y.points.some(o=>o.stop==id))))return fail('Reassign students and trips before deactivation.')
if(fee(a)==null)return fail('Add a distance band covering this stop first.')
up('stops',id,a)})
if(locked){form.elements.fare.readOnly=true;form.elements.fare.onfocus=form.elements.fare.onclick=()=>fail(warn)}}
function band(b={}){return `<div class="row wide items-end">${f('Up to (metres)','limit',b.m,'number',true)}${f('Fare amount (₹)','price',b.fare,'number',true)}${btn('','this.parentNode.remove()','trash-2','red')}</div>`}
function fareForm(){drawer('Distance Fare',check('distance','Enable distance fare',d.cfg.distance)+'<p>Enter increasing upper limits in metres. For example, up to 200 m costs ₹2,000. Cover all active stops before enabling.</p>'+d.bands.map(band).join('')+btn('Add distance range',`this.insertAdjacentHTML('beforebegin',band());refresh()`,'plus','wide'),a=>{
let bands=all('[name=limit]').map((x,i)=>({m:+x.value,fare:+all('[name=price]')[i].value}))
if(bands.some((b,i)=>b.m<=(bands[i-1]?.m||0)))return fail('Use increasing, positive distances.')
if(a.distance&&(!bands.length||d.stops.some(s=>s.status==='Active'&&(s.m===''||+s.m>bands.at(-1).m))))return fail('Cover all active stoppages and enter their distances first.')
d.bands=bands;d.cfg.distance=!!a.distance})}
let shown=[]
function allot(pass=false){
shown=d.students.filter(s=>has(s.name+' '+s.id)&&has(s.address,'address')&&['grade','section','stop','bus'].every(k=>match(s[k],k))&&(pass?(s.stop||s.bus):match((s.stop||s.bus)?'Allotted':'Incomplete','state')))
return bar(filter('Address','address',null,'Locality, street, city')+filter('Class','grade',unique(d.students.map(x=>x.grade)))+filter('Section','section',['A','B'])+filter('Stoppage','stop',list('stops'))+(enabled('allowBus')?filter('Vehicle','bus',list('buses')):'')+(pass?'':filter('Allocation','state',['Allotted','Incomplete'])))+table(['<input type="checkbox" aria-label="Select all results" onchange="toggle(0,this.checked)" '+(shown.length&&sel.size===shown.length?'checked':'')+'>','Student','Class',...(pass?['Issue status','Issue date','Expiry date']:['Father’s name','Contact number','Address']),'Stoppage',...(enabled('allowBus')?['Vehicle']:[]),'Action'],shown.map(s=>[`<input type="checkbox" aria-label="Select ${s.id}" onchange="toggle(${s.id},this.checked)" ${sel.has(s.id)?'checked':''}>`,`<b>${s.name}</b><small>ADM ${s.id}</small>`,s.grade+' '+s.section,...(pass?passCells(s.pass):[E(s.fatherName||s.father||'—'),E(s.contact||s.mobile||'—'),E(s.address)]),E(sn(s.stop)),...(enabled('allowBus')?[E(bn(s.bus))]:[]),pass?`<div class="row">${btn(s.pass?'Renew':'Generate',`issue(${s.id})`)}${s.pass?btn('Print',`printPass([${s.id}])`,'printer'):''}</div>`:s.stop?btn('Clear stoppage',`clearStop(${s.id})`,'map-pin-off','red'):btn('Allot',`assign(${s.id})`,'user-plus')]))}
const serving=s=>d.trips.filter(y=>y.bus==s.bus&&y.points.some(o=>o.stop==s.stop))
const roster=y=>d.students.filter(s=>serving(s).includes(y)&&s[y.dir]==y.id)
function issue(id){let ids=id?[id]:[...sel];if(!ids.length)return fail('Select students first.')
drawer('Generate Bus Pass',section(ids.length+' student(s)')+f('Pass design','format',d.cfg.format,['Classic landscape','Portrait','Compact'],true,'',true)+f('Issue date','from',day,'date',true)+f('Valid through','until',d.cfg.valid,'date',true)+check('print','Print after saving',true),a=>{if(a.until<a.from)return fail('Check validity dates.')
d.cfg.format=a.format;ids.forEach(i=>get('students',i).pass={...a,no:'BP-'+i+'-'+String(Date.now()).slice(-5)});if(a.print)setTimeout(()=>printPass(ids),200)},'Save passes')}



function passCard(s,pass,journey){
let kind=pass.format==='Portrait'?'vertical':pass.format==='Compact'?'mini':'horizontal'
return `<article class="busCard ${kind}"><div class="passTop"><span>${E(d.cfg.school)}</span><strong>BUS PASS</strong></div><div class="passBody"><div class="passPerson"><span>${E(s.name.split(' ').map(n=>n[0]).join('').slice(0,2))}</span><div><b>${E(s.name)}</b><div>${E(s.grade)} ${E(s.section)} · SID ${s.id}</div></div></div><div class="passRoute">${E(journey.stop)} · ${E(journey.bus)}</div>${journey.trips.map(t=>'<div>'+E(t)+'</div>').join('')}<div class="passDates">${displayDate(pass.from)} – ${displayDate(pass.until)}</div></div><div class="passBottom"><span>${E(pass.no)}</span><span>Helpline ${E(d.cfg.phone||'—')}</span></div></article>`
}
function samplePass(format,until){return passCard(students[0],{format,from:day,until,no:'BP-101-001'},{stop:'Golghar',bus:'UP 53 AT 4020',trips:['City Centre · Pickup 07:10','City Centre · Drop-off 14:40']})}
function previewPass(){let e=$('#options').elements;$('#passPreview').innerHTML=samplePass(e.format.value,e.valid.value)}
function printPass(ids){
let paper=$('#paper');paper.className=''
paper.innerHTML=ids.map(i=>{let s=get('students',i);return passCard(s,s.pass,{stop:sn(s.stop),bus:bn(s.bus),trips:serving(s).filter(y=>roster(y).includes(s)).map(y=>y.name+' · '+y.dir+' '+y.points.find(o=>o.stop==s.stop).time)})}).join('')
window.print()}

;
// vehicle.js

const kinds=['Vehicle Entry','Maintenance','Other Expenses','Fuel Filling']
function vehicle(){
let h=head('Vehicle','Fleet availability, servicing and running costs.',btn('Student Allotment','go(1,1)','users')+btn(t?'Add record':'Add Vehicle',t?'expense()':'vehicleForm()','plus','blue'))+tabs(kinds)
if(t)return h+bar(filter('Vehicle','bus',list('buses')))+table(['Date','Vehicle','Details','Reading','Cost','Receipt'],d.expenses.filter(x=>x.kind===t&&match(x.bus,'bus')).map(x=>[displayDate(x.date),E(x.vehicleNumber||bn(x.bus)),E(x.type)+'<small>'+E(x.vendor)+'</small>',E(x.km||'—'),rs(x.cost),btn('Print slip',`slip(${x.id})`,'printer')]))
return h+bar(filter('Ownership','owner',['School owned','Contract'])+filter('Status','status',['Active','Under maintenance','Inactive']))+table(['Vehicle','Registration','Ownership','Peak seats used','Next service','Status','Action'],d.buses.filter(x=>has(x.name+x.number)&&match(x.owner,'owner')&&match(x.status,'status')).map(x=>[title(x.name,'bus'),E(x.number),x.owner,peak(x.id)+' / '+x.seats,displayDate(x.next),switcher('buses',x),edit(`vehicleForm(${x.id})`)]))}
const db=new Promise((resolve,reject)=>{let req=indexedDB.open('Transport-files',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})
async function downloadDoc(key){let r=(await db).transaction('files').objectStore('files').get(key);r.onsuccess=()=>{if(!r.result)return fail('File unavailable');let a=document.createElement('a');a.href=URL.createObjectURL(r.result);a.download=r.result.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}}
const docs=['RC','Insurance','Fitness','PUC','Permit','Contract','Road tax']
function vehicleForm(id){
let x=get('buses',id)||{},v=(l,k,type='text',r=false)=>f(l,k,x[k],type,r)
drawer(id?'Edit Vehicle':'Add Vehicle',section('Vehicle details')+v('Vehicle name','name','text',true)+v('Registration no.','number','text',true)+v('Brand','brand')+v('Model','model')+v('Vehicle class','class',['School bus','Mini bus','Van','Car','Other'])+v('Model year','year','number')+v('Seats','seats','number',true)+v('Colour','color')+v('Fuel type','fuel',['Diesel','Petrol','CNG','Electric','Hybrid'])+v('Odometer (km)','km','number')+v('Chassis no.','chassis')+v('Engine no.','engine')+section('Ownership & contract')+v('Ownership','owner',['School owned','Contract'])+v('Organised by','by',['School','Individual / Parent','Agency'])+v('Owner / agency','agency')+v('Contact number','contact','tel')+v('Contract start','start','date')+v('Contract end','end','date')+section('Maintenance')+'<div class="wide statusLine">'+setSwitch('active','Active',x.status==='Active'||!id)+setSwitch('repair','Under maintenance',x.status==='Under maintenance')+'</div>'+v('Next service','next','date')+v('Next service (km)','due','number')+v('Maintenance remarks','note')+section('Registration and insurance')+v('Registration date','reg','date')+v('RC expiry','rcEnd','date')+v('Insurer','insurer')+v('Policy number','policy')+v('Insurance start','ins','date')+v('Insurance end','insEnd','date')+v('Fitness expiry','fitness','date')+v('PUC expiry','puc','date')+v('Permit no.','permit')+v('Permit expiry','expiry','date')+section('Upload documents')+'<p>Choose a PDF or image for each document. Select a new file to replace it. Sample files stay in this browser.</p>'+docs.map((n,i)=>f(n,'doc'+i,'','file',false,'accept=".pdf,image/*"',true)+(x.files?.[i]?btn('Download '+n,`downloadDoc('${id}-${i}')`,'download'):'')).join(''),async a=>{
a.status=a.repair?'Under maintenance':a.active?'Active':'Inactive';if(!a.name||!a.number||+a.seats<1||d.buses.some(b=>b.id!==id&&b.number.toLowerCase()===a.number.toLowerCase()))return fail('Check name, unique registration and seat count.')
if(id&&(a.status!=='Active'&&(riders('bus',id).length||d.routes.some(r=>r.buses.includes(String(id)))||d.trips.some(y=>y.bus==id))))return fail('Reassign riders and trips before withdrawing a vehicle.')
if(a.owner==='Contract'&&(!a.agency||!a.start||!a.end))return fail('Enter agency and contract dates.')
if([['ins','insEnd'],['start','end'],['reg','rcEnd']].some(([l,r])=>a[r]&&a[r]<a[l]))return fail('Check start and end dates.')
a.id=id||Date.now();a.files={...x.files}
let database=await db,tx=database.transaction('files','readwrite')
docs.forEach((n,i)=>{let file=a['doc'+i];if(file?.name){tx.objectStore('files').put(file,a.id+'-'+i);a.files[i]=file.name}delete a['doc'+i]})
await new Promise((ok,no)=>{tx.oncomplete=ok;tx.onabort=()=>no(tx.error)})
up('buses',id,a)})
for(let name of ['active','repair'])form.elements[name].onchange=e=>{if(e.target.checked)form.elements[name==='active'?'repair':'active'].checked=false}
let owner=form.elements.owner;owner.onchange=()=>{for(let k of ['agency','contact','start','end','doc5']){let el=form.elements[k];el.closest('label').hidden=el.disabled=owner.value!=='Contract';el.required=!el.disabled&&['agency','start','end'].includes(k)}};owner.onchange();groupVehicle()}
function expense(){
let fuel=t===3,service=t===1
drawer(kinds[t],f('Vehicle','bus','',list('buses'),true)+f('Date','date',day,'date',true)+f('Type','type','',fuel?('Diesel,Petrol,CNG,Charging').split(','):service?(d.cfg.services||'Scheduled service,Repair,Tyres,Oil change,Breakdown').split(','):d.cfg.category.split(','),true)+f('Vendor / workshop','vendor')+f('Odometer (km)','km','','number',t!==2)+(fuel?f('Quantity (L / kg / kWh)','qty','','number',true,'step=".01"')+f('Rate (₹)','rate','','number',true,'step=".01"'):'')+(service?f('Next maintenance','next','','date')+f('Parts replaced','parts')+f('Service status','service',['Completed','In progress']):'')+f('Cost (₹)','cost','','number',true,'step=".01"')+f('Invoice no.','invoice')+f('Payment method','payment','',['Cash','UPI','Bank transfer','Card','Credit'])+f('Assigned person','person')+f('Remarks','remark','','text',false,'',true),a=>{
let b=get('buses',a.bus)
if(a.km&&+a.km<+b.km)return fail('Reading must be at least '+b.km+' km.')
if(a.next&&a.next<a.date)return fail('Check next service date.')
if(a.next)b.next=a.next;if(a.km)b.km=a.km
d.expenses.unshift({...a,kind:t,id:Date.now()})})
if(fuel)form.oninput=()=>{let e=form.elements;e.cost.value=(e.qty.value*e.rate.value).toFixed(2)}}
function slip(id){$('#paper').className='';let x=get('expenses',id);$('#paper').innerHTML=`<article class="wide"><h2>${E(d.cfg.school)} · ${kinds[x.kind]}</h2>Slip #${id} · ${E(x.vehicleNumber||bn(x.bus))}${Object.entries(x).filter(([k,v])=>v&&!['kind','id','bus','cost'].includes(k)).map(([k,v])=>`<div>${k.toUpperCase()} — ${E(['date','next'].includes(k)?displayDate(v):v)}</div>`).join('')}<h2>Total ${rs(x.cost)}</h2><br>Authorised signature ___________________</article>`;window.print()}



;
// trips.js

function routes(){return head('Route Planner','Choose a route and set arrival times for each stop.',btn('Plan Trip','plan()','plus','blue'))+routeTabs()+bar(filter('Route','q',null,'Search route')+filter('Vehicle','bus',list('buses'))+filter('Direction','dir',dirs))+table(['Route','Trip','Vehicle','Stoppages & arrival','Assigned staff','Seats used','Action'],d.trips.filter(y=>has(y.name)&&['bus','dir'].every(k=>match(y[k],k))).map(y=>[`<b>${E(y.name)}</b>`,y.dir+' · '+y.points[0].time,E(bn(y.bus)),`<details><summary class="cursor-pointer text-sky-600">${y.points.length} stops</summary>${y.points.map(o=>`<small>${o.time} · ${E(sn(o.stop))}</small>`).join('')}</details>`,E(y.driver)+'<small>'+E(y.attendant)+'</small>',loadTrip(y)+' / '+get('buses',y.bus).seats,edit(`plan(${y.id})`)]))}
function point(o={}){return `<div class="wide row">${f('Stoppage','point',o.stop,[['','Choose stop'],...list('stops',true)],true)}${f('Arrival','time',o.time,'time',true)}${btn('','this.parentNode.remove()','trash-2','red')}</div>`}
function plan(id){let y=get('trips',id)||{}
drawer(id?'Edit Trip':'Plan Trip',f('Route name','name',y.name,[['','Select route'],...d.routes.map(r=>r.name)],true,'onchange="chooseRoute(this.value)"',true)+f('Vehicle','bus',y.bus,vehicleOptions(d.routes.find(r=>r.name===y.name)),true,'',true)+f('Trip','dir',y.dir,dirs)+section('Trip staff (optional)')+f('Driver','driver',y.driver,'text',false)+f('Attendant','attendant',y.attendant,'text',false)+f('Additional staff','staff',y.staff,'text',false,'',true)+section('Stoppages in travel order')+(y.points||[{}]).map(point).join('')+btn('Add stoppage','addTripStop(this)','plus','wide'),a=>{
let route=d.routes.find(r=>r.name===a.name);if(!route||!get("buses",a.bus))return fail("Choose an active vehicle and route.");if(route?.buses.length&&!route.buses.includes(String(a.bus)))return fail('Choose a vehicle assigned to this route.');a.points=all('[name=point]').map((x,i)=>({stop:x.value,time:all('[name=time]')[i].value}))
if(!a.name||!a.points.length||unique(a.points.map(x=>x.stop)).length!==a.points.length||a.points.some((o,i)=>i&&o.time<=a.points[i-1].time))return fail('Use distinct stops with increasing arrival times.')
if(d.trips.some(x=>x.id!==id&&(x.bus==a.bus||a.driver&&x.driver===a.driver||a.attendant&&x.attendant===a.attendant)&&x.points[0].time<=a.points.at(-1).time&&x.points.at(-1).time>=a.points[0].time))return fail('Vehicle or crew already scheduled at this time.')
if(id&&roster(y).some(s=>s.bus!=a.bus||a.dir!==y.dir||!a.points.some(o=>o.stop==s.stop)))return fail('Reassign existing students before changing their trip coverage.')
let affected=d.students.filter(s=>s.bus==a.bus&&a.points.some(o=>o.stop==s.stop)&&(id&&s[a.dir]==id))
a.id=id||Date.now();affected.forEach(s=>s[a.dir]=a.id);if(!route)d.routes.push({id:Date.now(),name:a.name,buses:[a.bus],stops:a.points.map(o=>o.stop)});else{route.stops=unique([...route.stops,...a.points.map(o=>o.stop)]);route.buses=unique([...route.buses,a.bus])}up('trips',id,a)})}
function saveMarks(){for(let [k,status] of Object.entries(pending))d.marks[k]={...snapshot(k),status,time:new Date().toLocaleTimeString('en-IN')};persist();pending={};sel.clear();render();fail('Attendance saved')}
if(!d.routes){d.routes=unique(d.trips.map(y=>y.name)).map((name,i)=>{let ts=d.trips.filter(y=>y.name===name);return {id:i+1,name,buses:unique(ts.map(y=>String(y.bus))),stops:unique(ts.flatMap(y=>y.points.map(o=>String(o.stop))))}});for(let s of d.students)for(let y of serving(s))s[y.dir]??=y.id;persist()}

function addTripStop(button){
button.insertAdjacentHTML('beforebegin',point())
refresh()
let el=button.previousElementSibling.querySelector('select')
el.focus();button.scrollIntoView({block:'nearest'})}
function chooseRoute(name){
let r=d.routes.find(x=>x.name===name)
let box=form.elements.bus
box.innerHTML=opts(vehicleOptions(r),'')
if(!r)return
if(r.review)fail('Earlier selections were not saved. Check the stops and vehicle before saving this trip.')
let button=form.querySelector('[aria-label="Add stoppage"]')
form.querySelectorAll('[name=point]').forEach(x=>x.closest('.row').remove())
button.insertAdjacentHTML('beforebegin',r.stops.length?r.stops.map(stop=>point({stop})).join(''):point())
refresh()}

function vehicleOptions(route){
let active=d.buses.filter(b=>b.status==='Active')
let linked=active.filter(b=>route?.buses.includes(String(b.id)))
let choices=linked.length?linked:active
return choices.length?choices.map(b=>[b.id,b.number+' · '+b.name+' · '+b.seats+' seats']):[['','No active vehicles. Add one in Vehicle.']]}

;
// grid.js

let grid,sortKey=-1,descending=false,search='',rowsPerPage=[5,10,20,50,100].includes(Number(localStorage.transportSize))?Number(localStorage.transportSize):20
function resetGrid(){sortKey=-1;descending=false;search='';page=0;sel.clear()}
function fail(s){
$('#toast')?.remove()
let el=document.createElement('div'),ok=/saved|updated|exported/i.test(s)
el.id='toast';el.className=ok?'success':'notice';el.role='status'
el.innerHTML=ic(ok?'circle-check':'info')+`<span>${E(s)}</span>`+btn('','this.parentElement.remove()','x')
;(dlg.open?dlg:document.body).append(el);refresh();clearTimeout(timer);timer=setTimeout(()=>el.remove(),5000);return false}
function plain(v){let a=document.createElement('div');a.innerHTML=v;if(a.querySelector('time'))return a.querySelector('time').dateTime;a.querySelector('.stopSummary button')?.remove();if(a.querySelector('[aria-label^="Mark "]'))return a.textContent.trim();for(let x of a.querySelectorAll('small,br'))x.before(' ');for(let x of a.querySelectorAll('input,select'))x.replaceWith(x.type==='checkbox'?(x.checked?'Yes':'No'):x.value);return a.textContent.trim()}
function table(cols,rows){
let people=cols[0].includes('checkbox')
if(people){cols.splice(0,1,'SID');rows.forEach((r,i)=>{r[0]=String(shown[i].id);r[1]=r[1].split('<small>')[0]})}
let data=rows.map((r,i)=>({r,id:p===5?r[0]:people?shown[i].id:i+1,cells:r.map(plain)})).filter(x=>x.cells.join(' ').toLowerCase().includes(search.toLowerCase()))
if(sortKey>=0&&sortKey<cols.length)data.sort((a,b)=>a.cells[sortKey].replace(/[₹,]/g,'').localeCompare(b.cells[sortKey].replace(/[₹,]/g,''),'en',{numeric:true})*(descending?-1:1))
grid={cols,data}
queueMicrotask(()=>{let x=$('th input[type=checkbox]');if(x)x.indeterminate=sel.size>0&&sel.size<data.length})
let count=data.length,total=Math.max(1,Math.ceil(count/rowsPerPage));page=Math.min(total-1,Math.max(0,page))
let start=page*rowsPerPage,visible=data.slice(start,start+rowsPerPage),selected=data.filter(x=>sel.has(x.id)).length
return `<div class="gbar"><div class="find">${ic('search')}<input id="query" type="search" placeholder="Search all columns" aria-label="Search all columns" value="${E(search)}" oninput="search=this.value;sel.clear();page=0;let pos=this.selectionStart;render();let input=$('#query');input.focus();input.setSelectionRange(pos,pos)"></div><span>${selected?selected+' selected':count+' records'}</span><div class="tools">${selected?selectionActions():''}${btn('Export CSV','outputGrid(false)','download')}</div></div>${p===5?attendanceBar(q.dir||'Pickup'):''}<div class="overflow-auto dataScroll"><table><thead><tr><th><input aria-label="Select all results" type="checkbox" ${count&&selected===count?'checked':''} onchange="grid.data.forEach(x=>this.checked?sel.add(x.id):sel.delete(x.id));render()"></th>${cols.map((h,i)=>`<th>${['Action','Receipt'].includes(h)?h:btn(h,`descending=sortKey===${i}?!descending:false;sortKey=${i};page=0;render()`,sortKey===i?(descending?'arrow-down':'arrow-up'):'arrow-up-down')}</th>`).join('')}</tr></thead><tbody>${visible.map(x=>`<tr class="${sel.has(x.id)?'picked':''}"><td><input aria-label="Select ${x.id}" type="checkbox" ${sel.has(x.id)?'checked':''} onchange="this.checked?sel.add(${x.id}):sel.delete(${x.id});render()"></td>${x.r.map((v,j)=>`<td class="${cols[j]==='Contact number'?'contactCell':cols[j]==='Student'?'studentCell':cols[j]==='Address'?'addressCell':''}">${v}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length+1}" class="text-center">No matching records</td></tr>`}</tbody></table></div><div class="foot"><div class="row">Rows per page <select aria-label="Rows per page" onchange="changePageSize(this.value)">${opts([5,10,20,50,100],rowsPerPage)}</select>${count?`${start+1}–${Math.min(start+rowsPerPage,count)} of ${count}`:'0 records'}</div><div class="row">${page?btn('Previous','page--;render()','chevron-left'):''} Page ${page+1} of ${total} ${page<total-1?btn('Next','page++;render()','chevron-right'):''}</div></div>`}
function changePageSize(value){
rowsPerPage=Number(value);localStorage.transportSize=value;page=0;render()}
function selectionActions(){
let out=p===1&&t===1?btn('Allot students','assign()','user-plus','blue'):p===4?btn('Generate passes','issue()','id-card','blue'):''
if(p===4&&[...sel].every(id=>get('students',id)?.pass))out+=btn('Print passes','printPass([...sel])','id-card')
return out+btn('Print','outputGrid(true)','printer')+btn('Clear selection','sel.clear();render()','x','red')}
function outputGrid(print){
if(print&&!sel.size)return fail('Select records to print.')
let {cols,data}=grid,rows=data.filter(x=>!sel.size||sel.has(x.id)).map(x=>x.cells)
if(!rows.length)return fail('Select records or change the filters.')
let values=[cols,...rows].map(r=>r.filter((_,i)=>!['Action','Receipt'].includes(cols[i])))
let label=$('#page h1').textContent+(p===7?(detail?' Details':' Summary'):'')+' '+($('.tabs .on')?.textContent||'')
if(print){$('#paper').className='';$('#paper').innerHTML=`<div class="wide"><h2>${E(d.cfg.school)} · ${E(label)}</h2><table>${values.map(r=>`<tr>${r.map(c=>`<td>${E(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;window.print();return}
let csv=values.map(r=>r.map(c=>'"'+(/^\s*[=+@-]/.test(c)?"'":'')+c.replaceAll('"','""')+'"').join(',')).join('\r\n')
let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff',csv],{type:'text/csv'}));a.download=label.trim()+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);fail('Records exported')}
function toggleStatus(l,id){
let x=get(l,id),active=x.status==='Active',k=l==='stops'?'stop':'bus'
if(active&&(riders(k,id).length||d.trips.some(y=>k==='stop'?y.points.some(o=>o.stop==id):y.bus==id)||d.routes.some(y=>y[k==='stop'?'stops':'buses'].includes(String(id)))))return fail('Move students and route assignments before switching this off.')
x.status=active?'Inactive':'Active';persist();render();fail('Status updated')}
function switcher(l,x){if(x.status==='Under maintenance')return pill(x.status)
return `<button class="switch" type="button" role="switch" aria-checked="${x.status==='Active'}" onclick="toggleStatus('${l}',${x.id})"><i></i>${x.status}</button>`}
function setSwitch(n,l,v){return `<label class="switch"><input type="checkbox" name="${n}" ${v?'checked':''}><i></i>${l}</label>`}


;
// options.js

d.routes??=[]
for(let r of d.routes){
let trips=d.trips.filter(y=>y.name===r.name)
for(let key of ['buses','stops']){
let ids=(r[key]||[]).map(String)
if(ids.includes('on'))r.review=true
r[key]=unique([...ids.filter(i=>get(key,i)),...trips.flatMap(y=>key==='buses'?[String(y.bus)]:y.points.map(o=>String(o.stop)))])
}}
names.push('Settings');icons.push('settings-2')
const enabled=()=>true,available=()=>true
d.cfg.costs=false;d.cfg.journey='Pickup'
function stopLinks(x){
let a=d.routes.filter(y=>y.stops.includes(String(x.id))),b=d.trips.filter(y=>y.points.some(o=>o.stop==x.id))
return [unique([...a,...b].map(y=>y.name)).map(E).join('<br>')||'—',unique([...a.flatMap(y=>y.buses),...b.map(y=>y.bus),...riders('stop',x.id).map(s=>s.bus)].filter(Boolean).map(bn)).map(E).join('<br>')||'—']}
function routeForm(id){
let x=get('routes',id)||{}
let boxes=(key,l)=>`<div class="wide boxes">${list(l,true).map(([i,label])=>check(key,E(label),x[key]?.includes(String(i)),i)).join('')||'No active records'}</div>`
drawer(id?'Edit Route':'Create Route',f('Route name','name',x.name,'text',true,'',true)+section('Choose stoppages')+boxes('stops','stops')+section('Vehicles serving these stops (optional)')+boxes('buses','buses')+'<p>You can set arrival times and assign staff later under Scheduled Trips.</p>',a=>{
let data=new FormData(form);a.stops=data.getAll('stops');a.buses=data.getAll('buses')
if(!a.name||d.routes.some(y=>y.id!==id&&y.name.toLowerCase()===a.name.toLowerCase()))return fail('Enter a unique route name.')
if(!enabled('multi')&&a.buses.length>1)return fail('Choose one vehicle or allow several in Settings.')
if(id){let linked=d.trips.filter(y=>y.name===x.name);if(linked.some(y=>!a.buses.includes(String(y.bus))||y.points.some(o=>!a.stops.includes(String(o.stop)))))return fail('Update the scheduled trips before removing stops or vehicles.');linked.forEach(y=>y.name=a.name)}a.review=false;up('routes',id,a)})}
function planner(){
if(t===2)return instructions()
if(!t)return routes()
return head('Route Planner','Link stops and vehicles. Trip times are optional.',btn('Create Route','routeForm()','plus','blue'))+routeTabs()+table(['Route','Stoppages','Vehicles','Trips','Action'],d.routes.map(x=>[title(x.name,'route')+(x.review?'<small>Review stops and vehicles</small>':''),shortStops(x.stops),x.buses.map(i=>E(bn(i))).join('<br>')||'—',d.trips.filter(y=>y.name===x.name).length,`<div class="row">${edit(`routeForm(${x.id})`)}${btn('Add trip',`fromRoute(${x.id})`,'plus')}</div>`]))}
function fromRoute(id){let x=get('routes',id);plan();form.elements.namedItem('name').value=x.name
chooseRoute(x.name)}
function attendance(){
let dt=q.day||day,dir=q.dir||d.cfg.journey||'Pickup',rows=[]
for(let s of d.students){
let y=get('trips',s[dir]),route=y?.name||d.routes.find(r=>r.stops.includes(String(s.stop))&&r.buses.includes(String(s.bus)))?.name||'—'
if(!match(route,'route')||!match(s.bus,'bus')||!match(s.stop,'stop')||!match(y?.id,'trip'))continue
let k=dt+'_'+dir+'_'+(y?.id||0)+'_'+s.id,record=d.marks[k]||d.marks[dt+'_'+y?.id+'_'+s.id],status=pending[k]??record?.status
rows.push([s.id,s.name,s.grade,E(sn(s.stop)),E(bn(s.bus)),E(route),y?.points.find(o=>o.stop==s.stop)?.time||'—',`<label class="row"><input aria-label="Mark ${s.id}" type="checkbox" ${['Boarded','Dropped off'].includes(status)?'checked':''} onchange="pending['${k}']=this.checked?'${dir==='Pickup'?'Boarded':'Dropped off'}':'Absent';render()">${E(status||'')}</label>`])}
return '<div class="attendance">'+head('Trip Attendance','Tick the attendance box for one child, or select rows on the left to mark a group.')+bar(f('Date','day',dt,'date',true,'onchange="filterBy(this)"')+f('Journey','dir',dir,dirs,false,'onchange="q.trip=null;filterBy(this)"')+filter('Route','route',unique([...d.routes,...d.trips].map(y=>y.name)))+filter('Vehicle','bus',list('buses'))+filter('Stoppage','stop',list('stops'))+filter('Trip','trip',d.trips.filter(y=>y.dir===dir).map(y=>[y.id,y.name+' '+y.points[0].time])))+table(['SID','Student','Class','Stoppage','Vehicle','Route','Time',dir==='Pickup'?'Picked up':'Dropped off'],rows)+'</div>'}


;
// school.js

function settings(){
let c=d.cfg
function group(key,title,icon,values){
return `<section class="setup"><h2>${ic(icon)}${title}</h2><div class="row">${f('New '+(key==='category'?'expense head':'service type'),key,'','text',false,'maxlength="50" onkeydown="if(event.key===\'Enter\'){event.preventDefault();addType(this.name)}"')}${btn('Add',`addType('${key}')`,'plus','blue')}</div><div id="${key}List" class="typeList">${values.split(',').map(s=>s.trim()).filter(Boolean).map(chip).join('')}</div></section>`}
return head('Settings','Manage vehicle expenses, service types and bus passes.',btn('Save settings','saveOptions()','check','green')+btn('Cancel','render()','x','red'))+`<form id="options" onsubmit="return false">${group('category','Expense heads','wallet',c.category)}${group('services','Service types','wrench',c.services||'Scheduled service,Repair,Tyres,Oil change,Breakdown')}<section class="setup"><h2>${ic('id-card')}Bus pass</h2>${f('Bus pass format','format',c.format,['Classic landscape','Portrait','Compact'],false,'onchange="previewPass()"')}${f('Default expiry date','valid',c.valid,'date',true,'onchange="previewPass()"')}<div class="passLabel">Sample preview</div><div id="passPreview"></div></section></form>`}
function chip(s){return `<span><b>${E(s)}</b>${btn('','this.parentElement.remove()','x','red')}</span>`}
function addType(k){
let x=$('#options').elements[k],v=x.value.trim(),list=$('#'+k+'List')
if(!v||v.includes(',')||[...list.querySelectorAll('b')].some(y=>y.textContent.toLowerCase()===v.toLowerCase()))return fail('Enter one new name at a time.')
list.insertAdjacentHTML('beforeend',chip(v));x.value='';refresh();return true}
function saveOptions(){
let o=$('#options');if(!o.reportValidity())return
let cfg={format:o.elements.format.value,valid:o.elements.valid.value}
for(let k of ['category','services']){
if(o.elements[k].value.trim()&&!addType(k))return
cfg[k]=all('#'+k+'List b').map(x=>x.textContent).join(',')
if(!cfg[k])return fail('Keep at least one expense head and one service type.')}
Object.assign(d.cfg,cfg);persist();render();fail('Settings saved')}
function distanceCards(){
return `<div class="head"><h2>Distance fare · ${d.cfg.distance?'Enabled':'Disabled'}</h2>${btn('Edit distance fares','fareForm()','sliders-horizontal','blue')}</div><div class="infoBox">${ic('info')}<div><b>How distance fares work</b><p>When this is on, the fare depends on distance instead of the stoppage. For example, “Up to 200 m” includes exactly 200 m.</p></div></div><div class="fares">${d.bands.map((x,i)=>`<section class="tone${i%4}"><div class="row">${ic('milestone')} ${i?'Over '+d.bands[i-1].m+' m to ':'Up to '}${x.m} m</div><strong>${rs(x.fare)}</strong><small>Stoppages · ${d.stops.filter(s=>s.m!==''&&+s.m<=x.m&&(!i||s.m>d.bands[i-1].m)).length}</small></section>`).join('')||'Add your first distance range to get started.'}</div>`}
function shortStops(ids){
let names=ids.map(i=>E(sn(i)))
return `<div class="stopSummary">${names.slice(0,5).join(', ')||'—'}${ids.length>5?`<span hidden>, ${names.slice(5).join(', ')}</span><button type="button" onclick="this.previousElementSibling.hidden=!this.previousElementSibling.hidden;this.textContent=this.previousElementSibling.hidden?'See more':'See less'">See more</button>`:''}</div>`}
function reserve(bus,people=d.students){return people.filter(s=>s.bus==bus&&!s.Pickup&&!s['Drop-off']).length}
function loadTrip(y,people=d.students){return reserve(y.bus,people)+people.filter(s=>s.bus==y.bus&&s[y.dir]==y.id).length}
function peak(bus,people=d.students){return Math.max(reserve(bus,people),...d.trips.filter(y=>y.bus==bus).map(y=>loadTrip(y,people)))}
let group=[]
function assign(id){
group=d.students.filter(s=>id?s.id===id:sel.has(s.id));if(!group.length)return fail('Select students first.')
let single=group.length===1,s=single?group[0]:{},keep=single?[]:[['keep','Keep current']]
drawer('Student Allotment',section(s.name||group.length+' students selected')+f('Stoppage','stop',s.stop??'keep',[...keep,['','No stoppage'],...list('stops',true)],false,'onchange="choices()"',true)+f('Vehicle','bus',s.bus??'keep',[...keep,['','No vehicle'],...list('buses',true)],false,'onchange="choices()"',true)+'<div class="wide" id="choices"></div>'+(group.every(x=>x.stop)?check('remove','Remove allotment',false):''),a=>{
let proposed=d.students.map(x=>{
if(!group.includes(x))return x
let stop=a.remove?'':a.stop==='keep'?x.stop:a.stop,bus=a.remove?'':a.bus==='keep'?x.bus:a.bus
let next={...x,stop,bus}
for(let k of dirs)next[k]=a.remove?'':a[k]===undefined||a[k]==='keep'?(x.bus==bus&&x.stop==stop?x[k]:''):a[k]
if(x.bus!=bus||x.stop!=stop||dirs.some(k=>x[k]!=next[k]))delete next.pass
return next})
if(!a.remove&&proposed.some((x,i)=>group.includes(d.students[i])&&!x.stop&&!x.bus))return fail('Choose a stoppage or a vehicle.')
d.students=proposed})
if(form.elements.remove)form.elements.remove.onchange=e=>{for(let x of form.querySelectorAll('select'))x.disabled=e.target.checked}
choices(s)}
function choices(s={}){
let a=Object.fromEntries(new FormData(form)),isBulk=group.length>1
let bus=a.bus==='keep'?group[0].bus:a.bus
if(!bus||(a.bus==='keep'&&group.some(x=>x.bus!=bus))){$('#choices').innerHTML='<p>Choose a vehicle to see its trips. Changing a stop or vehicle clears any previous trip selection.</p>';return}
let ts=d.trips.filter(y=>y.bus==bus&&group.every(x=>y.points.some(o=>o.stop==(a.stop==='keep'?x.stop:a.stop))))
$('#choices').innerHTML=dirs.map(dir=>f(dir+' trip (optional)',dir,s[dir]??(isBulk?'keep':''),[...(isBulk?[['keep','Keep if stop and vehicle are unchanged']]:[]),['','No trip'],...ts.filter(y=>y.dir===dir).map(y=>[y.id,y.name+' · '+y.points[0].time+' · '+loadTrip(y)+' / '+get('buses',bus).seats+' seats'])])).join('')+'<p>Only trips serving all selected stops appear. With no trip selected, one seat per student is reserved on every run of this vehicle. A new stop or vehicle clears previous trips.</p>'}
function bulkAttendance(absent){
if(!sel.size)return fail('Select students using the first column.')
let dir=q.dir||'Pickup',dt=q.day||day
for(let x of grid.data.filter(x=>sel.has(x.id))){
let s=get('students',x.id)
pending[dt+'_'+dir+'_'+(s[dir]||0)+'_'+s.id]=absent?'Absent':dir==='Pickup'?'Boarded':'Dropped off'}
sel.clear();render();fail('Attendance updated. Click Save attendance to confirm.')}




;
// guide.js

function routeTabs(){return tabs(['Scheduled Trips','Routes','Instructions'])}
function instructions(){
const steps=[
['route','Create a route','Name the route, select the stops and choose the buses that serve them. You can add a bus later.','Routes','go(3,1)'],
['calendar-clock','Schedule a trip','Click Add trip on a route. Choose pickup or drop-off, then select a bus. Enter stops in travel order with increasing arrival times.','Scheduled Trips','go(3,0)'],
['contact','Assign the team','Add the driver and attendant if known. Both are optional. Check that the bus and crew have time to finish the previous run.','Plan Trip','plan()'],
['graduation-cap','Allot students','Select students, click Allot students and choose a stop and bus. Choose pickup and drop-off trips separately.','Student Allotment','go(1,1)'],
['clipboard-check','Mark attendance','Filter by date, journey and trip. Tick each child who travelled. For a group, select the rows, mark attendance and save.','Trip Attendance','go(5)']]
return head('Route Planner','A route lists the stops. A scheduled trip adds a time, bus and staff.')+routeTabs()+`<div class="lesson">
<section class="example"><div class="row"><h2>Example · Morning pickup</h2><span>Bus 01 · 40 seats</span></div>
<div class="journey">${[['users','Students','Ready to board'],['map-pin','Stoppage 1','7:00 am'],['bus','Stoppage 2','7:15 am'],['school','School','7:35 am']].map(([i,n,v],j)=>`<div><span class="tone${j}">${ic(i)}</span><b>${n}</b><small>${v}</small></div>`).join('')}</div>
<div class="staff">${ic('user-round')}Mr. Driver ${ic('contact')} Mrs. Attendant</div></section>
<div class="lessonSteps">${steps.map(([icon,title,desc,link,action],i)=>`<section><span class="tone${i%4}">${ic(icon)}</span><h2>${i+1}. ${title}</h2><p>${desc}</p>${btn(link,action,'arrow-up-right')}</section>`).join('')}</div>
</div>`}
function passCells(x){
let date=v=>v?`<time datetime="${v}">${displayDate(v)}</time>`:'—'
return [x?pill(x.until<day?'Expired':x.from>day?'Scheduled':'Issued'):'<span class="notIssued">Not issued</span>',date(x?.from),date(x?.until)]}
function attendanceBar(dir){
let count=Object.keys(pending).length
return `<div class="attActions"><div class="tools" ${sel.size?'':'hidden'}><b>${sel.size} selected</b>${btn(dir==='Pickup'?'Mark picked up':'Mark dropped off','bulkAttendance(false)','list-checks','blue')}${btn('Mark absent','bulkAttendance(true)','user-minus','red')}</div><div class="tools"><small>${count?count+' unsaved':''}</small>${btn('Save attendance','saveMarks()','check','green')}${btn('Cancel','pending={};sel.clear();render()','x','red')}</div></div>`}
function groupVehicle(){
let fields=form.querySelector('.fields'),groups=[],current
for(let el of [...fields.children]){
if(el.tagName==='H2'){
let i=groups.length
current=document.createElement('details');current.className='vehiclePart';current.open=!i
current.innerHTML=`<summary>${ic(['bus','building-2','wrench','shield-check','cloud-upload'][i])}${el.textContent}${ic('chevron-down')}</summary><div></div>`
groups.push(current);el.remove();fields.append(current)
}else current.lastElementChild.append(el)}
for(let group of groups){
group.addEventListener('toggle',()=>{if(group.open){for(let g of groups)if(g!==group)g.open=false;fields.scrollTop=0}})
group.addEventListener('invalid',e=>{if(form.querySelector(':invalid')===e.target)group.open=true},true)}
form.elements.note.closest('label').classList.add('wide')
refresh();form.elements.namedItem("name").focus()
}



;
// records.js

names.push('Reports');icons.push('chart-column')
const reportNames=['Stoppages','Vehicles','Routes','Bus Passes','Attendance','Trips','Expenses']
function crumbs(){
let section=[null,['Stoppage Entry','Student Allotment','Distance Fare'][t],kinds[t],['Scheduled Trips','Routes','Instructions'][t],null,null,null,reportNames[t]][p]
return `<div class="crumb"><button type="button" onclick="go(0)" title="Home" aria-label="Home">${ic('house')}</button> ${ic('chevron-right')} <button type="button" onclick="go(0)" title="Transport" aria-label="Transport">${ic('bus')}</button> ${ic('chevron-right')} ${section?btn(names[p],`go(${p})`)+ic('chevron-right'):''}${section||names[p]}</div>`}
const actionTypes={stopForm:'stops',vehicleForm:'buses',routeForm:'routes',plan:'trips'}
function rowActions(fn){
let m=fn.match(/^(\w+)\((\d+)\)$/),l=m&&actionTypes[m[1]]
return `<div class="row">${btn('Edit',fn,'pencil')}${l?btn('Delete',`deleteRecord('${l}',${m[2]})`,'trash-2','red'):''}</div>`}
function ask(title,body,label,fn,warning=false){
let el=document.createElement('dialog');el.className='confirmBox';el.setAttribute('aria-label',title)
el.innerHTML=`<span class="${warning?'tone2':'tone3'}">${ic('triangle-alert')}</span><h2>${title}</h2><p>${body}</p><div class="foot">${btn(label,'',warning?'users':'trash-2',warning?'blue':'red')}${btn('Cancel','this.parentElement.parentElement.close()','x')}</div>`
document.body.append(el);el.onclose=()=>el.remove();el.querySelector('button').onclick=()=>{el.close();fn()};refresh();el.showModal();el.querySelector('button:last-child').focus()}
function commitChange(){persist();resetGrid();render();fail('Changes saved')}
function clearStop(id){
let s=get('students',id)
if(!s?.stop)return
ask('Clear stoppage?',`Remove <b>${E(s.name)}</b> (SID ${s.id}) from <b>${E(sn(s.stop))}</b>?<br><br>This also removes the student from their vehicle and trips${s.pass?' and cancels their bus pass':''}.`,'Clear stoppage',()=>{
Object.assign(s,{stop:'',bus:'',Pickup:'','Drop-off':''});delete s.pass;commitChange()})}
function routeStudents(r){
return d.students.filter(s=>dirs.some(k=>get('trips',s[k])?.name===r.name)||(!s.Pickup&&!s['Drop-off']&&r.stops.includes(String(s.stop))&&r.buses.includes(String(s.bus))))}
function deleteRecord(l,id){
let x=get(l,id),kind={routes:'route',buses:'vehicle',stops:'stoppage',trips:'trip'}[l]
if(!x)return
let label=E(l==='buses'?x.number+' · '+x.name:l==='trips'?x.name+' · '+x.dir+' '+x.points[0].time:x.name)
let group=l==='routes'?routeStudents(x):l==='trips'?roster(x):riders(l==='buses'?'bus':'stop',id)
if(group.length)return ask('Move students first',`<b>${label}</b> has ${group.length} assigned student${group.length===1?'':'s'}. Move them to another ${kind} or clear their allotment before deleting it.<br><br>${group.slice(0,4).map(s=>E(s.name)).join(', ')}${group.length>4?'…':''}`,'Move students',()=>{go(1,1);sel=new Set(group.map(s=>s.id));render();assign()},true)
let linked=d.trips.filter(y=>l==='routes'?y.name===x.name:l==='buses'?y.bus==id:l==='stops'&&y.points.some(o=>o.stop==id))
if(linked.length&&l!=='routes')return ask('Update scheduled trips first',`<b>${label}</b> is used by ${linked.length} scheduled trip(s). Change or remove these trips first.<br><br>${linked.map(y=>E(y.name)+' · '+y.dir).join(', ')}`,'View trips',()=>go(3),true)
let refs=d.routes.filter(r=>['stops','buses'].includes(l)&&r[l].includes(String(id)))
ask('Delete '+kind+'?',`Delete <b>${label}</b>? ${linked.length?'This also removes '+linked.length+' empty scheduled trip(s).':''} ${refs.length?'It will be removed from '+refs.length+' route(s).':''}<br><br>This cannot be undone.`,'Delete',()=>{
if(l==='buses')for(let e of d.expenses)if(e.bus==id)e.vehicleNumber=x.number
refs.forEach(r=>r[l]=r[l].filter(i=>i!=id))
d.trips=d.trips.filter(y=>!linked.includes(y));d[l]=d[l].filter(y=>y.id!=id);commitChange()})}
function snapshot(k){
let parts=k.split('_'),s=get('students',parts.at(-1)),trip=get('trips',parts.at(-2))
return {date:parts[0],dir:parts.length===4?parts[1]:trip?.dir||'—',sid:parts.at(-1),route:trip?.name||'—',vehicle:bn(trip?.bus||s?.bus),stop:sn(s?.stop)}}
for(let [k,v] of Object.entries(d.marks))if(!v.sid)Object.assign(v,snapshot(k))
let detail=false
const studentHeaders=['SID','Student','Class','Father’s name','Contact number','Address']
function profile(s){return [s?.id,s?.name,s?.grade+' '+s?.section,s?.fatherName||s?.father||'Not provided',s?.contact||s?.mobile||'Not provided',s?.address]}
function showDetails(id){resetGrid();detail=true;q.item=id;render()}
function metricCard(n,v,i){
const symbols=[['map-pin','bus','route','users','clipboard-check','calendar-clock','receipt'],['users','users','users','id-card','user-check','users','indian-rupee'],['map-pin-off','bus','route','calendar-x','user-minus','calendar-minus','wallet']]
return `<div class="tone${i}"><span class="metricIcon">${ic(symbols[i][t])}</span><div><span>${n}</span><b>${v}</b></div></div>`}
function reports(){
let people=d.students,records=[d.stops,d.buses,d.routes,[],[],d.trips,[]][t]
let labels=['Stoppage','Vehicle','Route','Pass status','Attendance','Trip','Expense type']
let title=x=>t===1?x.number:t===5?x.name+' · '+x.dir+' '+x.points[0].time+' · '+bn(x.bus):x.name
let items=records.map(x=>[x.id,title(x)])
let filters=items.length?filter(labels[t],'item',items):''
let cols=[],rows=[],metrics=[],count=(id,n)=>btn(String(n),`showDetails(${id})`,'users')
let stats=(...pairs)=>metrics=pairs
if([0,1,2,5].includes(t)){
let groups=records.filter(x=>match(x.id,'item')).map(x=>[x,t===2?routeStudents(x):t===5?roster(x):riders(t?'bus':'stop',x.id)])
let assigned=new Set(groups.flatMap(g=>g[1].map(s=>s.id)))
stats([reportNames[t],groups.length],['Unique students',assigned.size],['No students assigned',groups.filter(g=>!g[1].length).length])
cols=detail?[labels[t],...studentHeaders,'Stoppage','Vehicle','Fare'].filter((_,i)=>!(i===7&&t===0||i===8&&t===1)):[[args('Stoppage','Status','Fare','Routes','Vehicles','Students'),args('Vehicle','Name','Ownership','Status','Seats','Students'),args('Route','Stops','Vehicles','Trips','Students'),[],[],args('Trip','Driver','Attendant','Stops','Students')][t]].flat()
function args(...a){return a}
for(let [x,group] of groups){
if(detail){for(let s of group)rows.push([title(x),...profile(s),sn(s.stop),bn(s.bus),s.stop?rs(fee(get('stops',s.stop))):'—'].filter((_,i)=>!(i===7&&t===0||i===8&&t===1)).map(E));continue}
let values=t===0?[x.name,x.status,rs(fee(x)),...stopLinks(x).map(plain)]:t===1?[x.number,x.name,x.owner,x.status,x.seats]:t===2?[x.name,x.stops.length,x.buses.length,d.trips.filter(y=>y.name===x.name).length]:[title(x),x.driver||'—',x.attendant||'—',x.points.length]
rows.push([...values.map(E),count(x.id,group.length)])}
}else if(t===3){
let states=['Issued','Scheduled','Expired','Not issued'],state=s=>!s.pass?states[3]:s.pass.until<day?states[2]:s.pass.from>day?states[1]:states[0]
filters=filter('Status','state',states)
let cohort=people.filter(s=>(s.bus||s.stop||s.pass)&&match(state(s),'state'))
stats(['Students',cohort.length],['Issued',cohort.filter(s=>state(s)==='Issued').length],['Expired',cohort.filter(s=>state(s)==='Expired').length])
cols=detail?[...studentHeaders,'Stoppage','Vehicle','Pass no.','Status','Issue date','Expiry date']:['Pass status','Students']
rows=detail?cohort.map(s=>[...profile(s),sn(s.stop),bn(s.bus),s.pass?.no||'—',state(s),displayDate(s.pass?.from),displayDate(s.pass?.until)].map(E)):states.filter(x=>match(x,'state')).map(x=>[x,cohort.filter(s=>state(s)===x).length])
}else{
let att=t===4
filters=['From','To'].map(n=>f(n,n,q[n],'date',false,'onchange="filterBy(this)"')).join('')+(att?filter('Journey','dir',dirs):filter('Expense type','kind',kinds.slice(1).map((v,i)=>[i+1,v])))
let entries=(att?Object.values(d.marks):d.expenses).filter(x=>(!q.From||x.date>=q.From)&&(!q.To||x.date<=q.To)&&match(x.dir,'dir')&&match(x.kind,'kind'))
let sum=a=>rs(a.reduce((v,x)=>v+Number(x.cost),0)),abs=a=>a.filter(x=>x.status==='Absent').length
if(att)stats(['Saved marks',entries.length],['Travelled',entries.length-abs(entries)],['Absent',abs(entries)])
else stats(['Expenses',entries.length],['Total cost',sum(entries)])
if(detail){
cols=att?['Date','Journey',...studentHeaders,'Stoppage','Vehicle','Route','Status','Saved at']:['Date','Vehicle','Category','Type','Vendor','Reading','Quantity','Rate','Next service','Invoice','Remarks','Cost']
rows=entries.map(x=>(att?[displayDate(x.date),x.dir,...profile(get('students',x.sid)),x.stop,x.vehicle,x.route,x.status,x.time]:[displayDate(x.date),x.vehicleNumber||bn(x.bus),kinds[x.kind],x.type,x.vendor,x.km,x.qty,x.rate,displayDate(x.next),x.invoice,x.remark,rs(x.cost)]).map(E))
}else{
cols=att?['Date','Journey','Travelled','Absent','Total marks']:['Type','Records','Cost']
let group=x=>att?x.date+' '+x.dir:kinds[x.kind]
rows=unique(entries.map(group)).sort().reverse().map(k=>{let a=entries.filter(x=>group(x)===k);return att?[displayDate(a[0].date),a[0].dir,a.length-abs(a),abs(a),a.length]:[k,a.length,sum(a)]})}
}
return head('Reports','',btn('Summary','detail=false;resetGrid();render()','chart-column',detail?'':'blue')+btn('Details','detail=true;resetGrid();render()','list',detail?'blue':''))+tabs(reportNames)+`<div class="reportCards">${metrics.map(([n,v],i)=>metricCard(n,v,i)).join('')}</div>`+bar(filters)+table(cols,rows)}



;
// dashboard.js

function dashboard(){
let assigned=d.students.filter(s=>s.stop).length,total=d.students.length,ratio=Math.round(100*assigned/(total||1))
let cards=[['Students allotted',assigned,'users',1,1],['Active stops',d.stops.filter(x=>x.status==='Active').length,'map-pin',1,0],['Active vehicles',d.buses.filter(x=>x.status==='Active').length,'bus',2,0],['Scheduled trips',d.trips.length,'route',3,0]]
let actions=[['Add stoppage',1,'stopForm()'],['Allot students',1,'go(1,1)'],['Add vehicle',2,'vehicleForm()'],['Create route',3,'routeForm()'],['Issue passes',4,'go(4)'],['Mark attendance',5,'go(5)']]
let popular=d.stops.map(x=>[x.name,riders('stop',x.id).length]).sort((a,b)=>b[1]-a[1]).slice(0,6)
return `<div class="dash">${head('Transport overview',displayDate(day))}
<div class="numbers">${cards.filter(a=>available(a[3])).map(([l,v,i,n,j],idx)=>`<button class="tone${idx}" onclick="go(${n},${j})"><span class="mark">${ic(i)}</span><span>${l}<strong>${v}</strong></span>${ic('arrow-up-right')}</button>`).join('')}</div>
<div class="quick"><b>Quick actions</b>${actions.filter(a=>available(a[1])).map(([l,i,fn])=>btn(l,fn,icons[i])).join('')}</div>
${enabled('charts')?`<div class="charts"><div class="tile"><h2>Students by stoppage</h2><p>Six busiest stops</p><div class="bars">${popular.map(([l,v],i)=>`<div><b>${v}</b><div class="tone${i%4}" style="height:${100*v/Math.max(1,popular[0][1])}px"></div><small>${E(l)}</small></div>`).join('')}</div></div>
<div class="tile"><h2>Stoppage allotment</h2><p>All ${total} students</p><div class="ring" style="--split:${ratio}%"><b>${ratio}%</b></div><div class="legend"><span>Allotted · ${assigned}</span><span>Waiting · ${total-assigned}</span></div></div>
${available(2)?`<div class="tile"><h2>Vehicle occupancy</h2><p>Peak seats used per vehicle</p>${d.buses.slice(0,4).map((x,i)=>`<div class="meter"><span>${E(x.number)}</span><b>${peak(x.id)} / ${x.seats}</b><div><i class="tone${i%4}" style="width:${Math.min(100,100*peak(x.id)/x.seats)}%"></i></div></div>`).join('')}</div>`:''}</div>`:''}
${available(2)&&!d.cfg.costs?`<div class="quick"><b>Spending</b>${kinds.slice(1).map((n,i)=>btn(n+' · '+rs(d.expenses.filter(x=>x.kind===i+1).reduce((v,x)=>v+Number(x.cost),0)),`go(2,${i+1})`,'indian-rupee')).join('')}</div>`:''}</div>`+
(available(3)?`<div class="head"><h2>Today's trips</h2>${available(5)?btn('Trip Attendance','go(5)','clipboard-check','blue'):''}</div>`+table(['Route','Vehicle','Journey','Start','Attendance saved','Seats left'],[...d.trips].sort((a,b)=>a.points[0].time.localeCompare(b.points[0].time)).map(y=>[E(y.name),E(bn(y.bus)),y.dir,y.points[0].time,roster(y).filter(s=>d.marks[day+'_'+y.dir+'_'+y.id+'_'+s.id]||d.marks[day+'_'+y.id+'_'+s.id]).length+' / '+roster(y).length,get('buses',y.bus).seats-loadTrip(y)])):'')}
render()



const destination={stops:[1],allot:[1,1],vehicles:[2],routes:[3,1],trips:[3],passes:[4],attendance:[5],reports:[7]}[new URLSearchParams(location.search).get('view')]
if(Array.isArray(destination))go(...destination)
