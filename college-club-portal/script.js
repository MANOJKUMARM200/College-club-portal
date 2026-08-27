/* ---------------- DATA LAYER (localStorage) ---------------- */
const DB_KEY = "clubPortalData_v1";

function loadDB(){
  const raw = localStorage.getItem(DB_KEY);
  if(raw) return JSON.parse(raw);
  // seed data
  const seed = {
    clubs:[
      {id:1, name:"Robotics Club", category:"Technical", advisor:"Dr. R. Sharma", desc:"Building robots and automation projects.", status:"active"},
      {id:2, name:"Fine Arts Society", category:"Cultural", advisor:"Prof. A. Iyer", desc:"Painting, music, and drama activities.", status:"active"},
      {id:3, name:"Sports Council", category:"Sports", advisor:"Coach D. Singh", desc:"Organizes inter-college sports events.", status:"active"}
    ],
    members:[
      {id:1, name:"Aditi Verma", roll:"CS2201", clubId:1, role:"President", email:"aditi@college.edu", phone:"9876543210", status:"active"},
      {id:2, name:"Rahul Nair", roll:"CS2202", clubId:1, role:"Member", email:"rahul@college.edu", phone:"9876543211", status:"active"},
      {id:3, name:"Sneha Kapoor", roll:"HU2101", clubId:2, role:"Secretary", email:"sneha@college.edu", phone:"9876543212", status:"active"},
      {id:4, name:"Vikram Rao", roll:"ME2050", clubId:3, role:"Vice President", email:"vikram@college.edu", phone:"9876543213", status:"inactive"}
    ],
    events:[
      {id:1, title:"Robo Wars 2026", clubId:1, date:"2026-09-15", venue:"Main Auditorium", desc:"Annual robotics competition.", status:"upcoming"},
      {id:2, title:"Cultural Fest Night", clubId:2, date:"2026-09-05", venue:"Open Air Theatre", desc:"Music and dance performances.", status:"upcoming"},
      {id:3, title:"Inter-College Football", clubId:3, date:"2026-06-01", venue:"Sports Ground", desc:"Football tournament.", status:"done"}
    ],
    attendance:{}, // eventId -> {memberId: true/false}
    dues:[
      {id:1, memberId:1, amount:200, status:"paid"},
      {id:2, memberId:2, amount:200, status:"pending"},
      {id:3, memberId:3, amount:150, status:"pending"},
      {id:4, memberId:4, amount:150, status:"paid"}
    ],
    nextIds:{club:4, member:5, event:4, dues:5}
  };
  saveDB(seed);
  return seed;
}
function saveDB(db){ localStorage.setItem(DB_KEY, JSON.stringify(db)); }

let db = loadDB();

function showToast(msg){
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(()=>t.classList.remove('show'), 2200);
}

/* ---------------- NAVIGATION ---------------- */
document.getElementById('tabNav').addEventListener('click', (e)=>{
  if(e.target.tagName !== 'BUTTON') return;
  document.querySelectorAll('#tabNav button').forEach(b=>b.classList.remove('active'));
  document.querySelectorAll('.tab').forEach(t=>t.classList.remove('active'));
  e.target.classList.add('active');
  document.getElementById(e.target.dataset.tab).classList.add('active');
  renderAll();
});

document.getElementById('dateNow').textContent = new Date().toLocaleDateString('en-IN', {weekday:'long', year:'numeric', month:'long', day:'numeric'});

/* ---------------- HELPERS ---------------- */
function clubName(id){ const c = db.clubs.find(c=>c.id===id); return c ? c.name : "—"; }
function memberName(id){ const m = db.members.find(m=>m.id===id); return m ? m.name : "—"; }

function closeModal(id){ document.getElementById(id).classList.remove('show'); }

