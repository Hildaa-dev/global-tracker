"use strict";
// A small, editable layer over the existing weekly plan. Nothing is removed or reset.
function guideState(w=getWeek()){
  if(!w.guide||typeof w.guide!=="object"||Array.isArray(w.guide)) w.guide={};
  const g=w.guide;if(!["normal","light"].includes(g.mode))g.mode="normal";g.done??={};g.edits??={};return g;
}
function guideSkill(i){
  if(i<8)return "Grammar";
  if([14,19,28,35,37,39].includes(i))return "Listening";
  if([15,20].includes(i))return "Reading";
  if([21,22,30].includes(i))return "Speaking";
  if([16,25,31,33,34,38,41].includes(i))return "Mock";
  return "Writing";
}
function guideSet(skill,i){
  if(skill==="Mock")return null;
  let sets=BANK.filter(s=>s.skill===skill&&gt20Visible(s));
  if(skill==="Writing"){
    const t1=[10,11,26].includes(i);sets=sets.filter(s=>t1?/Task 1/i.test(s.title):/Task 2/i.test(s.title));
  }
  if(!sets.length)return null;
  if(i<8){const m=sets.filter(s=>s.level==="Easy");if(m.length)sets=m}
  const fresh=sets.filter(s=>!P().attempts.some(a=>a.set===s.id));
  const pool=fresh.length?fresh:sets;return pool[Math.max(0,i)%pool.length];
}
function guideCareerStep(i,w){
  const r=roleBy(w.focusRole);
  if(r.name!=="Learning Designer / Developer"&&r.name!=="EdTech / AI")return {name:"Majukan satu bukti proyek",desc:r.next||"Pilih satu requirement dari role fokus dan buat bukti kecil yang bisa ditunjukkan.",kind:"career",time:"30–45 menit"};
  if(i<0)return {name:"Kenali satu project flagship",desc:"Baca brief Loomi v2. Tulis satu masalah siswa yang pernah lo temui saat mengajar.",kind:"loomi",time:"20–30 menit"};
  const blocks=[
    ["Tentukan satu masalah belajar","Tulis persona siswa, masalah algoritma dan satu learning objective yang terukur."],
    ["Buat storyboard pendek","Susun alur satu modul microlearning Loomi: contoh, latihan, feedback."],
    ["Bangun satu aktivitas belajar","Buat satu prototype latihan dan susun lima soal untuk mengukur tujuan belajar."],
    ["Dokumentasikan Loomi v2","Tulis problem, keputusan desain, hasil uji dan keterbatasan dalam English."]
  ];
  if(i<4)return {...{name:blocks[i][0],desc:blocks[i][1]},kind:"loomi",time:"30–45 menit"};
  const analytics=[["Siapkan data latihan sintetis","Buat tabel learner ID anonim, percobaan, hasil dan topik."],["Cari satu pola kesalahan","Gunakan spreadsheet atau SQL untuk membandingkan akurasi antar topik."],["Buat dashboard sederhana","Tampilkan mastery dan satu rekomendasi intervensi yang bisa diuji."],["Tulis case study analitik","Jelaskan temuan, keterbatasan data sintetis dan demo workflow."]];
  if(i<8)return {name:analytics[i-4][0],desc:analytics[i-4][1],kind:"intervention",time:"30–45 menit"};
  const ops=[["Petakan satu workflow","Pilih ticket support kelas. Gambarkan input, langkah manual, output dan risiko."],["Buat automation kecil","Hubungkan satu trigger ke satu action. Gunakan dummy data."],["Uji dan ukur outcome","Uji skenario normal dan error; dokumentasikan human review."],["Tulis SOP dan demo","Catat cara menjalankan, hasil uji, limitasi dan langkah berikut."]];
  if(i<12)return {name:ops[i-8][0],desc:ops[i-8][1],kind:"automation",time:"30–45 menit"};
  if(i>=35)return {name:"Jaga karier tetap berjalan",desc:"Cek satu lowongan high-fit atau rapikan satu kalimat portfolio. Sisakan energi untuk IELTS.",kind:"radar",time:"15–20 menit"};
  const rotation=[["Rapikan satu bukti portfolio","Pilih satu case study dan perjelas masalah, tindakan, hasil, serta link demo.","career"],["Latihan satu interview","Jawab satu pertanyaan English selama 2–3 menit, lalu catat satu perbaikan.","interview"],["Periksa satu lowongan","Verifikasi eligibility Indonesia, gaji dan satu skill gap; simpan hanya jika relevan.","radar"],["Perbaiki satu poin CV","Tulis bullet berbasis bukti, tanpa mengarang metrik; cocokkan dengan role target.","career"]];
  const p=rotation[(i-12)%rotation.length];return {name:p[0],desc:p[1],kind:p[2],time:"30 menit"};
}
function guidePlan(w=getWeek()){
  const i=roadIndex(week),g=guideState(w),before=week<ROAD_START,skill=guideSkill(i<0?(before?-1:41):i),set=guideSet(skill,i);
  const weeklyFocus=i>=0?roadWeeks[i][0]:before?"Pemanasan grammar & listening":"Review & latihan ringan";
  const roadDetail=i>=0?roadWeeks[i][1]:before?"Kenali titik awal: tulis lima kalimat tentang pekerjaan lo dan tandai grammar yang masih ragu.":"Pilih satu kelemahan dari hasil latihan terakhir; ulangi tanpa menambah target baru.";
  let extra=skill==="Listening"?"Grammar":"Listening";
  if(i>=8&&skill!=="Writing"&&skill!=="Mock")extra="Writing";
  const extraSet=guideSet(extra,i+2),career=guideCareerStep(i<0?before?-1:41:i,w);
  const steps=[
    {id:"ielts",group:"IELTS",name:weeklyFocus,desc:roadDetail,kind:set?"practice":"ielts",set:set?.id,time:set?set.minutes+" menit untuk mulai":"20–30 menit untuk mulai"},
    {id:"career",group:"Karier",...career},
    {id:"extra",group:"IELTS",name:extra==="Listening"?"Dengarkan dan pahami satu audio":extra==="Writing"?"Tulis satu paragraf dan revisi":"Perbaiki satu pola grammar",desc:extra==="Listening"?"Dengarkan satu latihan, cek transkrip, dan catat tiga bagian yang terlewat.":extra==="Writing"?"Pilih satu prompt, tulis argument paragraph, periksa grammar dan perbaiki satu kalimat.":"Kerjakan satu drill; pilih tiga kesalahan dan buat contoh baru.",kind:"practice",set:extraSet?.id,time:extraSet?extraSet.minutes+" menit untuk mulai":"20 menit"},
    {id:"reflect",group:"Review",name:"Review 5 menit",desc:"Catat satu hal yang makin mudah, satu hambatan, dan satu langkah untuk minggu depan.",kind:"review",time:"5 menit"}
  ];
  return steps.map(s=>({...s,...(g.edits[s.id]||{})}));
}
function guideStep(s,g){const done=!!g.done[s.id];return '<article class="guide-step '+(done?"is-done":"")+'"><label class="guide-check"><input type="checkbox" class="check" data-guide-done="'+s.id+'" '+(done?"checked":"")+' aria-label="Selesaikan '+esc(s.name)+'"><span class="guide-checkmark" aria-hidden="true"></span></label><div class="guide-step-body"><div class="guide-meta"><span class="guide-tag '+(s.group==="Karier"?"career-tag":"")+'">'+esc(s.group)+'</span><span>'+esc(s.time)+'</span></div><h3>'+esc(s.name)+'</h3><p>'+esc(s.desc)+'</p>'+(s.set&&getSet(s.set)?'<p class="guide-resource">Latihan pilihan: '+esc(getSet(s.set).title)+'</p>':"")+'<div class="row">'+action(done?"Buka lagi":s.kind==="practice"?"Buka latihan":s.kind==="review"?"Tulis refleksi":s.kind==="loomi"||s.kind==="intervention"||s.kind==="automation"?"Lihat brief proyek":"Buka "+(s.group==="IELTS"?"IELTS":"karier"),"guide-open","secondary",s.id)+action("Ubah","guide-edit","link-button",s.id)+'</div></div></article>'}
function weeklyGuide(){
  const w=getWeek(),g=guideState(w),steps=guidePlan(w),visible=g.mode==="light"?steps.slice(0,2):steps,done=visible.filter(s=>g.done[s.id]).length,next=visible.find(s=>!g.done[s.id]),i=roadIndex(week),r=roleBy(w.focusRole),actual=total(w,null,"actual");
  return '<div class="guide-home">'+
  '<div class="guide-top"><div><p class="guide-date">'+esc(range(week))+(i>=0?" · Minggu "+(i+1)+" dari 42":"")+'</p><h1>'+(week===monday()?"Minggu ini, pelan tapi maju.":"Fokus minggu pilihan")+'</h1><p class="guide-intro">Satu fokus English, satu fokus karier. Nggak perlu menyelesaikan semuanya sekaligus.</p></div><div class="guide-week">'+weekHeader()+(week!==monday()?action("Kembali ke minggu ini","guide-today","link-button"):"")+'</div></div>'+
  '<section class="guide-hero"><div class="guide-hero-main"><div class="guide-kicker">'+(next?"LANGKAH BERIKUTNYA":"TARGET KECIL TERCAPAI")+'</div><h2>'+esc(next?next.name:"Good job, By!")+'</h2><p>'+esc(next?next.desc:"Lo sudah menyelesaikan checkpoint pilihan minggu ini. Boleh lanjut belajar kalau masih punya energi, atau istirahat dulu.")+'</p>'+(next?action("Mulai dari sini","guide-open","primary",next.id):action("Catat refleksi","guide-reflect","primary"))+'</div><div class="guide-progress"><div class="guide-circle" style="--completion:'+Math.round(done/visible.length*100)+'%"><div><strong>'+done+'/'+visible.length+'</strong><span>checkpoint</span></div></div><p>'+fmt(actual)+' jam tercatat<br><span>Target normal '+fmt(w.target)+' jam</span></p></div></section>'+
  '<div class="guide-mode card"><div><h2>Sesuaikan energi minggu ini</h2><p>'+ (g.mode==="light"?"Dua checkpoint inti saja. Jadwal penuh tetap tersimpan; nggak ada kewajiban mengejar semuanya.":"Empat checkpoint kecil sebagai arah belajar, bukan seluruh jadwal 10–12 jam. Sisanya sesuai ritme lo.")+'</p></div><div class="guide-toggle" role="group" aria-label="Ritme minggu ini"><button data-action="guide-mode" data-id="light" aria-pressed="'+(g.mode==="light")+'" class="'+(g.mode==="light"?"selected":"")+'">Minggu ringan</button><button data-action="guide-mode" data-id="normal" aria-pressed="'+(g.mode==="normal")+'" class="'+(g.mode==="normal"?"selected":"")+'">Normal</button></div></div>'+
  '<section class="guide-focuses"><div class="guide-focus"><span>IELTS · Target 8.0</span><h3>'+esc(i<0&&week<ROAD_START?"Pemanasan sebelum Januari":w.focusIELTS||steps[0].name)+'</h3><p>Prioritaskan grammar dan listening; speaking tetap dirawat.</p></div><div class="guide-focus career"><span>Karier · Role fokus</span><h3>'+esc(r.name)+'</h3><p>Satu proyek, satu deliverable, satu langkah nyata.</p></div></section>'+
  '<div class="guide-section-title"><div><h2>Checklist minggu ini</h2><p>Centang setelah hasil kecilnya selesai. Ubah langkah jika kurang cocok.</p></div>'+action("Atur fokus","settings","link-button")+'</div>'+
  '<div class="guide-steps">'+visible.map(s=>guideStep(s,g)).join("")+'</div>'+
  '<div class="guide-finish"><h2>Ritme lebih penting daripada sempurna.</h2><p>Kalau hari ini cuma punya 15 menit, mulai dari satu bagian saja. Checkpoint ini tidak menambah jam aktual otomatis.</p><div class="row">'+action("Catat jam & refleksi","guide-detail","secondary")+action("Lihat roadmap lengkap","goroad","link-button")+action("Buat cadangan","backup","link-button")+'</div></div>'+
  '</div>';
}
function guideFind(id){return guidePlan().find(s=>s.id===id)}
function guideProject(id){const p=PROJECTS.find(x=>x.id===id);if(!p)return;modal(p.title,'<div class="form-stack"><p>'+esc(p.problem)+'</p><p><strong>Stack:</strong> '+esc(p.stack)+'</p><h3>Langkah kecil minggu ini</h3><p>'+esc(guidePlan().find(s=>s.id==="career").desc)+'</p><details><summary>Deliverables lengkap & referensi</summary><ul>'+p.deliver.map(d=>'<li>'+esc(d)+'</li>').join("")+'</ul><div class="row">'+p.links.map(([l,u])=>linkOut(u,l)).join("")+'</div></details><p class="small muted">Buka tracker untuk menyimpan proyek dan mencatat bukti. Tidak perlu menyelesaikan seluruh brief minggu ini.</p></div>',()=>{setTimeout(()=>clAddProject(id),0)},{submit:"Buka / tambah ke tracker"})}
function guideAction(a,id){
  switch(a){
    case "guide-mode":guideState().mode=id==="light"?"light":"normal";save(false);render();return true;
    case "guide-today":week=monday();go("home");return true;
    case "guide-detail":go("overview");return true;
    case "guide-reflect":go("overview");setTimeout(()=>$("#win")?.scrollIntoView({behavior:"smooth",block:"center"}),50);return true;
    case "guide-open":{const s=guideFind(id);if(!s)return true;
      if(s.kind==="practice"&&getSet(s.set)){tab="practice";startPractice(s.set)}
      else if(["loomi","intervention","automation"].includes(s.kind))guideProject(s.kind);
      else if(s.kind==="review")guideAction("guide-reflect");
      else if(s.kind==="radar"||s.kind==="interview"){clTab=s.kind;go("careerlab")}
      else if(s.group==="IELTS")go("ielts");
      else{state.selectedRole=getWeek().focusRole;go("career")}
      return true;}
    case "guide-edit":{const s=guideFind(id);if(!s)return true;modal("Ubah checkpoint",'<div class="form-stack">'+field("Target kecil","name",s.name)+textField("Langkah konkret","desc",s.desc)+field("Estimasi waktu","time",s.time)+'<p class="small muted">Tautan latihan atau proyek tetap sama. Gunakan Atur fokus untuk mengubah role atau fokus IELTS.</p></div>',d=>{if(!d.name.trim())return false;guideState().edits[id]=d});return true;}
    default:return false;
  }
}
function guideChange(e){const id=e.target.dataset.guideDone;if(!id)return false;guideState().done[id]=e.target.checked;save(false);render();if(e.target.checked)toast("Nice! Satu langkah lebih maju.");return true}
