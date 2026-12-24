"use strict";
const KEY="global-track-v1";
const $=q=>document.querySelector(q), app=$("#app"), dialog=$("#modal");
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=v=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const n=v=>Math.max(0,Number(v)||0), fmt=v=>Number(v).toLocaleString("id-ID",{maximumFractionDigits:2}), cap=(x,max)=>Math.min(n(x),max);
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
const parseDate=s=>new Date(s+"T12:00:00");
const shift=(s,days)=>{const d=parseDate(s);d.setDate(d.getDate()+days);return dateKey(d)};
const monday=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);return dateKey(d)};
function range(k){const a=parseDate(k),b=parseDate(shift(k,6)),f=d=>d.toLocaleDateString("id-ID",{day:"numeric",month:"short"});return f(a)+" – "+f(b)+" "+b.getFullYear()}
const today=()=>dateKey(new Date());
const skills=["Listening","Reading","Writing","Speaking"];
const types=["Writing Task 1","Writing Task 2","Grammar","Listening","Reading","Speaking","Mock test"];
const priorities=["Tinggi","Sedang","Rendah"];
const checks=["Skill inti sesuai lowongan","Bukti proyek siap ditunjukkan","CV bahasa Inggris disesuaikan","LinkedIn diperbarui","Latihan interview selesai","Target kompensasi terdefinisi","Lowongan target teridentifikasi"];
const roleSeeds=[
 ["Learning Designer / Developer","Instructional design, learning objectives, assessment, evaluasi hasil belajar, authoring tool.","Redesign satu modul microlearning; tunjukkan learning objective, assessment dan alasan desain."],
 ["EdTech / AI","AI product discovery, evaluasi output AI, data pembelajaran, prototyping.","Prototype tutor berbasis AI dengan rubric evaluasi dan demo alur belajar."],
 ["Technical / Business Operations","Process mapping, analytics, SQL/BI, automasi workflow, komunikasi stakeholder.","Dashboard operasional atau automation case study dengan dampak dan metrik."],
 ["Full-stack Products","Frontend, backend API, database, autentikasi, testing, deployment.","Ship produk kecil end-to-end; tulis dokumentasi, keputusan teknis dan hasil pengujian."],
 ["Web3 Apps","Dasar smart contract, wallet integration, keamanan, testing, UX on-chain.","Bangun prototipe dApp di testnet; sertakan demo, dokumentasi risiko dan pengujian."]
];
function newRole(name,gap="",next=""){return {id:uid(),name,gap,evidence:"",cv:"",linkedin:"",interview:"",compensation:"",next,readiness:Array(checks.length).fill(false),priority:"Sedang"}}
function defaults(){const roles=roleSeeds.map(r=>newRole(...r));roles[0].priority="Tinggi";return {version:1,weeks:{},roles,projects:[],selectedRole:roles[0].id}}
function makeTask(category,title,plan,priority="Sedang"){return{id:uid(),category,title,plan,actual:0,priority,done:false}}
function newWeek(prev){return {
 target:prev?.target??11,level:prev?.level??"B1 (EF SET, 9 Okt 2026)",focusIELTS:prev?.focusIELTS??"Writing Task 2 & grammar accuracy",focusRole:prev?.focusRole??state.roles[0].id,
 tasks:prev?.tasks?.map(t=>({...t,id:uid(),actual:0,done:false}))??[
 makeTask("IELTS","Writing Task 2 — esai + revisi",2,"Tinggi"),
 makeTask("IELTS","Grammar — error log & sentence drills",1.5,"Tinggi"),
 makeTask("IELTS","Writing Task 1 — struktur & overview",1,"Tinggi"),
 makeTask("IELTS","Reading & Listening — latihan terukur",1.5),
 makeTask("IELTS","Speaking — rekam jawaban",.5),
 makeTask("Karier","Riset lowongan & skill gap",1,"Tinggi"),
 makeTask("Karier","Bangun bukti portofolio",2,"Tinggi"),
 makeTask("Karier","CV, LinkedIn & interview English",1.5)
 ],scores:Object.fromEntries(skills.map(s=>[s,""])),logs:[],win:"",blocker:"",next:""
}}
let state;
try{const saved=localStorage.getItem(KEY);state=saved?JSON.parse(saved):defaults();if(!validState(state))state=defaults()}catch{state=defaults()}
migrateRoad(state);
let week=monday(),tab="home";
function getWeek(){if(!state.weeks[week]){const prev=Object.keys(state.weeks).filter(k=>k<week).sort().pop();state.weeks[week]=initRoadWeek(newWeek(prev?state.weeks[prev]:null),week,prev?state.weeks[prev]:null);save(false)}return state.weeks[week]}
function validState(v){return v&&v.version===1&&v.weeks&&typeof v.weeks==="object"&&!Array.isArray(v.weeks)&&Array.isArray(v.roles)&&v.roles.length>0&&v.roles.every(r=>typeof r.id==="string"&&typeof r.name==="string"&&Array.isArray(r.readiness)&&r.readiness.length===checks.length)&&Array.isArray(v.projects)&&Object.entries(v.weeks).every(([k,w])=>/^\d{4}-\d{2}-\d{2}$/.test(k)&&w&&Array.isArray(w.tasks)&&Array.isArray(w.logs)&&w.scores&&typeof w.target==="number")}
function save(show=true){try{migrateRoad(state);localStorage.setItem(KEY,JSON.stringify(state));$("#saved").innerHTML="<b></b> Tersimpan di perangkat";if(show)toast("Perubahan tersimpan")}catch{$("#saved").textContent="Gagal menyimpan — buat cadangan";toast("Penyimpanan browser tidak tersedia. Ekspor data Anda.")}}
let toastTimer;function toast(s){const t=$("#toast");t.textContent=s;t.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("show"),2400)}
function pct(a,b){return b>0?Math.round(a/b*100):0}function bar(a,b,color=""){return '<div class="progress '+color+'" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.min(100,pct(a,b))+'"><span style="width:'+Math.min(100,pct(a,b))+'%"></span></div>'}
const option=(v,s,label=v)=>'<option value="'+esc(v)+'" '+(String(v)===String(s)?"selected":"")+'>'+esc(label)+'</option>';
const selectOptions=(list,s)=>list.map(v=>option(v,s)).join("");
const field=(label,name,value="",placeholder="",type="text",cls="")=>'<div class="field '+cls+'"><label for="f-'+name+'">'+esc(label)+'</label><input id="f-'+name+'" name="'+name+'" type="'+type+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"></div>';
const textField=(label,name,value="",placeholder="",cls="")=>'<div class="field '+cls+'"><label for="f-'+name+'">'+esc(label)+'</label><textarea id="f-'+name+'" name="'+name+'" placeholder="'+esc(placeholder)+'">'+esc(value)+'</textarea></div>';
const selectField=(label,name,options,value,cls="")=>'<div class="field '+cls+'"><label for="f-'+name+'">'+esc(label)+'</label><select id="f-'+name+'" name="'+name+'">'+selectOptions(options,value)+'</select></div>';
const roleOptions=s=>state.roles.map(r=>option(r.id,s,r.name)).join("");
const badge=(label,color)=>'<span class="badge '+(color||"")+'">'+esc(label)+'</span>';
const priorityBadge=p=>badge(p,p==="Tinggi"?"amber":p==="Rendah"?"":"teal");
const roleBy=id=>state.roles.find(r=>r.id===id)||state.roles[0];
const weekHeader=()=>'<div class="week-picker"><button class="icon" data-action="prev" aria-label="Minggu sebelumnya">‹</button><span class="date">'+esc(range(week))+'</span><button class="icon" data-action="next" aria-label="Minggu berikutnya">›</button></div>';
const head=(over,title,sub)=>'<div class="page-head"><div><div class="overline">'+over+'</div><h1>'+title+'</h1><p class="subtitle">'+sub+'</p></div>'+weekHeader()+'</div>';
const sectionHead=(title,sub,btn="")=>'<div class="section-head between"><div><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':"")+'</div>'+btn+'</div>';
const action=(label,act,style="secondary",id="")=>'<button class="'+style+'" data-action="'+act+'" '+(id?'data-id="'+esc(id)+'"':"")+'>'+label+'</button>';
const empty=(title,desc)=>'<div class="empty"><strong>'+title+'</strong>'+desc+'</div>';
const numInput=(name,val,min,max,step)=>'<input id="f-'+name+'" name="'+name+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(val)+'">';
function total(w,cat,key){return w.tasks.filter(t=>!cat||t.category===cat).reduce((s,t)=>s+n(t[key]),0)}
function latestScore(s){const search=Object.keys(state.weeks).filter(k=>k<=week).sort().reverse();for(const k of search){const score=state.weeks[k].scores[s];if(score!==""&&score!=null&&Number.isFinite(+score))return{val:+score,week:k}}return null}
function bandOverall(w=getWeek()){const vals=skills.map(s=>w.scores[s]);return vals.every(x=>x!==""&&x!=null)?Math.round(vals.reduce((s,x)=>s+Number(x),0)/4*2)/2:null}
function taskTable(cat){const w=getWeek(),tasks=w.tasks.filter(t=>!cat||t.category===cat);return '<div class="card table-card task-table section">'+sectionHead(cat?"Rencana belajar "+cat:"Rencana kegiatan","Tandai selesai dan isi durasi aktual tiap sesi.",action("+ Kegiatan","addtask","primary",cat||""))+(tasks.length?'<div class="table-wrap"><table><thead><tr><th aria-label="Selesai"></th><th>Kegiatan</th><th>Prioritas</th><th>Rencana (j)</th><th>Aktual (j)</th><th></th></tr></thead><tbody>'+tasks.map(t=>'<tr><td class="checkbox-cell"><input class="check" type="checkbox" aria-label="Tandai '+esc(t.title)+' selesai" data-task-done="'+esc(t.id)+'" '+(t.done?"checked":"")+'></td><td><strong style="'+(t.done?"text-decoration:line-through;color:#839794":"")+'">'+esc(t.title)+'</strong><span class="sub">'+esc(t.category)+'</span></td><td>'+priorityBadge(t.priority)+'</td><td>'+fmt(n(t.plan))+' j</td><td><input class="task-in" aria-label="Jam aktual '+esc(t.title)+'" type="number" min="0" max="168" step=".25" value="'+esc(t.actual)+'" data-task-actual="'+esc(t.id)+'"></td><td><button class="edit-btn" data-action="edittask" data-id="'+esc(t.id)+'">Edit</button></td></tr>').join("")+'</tbody></table></div>':empty("Belum ada kegiatan","Tambahkan kegiatan sesuai prioritas minggu ini."))+'</div>'}
function dashboard(){const w=getWeek(),actual=total(w,null,"actual"),planned=total(w,null,"plan"),done=w.tasks.filter(t=>t.done).length,band=bandOverall(),r=roleBy(w.focusRole),readiness=r.readiness.filter(Boolean).length;
return head("DASHBOARD MINGGUAN","Rencana mingguan","Jaga ritme belajar. Fokus pada progres yang bisa dibuktikan.")+roadHero()+
'<div class="between section-head"><div class="row">'+(week===monday()?badge("Minggu berjalan","teal"):action("Kembali ke minggu ini","current"))+'<span class="muted small">'+w.tasks.length+' kegiatan direncanakan</span></div><div class="row">'+action("Edit target & fokus","settings")+action("Cadangan data","backup","secondary mobile-only")+'</div></div>'+
'<div class="grid metrics"><div class="card metric"><div class="label">Waktu belajar aktual</div><div class="value">'+fmt(actual)+' <span>/ '+fmt(w.target)+' jam</span></div>'+bar(actual,w.target)+'<small>'+fmt(planned)+' jam rencana · '+(planned>w.target?"melebihi target":fmt(Math.max(0,w.target-planned))+" jam ruang tersisa")+'</small></div>'+
'<div class="card metric"><div class="label">Kegiatan selesai</div><div class="value">'+done+' <span>/ '+w.tasks.length+'</span></div>'+bar(done,w.tasks.length)+'<small>'+pct(done,w.tasks.length)+'% selesai minggu ini</small></div>'+
'<div class="card metric"><div class="label">Band latihan minggu ini</div><div class="value">'+(band===null?"—":band.toFixed(1))+' <span>/ 8.0</span></div>'+bar(band??0,8,'blue')+'<small>'+(band===null?"Isi skor 4 kemampuan terlebih dahulu":"Estimasi dari skor latihan")+'</small></div>'+
'<div class="card metric"><div class="label">Kesiapan role fokus saat ini</div><div class="value">'+pct(readiness,checks.length)+'<span>%</span></div>'+bar(readiness,checks.length,'blue')+'<small>'+readiness+' dari '+checks.length+' indikator siap</small></div></div>'+
'<div class="grid focus-grid"><div class="card focus-card ielts"><div class="focus-title"><span class="mark">Aa</span> IELTS & ENGLISH</div><h2>'+esc(w.focusIELTS||"Tentukan fokus IELTS")+'</h2><p>'+esc(w.level)+' → target IELTS 8.0</p><div class="between"><span class="small"><strong>'+fmt(total(w,"IELTS","actual"))+' / '+fmt(total(w,"IELTS","plan"))+' jam</strong></span>'+action("Buka IELTS","goielts","link-button")+'</div></div><div class="card focus-card career"><div class="focus-title"><span class="mark">▣</span> KARIER INTERNASIONAL</div><h2>'+esc(r.name)+'</h2><p>'+esc(r.next||"Tentukan hasil yang ingin dicapai minggu ini.")+'</p><div class="between"><span class="small"><strong>'+fmt(total(w,"Karier","actual"))+' / '+fmt(total(w,"Karier","plan"))+' jam</strong></span>'+action("Buka karier","gocareer","link-button")+'</div></div></div>'+
practiceSummary()+scheduleCard()+taskTable()+review();
}
function review(){const w=getWeek();return '<div class="card section">'+sectionHead("Refleksi mingguan","Catat apa yang berhasil, hambatan, dan langkah selanjutnya.")+'<div class="form-grid"><div class="field"><label for="win">Pencapaian & bukti</label><textarea id="win" data-week-field="win" placeholder="Modul, esai, skill, atau deliverable yang selesai…">'+esc(w.win)+'</textarea></div><div class="field"><label for="blocker">Hambatan & pembelajaran</label><textarea id="blocker" data-week-field="blocker" placeholder="Apa yang menghambat? Apa yang perlu diperbaiki?">'+esc(w.blocker)+'</textarea></div><div class="field"><label for="ieltsReview">Evaluasi IELTS</label><textarea id="ieltsReview" data-week-field="ieltsReview" placeholder="Error berulang, skor latihan, feedback dan perbaikan…">'+esc(w.ieltsReview)+'</textarea></div><div class="field"><label for="careerReview">Evaluasi karier</label><textarea id="careerReview" data-week-field="careerReview" placeholder="Skill gap yang ditutup, bukti proyek, lamaran dan langkah selanjutnya…">'+esc(w.careerReview)+'</textarea></div><div class="field span2"><label for="next">Prioritas minggu depan</label><textarea id="next" data-week-field="next" placeholder="Pilih 1–2 hasil paling penting…">'+esc(w.next)+'</textarea></div></div></div>'}
function ielts(){const w=getWeek(),overall=bandOverall();const logRows=w.logs.slice().sort((a,b)=>b.date.localeCompare(a.date));
return head("IELTS & ENGLISH","Jalan menuju band 8.0","Mulai dari "+esc(w.level)+" · latihan terarah, feedback, lalu revisi.")+baselineCard()+'<div class="card section between"><div><h2>Roadmap & tracker khusus</h2><p class="subtitle">Grammar, writing feedback, Cambridge dan assessment bulanan.</p></div>'+action("Buka roadmap","goroad","primary")+'</div>'+
'<div class="card section between"><div><h2>Fokus minggu ini</h2><p class="subtitle">'+esc(w.focusIELTS)+'</p></div>'+action("Ubah fokus","settings")+'</div>'+
sectionHead("Kemampuan English","Isi hasil latihan aktual (band 0–9, kelipatan 0,5). EF SET bukan skor IELTS otomatis.")+
'<div class="grid score-grid">'+skills.map(s=>{const recent=latestScore(s);return '<div class="card score-card '+(s==="Writing"?"writing":"")+'"><div class="between"><strong>'+s+'</strong>'+(s==="Writing"?badge("Fokus","teal"):"")+'</div><input type="number" min="0" max="9" step=".5" placeholder="—" aria-label="Band '+s+' minggu ini" data-score="'+s+'" value="'+esc(w.scores[s])+'">'+bar(w.scores[s]===""?0:n(w.scores[s]),skillTargets[s],s==="Writing"?"":"blue")+'<span class="small muted">Target '+skillTargets[s].toFixed(1)+(recent&&recent.week!==week?" · Terakhir "+recent.val.toFixed(1):"")+'</span></div>'}).join("")+'</div>'+
'<div class="card section between"><div><strong>Estimasi overall latihan</strong><p class="small muted">Rata-rata empat skor minggu ini, dibulatkan ke 0,5 terdekat; bukan hasil tes resmi.</p></div><div class="value" style="font-size:28px;font-weight:750">'+(overall===null?"Belum lengkap":overall.toFixed(1))+'</div></div>'+
'<div class="grid focus-grid"><div class="card"><div class="between"><h2>Writing practice</h2>'+badge("Prioritas","teal")+'</div><p class="subtitle">Kerjakan Task 1 atau Task 2, evaluasi, revisi dan bandingkan.</p><div class="note" style="margin-top:13px">Tinjau pemenuhan tugas, koherensi, kosakata, serta variasi dan akurasi tata bahasa. Catat satu perbaikan konkret sebelum mengulang esai.</div><div style="margin-top:14px">'+action("+ Catat Writing","newlog","primary","Writing Task 2")+'</div></div>'+
'<div class="card"><div class="between"><h2>Grammar practice</h2>'+badge("Prioritas","teal")+'</div><p class="subtitle">Temukan kesalahan yang berulang lalu latih penerapannya.</p><div class="note" style="margin-top:13px">Catat kalimat salah, versi koreksi, aturan grammar, dan buat kalimat baru. Uji ulang setelah beberapa hari.</div><div style="margin-top:14px">'+action("+ Catat Grammar","newlog","primary","Grammar")+'</div></div></div>'+
practiceSummary()+scoreHistory()+taskTable("IELTS")+
'<div class="card section">'+sectionHead("Log latihan & feedback","Durasi log bersifat informasional. Isi jam aktual pada rencana kegiatan agar tidak dihitung dua kali.",action("+ Latihan","newlog","primary"))+(logRows.length?'<div class="grid" style="gap:12px">'+logRows.map(l=>'<div class="card" style="box-shadow:none;padding:16px"><div class="between"><div><strong>'+esc(l.title)+'</strong><div class="small muted">'+esc(l.date)+' · '+esc(l.type)+' · '+fmt(n(l.minutes))+' menit</div></div><div class="row">'+(l.score!==""&&l.score!=null?badge("Band "+Number(l.score).toFixed(1),"blue"):"")+action("Edit","editlog","secondary",l.id)+'</div></div>'+['result','feedback','next'].map((k,i)=>l[k]?'<div style="margin-top:11px"><label>'+["Hasil / jawaban","Feedback / error log","Perbaikan selanjutnya"][i]+'</label><p class="small" style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(l[k])+'</p></div>':"").join("")+'</div>').join("")+'</div>':empty("Belum ada hasil latihan","Tambah satu latihan Writing atau Grammar untuk mulai membangun bukti progres."))+'</div>';
}
function career(){const w=getWeek(),focus=roleBy(w.focusRole),r=roleBy(state.selectedRole),ready=r.readiness.filter(Boolean).length;
return head("KARIER INTERNASIONAL","Bangun kesiapan kerja global","Ubah prioritas role, hubungkan skill dengan bukti nyata, dan siapkan lamaran.")+'<div class="card section between"><div><h2>Career Lab &amp; radar global</h2><p class="subtitle">Lowongan terkurasi, project briefs, skill map dan interview gym.</p></div>'+action("Buka Career Lab","cl-open","primary")+'</div>'+
'<div class="card section between"><div><h2>Role fokus minggu ini</h2><p class="subtitle">'+esc(focus.name)+'</p></div>'+action("Ubah fokus","settings")+'</div>'+
'<div class="grid career-grid section"><div class="card">'+sectionHead("Target role","Pilih untuk melihat detail.")+'<div class="role-list">'+state.roles.map(x=>'<button class="role-option '+(r.id===x.id?"active":"")+'" data-action="selectrole" data-id="'+esc(x.id)+'"><div>'+esc(x.name)+'<br><span>'+esc(x.priority)+' · '+pct(x.readiness.filter(Boolean).length,checks.length)+'% siap'+(x.id===focus.id?" · Fokus":"")+'</span></div><span>›</span></button>').join("")+'</div><div style="margin-top:12px">'+action("+ Role","addrole","secondary")+'</div></div>'+
'<div class="card role-detail"><div class="between"><div><h2>'+esc(r.name)+'</h2><p class="small muted">Hipotesis skill gap awal; sesuaikan dengan lowongan nyata.</p></div>'+priorityBadge(r.priority)+'</div><div><div class="between"><label>Kesiapan melamar</label><strong>'+ready+'/'+checks.length+'</strong></div>'+bar(ready,checks.length,'blue')+'</div><div class="check-list">'+checks.map((c,i)=>'<label class="check-label"><input class="check" type="checkbox" '+(r.readiness[i]?"checked":"")+' data-role-check="'+i+'"> '+esc(c)+'</label>').join("")+'</div><div class="form-grid"><div class="field span2"><label for="role-priority">Prioritas role</label><select id="role-priority" data-role-field="priority" aria-label="Prioritas role">'+selectOptions(priorities,r.priority)+'</select></div>'+
[['gap','Skill gap & kompetensi yang dibutuhkan','Catat persyaratan lowongan nyata dan gap yang perlu ditutup.'],['evidence','Bukti proyek / pengalaman','Tautan portofolio, demo, GitHub, case study atau metrik hasil.'],['cv','CV bahasa Inggris','Poin pencapaian, kata kunci dan bagian yang perlu disesuaikan.'],['linkedin','LinkedIn','Headline, About, featured project, pembaruan berikutnya.'],['interview','Interview practice','Pertanyaan, jawaban STAR, technical practice dan feedback.'],['compensation','Target kompensasi internasional','Contoh: USD …/bulan; gross/net, kontrak, benefit. Target pribadi, bukan estimasi pasar.'],['next','Langkah berikutnya','Deliverable konkret berikutnya.']].map(([k,l,p])=>'<div class="field '+(k==="next"?"span2":"")+'"><label for="role-'+k+'">'+l+'</label><textarea id="role-'+k+'" data-role-field="'+k+'" placeholder="'+esc(p)+'">'+esc(r[k])+'</textarea></div>').join("")+'</div></div></div>'+
'<div class="section">'+sectionHead("Portofolio & bukti proyek","Ubah skill menjadi artefak yang bisa ditunjukkan pada recruiter.",action("+ Proyek","addproject","primary"))+(state.projects.length?'<div class="grid project-grid">'+state.projects.map(p=>'<div class="card project"><div class="between">'+badge(p.status,p.status==="Selesai"?"teal":p.status==="Dikerjakan"?"blue":"")+'<span class="small muted">'+esc(roleBy(p.role).name)+'</span></div><h3>'+esc(p.title)+'</h3><p>'+esc(p.description||"Belum ada deskripsi")+'</p>'+(p.evidence?'<div><label>Bukti</label>'+safeEvidence(p.evidence)+'</div>':"")+(p.next?'<div><label>Langkah berikutnya</label><p>'+esc(p.next)+'</p></div>':"")+'<div class="project-actions">'+action("Edit proyek","editproject","secondary",p.id)+'</div></div>').join("")+'</div>':'<div class="card">'+empty("Belum ada proyek","Tambahkan satu proyek kecil yang relevan dengan role fokus dan dokumentasikan hasilnya.")+'</div>')+'</div>'+
taskTable("Karier");
}
function safeEvidence(v){const s=String(v).trim();if(/^https?:\/\/[^\s]+$/i.test(s))return '<a href="'+esc(s)+'" target="_blank" rel="noopener noreferrer">'+esc(s)+'</a>';return '<p>'+esc(v)+'</p>'}
function scoreHistory(){const rows=Object.keys(state.weeks).sort().reverse().filter(k=>skills.some(skill=>state.weeks[k].scores[skill]!==""&&state.weeks[k].scores[skill]!=null));return '<div class="card table-card section">'+sectionHead("Riwayat band latihan","Bandingkan hasil setiap kemampuan. Skor ini bukan hasil IELTS resmi.")+(rows.length?'<div class="table-wrap"><table><thead><tr><th>Minggu</th><th>Listening</th><th>Reading</th><th>Writing</th><th>Speaking</th><th>Overall</th></tr></thead><tbody>'+rows.map(k=>{const w=state.weeks[k],band=bandOverall(w);return '<tr><td><strong>'+esc(range(k))+'</strong><span class="sub">'+esc(w.level)+'</span></td>'+skills.map(skill=>'<td>'+(w.scores[skill]===""||w.scores[skill]==null?"—":Number(w.scores[skill]).toFixed(1))+'</td>').join("")+'<td><strong>'+(band===null?"—":band.toFixed(1))+'</strong></td></tr>'}).join("")+'</tbody></table></div>':empty("Belum ada skor tercatat","Isi hasil asesmen di bagian kemampuan English untuk mulai membandingkan progres."))+'</div>'}
function history(){const w=getWeek();return head("RIWAYAT & REFLEKSI","Lihat perjalananmu","Bandingkan minggu belajar dan buka kembali catatan sebelumnya.")+
'<div class="card section">'+sectionHead("Riwayat mingguan","Minggu baru dalam roadmap mendapat rencana sesuai fase; jam aktual, skor dan latihan dimulai kosong.",action("Minggu ini","current"))+
Object.keys(state.weeks).sort().reverse().map(k=>{const x=state.weeks[k];const done=x.tasks.filter(t=>t.done).length;return '<div class="history-item"><div><strong>'+esc(range(k))+'</strong><small>'+esc(x.focusIELTS)+'</small></div><div><strong>'+fmt(total(x,null,"actual"))+' / '+fmt(x.target)+' jam</strong><small>Waktu belajar aktual</small></div><div><strong>'+done+' / '+x.tasks.length+' kegiatan</strong><small>'+x.logs.length+' log latihan</small></div>'+action("Buka","openweek","secondary",k)+'</div>'}).join("")+'</div>'+
review()+'<div class="card section">'+sectionHead("Cadangan data","Ekspor semua catatan atau pulihkan di browser/perangkat lain.")+'<div class="row">'+action("Ekspor JSON","export","primary")+action("Impor JSON","import")+'</div></div>'}
function render(){
  // GT8_SCHOLAR_ROUTE
  if(tab==="scholar"){
    getWeek();syncNavigation();
    const label=$("#crumb");if(label)label.textContent="Beasiswa S2";
    app.innerHTML=shHub();
    tickPractice();studioAfterRender();gtDailyUpdateLive();
    return;
  }
getWeek();syncNavigation();$("#crumb").textContent=({home:"Minggu ini",daily:"Daily Log",overview:"Jadwal & progres",roadmap:"Roadmap IELTS 2027",practice:"Latihan & evaluasi",resources:"Referensi belajar",ielts:"IELTS & English",career:"Karier internasional",history:"Riwayat & refleksi",careerlab:"Career Lab & radar"})[tab];app.innerHTML=({home:weeklyGuide,daily:gtDailyView,overview:dashboard,roadmap,ielts,career,history,practice,resources,careerlab:careerLab})[tab]();tickPractice();studioAfterRender();gtDailyUpdateLive();}
function go(t){pausePracticeTimer();stopPracticeAudio();tab=t;render();window.scrollTo({top:0,behavior:"instant"})}
function switchWeek(k){week=k;getWeek();render()}
let modalSubmit=null;
function modal(title,body,onSubmit,{submit="Simpan",del=null}={}){$("#modalTitle").textContent=title;$("#modalBody").innerHTML=body;$("#submitModal").textContent=submit;$("#submitModal").hidden=false;$("#cancelModal").textContent="Batal";const old=$("#delModal");if(old)old.remove();if(del){const b=document.createElement("button");b.type="button";b.id="delModal";b.className="danger";b.textContent="Hapus";b.onclick=()=>{if(confirm("Hapus catatan ini?")){del();dialog.close();save();render()}};$(".modal-actions").prepend(b)}modalSubmit=onSubmit;dialog.showModal()}
$("#modalForm").addEventListener("submit",e=>{e.preventDefault();if(!modalSubmit)return;const data=Object.fromEntries(new FormData(e.currentTarget));const result=modalSubmit(data);if(result!==false){dialog.close();save();render()}})
$("#closeModal").onclick=$("#cancelModal").onclick=()=>dialog.close();
function settings(){const w=getWeek();modal("Target & fokus minggu ini",'<div class="form-grid"><div class="field"><label for="f-target">Target jam per minggu</label>'+numInput("target",w.target,10,12,.5)+'<p class="small muted">Rentang awal: 10–12 jam.</p></div>'+field("Level English (estimasi)","level",w.level,"B1") +field("Fokus IELTS","focusIELTS",w.focusIELTS,"Contoh: Task 2 dan grammar","text","span2")+'<div class="field span2"><label for="f-focusRole">Role fokus karier</label><select id="f-focusRole" name="focusRole">'+roleOptions(w.focusRole)+'</select></div><div class="note span2">Target waktu tidak mengubah durasi kegiatan otomatis. Sesuaikan rencana kegiatan agar total jam sesuai.</div></div>',d=>{Object.assign(w,{target:Math.min(12,Math.max(10,n(d.target))),level:d.level,focusIELTS:d.focusIELTS,focusRole:d.focusRole});state.selectedRole=d.focusRole})}
function taskModal(id,cat){const w=getWeek(),existing=w.tasks.find(t=>t.id===id),t=existing||makeTask(cat||"IELTS","",1);modal(existing?"Edit kegiatan":"Tambah kegiatan",'<div class="form-grid">'+field("Nama kegiatan","title",t.title,"Contoh: Writing Task 2","text","span2")+selectField("Bagian","category",["IELTS","Karier"],t.category)+selectField("Prioritas","priority",priorities,t.priority)+'<div class="field"><label for="f-plan">Rencana (jam)</label>'+numInput("plan",t.plan,0,168,.25)+'</div><div class="field"><label for="f-actual">Aktual (jam)</label>'+numInput("actual",t.actual,0,168,.25)+'</div><label class="check-label span2"><input class="check" type="checkbox" name="done" '+(t.done?"checked":"")+'/> Kegiatan selesai</label></div>',d=>{if(!d.title.trim()){toast("Isi nama kegiatan.");return false}Object.assign(t,{title:d.title.trim(),category:d.category,priority:d.priority,plan:cap(d.plan,168),actual:cap(d.actual,168),done:d.done==="on"});if(!existing)w.tasks.push(t)},{del:existing?()=>w.tasks=w.tasks.filter(x=>x.id!==id):null})}
function logModal(id,type){const w=getWeek(),existing=w.logs.find(x=>x.id===id),l=existing||{id:uid(),date:today(),type:type||"Writing Task 2",title:"",minutes:30,score:"",result:"",feedback:"",next:""};if(!existing&&(l.date<week||l.date>shift(week,6)))l.date=week;modal(existing?"Edit latihan":"Catat latihan IELTS",'<div class="form-grid">'+field("Judul atau sumber latihan","title",l.title,"Contoh: Cambridge — Task 2","text","span2")+selectField("Jenis latihan","type",types,l.type)+field("Tanggal","date",l.date,"","date")+'<div class="field"><label for="f-minutes">Durasi (menit)</label>'+numInput("minutes",l.minutes,0,1440,1)+'</div><div class="field"><label for="f-score">Band latihan (opsional)</label>'+numInput("score",l.score,0,9,.5)+'</div>'+textField("Hasil / jawaban / tautan","result",l.result,"Salin hasil latihan, jawaban, tautan dokumen, atau jumlah benar.","span2")+textField("Feedback & error log","feedback",l.feedback,"Writing: task response, coherence, vocabulary, grammar. Grammar: kesalahan → koreksi → aturan.","span2")+textField("Perbaikan & latihan ulang","next",l.next,"Satu langkah konkret, misalnya revisi introduction atau latihan tenses.","span2")+'</div>',d=>{if(!d.title.trim()){toast("Isi judul latihan.");return false}if(d.date<week||d.date>shift(week,6)){toast("Pilih tanggal pada minggu yang sedang dibuka.");return false}Object.assign(l,{...d,title:d.title.trim(),minutes:cap(d.minutes,1440),score:d.score===""?"":cap(d.score,9)});if(!existing)w.logs.push(l)},{del:existing?()=>w.logs=w.logs.filter(x=>x.id!==id):null})}
function projectModal(id){const existing=state.projects.find(p=>p.id===id),p=existing||{id:uid(),title:"",role:state.selectedRole,status:"Ide",description:"",evidence:"",next:""};modal(existing?"Edit portofolio":"Tambah proyek portofolio",'<div class="form-grid">'+field("Nama proyek","title",p.title,"Contoh: AI tutor prototype","text","span2")+'<div class="field"><label for="f-role">Role terkait</label><select name="role" id="f-role">'+roleOptions(p.role)+'</select></div>'+selectField("Status","status",["Ide","Dikerjakan","Selesai","Ditunda"],p.status)+textField("Masalah, solusi & hasil","description",p.description,"Apa masalahnya? Solusinya? Hasil yang ingin dibuktikan?","span2")+field("Bukti (URL atau catatan)","evidence",p.evidence,"Demo, GitHub, hasil pengujian, case study","text","span2")+textField("Langkah berikutnya","next",p.next,"Deliverable berikutnya","span2")+'</div>',d=>{if(!d.title.trim()){toast("Isi nama proyek.");return false}Object.assign(p,d,{title:d.title.trim()});if(!existing)state.projects.push(p)},{del:existing?()=>state.projects=state.projects.filter(x=>x.id!==id):null})}
function addRole(){modal("Tambah target role",'<div class="form-stack">'+field("Nama role","name","","Contoh: Product Operations Analyst")+textField("Skill gap awal","gap","","Persyaratan yang perlu dipelajari")+'</div>',d=>{if(!d.name.trim()){toast("Isi nama role.");return false}const r=newRole(d.name.trim(),d.gap);state.roles.push(r);state.selectedRole=r.id})}
function exportData(){const blob=new Blob([JSON.stringify({...state,inkBackup:inkStore},null,2)],{type:"application/json"}),url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="global-track-backup-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);toast("Cadangan diekspor")}
function backup(){modal("Kelola data & cadangan",'<div class="form-stack"><p>Catatan tersimpan di penyimpanan lokal browser ini, bukan pada akun cloud. Gunakan ekspor untuk mencadangkan atau memindahkan data ke perangkat lain.</p><div class="row">'+action("Ekspor semua data","export","primary")+action("Impor cadangan","import")+'</div><div class="note">Impor mengganti seluruh catatan lokal. Ekspor cadangan lama terlebih dahulu.</div></div>',()=>true,{submit:"Selesai"})}
$("#backup").onclick=backup;$("#importFile").onchange=async e=>{const file=e.target.files[0];if(!file)return;try{const imported=JSON.parse(await file.text());if(!validState(imported))throw new Error("Format salah");if(!confirm("Impor akan mengganti seluruh data lokal. Lanjutkan?"))return;pausePracticeTimer();state=imported;if(imported.inkBackup&&typeof imported.inkBackup==="object"){inkStore={...inkStore,...imported.inkBackup};studioPersist();delete state.inkBackup}migrateRoad(state);P();if(!state.roles.some(r=>r.id===state.selectedRole))state.selectedRole=state.roles[0].id;if(dialog.open)dialog.close();save();render()}catch{toast("File cadangan tidak valid atau gagal dibaca.")}finally{e.target.value=""}};
const toolsMenu=$("#toolsMenu"),toolsOpen=$("#toolsOpen");
const navNames={overview:"Jadwal & progres",roadmap:"Roadmap IELTS",ielts:"IELTS & English",resources:"Referensi belajar",careerlab:"Career Lab & radar",history:"Riwayat & refleksi"};
function syncNavigation(){
 document.querySelectorAll("button[data-tab]").forEach(b=>{const selected=b.dataset.tab===tab;b.classList.toggle("active",selected);if(selected)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")});
 const sub=Object.prototype.hasOwnProperty.call(navNames,tab),current=$("#toolsCurrent");toolsOpen.classList.toggle("active",sub);if(sub)toolsOpen.setAttribute("aria-current","page");else toolsOpen.removeAttribute("aria-current");current.textContent=sub?navNames[tab]:"";current.hidden=!sub;
}
function closeTools(){if(toolsMenu.open)toolsMenu.close();toolsOpen.setAttribute("aria-expanded","false")}
toolsOpen.addEventListener("click",()=>{if(toolsMenu.open)return;pausePracticeTimer();stopPracticeAudio();toolsMenu.showModal();toolsOpen.setAttribute("aria-expanded","true")});
$("#toolsClose").addEventListener("click",closeTools);
toolsMenu.addEventListener("close",()=>toolsOpen.setAttribute("aria-expanded","false"));
toolsMenu.addEventListener("click",e=>{if(e.target===toolsMenu){closeTools();return}const b=e.target.closest("button[data-tab]");if(b&&navNames[b.dataset.tab]){closeTools();go(b.dataset.tab)}});
$("#toolsBackup").addEventListener("click",()=>{closeTools();backup()});
$("#nav").addEventListener("click",e=>{const b=e.target.closest("button[data-tab]");if(b){closeTools();go(b.dataset.tab)}});
document.addEventListener("click",e=>{const b=e.target.closest("button[data-action]");if(!b)return;e.preventDefault();const {action:a,id}=b.dataset;if(guideAction(a,id)||careerLabAction(a,id)||practiceAction(a,id)||roadAction(a,id))return;switch(a){case"prev":switchWeek(shift(week,-7));break;case"next":switchWeek(shift(week,7));break;case"current":switchWeek(monday());break;case"openweek":week=id;go("home");break;case"goielts":go("ielts");break;case"gocareer":state.selectedRole=getWeek().focusRole;save(false);go("career");break;case"settings":settings();break;case"addtask":taskModal(null,id);break;case"edittask":taskModal(id);break;case"newlog":logModal(null,id);break;case"editlog":logModal(id);break;case"selectrole":state.selectedRole=id;save(false);render();break;case"addrole":addRole();break;case"addproject":projectModal();break;case"editproject":projectModal(id);break;case"backup":backup();break;case"export":exportData();break;case"import":$("#importFile").click();break}});
app.addEventListener("change",e=>{if(guideChange(e)||careerLabChange(e)||practiceChange(e))return;let el=e.target,w=getWeek(),d=el.dataset;if(d.grammar!==undefined){R().grammar[Number(d.grammar)]=el.checked;save();render()}else if(d.taskDone){const t=w.tasks.find(x=>x.id===d.taskDone);if(t){t.done=el.checked;save();render()}}else if(d.taskActual){const t=w.tasks.find(x=>x.id===d.taskActual);if(t){t.actual=cap(el.value,168);save();render()}}else if(d.score){const v=el.value;w.scores[d.score]=v===""?"":Math.min(9,Math.round(n(v)*2)/2);save();render()}else if(d.roleCheck!==undefined){roleBy(state.selectedRole).readiness[Number(d.roleCheck)]=el.checked;save();render()}else if(d.roleField){roleBy(state.selectedRole)[d.roleField]=el.value;save();if(d.roleField==="priority")render()}else if(d.weekField){w[d.weekField]=el.value;save()}});
app.addEventListener("input",e=>{if(practiceInput(e))return;const d=e.target.dataset;if(d.weekField){getWeek()[d.weekField]=e.target.value;save(false)}else if(d.roleField&&e.target.tagName==="TEXTAREA"){roleBy(state.selectedRole)[d.roleField]=e.target.value;save(false)}});
save(false);
render();


// GLOBAL_TRACK_COLLAPSIBLE_NAV_V1
(function(){
 const sidebar=document.getElementById("gt-sidebar"),toggle=document.getElementById("gt-sidebar-toggle"),close=document.getElementById("gt-sidebar-close"),backdrop=document.getElementById("gt-sidebar-backdrop"),main=document.querySelector("main");
 if(!sidebar||!toggle||!close||!backdrop||!main)return;
 const narrow=window.matchMedia("(max-width: 1024px)"),key="gt-sidebar-collapsed-v1";
 let compact=false,drawer=false;
 try{compact=localStorage.getItem(key)==="1"}catch{}
 function sync(){
  const mobile=narrow.matches,open=mobile?drawer:!compact;
  document.body.classList.toggle("gt-nav-hidden",!mobile&&compact);
  document.body.classList.toggle("gt-nav-drawer",mobile&&drawer);
  sidebar.inert=!open;sidebar.setAttribute("aria-hidden",String(!open));
  if(mobile&&open){sidebar.setAttribute("role","dialog");sidebar.setAttribute("aria-modal","true")}else{sidebar.removeAttribute("role");sidebar.removeAttribute("aria-modal")}
  main.inert=mobile&&drawer;
  backdrop.hidden=!(mobile&&drawer);
  toggle.setAttribute("aria-expanded",String(open));toggle.setAttribute("aria-label",open?"Tutup navigasi":"Buka navigasi");toggle.title=open?"Tutup navigasi":"Buka navigasi";
 }
 function closeDrawer(focus=true){if(!drawer)return;drawer=false;sync();if(focus)toggle.focus()}
 toggle.addEventListener("click",()=>{if(narrow.matches){drawer=!drawer;sync();if(drawer)close.focus();else toggle.focus()}else{compact=!compact;try{localStorage.setItem(key,compact?"1":"0")}catch{}sync()}});
 close.addEventListener("click",()=>{if(narrow.matches)closeDrawer();else{compact=true;try{localStorage.setItem(key,"1")}catch{}sync();toggle.focus()}});
 backdrop.addEventListener("click",()=>closeDrawer());
 sidebar.addEventListener("click",e=>{if(!drawer)return;const b=e.target.closest("button[data-tab],#toolsOpen,#backup");if(b)closeDrawer(b.id!=="toolsOpen"&&b.id!=="backup")});
 document.addEventListener("keydown",e=>{
  if(!drawer)return;
  if(e.key==="Escape"){e.preventDefault();closeDrawer();return}
  if(e.key==="Tab"){const nodes=[...sidebar.querySelectorAll("button:not([disabled])")].filter(b=>b.getClientRects().length);if(!nodes.length)return;const first=nodes[0],last=nodes[nodes.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}
 });
 const changed=()=>{drawer=false;sync()};
 if(narrow.addEventListener)narrow.addEventListener("change",changed);else narrow.addListener(changed);
 sync();
})();

;gtDailyBoot();


// GLOBAL_TRACK_LEARNING_9
// GT9_CARDS_91
;(()=>{
const names=['Vocabulary Bank','Review','Peta kemampuan','Dikte','Kalimat harian']
let pane=0,filter='',level='',pick='',selected='',revealed=false
const store=()=>state.learning9??={words:[],days:{},dict:[],drafts:{}}
const D=()=>store(),words=()=>D().words,due=()=>words().filter(w=>w.due&&w.due<=today()).sort((a,b)=>a.due.localeCompare(b.due))
const B=(label,cmd,id='',main=false)=>`<button type="button" class="${main?'primary':'secondary'}" data-nine="${cmd}" data-key="${esc(id)}">${esc(label)}</button>`
const box=(title,html)=>`<section class="card section"><h2>${esc(title)}</h2>${html}</section>`
const field9=(label,key,val='',req=false)=>`<label>${label}<input name="${key}" value="${esc(val)}" maxlength="400" ${req?'required':''}></label>`
const packs=[
['access to','akses terhadap','Equal access to education can narrow the skills gap.'],
['tackle','menangani','Governments need to tackle digital exclusion.'],
['outweigh','lebih besar daripada','The benefits outweigh the risks.'],
['a steady decline','penurunan stabil','The chart shows a steady decline in sales.'],
['account for','menyumbang bagian dari total','Renewables account for a third of output.'],
['a sharp rise','kenaikan tajam','There was a sharp rise in enrolment.'],
['despite','meskipun','Despite higher fees, demand remained stable.'],
['whereas','sedangkan','Sales rose in June, whereas costs fell.'],
['in contrast to','berbeda dengan','In contrast to cities, villages have limited public transport.'],
['be good at','mahir dalam','She is good at explaining complex ideas.'],
['rely on','bergantung pada','Rural schools often rely on public funding.'],
['contribute to','berkontribusi pada','Feedback can contribute to better learning outcomes.'],
['affordable','terjangkau','Affordable housing is scarce in large cities.'],
['evidence suggests','bukti menunjukkan','The evidence suggests that smaller classes can help.'],
['retain','mempertahankan','Short quizzes help students retain information.'],
['address a concern','menanggapi kekhawatiran','Schools should address a concern raised by parents.'],
['long-term impact','dampak jangka panjang','The long-term impact remains unclear.'],
['allocate resources','mengalokasikan sumber daya','Schools must allocate resources carefully.'],
['granted that','meski diakui bahwa','Granted that travel is costly, the experience may still be worthwhile.'],
['take into account','mempertimbangkan','The study takes age into account.'],
['a prerequisite for','prasyarat untuk','Literacy is a prerequisite for this course.'],
['postpone','menunda','We had to postpone the workshop until Friday.'],
['be eligible for','memenuhi syarat untuk','Applicants may be eligible for a grant.'],
['a refundable deposit','uang jaminan yang dapat dikembalikan','The library requires a refundable deposit.']]
const canon=x=>x.trim().toLowerCase().replace(/\s+/g,' ')
let current='',back=false,quiz=null,sessionRef=null
function deck(){
 if(sessionRef!==D()){sessionRef=D();current='';back=false;quiz=null}
 return words().length?words():packs.slice(0,3).map(([term,meaning,example],i)=>({id:'demo'+i,term,meaning,example,demo:true}))
}
const shuffle9=xs=>{const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function ask9(){
 const q=quiz,w=q.items[q.i],same=words().filter(t=>canon(t.term)===canon(w.term)).length>1
 const distract=[...new Set([...words(),...packs.map(([term,meaning])=>({term,meaning}))].filter(x=>canon(x.term)!==canon(w.term)&&canon(x.meaning)!==canon(w.meaning)).map(x=>x.meaning))]
 const i=(w.example||'').toLowerCase().indexOf(w.term.toLowerCase())
 const sentence=i>=0?w.example.slice(0,i)+' ____ '+w.example.slice(i+w.term.length):''
 q.typed=same||((q.i+q.turn)%2===1)
 q.prompt=q.typed?(sentence||'Apa frasa bahasa Inggrisnya?'):w.term
 q.answer=q.typed?w.term:w.meaning
 q.options=shuffle9([w.meaning,...shuffle9(distract).slice(0,3)])
 q.response=null
}
function start9(items){
 const turn=D().quizTurn||0
 quiz={items:shuffle9(items).slice(0,5),i:0,results:[],turn};ask9()
}
function quizBody(){
 const q=quiz,w=q.items[q.i]
 if(!w){
 const wrong=q.results.filter(z=>!z.ok)
 return box('Hasil kuis · '+(q.results.length-wrong.length)+'/'+q.results.length,
 (wrong.length?'<p>Ulangi kata yang masih tertukar.</p>':'<p>Semua tepat. Coba pakai satu kata di kalimat lo sendiri.</p>')+
 wrong.map(z=>'<article><b>'+esc(z.w.term)+'</b><p>'+esc(z.w.meaning)+'</p><small>Jawaban lo · '+esc(z.user)+'</small></article>').join('')+
 '<div class="row">'+(wrong.length?B('Ulangi yang salah','retry','',true):B('Kuis lagi','quiz','',true))+B('Kembali ke kartu','cards')+'</div>')
 }
 return box('Kuis · '+(q.i+1)+' dari '+q.items.length,
 '<p>'+(q.typed?'Ketik kata atau frasa Inggris sesuai kartu.':'Pilih arti yang sesuai dengan kartu lo.')+'</p><div class="nFocus"><h2>'+esc(q.prompt)+'</h2>'+
 (q.typed?'<small>Petunjuk · '+esc(w.meaning)+' · '+w.term.trim().split(/\s+/).length+' kata</small>':words().filter(x=>canon(x.term)===canon(w.term)).length>1?'<small>'+esc(w.example||w.source||'')+'</small>':'')+'</div>'+
 (q.response?'<article role="status"><strong>'+(q.response.ok?'Tepat!':'Belum tepat · '+esc(q.answer))+'</strong><p>Jawaban lo · '+esc(q.response.user)+'</p>'+wordBody(w)+(!q.typed&&!q.response.ok?'<small>'+esc(q.response.user)+' cocok dengan “'+esc([...words(),...packs.map(([term,meaning])=>({term,meaning}))].find(x=>x.meaning===q.response.user)?.term)+'”.</small>':'')+'</article>'+B(q.i+1===q.items.length?'Lihat hasil':'Soal berikutnya','nextQ','',true):
 q.typed?'<input id="qWrite" placeholder="Ketik jawaban…" aria-label="Jawaban kuis" autocomplete="off" spellcheck="false">'+B('Periksa','answer','write',true):q.options.map((x,i)=>B(x,'answer',i)).join(''))+B('Tutup kuis','cards'))
}
function study9(){
 const data=deck()
 if(quiz)return quizBody()
 const w=data.find(x=>x.id===current)||due()[0]||data[0];current=w.id
 const i=data.indexOf(w),ready=w.due&&w.due<=today()
 return box(w.demo?'Coba 3 kartu contoh':'Belajar dengan kartu',
 '<div class="between"><small>KARTU '+(i+1)+' / '+data.length+'</small><small>'+(w.demo?'Pratinjau':ready?'Review hari ini':w.due?'Review · '+esc(w.due):'Siklus selesai')+'</small></div>'+
 '<button type="button" data-nine="turn" aria-pressed="'+back+'" class="fc9 '+(back?'back9':'')+'"><small>'+(back?'ARTI & CONTOH':'INGAT ARTINYA')+'</small><strong>'+esc(back?w.meaning:w.term)+'</strong>'+
 (back?'<span>'+esc(w.term)+'</span><em>'+esc(w.example||'')+'</em><span>'+esc([w.pattern,w.syn].filter(Boolean).join(' · '))+'</span>':'')+'<small>Ketuk untuk membalik kartu</small></button>'+
 '<div class="row">'+B('Sebelumnya','move',-1)+B('Berikutnya','move',1)+(w.demo?B('Simpan kartu ini','seed',i,true):back&&ready?B('Lupa · besok','forget',w.id)+B('Ingat','remember',w.id,true):'')+'</div>'+
 '<p>'+(w.demo?'Simpan kartu atau coba kuis dulu. Begitu lo menyimpan kata, kartu akan pakai koleksi sendiri.':'Balik kartu yang jatuh tempo, lalu pilih Ingat atau Lupa untuk menjadwalkan review. Kuis bebas tidak mengubah jadwal.')+'</p>'+
 '<div class="row">'+B('Mulai kuis · '+Math.min(5,data.length)+' soal','quiz','',true)+B('Tambah kata','add')+'</div>'+
 (D().quizzes?.length?'<details><summary>Hasil kuis terakhir</summary>'+D().quizzes.slice(0,10).map(z=>'<p>'+esc(z.date)+' · '+z.score+'/'+z.count+' · '+esc(z.missed.join(', ')||'Semua tepat')+'</p>').join('')+'</details>':''))
}
function cardAction(a,id){
 const data=deck()
 if(a==='turn'){back=!back;revealed=back?current:false}
 else if(a==='move'){current=data[(data.findIndex(x=>x.id===current)+Number(id)+data.length)%data.length].id;back=false;revealed=false}
 else if(a==='quiz')start9(data)
 else if(a==='cards'){quiz=null;back=false;revealed=false}
 else if(a==='retry')start9(quiz.results.filter(z=>!z.ok).map(z=>z.w))
 else if(a==='nextQ'){if(!quiz?.response)return true;quiz.i++;if(quiz.items[quiz.i])ask9()}
 else if(a==='answer'){
 const q=quiz;if(!q||q.response)return true
 const user=q.typed?$('#qWrite').value.trim():q.options[+id]
 if(!user){toast('Ketik jawaban dulu.');return true}
 const norm9=s=>canon(s).replace(/[’]/g,"'").replace(/[.!?]+$/,'')
 const ok=norm9(user)===norm9(q.answer)
 q.response={ok,user,w:q.items[q.i]};q.results.push(q.response)
 if(q.results.length===q.items.length){
 const missed=q.results.filter(x=>!x.ok).map(x=>x.w.term)
 ;(D().quizzes??=[]).unshift({date:today(),score:q.items.length-missed.length,count:q.items.length,missed})
 D().quizTurn=q.turn+1;save(false)
 }
 }else return false
 render()
 if(a==='turn')document.querySelector('.fc9')?.focus?.({preventScroll:true})
 return true
}
document.addEventListener('keydown',e=>{if(e.target.id==='qWrite'&&e.key==='Enter'&&!e.isComposing){e.preventDefault();cardAction('answer','write')}})

function edit(w,term='',source=''){
 const more=w&&(w.pattern||w.example||w.syn||w.source)
 const tip=(label,key,value,hint)=>field9(label,key,value)+'<small>'+hint+'</small>'
 modal(w?'Edit kosakata':'Simpan kata atau frasa','<div class="form-stack"><p>Cukup isi dua kolom pertama. Setelah disimpan, buka Ruang IELTS dan ketuk kartu untuk melihat artinya.</p>'+field9('1 · Kata atau frasa Inggris','term',w?.term||term,true)+'<small>Contoh · a refundable deposit</small>'+field9('2 · Arti sesuai bacaan','meaning',w?.meaning,true)+'<small>Tulis dengan bahasa sendiri. Contoh · uang jaminan yang bisa dikembalikan.</small><details '+(more?'open':'')+'><summary>Tambahkan contoh dan catatan (opsional)</summary><div class="form-stack">'+tip('Contoh kalimat','example',w?.example,'Pakai kata tadi dalam kalimat, misalnya “The library requires a refundable deposit.”')+tip('Pasangan kata atau pola','pattern',w?.pattern,'Tulis kata yang sering muncul bersama, misalnya pay a deposit atau ask for a refund.')+tip('Sinonim atau pembeda','syn',w?.syn,'Contoh · refundable bisa dikembalikan, non-refundable tidak.')+tip('Topik / sumber','source',w?.source||source,'Misalnya Listening · peminjaman buku.')+'</div></details></div>',v=>{
 for(const k in v)v[k]=v[k].trim()
 if(!v.term||!v.meaning){toast('Isi kata dan artinya.');return false}
 if(words().some(x=>x!==w&&canon(x.term)===canon(v.term)&&canon(x.meaning)===canon(v.meaning))){toast('Kata dengan arti ini sudah ada.');return false}
 if(!w){w={id:uid(),history:[]};words().unshift(w)}
 if(w.term!==v.term||w.meaning!==v.meaning)Object.assign(w,{due:today(),step:0,start:today()})
 Object.assign(w,v);filter='';revealed=false;current=w.id;back=false;quiz=null
 },{submit:'Simpan kartu',del:w?()=>{quiz=null;current='';back=false;D().words=words().filter(x=>x!==w)}:null})
}
function wordBody(w){
 return '<p>'+esc(w.meaning)+'</p>'+(w.example?'<blockquote>'+esc(w.example)+'</blockquote>':'')+[w.pattern,w.syn,w.source].map((x,i)=>x?'<small>'+['Pola','Sinonim','Sumber'][i]+' · '+esc(x)+'</small>':'').join('')
}
function bank(){
 const first=study9();if(quiz)return first
 const available=packs.map((p,i)=>[p,i]).filter(([p])=>!words().some(w=>canon(w.term)===canon(p[0])))
 return first+box('Koleksi lo · '+words().length,`<div class="row"><input id="nineSearch" aria-label="Cari kosakata" placeholder="Cari kata, arti, atau topik" value="${esc(filter)}">${B('Tambah kata','add','',true)}</div>
 <p>Blok kata di bacaan atau pembahasan IELTS, lalu pilih “Simpan kosakata”.</p>
 <div class="nGrid">${words().map(w=>`<article data-word="${esc([w.term,w.meaning,w.example,w.source,w.pattern,w.syn].join(' ').toLowerCase())}"><h3>${esc(w.term)}</h3>${wordBody(w)}<small>${w.due?'Review · '+esc(w.due):'Siklus selesai'} · ${w.history.length} sesi</small><div class="row">${B('Pakai di kalimat','use',w.id)}${B('Edit','edit',w.id)}</div></article>`).join('')}</div><p id="none9" hidden>Belum ada yang cocok.</p>`)+
 (available.length?box('Pilihan awal','<p>Ambil tiga frasa dulu. Klik untuk melihat contoh dan menyesuaikan artinya sebelum disimpan.</p><div class="row">'+available.map(([p,i])=>B(p[0],'seed',i)).join('')+'</div>'):'')
}
function review(rows){
 const w=due()[0],up=words().filter(x=>x.due>today()).sort((a,b)=>a.due.localeCompare(b.due))[0]
 return box('Ingat tanpa melihat · '+due().length+' kartu',w?`<div class="nFocus"><small>TAHAP ${w.step+1} / 6</small><h2>${esc(w.term)}</h2><p>Sebutkan arti dan buat satu kalimat tanpa membuka catatan.</p>${revealed===w.id?wordBody(w)+'<div class="row">'+B('Lupa · ulang besok','forget',w.id)+B('Ingat','remember',w.id,true)+'</div>':B('Buka jawaban','flip',w.id,true)}</div>`:
 '<p>'+(up?'Review berikutnya · '+esc(up.due):'Belum ada kartu jatuh tempo.')+'</p>'+B('Buka koleksi','page',0))+
 box('Tes ulang skill',rows.filter(r=>r.due).map(row).join('')||'<p>Belum ada tes jatuh tempo. Jadwalkan dari Materi di peta kemampuan.</p>'+B('Peta kemampuan','page',2))+
 box('Ritme review','<p>Hari pertama, lalu H+1, 3, 7, 14, dan 30. Kalau lupa, mulai lagi besok. Hasil kartu dinilai sendiri.</p>'+words().filter(w=>w.history.length).map(w=>'<details><summary>'+esc(w.term)+' · '+w.history.filter(z=>z.ok).length+'/'+w.history.length+' ingat</summary>'+w.history.map(x=>'<p>'+esc(x.date)+' · '+(x.ok?'Ingat':'Lupa')+'</p>').join('')+'</details>').join(''))
}
function row(r){
 const total=r.all.reduce((s,z)=>s+z.n,0),hit=r.all.reduce((s,z)=>s+z.hits,0)
 const late=r.all.filter(z=>z.retention).at(-1)
 return '<article>'+g7Compare(r)+'<details><summary>Riwayat · '+hit+'/'+total+' soal baru</summary><p>Retensi · '+(late?late.hits+'/'+late.n+' benar pada '+esc(late.date):'belum diuji setelah 7 hari')+'</p>'+r.all.map(x=>'<p>'+esc(x.date)+' · '+x.hits+'/'+x.n+' benar'+(x.retention?' · retensi':'')+'</p>').join('')+'<p>Contoh soal · '+esc(r.q.prompt)+'</p></details></article>'
}
function map(rows){
 return box('Personal Knowledge Map','<p>Per topik dan tingkat kesulitan. Persentase menunjukkan hasil terbaru pada soal baru. Sampel kecil belum cukup untuk menilai penguasaan.</p><div class="row">'+['','Grammar','Reading','Listening'].map(s=>B(s||'Semua','filter',s,s===level)).join('')+'</div><div class="nGrid">'+(rows.filter(r=>!level||r.s.skill===level).map(row).join('')||'<p>Belum ada hasil untuk bagian ini.</p>')+'</div>'+action('Buka latihan','g7skill','secondary',level||'Grammar'))
}
const clips=[...new Map(BANK.filter(s=>s.audio&&typeof s.audio==='string'&&!s.recordings).map(s=>[s.audio,s])).values()].sort((a,b)=>a.audio.length-b.audio.length)
const tokens=t=>t.toLowerCase().replace(/[’]/g,"'").match(/[a-z0-9]+(?:'[a-z]+)?/g)||[]
function compare(a,b){
 const x=tokens(a),y=tokens(b),m=x.length,n=y.length
 const dp=Array.from({length:m+1},()=>new Uint16Array(n+1))
 for(let i=1;i<=m;i++)for(let j=1;j<=n;j++)dp[i][j]=x[i-1]===y[j-1]?dp[i-1][j-1]+1:Math.max(dp[i-1][j],dp[i][j-1])
 let i=m,j=n,miss=[],extra=[]
 while(i||j){
 if(i&&j&&x[i-1]===y[j-1]){i--;j--}
 else if(i&&(!j||dp[i-1][j]>=dp[i][j-1]))miss.unshift(--i)
 else extra.unshift(y[--j])
 }
 return {hits:dp[m][n],n:m,miss,extra}
}
const workshop={id:'workshop9',title:'Workshop · perubahan jadwal',level:'Easy',audio:"The workshop was originally scheduled for nine, but we've moved it to half past ten. Please bring your laptop and meet us outside the library."}
if(typeof shClips!=='undefined'&&shClips.length>=3)clips.unshift(workshop)
const speed9=()=>Number(D().speed)||1
const isDict=()=>tab==='lab9'&&pane===3
const status9=t=>{const el=$('#status9');if(el)el.textContent=t}
const oldSpeak9=shSpeak
shSpeak=function(u,index){
 if(isDict()){
 let chosen='';try{chosen=localStorage.getItem('shVoice8')}catch{}
 const natural=window.speechSynthesis?.getVoices().find(v=>/^en[-_]/i.test(v.lang)&&/premium|enhanced|natural|neural/i.test(v.name))
 if(!chosen&&natural)index=natural.lang.replace('_','-')==='en-US'?2:natural.lang.replace('_','-')==='en-AU'?1:0
 u.rate=speed9()
 u.onstart=()=>status9('Sedang diputar')
 u.onend=()=>status9('Selesai')
 u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))status9('Audio gagal. Pilih suara lain atau rekaman Workshop.')}
 }
 return oldSpeak9(u,index)
}
function audioPanel(s){
 const rec=s===workshop
 return '<div class="nFocus"><label>'+(rec?'Suara rekaman AI<select id="take9">'+['A · Suara 1','B · Suara 2','C · Suara 3'].map((x,i)=>option(i,D().take||0,x)).join(''):'Suara bahasa Inggris di perangkat<select id="shVoice">'+shOptions())+'</select></label>'+
 '<small>'+(rec?'Bandingkan tiga suara untuk pengumuman yang sama.':'Kualitas suara mengikuti perangkat. Kalau tersedia, coba suara berlabel Natural, Premium, atau Enhanced.')+'</small>'+
 '<b>Kecepatan</b><div class="row">'+[0.75,1,1.25,1.5,2].map(n=>B(n+'×','speed',n,speed9()===n)).join('')+'</div>'+
 '<div class="row">'+B('Putar dari awal','play9','',true)+B('Jeda','pause')+B('Lanjut','resume')+B('Stop','stop')+'</div><small id="status9" role="status">Siap · '+speed9()+'×</small></div>'
}
function play9(){
 stopPracticeAudio()
 if(pick!==workshop.id){window.speechSynthesis?.resume();practiceAction('g7audio',pick);return}
 const p=shAudio=new Audio('data:audio/mpeg;base64,'+shClips[D().take||0])
 p.preservesPitch=true;p.playbackRate=speed9()
 p.onended=()=>status9('Selesai')
 p.onplaying=()=>status9('Sedang diputar · '+p.playbackRate+'×')
 p.play().catch(()=>{if(shAudio===p)status9('Gagal memutar. Coba suara lain.')})
}
document.addEventListener('change',e=>{
 if(!isDict())return
 if(e.target.id==='take9'||e.target.id==='shVoice'){
 stopPracticeAudio();if(e.target.id==='take9'){D().take=+e.target.value;save(false)}
 status9('Suara diubah. Tekan Putar dari awal.')
 }
})

function dict(){
 const s=clips.find(s=>s.id===pick)||clips[0];pick=s.id
 const d=D().drafts[pick]||'',z=D().dict.find(z=>z.id===pick&&z.text===d)
 return box('Listening Dictation',`<label>Latihan · ${clips.length} pilihan<select id="nClip">${clips.map((c,i)=>option(c.id,pick,(i+1)+' · '+c.level+' · '+tokens(c.audio).length+' kata · '+c.title)).join('')}</select></label>${audioPanel(s)}
 <label>Transkripsi lo<textarea id="nText" rows="6" maxlength="3800" placeholder="Ketik dalam bahasa Inggris…">${esc(d)}</textarea></label>
 <div class="row">${B('Cek transkrip','check','',true)}${B('Coba lagi','clear')}</div><div id="nResult">${z?feedback(s,z):''}</div>`)+
 box('Riwayat dikte',D().dict.slice(0,20).map(v=>'<details><summary>'+esc(v.date+' · '+v.title)+' · '+v.hits+'/'+v.n+' kata</summary><p>'+esc(v.text)+'</p></details>').join('')||'<p>Hasil pertama lo akan muncul di sini.</p>')
}
function feedback(s,z){
 const a=compare(s.audio,z.text),x=tokens(s.audio)
 return '<h3>'+a.hits+'/'+a.n+' kata sesuai urutan</h3><p>Huruf besar dan tanda baca luar diabaikan. Angka dan ejaan kata dibandingkan secara literal.</p><p>'+x.map((w,i)=>a.miss.includes(i)?'<mark>'+esc(w)+'</mark>':esc(w)).join(' ')+'</p><p>Kata ekstra · '+esc(a.extra.join(', ')||'tidak ada')+'</p><p>'+(a.miss.length?'Kuning berarti terlewat atau berbeda. Putar ulang dan cek bunyi akhir serta ejaan. Pilih kata untuk disimpan.':'Semua kata target tertangkap. Coba tirukan intonasinya.')+'</p><div class="row">'+[...new Set(a.miss.map(i=>x[i]))].map(w=>B(w,'from',w)).join('')+'</div>'
}
const topics=['kelas coding online','kesenjangan akses internet','AI dalam pendidikan','transportasi umum','biaya kuliah','kerja jarak jauh','energi terbarukan','motivasi belajar','perpustakaan digital','belajar bahasa asing','waktu layar anak','pelatihan guru','akses kesehatan','sampah plastik','pembelajaran mikro','magang mahasiswa','perumahan terjangkau','beasiswa internasional','kualitas udara','pariwisata lokal','privasi data','otomatisasi pekerjaan','kesehatan mental','pendidikan di desa','literasi keuangan','fasilitas olahraga','kerja kelompok','ujian sekolah','belajar mandiri','pengembangan aplikasi','transportasi sepeda']
const cues=[['although','kontras','Although lessons are short, they require focus.'],['because','alasan','I use examples because they make loops easier to understand.'],['which','informasi tambahan','I built an app, which students can use at home.'],['whereas','perbandingan','Some students prefer videos, whereas others learn by reading.'],['if','syarat','If costs fall, more students may enrol.'],['despite','kontras dengan noun atau gerund','Despite having limited time, she practises daily.'],['so that','tujuan','I record lessons so that students can review them.'],['who','klausa yang menjelaskan orang','Students who practise regularly gain confidence.'],['unless','pengecualian','Progress may stall unless learners receive feedback.'],['while','dua hal yang berlangsung bersamaan','Students take notes while the teacher explains the task.']]
function draft(){
 const day=today(),n=Math.floor(Date.parse(day)/86400000)
 return D().days[day]??={topic:topics[n%topics.length],cue:n%cues.length,term:words()[0]?.term||packs[n%packs.length][0],lines:['','',''],versions:[]}
}
function coach9(d,i){
 const line=d.lines[i].trim(),cue=cues[d.cue][0]
 if(!line)return '<small>'+['Mulai dengan siapa atau apa, lalu tambahkan kata kerja.','Pertahankan ide pertama. Buka contoh pola kalau bingung.','Perjelas kelompok, situasi, atau periode. Hindari angka yang lo karang.'][i]+'</small>'
 const notes=[],test=(re,msg)=>{if(re.test(line))notes.push(msg)}
 if(/^[a-z]/.test(line))notes.push('Awali dengan huruf kapital.')
 if(!/[.!?][”"']?$/.test(line))notes.push('Tambahkan tanda baca di akhir kalimat.')
 test(/\bi\b/,'Kata ganti orang pertama selalu ditulis “I”.')
 test(/\b(?:they|we|you|children|students|people|parents|teachers)\s+(?:is|was|has|does)\b/i,'Cek kesesuaian subjek dan verb. Gunakan “children are”, “students were”, “they have”, atau “we do”.')
 test(/\b(?:she|he|it|a student|the teacher|screen time)\s+(?:are|were|have|do|use|spend|need|cause|affect|teach|play|watch|learn|increase|decrease|like|work)\b/i,'Cek subjek tunggal. Untuk simple present, misalnya “she teaches”, “screen time affects”, atau “it has”.')
 test(/\b(?:I|you|we|they|children|students|parents) (?:uses|spends|needs|causes|affects|teaches|plays|watches|learns|likes|works)\b/i,'Gunakan bentuk dasar setelah subjek ini. Contohnya “children spend time”, bukan “children spends time”.')
 test(/\b(?:I am|I'm|they are|we are|she is|he is) (teach|work|study|play|use|learn|spend)\b/i,'Untuk rutinitas pakai “I teach”. Untuk aktivitas yang sedang berlangsung pakai “I am teaching”.')
 test(/\b(?:can|could|should|must|will|may|might|does not|did not|doesn't|didn't) (?:uses|used|spends|spent|leads|has|is|are|becomes|helps|affects|improves|causes|needs|reduces|increases|teaches|works)\b/i,'Setelah modal, does not, atau did not, pakai verb dasar. Contohnya “can reduce” dan “did not spend”.')
 test(/\b(?:good|skilled) (?:in|on|for) (?:teach|explain|learn|cod|speak|writ)ing\b/i,'Untuk kemampuan, gunakan good at + verb-ing. Contohnya “good at explaining ideas”.')
 test(/\b(?:good at|interested in|by|instead of) (?:teach|use|explain|learn|play|watch|spend)\b/i,'Cek bentuk setelah preposisi. Jika diikuti tindakan, gunakan verb-ing, misalnya “by limiting screen time”.')
 test(/\b(?:childrens|childs)\b/i,'Bentuk jamak child adalah children. Untuk kepemilikan, tulis “children’s screen time”.')
 test(/\b(?:informations|evidences|advices|equipments|many information|many research)\b/i,'Cek uncountable noun. Contohnya “some information”, “a piece of advice”, atau “several studies”.')
 test(/\b(?:more better|more easier|more higher|more lower)\b/i,'Pakai satu penanda perbandingan, misalnya “better” atau “higher”.')
 test(/\b(?:although|even though)\b.*\bbut\b/i,'Kalau klausa pertama sudah memakai although, sambungkan klausa utama tanpa but.')
 test(/\bbecause\b.*[,]\s*so\b/i,'Pilih because untuk alasan atau so untuk akibat. Coba “They stayed home because it rained.”')
 test(/\bdespite of\b/i,'Pilih “despite” atau “in spite of”. Contohnya “despite the cost”.')
 test(/\bdespite (?:we|they|it|she|he|i)\b/i,'Gunakan despite + noun atau verb-ing. Kalau ingin subjek dan verb lengkap, pakai although.')
 test(/\bbecause of (?:they|we|she|he|i|it)\b/i,'Pakai because sebelum klausa lengkap. Because of biasanya diikuti frasa benda.')
 test(/\b(?:a|an) steady decline of (?:screen time|usage|attendance)\b/i,'Gunakan “a steady decline in screen time”. Pakai “of” untuk besaran, misalnya “a decline of ten minutes”.')
 if(/^(because|although|unless|if|while|whereas)\b/i.test(line)&&!line.includes(','))notes.push('Pastikan ada klausa utama setelah klausa pembuka. Pisahkan keduanya dengan koma, misalnya “Although costs rose, demand remained stable.”')
 if(i===1){
 const parts=(' '+tokens(line).join(' ')+' ').split(' '+cue+' ')
 if(parts.length<2)notes.push('Tambahkan pola “'+cue+'”. Contoh struktur · '+cues[d.cue][2])
 else if(!parts[1].trim())notes.push('Lengkapi ide setelah “'+cue+'”.')
 }
 if(i&&canon(d.lines[i-1])===canon(line))notes.push('Versi ini sama dengan sebelumnya. Tambahkan satu detail yang mendukung ide utama.')
 if(i===2){
 test(/\b(?:a lot of|lots of|stuff|things|very good|very bad|kids|nowadays)\b/i,'Perjelas bahasa akademik. Misalnya, ganti “kids” dengan “children” atau “things” dengan objek spesifik.')
 if(tokens(line).length<8)notes.push('Coba perjelas konteks, misalnya “among primary school students” atau “after school”.')
 if(!(' '+tokens(d.lines.join(' ')).join(' ')+' ').includes(' '+tokens(d.term).join(' ')+' '))notes.push('Frasa “'+d.term+'” belum muncul persis. Pakai sekali di salah satu versi.')
 }
 return notes.length?'<div class="tips9"><strong>Coba revisi</strong><ul>'+notes.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul></div>':'<div class="tips9 good9">Pola yang dicek tidak memunculkan peringatan. '+['Cek lagi apakah subjek dan tindakannya jelas.','Baca ulang hubungan kedua klausa.','Bandingkan dengan versi pertama. Apakah ide utamanya tetap sama?'][i]+'</div>'
}
function goal9(d){
 const item=words().find(x=>canon(x.term)===canon(d.term)),p=packs.find(x=>canon(x[0])===canon(d.term))
 const example=item?.example||p?.[2],meaning=item?.meaning||p?.[1]
 return '<p><b>'+esc(d.term)+'</b>'+(meaning?' · '+esc(meaning):'')+'</p>'+(example?'<p>'+esc(example)+'</p>':'')+
 (d.term==='a steady decline'?'Gunakan pola “a steady decline in + hal yang menurun”. Misalnya “Parents reported a steady decline in children’s screen time.”':'')
}

function write(){
 const d=draft(),[cue,why,ex]=cues[d.cue]
 return box('Daily Sentence Challenge · '+today(),`<div class="nFocus"><small>TEMA HARI INI</small><h2>${esc(d.topic)}</h2><p>Gunakan <b>${esc(d.term)}</b> setidaknya sekali. Kembangkan ide yang sama dalam tiga tahap.</p>${goal9(d)}<details><summary>Contoh pola · ${cue}</summary><p>${ex}</p></details></div>
 ${['Tulis satu fakta atau pendapat sederhana.','Tambahkan '+why+' dengan “'+cue+'”.','Tulis versi akademik yang lebih spesifik.'].map((v,i)=>`<label>${i+1}. ${v}<textarea rows="2" maxlength="600" data-line="${i}">${esc(d.lines[i])}</textarea></label><div id="coach${i}">${coach9(d,i)}</div>`).join('')}
 <p id="nHint" aria-live="polite">${hint(d)}</p>${B('Simpan versi','finish','',true)}<p>Feedback lokal memakai aturan grammar dan pilihan kata. Makna, ketepatan fakta, dan band IELTS tetap perlu ditinjau terpisah.</p>`)+
 box('Arsip kalimat',Object.entries(D().days).reverse().flatMap(([day,j])=>j.versions.map((v,i)=>'<details><summary>'+esc(day+' · '+j.topic+' · v'+(j.versions.length-i))+'</summary><p>Target · '+esc(v.term)+'</p>'+v.lines.map((l,i)=>'<p>'+esc(l)+'</p>'+(v.feedbackVersion?coach9({...j,term:v.term,lines:v.lines},i):'')).join('')+'</details>')).join('')||'<p>Simpan versi pertama, lalu revisi dan bandingkan.</p>')
}
function hint(d){
 const has=(s,t)=>(' '+tokens(s).join(' ')+' ').includes(' '+tokens(t).join(' ')+' ')
 return [has(d.lines.join(' '),d.term)?'Frasa ditemukan':'Coba pakai “'+d.term+'”',has(d.lines[1],cues[d.cue][0])?'Pola ditemukan':'Cek pola kalimat kedua'].map(esc).join(' · ')
}
const style=document.createElement('style')
style.textContent=`
.n9 .fc9{width:100%;min-height:235px;display:grid;align-content:center;gap:13px;background:linear-gradient(135deg,#e3faf3,#e6eaff);border:1px solid #c3e3dc;color:#164c47;box-shadow:0 8px 20px #14533e0a;border-radius:24px;text-align:center;padding:24px;overflow-wrap:anywhere;white-space:normal;animation:front9 .28s ease}
.n9 .fc9 strong{font-size:clamp(22px,4vw,34px);line-height:1.2;letter-spacing:-.03em}.n9 .fc9 small{letter-spacing:.05em}.n9 .back9{animation:back9 .28s ease;background:linear-gradient(150deg,#fff5dc,#e1f7f0)}.n9 .fc9 em{font-weight:400}
@keyframes front9{from{transform:perspective(800px) rotateY(-78deg)}}
@keyframes back9{from{transform:perspective(800px) rotateY(78deg)}}
@media(prefers-reduced-motion:reduce){.n9 .fc9{animation:none}}
.n9 .tips9{padding:14px 18px;border-radius:16px;background:#fff3dc;color:#744520;font-size:15px;line-height:1.55}.tips9 ul{padding-left:20px;margin:6px 0}.tips9 li+li{margin-top:6px}.n9 .good9{background:#e4f6ef;color:#165847}

.n9{max-width:1050px;margin:auto;display:grid;gap:20px;min-width:0;overflow-wrap:anywhere}
.n9 .section,.nBar{margin:0;padding:clamp(17px,3vw,30px);display:grid;gap:16px;min-width:0}
.n9 :is(h2,h3,p,blockquote){margin:0}
.n9 p,.n9 blockquote{line-height:1.65;color:#425e65}
.n9 blockquote{border-left:3px solid #78bfaf;padding:3px 14px}
.n9 :is(input,textarea,select){width:100%;min-width:0;max-width:100%;font-size:16px;padding:12px;border-radius:13px;border:1px solid #c7dedb;background:#ffffffdb;color:#183943}
.n9 label{display:grid;gap:9px;min-width:0}
.n9 .row{display:flex;flex-wrap:wrap;gap:10px}.n9 button{white-space:normal;min-height:42px}
.n9 #nineSearch{flex:1 1 210px}
.nGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,320px),1fr));gap:18px}
.n9 article,.nFocus{padding:20px;border:1px solid #d5e7e5;background:#ffffffbc;border-radius:20px;display:grid;align-content:start;gap:13px;min-width:0}
.nFocus{background:linear-gradient(125deg,#def6ef,#edf1ff)}
.n9 small{color:#47676c;font-size:13px}.n9 summary{cursor:pointer;list-style:none;font-weight:650;color:#17685c;padding:10px 0}.n9 summary::-webkit-details-marker{display:none}.n9 summary:before{content:'＋';margin-right:8px}.n9 details[open]>summary:before{content:'−'}
.n9 mark{background:#ffe5a4;color:#523411;border-radius:4px;padding:2px}
.n9 [hidden],#nCapture[hidden]{display:none!important}
#nCapture{position:fixed;bottom:max(22px,env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);z-index:5000}
.nBar{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;margin-bottom:18px;background:linear-gradient(100deg,#f6fffcde,#ecf3ffde)}
`
document.head.appendChild(style)
$('#nav [data-tab="practice"]').insertAdjacentHTML('afterend','<button type="button" data-tab="lab9" class="side-link"><svg aria-hidden="true" class="side-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M3 4q5-1 9 2 4-3 9-2v15q-5-1-9 2-4-3-9-2zM12 6v15"/></svg>Ruang IELTS</button>')
document.body.insertAdjacentHTML('beforeend','<button type="button" hidden class="primary" id="nCapture" data-nine="capture">Simpan kosakata</button>')
function search(){let n=0;for(const el of app.querySelectorAll('[data-word]')){el.hidden=!el.dataset.word.includes(filter.toLowerCase());if(!el.hidden)n++}if($('#none9'))$('#none9').hidden=n>0||!filter}
const context=gt6Context
gt6Context=function(){return tab==='lab9'?{id:gtManual.meta.id+'-lab9-'+pane,source:'stopwatch',category:'IELTS',skill:['Vocabulary','Review','Review','Listening','Writing'][pane],title:names[pane]}:context()}
const oldRender=render
render=function(){
 $('#nCapture').hidden=true
 if(tab!=='lab9'){
 revealed=false
 const out=oldRender()
 if(tab==='home'||tab==='practice'&&practiceView==='bank'){
 const count=due().length+g7Rows().filter(r=>r.due).length,done=D().days[today()]?.versions.length
 app.insertAdjacentHTML('afterbegin','<div class="card nBar"><div><strong>Ruang IELTS · V9.1</strong><p>'+count+' review jatuh tempo · '+(done?'Kalimat hari ini selesai':'3 kalimat hari ini')+'</p></div><div class="row">'+B('Vocabulary Bank','page',0)+B(count?'Review sekarang':'Kalimat harian','page',count?1:4,true)+'</div></div>')
 }
 return out
 }
 if(gtManual&&!gtManual.paused)gt6Flush()
 syncNavigation();$('#crumb').textContent='Ruang IELTS'
 const rows=g7Rows(),total=due().length+rows.filter(r=>r.due).length
 app.innerHTML='<div class="n9"><div class="nFocus"><small>IELTS ACADEMIC · V9.1</small><h1>Ruang IELTS</h1><p>'+words().length+' kata tersimpan · '+total+' review jatuh tempo</p><div class="row">'+names.map((x,i)=>B(x,'page',i,i===pane)).join('')+'</div></div>'+[bank,review,map,dict,write][pane](rows)+'</div>'
 if(pane===0)search()
 if(gtManual)gtManual.segment=gt6Context()
 gtDailyUpdateLive()
}
document.addEventListener('selectionchange',()=>{
 const sel=window.getSelection(),t=sel?.toString().trim(),ok=tab==='practice'&&!dialog.open&&t&&t.length<=100&&app.contains(sel.anchorNode)&&app.contains(sel.focusNode)
 if(ok)selected=t
 $('#nCapture').hidden=!ok
})
$('#nCapture').addEventListener('pointerdown',e=>e.preventDefault())
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='nineSearch'){filter=el.value;search()}
 if(el.id==='nText'){D().drafts[pick]=el.value;$('#nResult').innerHTML='';save(false)}
 if(el.dataset.line!==undefined){const d=draft();d.lines[+el.dataset.line]=el.value;$('#nHint').textContent=hint(d);for(let i=0;i<3;i++)$('#coach'+i).innerHTML=coach9(d,i);save(false)}
})
document.addEventListener('change',e=>{if(e.target.id==='nClip'){stopPracticeAudio();pick=e.target.value;render()}})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-nine]');if(!b)return
 const a=b.dataset.nine,id=b.dataset.key,w=words().find(x=>x.id===id)
 if(cardAction(a,id))return
 if(a==='page'||a==='use'){
 if(gtManual&&!gtManual.paused)gt6Flush()
 if(a==='use'){draft().term=w.term;save(false)}
 back=false;pane=a==='use'?4:+id;revealed=false;go('lab9');return
 }
 if(a==='capture'){const s=practiceView==='result'?getSet(getAttempt(activeAttempt)?.set):practiceView==='test'?getSet(activeSet):null;$('#nCapture').hidden=true;return edit(null,selected,s?.title||'Latihan IELTS')}
 if(a==='seed'){const [term,meaning,example]=packs[+id];edit(null,term,'Paket awal');$('#modalBody [name=meaning]').value=meaning;$('#modalBody [name=example]').value=example;return}
 if(a==='add'||a==='edit'||a==='from')return edit(w,a==='from'?id:'',a==='from'?'Dikte · '+clips.find(x=>x.id===pick).title:'')
 if(a==='filter')level=id
 if(a==='flip')revealed=id
 if(a==='remember'||a==='forget'){
 if(!w||w.due>today()||revealed!==id)return
 const ok=a==='remember',day=today()
 w.history.push({ok,date:day});back=false;current=due().find(x=>x!==w)?.id||''
 if(!w.step||!ok)w.start=day
 w.step=ok?w.step+1:1
 w.due=w.step>=g7Steps.length?null:[shift(day,1),shift(w.start,g7Steps[w.step])].sort().pop()
 revealed=false
 }
 if(a==='speed'){
 D().speed=Number(id);save(false)
 document.querySelectorAll('[data-nine="speed"]').forEach(x=>x.className=x.dataset.key===id?'primary':'secondary')
 if(shAudio){shAudio.playbackRate=+id;status9('Kecepatan · '+id+'×')}
 else{const playing=window.speechSynthesis?.speaking;if(playing)play9();else status9('Kecepatan · '+id+'×')}
 return
 }
 if(a==='play9')return play9()
 if(a==='stop'){stopPracticeAudio();status9('Dihentikan');return}
 if(a==='pause'||a==='resume'){
 if(shAudio){if(a==='pause')shAudio.pause();else shAudio.play().catch(()=>status9('Tekan Putar dari awal.'))}
 else if(window.speechSynthesis?.speaking)window.speechSynthesis[a]()
 else return status9('Tekan Putar dari awal dulu.')
 status9(a==='pause'?'Dijeda':'Dilanjutkan');return
 }
 if(a==='check'){
 const s=clips.find(x=>x.id===pick),text=$('#nText').value
 if(!tokens(text).length)return toast('Ketik dulu yang lo dengar.')
 const {hits,n}=compare(s.audio,text)
 D().drafts[pick]=text
 if(!D().dict.some(z=>z.id===pick&&z.text===text&&z.date===today()))D().dict.unshift({id:pick,text,hits,n,date:today(),title:s.title})
 stopPracticeAudio()
 }
 if(a==='clear'){if(D().drafts[pick]&&!D().dict.some(z=>z.id===pick&&z.text===D().drafts[pick])&&!confirm('Hapus draf yang belum diperiksa?'))return;D().drafts[pick]='';stopPracticeAudio()}
 if(a==='finish'){
 const d=draft()
 if(d.lines.some(x=>!x.trim()))return toast('Lengkapi tiga kalimat dulu.')
 if(JSON.stringify(d.versions[0]?.lines)===JSON.stringify(d.lines)&&d.versions[0]?.term===d.term)return toast('Versi ini sudah tersimpan.')
 d.versions.unshift({term:d.term,lines:[...d.lines],feedbackVersion:1});toast('Versi tersimpan di arsip.')
 }
 save(false);render()
})
render()
})()