/* ---------------- CLUBS ---------------- */
function openClubModal(id=null){
  document.getElementById('clubModalTitle').textContent = id ? "Edit Club" : "Add Club";
  document.getElementById('clubEditId').value = id || "";
  if(id){
    const c = db.clubs.find(c=>c.id===id);
    clubName.value;
    document.getElementById('clubName').value = c.name;
    document.getElementById('clubCategory').value = c.category;
    document.getElementById('clubAdvisor').value = c.advisor;
    document.getElementById('clubDesc').value = c.desc;
    document.getElementById('clubStatus').value = c.status;
  } else {
    document.getElementById('clubName').value = "";
    document.getElementById('clubCategory').value = "Technical";
    document.getElementById('clubAdvisor').value = "";
    document.getElementById('clubDesc').value = "";
    document.getElementById('clubStatus').value = "active";
  }
  document.getElementById('clubModalOverlay').classList.add('show');
}

function saveClub(){
  const name = document.getElementById('clubName').value.trim();
  if(!name){ showToast("Club name is required"); return; }
  const editId = document.getElementById('clubEditId').value;
  const data = {
    name,
    category: document.getElementById('clubCategory').value,
    advisor: document.getElementById('clubAdvisor').value.trim(),
    desc: document.getElementById('clubDesc').value.trim(),
    status: document.getElementById('clubStatus').value
  };
  if(editId){
    const c = db.clubs.find(c=>c.id===Number(editId));
    Object.assign(c, data);
    showToast("Club updated");
  } else {
    data.id = db.nextIds.club++;
    db.clubs.push(data);
    showToast("Club added");
  }
  saveDB(db);
  closeModal('clubModalOverlay');
  renderAll();
}

function deleteClub(id){
  if(!confirm("Delete this club? This will not delete its members/events.")) return;
  db.clubs = db.clubs.filter(c=>c.id!==id);
  saveDB(db);
  renderAll();
  showToast("Club deleted");
}

