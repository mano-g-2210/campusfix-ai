"use strict";
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const KEY="campusfix_ai_v1";
const STAFF=[["Karthik Raj","Electrical"],["Sneha R","Safety"],["Arun Prakash","Plumbing"],["Divya Nair","Cleaning"],["Vignesh K","IT Support"],["Priya Sharma","Classroom"],["Ravi Kumar","Maintenance"],["Meena S","Water Supply"]];
const SEED=[
["Broken window glass in lab","Window glass is cracked near the chemical storage shelf. Sharp edges are exposed.","Safety","Medium","In Progress","Lab Block","Chemistry Lab, Window 5","Arun Prakash","Sneha R",1],
["Power cut only in C Block","Full power cut only in C Block since 9 AM. Fans, lights and lab systems are all stopped.","Electrical","High","Resolved","C Block","Entire C Block","MANO G","Karthik Raj",7],
["Dust and cobwebs in library shelves","Reference section shelves have heavy dust and cobwebs. Students with dust allergy are suffering.","Cleaning","Low","Pending","Library","Central Library, Reference Section","Sowmiya R","",0.6],
["Water tank overflow on terrace","Overhead water tank is overflowing continuously and water is falling near the stairs.","Water Supply","High","Resolved","Hostel","Terrace, Overhead Tank 2","Kathiravan A P","Meena S",2],
["Whiteboard marker tray missing","Marker tray below the whiteboard is missing, markers keep falling down during class.","Classroom","Low","Rejected","B Block","Room 208, 2nd Floor","Noblerajey RJ","",3],
["AC not cooling in seminar hall","Air conditioner is running but not cooling during events. Hall becomes very hot with crowd.","Electrical","Medium","Resolved","Admin Block","Seminar Hall 2","Kathiravan A P","Karthik Raj",8],
["Spark from switch board","Sparks come from the switch board when the fan is switched on. Very dangerous.","Electrical","High","In Progress","A Block","Room 104, Ground Floor","MANO G","Karthik Raj",0.3],
["Tap leakage in washroom","Tap is leaking non-stop and the floor is always wet and slippery.","Plumbing","Medium","Pending","B Block","2nd Floor Washroom","Pranav S","Arun Prakash",1.4],
["Wi-Fi not working in hostel","Hostel Wi-Fi shows connected but no internet since yesterday night.","IT Support","High","In Progress","Hostel","Block H2, All Floors","Mukeshkannaa DB","Vignesh K",2.2],
["Projector remote not working","Projector remote batteries are dead and buttons are not responding in class.","Classroom","Low","Resolved","A Block","Room 302","Pragathish P","Priya Sharma",5],
["Broken bench in classroom","Last bench leg is broken and the bench is shaking dangerously.","Maintenance","Medium","Pending","C Block","Room 115","Sowmiya R","Ravi Kumar",0.9],
["Street light not glowing","Pathway street light near the ground is not glowing for three days.","Electrical","Medium","In Progress","Ground","Main Pathway, Pole 7","MANO G","Karthik Raj",3.5],
["Canteen table cleaning issue","Canteen tables are not cleaned after lunch rush. Flies are coming.","Cleaning","Medium","Pending","Canteen","Dining Hall","Divya R","Divya Nair",0.5],
["Drinking water taste bad","RO drinking water tastes bitter near the library cooler.","Water Supply","High","In Progress","Library","Ground Floor Cooler","Pranav S","Meena S",1.1],
["Door lock jammed","Classroom door lock is jammed and the door cannot be closed properly.","Maintenance","Medium","Resolved","B Block","Room 210","Noblerajey RJ","Ravi Kumar",6],
["Computer system not booting","Lab system 14 shows black screen and does not boot at all.","IT Support","High","Pending","Lab Block","Computer Lab 3, System 14","Kathiravan A P","Vignesh K",0.8],
["Ceiling fan making loud noise","Ceiling fan makes loud grinding noise and wobbles at high speed.","Electrical","Medium","Pending","A Block","Room 205","Sowmiya R","",2.8],
["Drain blocked near canteen","Drain near canteen is blocked and dirty water is stagnating with bad smell.","Plumbing","High","In Progress","Canteen","Backside Drain","Mukeshkannaa DB","Arun Prakash",4],
["Notice board glass broken","Notice board glass is broken and notices are falling down in wind.","Safety","Low","Pending","Admin Block","Entrance Corridor","Pragathish P","Sneha R",9],
["Lift stopping between floors","Lift stops between floors for a few seconds. Students are scared to use it.","Safety","High","In Progress","Admin Block","Main Lift","MANO G","Sneha R",1.7]];
const CATS=["Electrical","Plumbing","Water Supply","Cleaning","Classroom","IT Support","Safety","Maintenance"];
const SLA={High:1,Medium:3,Low:5};
let DB,session=null,lang="en",lastSlipId=null,presentTimer=null;
function seed(){const now=Date.now();const complaints=SEED.map((s,i)=>{const created=now-s[9]*864e5;return{id:"CF-"+(1020-i),title:s[0],desc:s[1],category:s[2],priority:s[3],status:s[4],block:s[5],spot:s[6],student:s[7],staff:s[8],created,due:created+SLA[s[3]]*864e5,rating:s[4]==="Resolved"?5:0,photo:"",
updates:[{by:"System",text:"Complaint registered and AI priority assigned: "+s[3],at:created}].concat(s[8]?[{by:"Admin",text:"Assigned to "+s[8],at:created+36e5}]:[]).concat(s[4]==="Resolved"?[{by:s[8]||"Staff",text:"Issue fixed and verified.",at:created+72e5}]:[]),
comments:[{by:s[7],text:"Please look into this soon.",at:created+18e5}]};});
return{complaints,staff:STAFF.map(s=>({name:s[0],dept:s[1]})),
notifications:[{text:"CF-1020 is In Progress — Sneha R is on it.",at:now-36e5,read:false},
{text:"CF-1019 resolved within SLA. Rate the service!",at:now-72e5,read:false},
{text:"New high priority: Lift stopping between floors.",at:now-9e6,read:false},
{text:"Weekly campus cleanliness drive this Saturday.",at:now-864e5,read:true}]};}
function load(){try{DB=JSON.parse(localStorage.getItem(KEY))||seed();}catch(e){DB=seed();}save();}
function save(){try{localStorage.setItem(KEY,JSON.stringify(DB));}catch(e){}}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function ago(t){const h=(Date.now()-t)/36e5;return h<1?Math.max(1,Math.round(h*60))+" min ago":h<24?Math.round(h)+" hr ago":Math.round(h/24)+" day(s) ago";}
function slaText(c){if(c.status==="Resolved")return"Completed within SLA tracking";if(c.status==="Rejected")return"Closed";const d=(c.due-Date.now())/864e5;return d<0?"SLA overdue by "+Math.abs(d).toFixed(1)+" days":"SLA: "+d.toFixed(1)+" days left (due "+new Date(c.due).toLocaleString("en-IN",{day:"numeric",month:"short",hour:"numeric",minute:"2-digit"})+")";}
function stampCls(s){return"stamp st-"+({"Pending":"pending","In Progress":"progress","Resolved":"resolved","Rejected":"rejected"}[s]||"pending");}
function toast(msg){const t=$("#toast");t.textContent=msg;t.classList.remove("hidden");clearTimeout(t._h);t._h=setTimeout(()=>t.classList.add("hidden"),3200);}
function notify(text){DB.notifications.unshift({text,at:Date.now(),read:false});save();renderBadge();}
function speak(text){try{const u=new SpeechSynthesisUtterance(text);u.lang="ta-IN";u.rate=.88;const v=speechSynthesis.getVoices().filter(x=>/ta[-_]/i.test(x.lang));u.voice=v.find(x=>/female|pallavi|google/i.test(x.name))||v[0]||null;speechSynthesis.cancel();speechSynthesis.speak(u);}catch(e){toast("Voice not supported in this browser");}}
/* AI */
const RULES=[["Electrical",/spark|power|fan|light|ac |air condition|switch|electric|bulb|current/i,"Karthik Raj"],
["Plumbing",/tap|leak|drain|pipe|washroom|toilet|block(ed)? drain/i,"Arun Prakash"],
["Water Supply",/water|tank|ro |cooler|overflow/i,"Meena S"],
["IT Support",/wi-?fi|internet|computer|system|network|software|login/i,"Vignesh K"],
["Cleaning",/dust|clean|garbage|cobweb|dirty|smell|flies/i,"Divya Nair"],
["Safety",/glass|broken window|lift|danger|fire|sharp|fall/i,"Sneha R"],
["Classroom",/bench|whiteboard|projector|marker|classroom|board/i,"Priya Sharma"],
["Maintenance",/door|lock|chair|table|repair|jammed/i,"Ravi Kumar"]];
function analyze(title,desc){const text=(title+" "+desc).toLowerCase();let cat="Maintenance",staff="Ravi Kumar",why="General maintenance keywords";
for(const r of RULES){if(r[1].test(text)){cat=r[0];staff=r[2];why="Matched "+r[0].toLowerCase()+" keywords in your text";break;}}
let pri="Medium",pwhy="Standard impact";
if(/spark|fire|danger|lift|power cut|no water|overflow|stuck|injury|shock/.test(text)){pri="High";pwhy="Safety / full-service impact detected";}
else if(/dust|marker|remote|tray|notice|cobweb/.test(text)){pri="Low";pwhy="Low impact, no safety risk";}
return{category:cat,priority:pri,staff,why,pwhy,sla:SLA[pri]};}
function renderAI(){const t=$("#rTitle").value,d=$("#rDesc").value;if(!t&&!d)return;const a=analyze(t,d);
$("#aiBox").innerHTML=[["Category",a.category],["Priority",a.priority],["Suggested Staff",a.staff],["SLA Target",a.sla+" day(s)"],["Reason",a.why+" · "+a.pwhy]].map(x=>`<div class="ai-line"><span>${x[0]}</span><b>${esc(x[1])}</b></div>`).join("");}
/* Views */
function show(view){$$(".view").forEach(v=>v.classList.add("hidden"));const el=$("#view-"+view);el.classList.remove("hidden");
el.style.animation="none";void el.offsetWidth;el.style.animation="";
$$(".navbtn").forEach(b=>b.classList.toggle("active",b.dataset.view===view));
if(view==="dashboard")renderDashboard();if(view==="complaints")renderComplaints();if(view==="admin")renderAdmin();
if(view==="map")renderMap();if(view==="analytics")renderAnalytics();if(view==="notifications")renderNotifs();
window.scrollTo({top:0,behavior:"smooth"});}
function counts(){const c=DB.complaints;return{total:c.length,pending:c.filter(x=>x.status==="Pending").length,progress:c.filter(x=>x.status==="In Progress").length,resolved:c.filter(x=>x.status==="Resolved").length,high:c.filter(x=>x.priority==="High"&&x.status!=="Resolved").length};}
function renderDashboard(){const n=counts();
$("#statGrid").innerHTML=[[n.total,"Total Complaints",""],[""+n.pending,"Pending","s-amber"],[n.progress,"In Progress","s-cobalt"],[n.resolved,"Resolved","s-green"],[n.high,"High Priority Open","s-orange"]]
.map(s=>`<div class="stat ${s[2]}"><b>${s[0]}</b><span>${s[1]}</span></div>`).join("");
$("#latestList").innerHTML=DB.complaints.slice(0,6).map((c,i)=>ledgerRow(c,i)).join("");
$("#t3Status").textContent="LIVE · "+n.total+" TICKETS · "+n.resolved+" RESOLVED";
barChart($("#dashChart"),CATS.map(cat=>[cat,DB.complaints.filter(c=>c.category===cat).length]),["#ff5a1f","#1d4ed8","#0e9f6e","#f5a623","#e02424","#7c3aed","#0891b2","#141310"]);
$("#dashLegend").innerHTML=CATS.map((c,i)=>`<span><i style="background:${["#ff5a1f","#1d4ed8","#0e9f6e","#f5a623","#e02424","#7c3aed","#0891b2","#141310"][i]}"></i>${c}</span>`).join("");}
function ledgerRow(c,i){return`<div class="ledger-row"><span class="num">${String(i+1).padStart(2,"0")}</span>
<div class="grow"><strong>${esc(c.id)} · ${esc(c.title)}</strong><small>📍 ${esc(c.block)} · ${esc(c.spot)} · ${ago(c.created)}</small></div>
<span class="tag ${c.priority.toLowerCase()}">${c.priority}</span><span class="${stampCls(c.status)}">${c.status}</span>
<button class="chip" type="button" onclick="openDetail('${c.id}')">View</button></div>`;}
function ticketCard(c){return`<article class="ticket"><div class="row"><strong>${c.id}</strong><small>${ago(c.created)}</small></div>
<h4>${esc(c.title)}</h4><p>${esc(c.desc.slice(0,110))}${c.desc.length>110?"…":""}</p><div class="perf"></div>
<div class="row"><span class="tag">${esc(c.category)}</span><span class="tag ${c.priority.toLowerCase()}">${c.priority} Priority</span><span class="${stampCls(c.status)}">${c.status}</span></div>
<div class="meta">📍 ${esc(c.block)} · ${esc(c.spot)}<br>👤 ${esc(c.student)} · 🛠️ ${esc(c.staff||"Not assigned yet")}<br>⏱️ ${slaText(c)}${c.rating?`<br><span class="stars">${"★".repeat(c.rating)}${"☆".repeat(5-c.rating)}</span>`:""}</div>
<div class="row" style="margin-top:.8rem"><button class="chip" type="button" onclick="openDetail('${c.id}')">Open</button>
<button class="chip" type="button" onclick="trackById('${c.id}')">Track →</button></div></article>`;}
function filtered(){let list=[...DB.complaints];const q=$("#fSearch").value.toLowerCase(),cat=$("#fCategory").value,pri=$("#fPriority").value,st=$("#fStatus").value,sort=$("#fSort").value;
list=list.filter(c=>(!q||(c.id+c.title+c.block+c.spot+c.student+c.category).toLowerCase().includes(q))&&(!cat||c.category===cat)&&(!pri||c.priority===pri)&&(!st||c.status===st));
if(sort==="old")list.sort((a,b)=>a.created-b.created);else if(sort==="priority")list.sort((a,b)=>({High:0,Medium:1,Low:2}[a.priority]-{High:0,Medium:1,Low:2}[b.priority]));else list.sort((a,b)=>b.created-a.created);
return list;}
function renderComplaints(){const list=filtered();$("#filterCount").textContent=list.length+" complaint(s)";
$("#complaintGrid").innerHTML=list.length?list.map(ticketCard).join(""):`<div class="panel"><h3>No complaints found</h3><p>Try clearing the filters.</p></div>`;}
function renderAdmin(){const n=counts();$("#adminCount").textContent=n.total+" total · "+n.pending+" pending · "+n.high+" high priority open";
$("#adminLedger").innerHTML=DB.complaints.map((c,i)=>`<div class="ledger-row admin-row">
<input class="check bulk-check" type="checkbox" value="${c.id}" aria-label="Select ${c.id}">
<span class="num">${String(i+1).padStart(2,"0")}</span>
<div class="grow"><strong>${c.id} · ${esc(c.title)}</strong><small>📍 ${esc(c.block)} · ${esc(c.spot)} · 👤 ${esc(c.student)} · ${slaText(c)}</small></div>
<span class="${stampCls(c.status)}">${c.status}</span>
<select id="staff-${c.id}" aria-label="Assign staff"><option value="">Not assigned</option>${DB.staff.map(s=>`<option ${s.name===c.staff?"selected":""}>${s.name}</option>`).join("")}</select>
<select id="status-${c.id}" aria-label="Status">${["Pending","In Progress","Resolved","Rejected"].map(s=>`<option ${s===c.status?"selected":""}>${s}</option>`).join("")}</select>
<select id="pri-${c.id}" aria-label="Priority">${["High","Medium","Low"].map(s=>`<option ${s===c.priority?"selected":""}>${s}</option>`).join("")}</select>
<input class="note-input" id="note-${c.id}" placeholder="Resolution note">
<button class="chip" type="button" onclick="saveAdmin('${c.id}')">Save</button>
<button class="chip" type="button" onclick="deleteComplaint('${c.id}')">🗑</button></div>`).join("");}
window.saveAdmin=id=>{const c=DB.complaints.find(x=>x.id===id);if(!c)return;const staff=$("#staff-"+id).value,st=$("#status-"+id).value,pri=$("#pri-"+id).value,note=$("#note-"+id).value.trim();
if(staff&&staff!==c.staff)c.updates.push({by:"Admin",text:"Assigned to "+staff,at:Date.now()});
if(st!==c.status)c.updates.push({by:"Admin",text:"Status changed to "+st+(note?": "+note:""),at:Date.now()});
else if(note)c.updates.push({by:"Admin",text:note,at:Date.now()});
c.staff=staff;c.status=st;c.priority=pri;save();notify(id+" updated — "+st+(staff?", staff "+staff:""));renderAdmin();toast("Complaint updated — timeline and notification saved");};
window.deleteComplaint=id=>{if(!confirm("Delete complaint "+id+"?"))return;DB.complaints=DB.complaints.filter(c=>c.id!==id);save();renderAdmin();toast(id+" deleted");};
window.openDetail=id=>{const c=DB.complaints.find(x=>x.id===id);if(!c)return;
$("#modalCard").innerHTML=`<div class="row" style="display:flex;justify-content:space-between;align-items:center"><strong>${c.id}</strong><span class="${stampCls(c.status)}">${c.status}</span></div>
<h3 style="margin:.7rem 0">${esc(c.title)}</h3><p style="font-weight:600;line-height:1.55">${esc(c.desc)}</p>
${c.photo?`<img src="${c.photo}" alt="Complaint photo" style="max-width:100%;border:4px solid var(--ink);margin-top:1rem">`:""}
<div class="meta" style="font-weight:800;line-height:1.9;margin-top:1rem">📍 ${esc(c.block)} · ${esc(c.spot)}<br>🏷️ ${esc(c.category)} · ${c.priority} Priority<br>👤 ${esc(c.student)} · 🛠️ ${esc(c.staff||"Not assigned yet")}<br>⏱️ ${slaText(c)}</div>
<h3 style="margin-top:1.2rem">Timeline</h3><div class="timeline">${c.updates.map(u=>`<div>${esc(u.text)}<br><small>${esc(u.by)} · ${ago(u.at)}</small></div>`).join("")}</div>
<div style="display:flex;gap:.7rem;flex-wrap:wrap"><button class="btn btn-cobalt" type="button" onclick="closeModal();trackById('${c.id}')">TRACK →</button>
<button class="btn btn-paper" type="button" onclick="closeModal()">CLOSE</button></div>`;
$("#modal").classList.remove("hidden");};
window.closeModal=()=>$("#modal").classList.add("hidden");
window.trackById=id=>{$("#trackId").value=id;show("track");renderTrack(id);};
function renderTrack(id){const c=DB.complaints.find(x=>x.id.toLowerCase()===String(id).trim().toLowerCase());
if(!c){$("#trackResult").innerHTML=`<div class="panel"><h3>Not found</h3><p>No complaint with ID ${esc(id)}. Check the ID on your slip.</p></div>`;return;}
$("#trackResult").innerHTML=`<div class="panel">${ticketCard(c)}
<h3 style="margin-top:1.3rem">Status Timeline</h3><div class="timeline">${c.updates.map(u=>`<div>${esc(u.text)}<br><small>${esc(u.by)} · ${new Date(u.at).toLocaleString("en-IN")}</small></div>`).join("")}</div>
<h3>Comments</h3><div id="commentList">${c.comments.map(m=>`<div class="comment"><b>${esc(m.by)} · ${ago(m.at)}</b>${esc(m.text)}</div>`).join("")||"<p>No comments yet.</p>"}</div>
<form id="commentForm" style="display:flex;gap:.7rem;flex-wrap:wrap;margin-top:.8rem"><input id="commentText" placeholder="Add a comment..." required style="flex:1;min-width:220px">
<button class="btn btn-orange" type="submit">POST</button></form>
<h3 style="margin-top:1.3rem">Rate the Service</h3><div class="rate-row">${[1,2,3,4,5].map(n=>`<button type="button" class="${n<=c.rating?"on":""}" onclick="rateComplaint('${c.id}',${n})" aria-label="Rate ${n} stars">★</button>`).join("")}</div>
<button class="chip" type="button" onclick="speakStatus('${c.id}')">🔊 Hear Status in Tamil</button></div>`;
$("#commentForm").addEventListener("submit",e=>{e.preventDefault();c.comments.push({by:session?session.name:"Student",text:$("#commentText").value.trim(),at:Date.now()});save();renderTrack(c.id);toast("Comment posted");});}
window.rateComplaint=(id,n)=>{const c=DB.complaints.find(x=>x.id===id);c.rating=n;save();renderTrack(id);toast("Thanks! Rated "+n+" star(s)");};
window.speakStatus=id=>{const c=DB.complaints.find(x=>x.id===id);speak("உங்கள் புகார் "+c.id+". நிலை: "+c.status+". பொறுப்பு: "+(c.staff||"இன்னும் ஒதுக்கப்படவில்லை")+".");};
/* Map */
const BLOCK_POS={"A Block":[18,26],"B Block":[42,20],"C Block":[68,26],"Lab Block":[86,48],"Library":[30,52],"Hostel":[14,78],"Canteen":[56,72],"Admin Block":[80,80],"Ground":[48,44]};
function renderMap(){const open={};DB.complaints.filter(c=>c.status!=="Resolved"&&c.status!=="Rejected").forEach(c=>open[c.block]=(open[c.block]||0)+1);
$("#campusMap").innerHTML=`<div class="map-road" style="left:0;right:0;top:46%;height:14px"></div><div class="map-road" style="top:0;bottom:0;left:47%;width:14px"></div>`+
Object.entries(BLOCK_POS).map(([b,p],i)=>`<button class="pin" type="button" style="left:${p[0]}%;top:${p[1]}%;animation-delay:${i*0.08}s;font-size:${0.85+Math.min(open[b]||0,5)*0.07}rem" onclick="filterBlock('${b}')">${b}<small>${open[b]||0} open</small></button>`).join("");
const max=Math.max(1,...Object.values(open));
$("#blockHeat").innerHTML=Object.keys(BLOCK_POS).map(b=>`<div class="heat-row"><span style="min-width:96px">${b}</span><span class="heat-bar"><i style="width:${(open[b]||0)/max*100}%"></i></span><span>${open[b]||0}</span></div>`).join("");}
window.filterBlock=b=>{show("complaints");$("#fSearch").value=b;renderComplaints();toast("Showing complaints in "+b);};
/* Analytics */
function barChart(cv,data,colors){if(!cv)return;const x=cv.getContext("2d");x.clearRect(0,0,cv.width,cv.height);
const max=Math.max(1,...data.map(d=>d[1])),bw=cv.width/data.length;
data.forEach((d,i)=>{const h=(cv.height-70)*d[1]/max;x.fillStyle=colors[i%colors.length];x.strokeStyle="#141310";x.lineWidth=3;
x.fillRect(i*bw+12,cv.height-40-h,bw-24,h);x.strokeRect(i*bw+12,cv.height-40-h,bw-24,h);
x.fillStyle="#141310";x.font="900 17px Arial";x.textAlign="center";x.fillText(d[1],i*bw+bw/2,cv.height-48-h);
x.font="700 11px Arial";x.fillText(String(d[0]).slice(0,10),i*bw+bw/2,cv.height-16);});}
function renderAnalytics(){const st=["Pending","In Progress","Resolved","Rejected"];
barChart($("#statusChart"),st.map(s=>[s,DB.complaints.filter(c=>c.status===s).length]),["#f5a623","#1d4ed8","#0e9f6e","#e02424"]);
const days=[...Array(7)].map((_,i)=>{const d=new Date(Date.now()-(6-i)*864e5);return[d.toLocaleDateString("en-IN",{weekday:"short"}),DB.complaints.filter(c=>new Date(c.created).toDateString()===d.toDateString()).length];});
barChart($("#weekChart"),days,["#ff5a1f"]);
const rep={},staffDone={};DB.complaints.forEach(c=>{rep[c.student]=(rep[c.student]||0)+1;if(c.staff&&c.status==="Resolved")staffDone[c.staff]=(staffDone[c.staff]||0)+1;});
$("#reporterBoard").innerHTML=Object.entries(rep).sort((a,b)=>b[1]-a[1]).slice(0,5).map((r,i)=>`<div class="ledger-row"><span class="num">${i+1}</span><div class="grow"><strong>${esc(r[0])}</strong></div><span class="tag">${r[1]} reports</span></div>`).join("");
$("#staffBoard").innerHTML=DB.staff.map(s=>[s.name+" · "+s.dept,staffDone[s.name]||0]).sort((a,b)=>b[1]-a[1]).map((r,i)=>`<div class="ledger-row"><span class="num">${i+1}</span><div class="grow"><strong>${esc(r[0])}</strong></div><span class="tag">${r[1]} resolved</span></div>`).join("");}
/* Notifications */
function renderBadge(){const n=DB.notifications.filter(x=>!x.read).length;$("#notifBadge").textContent=n;$("#notifBadge").style.display=n?"":"none";}
function renderNotifs(){$("#notifList").innerHTML=DB.notifications.length?DB.notifications.map(n=>`<div class="ledger-row notif-row ${n.read?"":"unread"}"><span class="num">${n.read?"✓":"●"}</span><div class="grow"><strong>${esc(n.text)}</strong><small>${ago(n.at)}</small></div></div>`).join(""):`<div class="panel">No notifications.</div>`;}
/* QR-style slip */
function drawQR(id){const cv=$("#qrCanvas"),x=cv.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,160,160);x.fillStyle="#141310";
let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const cell=10;
for(let r=0;r<16;r++)for(let c=0;c<16;c++){h=(h*1103515245+12345)>>>0;if((h>>16)%2)x.fillRect(c*cell,r*cell,cell,cell);}
[[0,0],[120,0],[0,120]].forEach(p=>{x.fillStyle="#141310";x.fillRect(p[0],p[1],40,40);x.fillStyle="#fff";x.fillRect(p[0]+8,p[1]+8,24,24);x.fillStyle="#ff5a1f";x.fillRect(p[0]+15,p[1]+15,10,10);});}
/* Ticker */
function ticker(){const n=counts();const items=["CAMPUSFIX AI","FIX THE CAMPUS. FASTER.",n.total+" COMPLAINTS TRACKED",n.resolved+" RESOLVED",n.high+" HIGH PRIORITY OPEN","RATHINAM TECHNICAL CAMPUS","CREATED & EDITED BY MANO"];
const html=items.concat(items).map(t=>`<span>★ ${t}</span>`).join("");$("#loginTicker").innerHTML=html;$("#appTicker").innerHTML=html;
$("#lsTotal").textContent=n.total;$("#lsResolved").textContent=n.resolved;}
/* Session */
function enter(role,name){session={role,name};$("#loginView").classList.add("hidden");$("#appView").classList.remove("hidden");
$("#portalLabel").textContent=role==="admin"?"Admin Portal":"Student Portal";
$("#dashSticker").textContent=role==="admin"?"ADMIN PORTAL":"STUDENT PORTAL";
$("#userChip").textContent=(role==="admin"?"🛠️ ":"👨‍🎓 ")+name;
$$(".student-only").forEach(e=>e.classList.toggle("hidden",role!=="student"));
$$(".admin-only").forEach(e=>e.classList.toggle("hidden",role!=="admin"));
ticker();renderBadge();show("dashboard");toast("Welcome, "+name);}
function logout(){session=null;$("#appView").classList.add("hidden");$("#loginView").classList.remove("hidden");ticker();}
/* Init */
load();ticker();
$("#fCategory").innerHTML=`<option value="">All Categories</option>`+CATS.map(c=>`<option>${c}</option>`).join("");
let pct=0;const splashInt=setInterval(()=>{pct=Math.min(100,pct+9);$("#splashFill").style.width=pct+"%";if(pct>=100)hideSplash();},150);
function hideSplash(){clearInterval(splashInt);const s=$("#splash");if(s.classList.contains("gone"))return;s.classList.add("gone");$("#loginView").classList.remove("hidden");setTimeout(()=>s.remove(),650);}
$("#splash").addEventListener("click",hideSplash);
setTimeout(hideSplash,2600);
$("#tabStudent").addEventListener("click",()=>{$("#tabStudent").classList.add("active");$("#tabAdmin").classList.remove("active");$("#studentLogin").classList.remove("hidden");$("#adminLogin").classList.add("hidden");});
$("#tabAdmin").addEventListener("click",()=>{$("#tabAdmin").classList.add("active");$("#tabStudent").classList.remove("active");$("#adminLogin").classList.remove("hidden");$("#studentLogin").classList.add("hidden");});
$("#studentLogin").addEventListener("submit",e=>{e.preventDefault();enter("student",$("#stuName").value.trim()||"MANO G");});
$("#adminLogin").addEventListener("submit",e=>{e.preventDefault();
if($("#admUser").value.trim()==="admin"&&$("#admPass").value==="admin123")enter("admin","Admin");
else{$("#adminMsg").textContent="Wrong username or password. Check README for login details.";}});
$("#logoutBtn").addEventListener("click",logout);
$$(".navbtn").forEach(b=>b.addEventListener("click",()=>show(b.dataset.view)));
$$("[data-goto]").forEach(b=>b.addEventListener("click",()=>show(b.dataset.goto)));
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeModal();stopPresent();}});
/* Report */
["rTitle","rDesc"].forEach(id=>$("#"+id).addEventListener("input",renderAI));
const SAMPLES={spark:["Spark from switch board","Sparks and burning smell from the switch board near the door. Students are scared to touch it.","A Block","Room 104"],
water:["Water leakage from pipe","Water is leaking continuously from the pipe and the corridor floor is flooded.","B Block","1st Floor Corridor"],
wifi:["Wi-Fi not working","Wi-Fi shows connected but no internet for the whole floor since morning.","Hostel","Block H2"]};
$$(".sample").forEach(b=>b.addEventListener("click",()=>{const s=SAMPLES[b.dataset.sample];$("#rTitle").value=s[0];$("#rDesc").value=s[1];$("#rBlock").value=s[2];$("#rSpot").value=s[3];renderAI();toast("Sample filled — press Submit");}));
let photoData="";
$("#rPhoto").addEventListener("change",e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{photoData=r.result;const img=$("#photoPreview");img.src=photoData;img.classList.remove("hidden");};r.readAsDataURL(f);});
$("#reportForm").addEventListener("submit",e=>{e.preventDefault();const title=$("#rTitle").value.trim(),desc=$("#rDesc").value.trim();const a=analyze(title,desc);
const num=Math.max(1020,...DB.complaints.map(c=>parseInt(c.id.slice(3))||0))+1;const id="CF-"+num;const now=Date.now();
DB.complaints.unshift({id,title,desc,category:a.category,priority:a.priority,status:"Pending",block:$("#rBlock").value,spot:$("#rSpot").value.trim(),
student:session?session.name:"MANO G",staff:a.staff,created:now,due:now+a.sla*864e5,rating:0,photo:photoData,
updates:[{by:"System",text:"Complaint registered. AI priority: "+a.priority+" ("+a.pwhy+")",at:now},{by:"Admin",text:"Auto-assigned to "+a.staff,at:now}],
comments:[]});
save();notify(id+" registered — "+a.priority+" priority, assigned to "+a.staff);lastSlipId=id;
$("#slipBox").classList.remove("hidden");drawQR(id);
$("#slipText").innerHTML=`<strong style="font-size:1.4rem">${id}</strong><br>${esc(title)}<br>${a.category} · ${a.priority} Priority<br>Staff: ${a.staff}<br>SLA: ${a.sla} day(s)`;
toast("Complaint Registered! ID: "+id);speak("புகார் பதிவு செய்யப்பட்டது. உங்கள் எண் "+id);ticker();
e.target.reset();photoData="";$("#photoPreview").classList.add("hidden");$("#aiBox").innerHTML="<p>Complaint submitted. Your tracking slip is below.</p>";});
$("#printSlipBtn").addEventListener("click",()=>window.print());
$("#trackSlipBtn").addEventListener("click",()=>{if(lastSlipId)trackById(lastSlipId);});
$("#trackForm").addEventListener("submit",e=>{e.preventDefault();renderTrack($("#trackId").value);});
["fSearch","fCategory","fPriority","fStatus","fSort"].forEach(id=>$("#"+id).addEventListener("input",renderComplaints));
$("#clearFilters").addEventListener("click",()=>{$("#fSearch").value="";$("#fCategory").value="";$("#fPriority").value="";$("#fStatus").value="";$("#fSort").value="new";renderComplaints();});
/* Admin tools */
$("#bulkResolveBtn").addEventListener("click",()=>{const ids=$$(".bulk-check:checked").map(x=>x.value);if(!ids.length){toast("Select complaints first");return;}
ids.forEach(id=>{const c=DB.complaints.find(x=>x.id===id);c.status="Resolved";c.updates.push({by:"Admin",text:"Resolved (bulk action)",at:Date.now()});});
save();notify(ids.length+" complaint(s) resolved by admin");renderAdmin();toast(ids.length+" complaint(s) resolved");});
$("#exportCsvBtn").addEventListener("click",()=>{const rows=[["ID","Title","Category","Priority","Status","Block","Spot","Student","Staff","Created","SLA Due"]];
DB.complaints.forEach(c=>rows.push([c.id,c.title,c.category,c.priority,c.status,c.block,c.spot,c.student,c.staff||"",new Date(c.created).toLocaleString(),new Date(c.due).toLocaleString()]));
const csv=rows.map(r=>r.map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(",")).join("\n");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="campusfix-complaints.csv";a.click();URL.revokeObjectURL(a.href);toast("CSV exported");});
$("#printReportBtn").addEventListener("click",()=>window.print());
$("#resetDataBtn").addEventListener("click",()=>{if(!confirm("Reset all CampusFix data to the starting set?"))return;DB=seed();save();renderAdmin();ticker();toast("Data reset");});
$("#markReadBtn").addEventListener("click",()=>{DB.notifications.forEach(n=>n.read=true);save();renderBadge();renderNotifs();toast("All notifications marked read");});
/* Language, voice, modes */
$("#langBtn").addEventListener("click",()=>{lang=lang==="en"?"ta":"en";$("#langBtn").textContent=lang==="en"?"தமிழ்":"English";
$$("[data-en]").forEach(el=>el.textContent=lang==="ta"?el.dataset.ta:el.dataset.en);toast(lang==="ta"?"தமிழ் மொழி":"English language");});
$("#voiceBtn").addEventListener("click",()=>{const n=counts();speak("வணக்கம். மொத்தம் "+n.total+" புகார்கள். "+n.resolved+" தீர்க்கப்பட்டது. "+n.pending+" நிலுவையில் உள்ளது.");});
$("#perfBtn").addEventListener("click",()=>{document.body.classList.toggle("performance");toast(document.body.classList.contains("performance")?"Performance mode ON — animations off":"Performance mode OFF");});
function stopPresent(){if(presentTimer){clearInterval(presentTimer);presentTimer=null;}$("#presentBar").classList.add("hidden");}
$("#presentStop").addEventListener("click",stopPresent);
$("#presentBtn").addEventListener("click",()=>{const views=session&&session.role==="admin"?["dashboard","admin","map","analytics"]:["dashboard","report","track","complaints","map","analytics"];
let i=0;$("#presentBar").classList.remove("hidden");
const step=()=>{show(views[i%views.length]);$("#presentCaption").textContent="▶ Presenting: "+views[i%views.length].toUpperCase();i++;};
step();clearInterval(presentTimer);presentTimer=setInterval(step,3500);toast("Presentation mode — press Stop or Esc to end");});
/* 3D ticket drag + idle spin */
(function(){const el=$("#ticket3d");if(!el)return;const face=el.querySelector(".t3-face");let rx=-8,ry=18,drag=false,lx=0,ly=0;
const apply=()=>face.style.transform=`rotateX(${rx}deg) rotateY(${ry}deg)`;apply();
setInterval(()=>{if(!drag&&!document.body.classList.contains("performance")){ry+=1.2;apply();}},40);
el.addEventListener("pointerdown",e=>{drag=true;lx=e.clientX;ly=e.clientY;el.setPointerCapture(e.pointerId);});
el.addEventListener("pointermove",e=>{if(!drag)return;ry+=(e.clientX-lx)*.5;rx=Math.max(-45,Math.min(45,rx-(e.clientY-ly)*.4));lx=e.clientX;ly=e.clientY;apply();});
["pointerup","pointercancel"].forEach(ev=>el.addEventListener(ev,()=>drag=false));})();
if(window.speechSynthesis)speechSynthesis.getVoices();