function renderClubs(){
  const search = (document.getElementById('clubSearch')?.value || "").toLowerCase();
  const tbody = document.getElementById('clubsTableBody');
  tbody.innerHTML = "";
  const filtered = db.clubs.filter(c=> c.name.toLowerCase().includes(search) || c.category.toLowerCase().includes(search));
  if(filtered.length===0){
    tbody.innerHTML = `<tr><td colspan="6" class="empty">No clubs found</td></tr>`;
    return;
  }
  filtered.forEach(c=>{
    const memberCount = db.members.filter(m=>m.clubId===c.id).length;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${c.name}</strong><br><span style="color:var(--muted);font-size:12px">${c.desc||""}</span></td>
      <td>${c.category}</td>
      <td>${c.advisor||"—"}</td>
      <td>${memberCount}</td>
      <td><span class="pill ${c.status}">${c.status}</span></td>
      <td class="row-actions">
        <button class="btn small secondary" onclick="openClubModal(${c.id})">Edit</button>
        <button class="btn small danger" onclick="deleteClub(${c.id})">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

/* ---------------- MEMBERS ---------------- */
function populateClubSelects(){
  const selects = [document.getElementById('memberClub'), document.getElementById('eventClub')];
  selects.forEach(sel=>{
    sel.innerHTML = db.clubs.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
  });
  const filterSel = document.getElementById('memberClubFilter');
  filterSel.innerHTML = `<option value="">All Clubs</option>` + db.clubs.map(c=>`<option value="${c.id}">${c.name}</option>`).join("");
}

function openMemberModal(id=null){
  populateClubSelects();
  document.getElementById('memberModalTitle').textContent = id ? "Edit Member" : "Add Member";
  document.getElementById('memberEditId').value = id || "";
  if(id){
    const m = db.members.find(m=>m.id===id);
    document.getElementById('memberName').value = m.name;
    document.getElementById('memberRoll').value = m.roll;
    document.getElementById('memberClub').value = m.clubId;
    document.getElementById('memberRole').value = m.role;
    document.getElementById('memberEmail').value = m.email;
    document.getElementById('memberPhone').value = m.phone;
    document.getElementById('memberStatus').value = m.status;
  } else {
    document.getElementById('memberName').value = "";
    document.getElementById('memberRoll').value = "";
    document.getElementById('memberRole').value = "Member";
    document.getElementById('memberEmail').value = "";
    document.getElementById('memberPhone').value = "";
    document.getElementById('memberStatus').value = "active";
  }
  document.getElementById('memberModalOverlay').classList.add('show');
}

function saveMember(){
  const name = document.getElementById('memberName').value.trim();
  if(!name){ showToast("Member name is required"); return; }
  const editId = document.getElementById('memberEditId').value;
  const data = {
    name,
    roll: document.getElementById('memberRoll').value.trim(),
    clubId: Number(document.getElementById('memberClub').value),
    role: document.getElementById('memberRole').value,
    email: document.getElementById('memberEmail').value.trim(),
    phone: document.getElementById('memberPhone').value.trim(),
    status: document.getElementById('memberStatus').value
  };
  if(editId){
    const m = db.members.find(m=>m.id===Number(editId));
    Object.assign(m, data);
    showToast("Member updated");
  } else {
    data.id = db.nextIds.member++;
    db.members.push(data);
    // auto create a dues record
    db.dues.push({id: db.nextIds.dues++, memberId: data.id, amount:200, status:"pending"});
    showToast("Member added");
  }
  saveDB(db);
  closeModal('memberModalOverlay');
  renderAll();
}

function deleteMember(id){
  if(!confirm("Delete this member?")) return;
  db.members = db.members.filter(m=>m.id!==id);
  db.dues = db.dues.filter(d=>d.memberId!==id);
  saveDB(db);
  renderAll();
  showToast("Member deleted");
}

function renderMembers(){
  populateClubSelects();
  const search = (document.getElementById('memberSearch')?.value || "").toLowerCase();
  const clubFilter = document.getElementById('memberClubFilter')?.value || "";
  const tbody = document.getElementById('membersTableBody');
  tbody.innerHTML = "";
  let filtered = db.members.filter(m =>
    (m.name.toLowerCase().includes(search) || (m.roll||"").toLowerCase().includes(search))
  );
  if(clubFilter) filtered = filtered.filter(m=>m.clubId===Number(clubFilter));
  if(filtered.length===0){
    tbody.innerHTML = `<tr><td colspan="7" class="empty">No members found</td></tr>`;
    return;
  }
  filtered.forEach(m=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${m.name}</strong></td>
      <td>${m.roll||"—"}</td>
      <td><span class="club-tag">${clubName(m.clubId)}</span></td>
      <td>${m.role}</td>
      <td>${m.email||"—"}</td>
      <td><span class="pill ${m.status}">${m.status}</span></td>
      <td class="row-actions">
        <button class="btn small secondary" onclick="openMemberModal(${m.id})">Edit</button>
        <button class="btn small danger" onclick="deleteMember(${m.id})">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

/* ---------------- EVENTS ---------------- */
function openEventModal(id=null){
  populateClubSelects();
  document.getElementById('eventModalTitle').textContent = id ? "Edit Event" : "Add Event";
  document.getElementById('eventEditId').value = id || "";
  if(id){
    const ev = db.events.find(e=>e.id===id);
    document.getElementById('eventTitle').value = ev.title;
    document.getElementById('eventClub').value = ev.clubId;
    document.getElementById('eventDate').value = ev.date;
    document.getElementById('eventVenue').value = ev.venue;
    document.getElementById('eventDesc').value = ev.desc;
    document.getElementById('eventStatus').value = ev.status;
  } else {
    document.getElementById('eventTitle').value = "";
    document.getElementById('eventDate').value = "";
    document.getElementById('eventVenue').value = "";
    document.getElementById('eventDesc').value = "";
    document.getElementById('eventStatus').value = "upcoming";
  }
  document.getElementById('eventModalOverlay').classList.add('show');
}

function saveEvent(){
  const title = document.getElementById('eventTitle').value.trim();
  if(!title){ showToast("Event title is required"); return; }
  const editId = document.getElementById('eventEditId').value;
  const data = {
    title,
    clubId: Number(document.getElementById('eventClub').value),
    date: document.getElementById('eventDate').value,
    venue: document.getElementById('eventVenue').value.trim(),
    desc: document.getElementById('eventDesc').value.trim(),
    status: document.getElementById('eventStatus').value
  };
  if(editId){
    const ev = db.events.find(e=>e.id===Number(editId));
    Object.assign(ev, data);
    showToast("Event updated");
  } else {
    data.id = db.nextIds.event++;
    db.events.push(data);
    showToast("Event added");
  }
  saveDB(db);
  closeModal('eventModalOverlay');
  renderAll();
}

function deleteEvent(id){
  if(!confirm("Delete this event?")) return;
  db.events = db.events.filter(e=>e.id!==id);
  delete db.attendance[id];
  saveDB(db);
  renderAll();
  showToast("Event deleted");
}

function renderEvents(){
  const search = (document.getElementById('eventSearch')?.value || "").toLowerCase();
  const tbody = document.getElementById('eventsTableBody');
  tbody.innerHTML = "";
  const filtered = db.events.filter(e=> e.title.toLowerCase().includes(search));
  if(filtered.length===0){
    tbody.innerHTML = `<tr><td colspan="6" class="empty">No events found</td></tr>`;
    return;
  }
  filtered.sort((a,b)=> new Date(a.date) - new Date(b.date));
  filtered.forEach(e=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${e.title}</strong></td>
      <td><span class="club-tag">${clubName(e.clubId)}</span></td>
      <td>${e.date ? new Date(e.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : "—"}</td>
      <td>${e.venue||"—"}</td>
      <td><span class="pill ${e.status}">${e.status}</span></td>
      <td class="row-actions">
        <button class="btn small secondary" onclick="openEventModal(${e.id})">Edit</button>
        <button class="btn small danger" onclick="deleteEvent(${e.id})">Delete</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

/* ---------------- ATTENDANCE ---------------- */
function populateEventSelect(){
  const sel = document.getElementById('attendanceEventSelect');
  const current = sel.value;
  sel.innerHTML = `<option value="">Select an event...</option>` + db.events.map(e=>`<option value="${e.id}">${e.title} (${e.date||"no date"})</option>`).join("");
  if(current) sel.value = current;
}

document.getElementById('attendanceEventSelect')?.addEventListener('change', renderAttendance);

function renderAttendance(){
  populateEventSelect();
  const eventId = document.getElementById('attendanceEventSelect').value;
  const tbody = document.getElementById('attendanceTableBody');
  tbody.innerHTML = "";
  if(!eventId){
    tbody.innerHTML = `<tr><td colspan="3" class="empty">Select an event to take attendance</td></tr>`;
    return;
  }
  const ev = db.events.find(e=>e.id===Number(eventId));
  const relevantMembers = db.members.filter(m=>m.clubId===ev.clubId);
  if(!db.attendance[eventId]) db.attendance[eventId] = {};
  if(relevantMembers.length===0){
    tbody.innerHTML = `<tr><td colspan="3" class="empty">No members in this club</td></tr>`;
    return;
  }
  relevantMembers.forEach(m=>{
    const present = db.attendance[eventId][m.id] || false;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${m.name}</td>
      <td><span class="club-tag">${clubName(m.clubId)}</span></td>
      <td><input type="checkbox" ${present ? "checked":""} onchange="toggleAttendance(${eventId}, ${m.id}, this.checked)"></td>`;
    tbody.appendChild(tr);
  });
}

function toggleAttendance(eventId, memberId, checked){
  if(!db.attendance[eventId]) db.attendance[eventId] = {};
  db.attendance[eventId][memberId] = checked;
  saveDB(db);
}

function markAllPresent(){
  const eventId = document.getElementById('attendanceEventSelect').value;
  if(!eventId){ showToast("Select an event first"); return; }
  const ev = db.events.find(e=>e.id===Number(eventId));
  const relevantMembers = db.members.filter(m=>m.clubId===ev.clubId);
  if(!db.attendance[eventId]) db.attendance[eventId] = {};
  relevantMembers.forEach(m=> db.attendance[eventId][m.id] = true);
  saveDB(db);
  renderAttendance();
  showToast("Marked all present");
}

/* ---------------- DUES ---------------- */
function renderDues(){
  const search = (document.getElementById('duesSearch')?.value || "").toLowerCase();
  const statusFilter = document.getElementById('duesStatusFilter')?.value || "";
  const tbody = document.getElementById('duesTableBody');
  tbody.innerHTML = "";
  let filtered = db.dues.filter(d => memberName(d.memberId).toLowerCase().includes(search));
  if(statusFilter) filtered = filtered.filter(d=>d.status===statusFilter);
  if(filtered.length===0){
    tbody.innerHTML = `<tr><td colspan="5" class="empty">No dues records found</td></tr>`;
    return;
  }
  filtered.forEach(d=>{
    const member = db.members.find(m=>m.id===d.memberId);
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${member ? member.name : "Unknown"}</td>
      <td><span class="club-tag">${member ? clubName(member.clubId) : "—"}</span></td>
      <td>₹${d.amount}</td>
      <td><span class="pill ${d.status}">${d.status}</span></td>
      <td class="row-actions">
        ${d.status==="pending"
          ? `<button class="btn small" onclick="markDuePaid(${d.id})">Mark Paid</button>`
          : `<button class="btn small secondary" onclick="markDuePending(${d.id})">Mark Pending</button>`}
      </td>`;
    tbody.appendChild(tr);
  });
}

function markDuePaid(id){
  const d = db.dues.find(d=>d.id===id);
  d.status = "paid";
  saveDB(db);
  renderAll();
  showToast("Marked as paid");
}
function markDuePending(id){
  const d = db.dues.find(d=>d.id===id);
  d.status = "pending";
  saveDB(db);
  renderAll();
  showToast("Marked as pending");
}

/* ---------------- DASHBOARD ---------------- */
function renderDashboard(){
  document.getElementById('statClubs').textContent = db.clubs.length;
  document.getElementById('statMembers').textContent = db.members.length;
  const upcoming = db.events.filter(e=>e.status==="upcoming");
  document.getElementById('statEvents').textContent = upcoming.length;
  const pendingAmount = db.dues.filter(d=>d.status==="pending").reduce((s,d)=>s+Number(d.amount),0);
  document.getElementById('statDuesPending').textContent = "₹" + pendingAmount;

  const upTbody = document.getElementById('dashUpcomingTable').querySelector('tbody');
  upTbody.innerHTML = "";
  if(upcoming.length===0){
    upTbody.innerHTML = `<tr><td colspan="4" class="empty">No upcoming events</td></tr>`;
  } else {
    upcoming.sort((a,b)=> new Date(a.date) - new Date(b.date)).forEach(e=>{
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${e.title}</strong></td><td><span class="club-tag">${clubName(e.clubId)}</span></td><td>${e.date ? new Date(e.date).toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'}) : "—"}</td><td>${e.venue||"—"}</td>`;
      upTbody.appendChild(tr);
    });
  }

  const clubTbody = document.getElementById('dashClubTable').querySelector('tbody');
  clubTbody.innerHTML = "";
  const clubsSorted = [...db.clubs].sort((a,b)=>{
    const ca = db.members.filter(m=>m.clubId===a.id).length;
    const cb = db.members.filter(m=>m.clubId===b.id).length;
    return cb - ca;
  });
  if(clubsSorted.length===0){
    clubTbody.innerHTML = `<tr><td colspan="3" class="empty">No clubs yet</td></tr>`;
  } else {
    clubsSorted.forEach(c=>{
      const count = db.members.filter(m=>m.clubId===c.id).length;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td><strong>${c.name}</strong></td><td>${count}</td><td><span class="pill ${c.status}">${c.status}</span></td>`;
      clubTbody.appendChild(tr);
    });
  }
}

/* ---------------- RENDER ALL + EVENTS ---------------- */
function renderAll(){
  renderDashboard();
  renderClubs();
  renderMembers();
  renderEvents();
  renderAttendance();
  renderDues();
}

// search/filter listeners
["clubSearch"].forEach(id=>document.getElementById(id)?.addEventListener('input', renderClubs));
["memberSearch","memberClubFilter"].forEach(id=>document.getElementById(id)?.addEventListener('input', renderMembers));
document.getElementById('memberClubFilter')?.addEventListener('change', renderMembers);
["eventSearch"].forEach(id=>document.getElementById(id)?.addEventListener('input', renderEvents));
["duesSearch"].forEach(id=>document.getElementById(id)?.addEventListener('input', renderDues));
document.getElementById('duesStatusFilter')?.addEventListener('change', renderDues);

// close modal on overlay click
document.querySelectorAll('.modal-overlay').forEach(ov=>{
  ov.addEventListener('click', (e)=>{ if(e.target===ov) ov.classList.remove('show'); });
});

renderAll();
