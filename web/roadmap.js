"use strict";
// Roadmap additions live inside the original local-storage document and backup.
const ROAD_START="2027-01-04", ROAD_END="2027-10-24";
const grammarUnits=[
 ["Struktur kalimat","Subject, verb, object, fragments, run-on sentences","Tulis 10 kalimat; gabungkan 5 pasang kalimat tanpa comma splice."],
 ["Tenses & aspects","Present, past, future, perfect; konsistensi waktu","Tulis paragraf tentang pengalaman mengajar; koreksi tense."],
 ["Subject–verb agreement","Singular/plural, third-person -s, subjek kompleks","Perbaiki 15 contoh dan tulis ulang paragraf dengan subjek bervariasi."],
 ["Articles & nouns","A/an/the, zero article, countable/uncountable","Tulis 120 kata dan tandai semua noun phrase."],
 ["Clauses","Relative, noun, adverbial clauses","Buat 10 contoh clause dan periksa tanda baca."],
 ["Complex sentences","Subordination, conjunctions, punctuation","Tulis dua paragraf argumentatif dengan kalimat simple dan complex."],
 ["Advanced structures","Passive, conditionals, modals","Deskripsikan sebuah proses dan buat argumen menggunakan modal."],
 ["Grammar accuracy","Error correction, prepositions, sentence variety","Ulangi error log; tulis ulang esai baseline dan bandingkan."]
];
const roadWeeks=[
 ["Diagnostic & sentence structure","Kerjakan baseline 4 skill; 10 kalimat SVO dan koreksi fragment."],
 ["Tenses dan waktu","Cerita 150 kata tentang pengalaman; listening dengan transkrip."],
 ["Subject–verb agreement","Drill agreement; rekam penjelasan topik umum 2 menit."],
 ["Articles & countable nouns","Paragraf 150 kata; catat a/an/the dan noun yang keliru."],
 ["Clauses dan coherence","Latih relative clauses; dengarkan dan rangkum satu audio."],
 ["Complex sentences","Buat argument paragraph; periksa conjunction dan punctuation."],
 ["Passive, conditionals, modals","Latih proses dan opini; speaking di luar topik coding."],
 ["Review grammar bootcamp","Uji ulang error log, rewrite esai baseline, diagnostic akhir fase."],
 ["Academic vocabulary","Pelajari collocations dalam konteks; rangkum dua artikel."],
 ["Paraphrase & summary","Parafrase prompt tanpa mengubah makna; tulis ringkasan."],
 ["Task 1: line chart","Identifikasi tren dan tulis overview, bandingkan data."],
 ["Task 1: bar & table","Kelompokkan data; hindari daftar angka tanpa perbandingan."],
 ["Task 2: opinion essay","Buat thesis jelas, dua alasan, contoh relevan."],
 ["Task 2: discussion essay","Bahas dua pandangan dan opini sendiri."],
 ["Listening: berbagai aksen","Latihan section dan analisis distraktor dengan transkrip."],
 ["Reading: tipe soal","Latih True/False/Not Given dan matching; jelaskan jawaban."],
 ["Assessment fase 2","Simulasi empat skill; tentukan dua kelemahan utama."],
 ["Writing: task response","Tulis 2 esai, dapatkan feedback dan revisi satu."],
 ["Writing: coherence","Susun paragraf berdasarkan satu ide utama; audit cohesion."],
 ["Listening terukur","Kerjakan section dengan timer; log spelling dan distractor."],
 ["Reading terukur","Latih passage dengan timer; cari bukti untuk tiap jawaban."],
 ["Speaking Part 1 & 2","Rekam jawaban personal dan cue card; nilai fluency."],
 ["Speaking Part 3","Latih argumen abstrak, alasan dan contoh."],
 ["Writing: vocabulary","Prioritaskan collocations yang akurat dan paraphrase natural."],
 ["Writing: grammar accuracy","Koreksi error yang berulang dari dua esai terakhir."],
 ["Assessment pertengahan tahun","Full mock empat skill dan revisi prioritas."],
 ["Task 1: maps & process","Tulis deskripsi proses atau peta dengan overview."],
 ["Task 2: problem/solution","Analisis sebab, solusi dan keterkaitan argumen."],
 ["Reading & Listening speed","Kerjakan dua set autentik; analisis setiap kesalahan."],
 ["Writing 60 menit","Task 1 20 menit + Task 2 40 menit; nilai empat kriteria."],
 ["Speaking mock","Simulasi tiga bagian, rekam, minta feedback."],
 ["Full mock 1","Simulasi semua skill; evaluasi score gap dan stamina."],
 ["Targeted correction","Latih dua error terbesar dari mock, lalu tes ulang."],
 ["Full mock 2","Bandingkan dengan mock sebelumnya; revisi jadwal."],
 ["Assessment Agustus","Evaluasi rata-rata hasil terbaru; pilih prioritas September."],
 ["Full mock 3","Simulasi lengkap; utamakan konsistensi Reading/Listening."],
 ["Writing refinement","Feedback eksternal terhadap 2 esai; revisi dan bandingkan."],
 ["Full mock 4","Pantau timing dan jawaban benar; latih kelemahan terbesar."],
 ["Assessment September","Cek apakah skor mendekati target secara stabil; adaptasi rencana."],
 ["Simulasi kondisi ujian","Full mock dengan waktu asli dan review terfokus."],
 ["Final weakness review","Review personal error log dan strategi soal yang sulit."],
 ["Exam readiness","Latihan ringan, cek logistik, istirahat, evaluasi akhir."]
];
const phases=[
 {start:0,end:7,name:"Fondasi B1 → B2",date:"Jan–Feb",goal:"Grammar, listening dan diagnostic",ratio:"70% General English · 30% IELTS"},
 {start:8,end:16,name:"Academic English",date:"Mar–Apr",goal:"Target latihan 6.0–6.5",ratio:"50% General English · 50% IELTS"},
 {start:17,end:25,name:"Penguatan skill IELTS",date:"Mei–Jun",goal:"Target latihan 6.5–7.0",ratio:"30% General English · 70% IELTS"},
 {start:26,end:34,name:"IELTS lanjutan",date:"Jul–Agu",goal:"Target latihan 7.0–7.5",ratio:"20% General English · 80% IELTS"},
 {start:35,end:38,name:"Optimasi band 8",date:"Sep",goal:"Target latihan 7.5–8.0",ratio:"Mock + koreksi terarah"},
 {start:39,end:41,name:"Persiapan ujian",date:"Okt",goal:"Target overall 8.0",ratio:"Simulasi, review, istirahat"}
];
const monthTargets=[null,6,6,6.5,6.5,7,7,7.5,7.5,8];
const monthNames=["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober"];
const skillTargets={Listening:8.5,Reading:8.5,Writing:7.5,Speaking:7.5};
const roadDate=i=>shift(ROAD_START,i*7);
const roadIndex=k=>{const i=Math.round((Date.parse(k+"T00:00:00Z")-Date.parse(ROAD_START+"T00:00:00Z"))/604800000);return i>=0&&i<42?i:-1};
function migrateRoad(v){
 if(!v.roadmap||typeof v.roadmap!=="object"||Array.isArray(v.roadmap))v.roadmap={};
 const r=v.roadmap;
 if(!/^2027-10-(0[1-9]|[12][0-9]|3[01])$/.test(r.examDate||""))r.examDate="2027-10-24";
 for(const k of ["grammar","errors","writing","cambridge"])if(!Array.isArray(r[k]))r[k]=[];
 if(!r.monthly||typeof r.monthly!=="object"||Array.isArray(r.monthly))r.monthly={};
 if(!r.baselineMigrated){Object.values(v.weeks).forEach(w=>{if(w.level==="B2 (estimasi pribadi)")w.level="B1 (EF SET, 9 Okt 2026)"});r.baselineMigrated=true}
 return r;
}
function R(){return migrateRoad(state)}
let roadView="plan",phaseChoice=null;
function roadmapTasks(i,totalHours=11,ieltsHours=8,previousCareer=[]){
 
 const plan=[
 ["Grammar & error log",i<8?2:1],
 ["Writing — "+(i<8?"paragraf & rewrite":"Task 1/2 + feedback"),i<8?2.5:3],
 ["Listening — latihan & transkrip",2],
 ["Reading — soal & analisis",1],
 ["Speaking — rekam & review",.5]
 ];
 // Allocate quarter-hour blocks with an exact total, even when the split is edited.
 const allocate=(parts,amount)=>{let left=Math.round(amount*4),sum=parts.reduce((a,b)=>a+b[1],0);return parts.map((p,j)=>{let q=j===parts.length-1?left:Math.min(left,Math.round(p[1]/sum*amount*4));left-=q;return [p[0],q/4]})};
 const a=allocate(plan,ieltsHours).filter(p=>p[1]>0).map(p=>makeTask("IELTS",p[0],p[1],p[0].includes("Writing")||p[0].includes("Grammar")||p[0].includes("Listening")?"Tinggi":"Sedang"));
 const cp=previousCareer.length?previousCareer.map(t=>[t.title,Math.max(.25,n(t.plan))]):[["Riset role & skill gap",1],["Bangun bukti portofolio",1.5],["CV / LinkedIn / interview",.5]];
 const b=allocate(cp,totalHours-ieltsHours).filter(p=>p[1]>0).map(p=>makeTask("Karier",p[0],p[1],"Sedang"));
 return [...a,...b]
}
function initRoadWeek(w,k,prev){const i=roadIndex(k);if(i<0)return w;const target=prev&&prev.target>=10&&prev.target<=12?prev.target:11;const ih=Math.round(target*(i>=35?.8:.72)*4)/4;w.target=target;w.focusIELTS=roadWeeks[i][0];w.tasks=roadmapTasks(i,target,ih,prev?.tasks?.filter(t=>t.category==="Karier")||[]);return w}
function dayLeft(){const d=Math.ceil((Date.parse(R().examDate+"T00:00:00Z")-Date.parse(today()+"T00:00:00Z"))/86400000);return d}
function roadHero(){const rem=dayLeft(),i=roadIndex(monday()),g=R().grammar.filter(Boolean).length;return '<div class="road-hero section"><div><div class="overline">IELTS ACADEMIC · JAN–OKT 2027</div><h2>Target overall 8.0</h2><p>'+ (i<0?(today()<ROAD_START?"Persiapan sebelum minggu pertama":"Roadmap 42 minggu"):("Minggu "+(i+1)+" dari 42 · "+esc(roadWeeks[i][0])))+'</p><div class="row" style="margin-top:12px">'+(tab==="roadmap"?"":action("Buka roadmap","goroad","primary"))+action("Ubah tanggal ujian","examdate")+'</div></div><div class="road-count"><strong>'+Math.max(0,rem)+'</strong><span>'+ (rem<0?"hari tersisa · tanggal target berlalu":rem===0?"Hari target ujian":"hari menuju target")+'</span><small>'+esc(parseDate(R().examDate).toLocaleDateString("id-ID",{day:"numeric",month:"long",year:"numeric"}))+' · tanggal rencana</small></div></div>'}
function baselineCard(){return '<div class="card section">'+sectionHead("Baseline EF SET","9 Oktober 2026 · hasil Reading dan Listening. Tidak dikonversi ke band IELTS.")+'<div class="road-baseline"><div class="baseline-total"><span>Overall</span><strong>43<small>/100</small></strong>'+badge("B1 Intermediate","teal")+'</div><div><label>Reading · B2</label><strong>52/100</strong>'+bar(52,100)+'</div><div><label>Listening · A2</label><strong>34/100</strong>'+bar(34,100,"blue")+'</div><div><label>Writing & Speaking</label><strong>Belum diukur</strong><p class="small muted">Speaking terbiasa melalui kelas coding berbahasa Inggris; Writing perlu diagnostic grammar.</p></div></div></div>'}
function roadNav(){return '<div class="road-nav" role="navigation" aria-label="Bagian roadmap">'+[["plan","42 minggu"],["grammar","Grammar bootcamp"],["errors","Error log"],["writing","Writing feedback"],["cambridge","Cambridge practice"],["monthly","Assessment & grafik"]].map(([id,label])=>'<button class="'+(roadView===id?"active":"")+'" data-action="roadview" data-id="'+id+'">'+label+'</button>').join("")+'</div>'}
function roadmap(){return head("ROADMAP IELTS","IELTS Academic · 2027","Rencana 42 minggu dari 4 Januari sampai 24 Oktober. Target latihan bersifat aspiratif.")+roadHero()+roadNav()+({plan:roadPlan,grammar:grammarPage,errors:errorPage,writing:writingPage,cambridge:cambridgePage,monthly:monthlyPage}[roadView]||roadPlan)()}
function roadPlan(){let i=roadIndex(week);if(i<0)i=0;const p=phaseChoice===null?phases.findIndex(x=>i>=x.start&&i<=x.end):phaseChoice, phase=phases[p]||phases[0];return baselineCard()+
'<div class="card section">'+sectionHead("Jalur target per skill","Contoh kombinasi untuk overall 8.0; sesuaikan dengan persyaratan universitas.")+'<div class="grid score-grid">'+skills.map(s=>'<div class="score-target"><label>'+s+'</label><strong>'+skillTargets[s].toFixed(1)+'</strong>'+bar(skillTargets[s],9,s==="Writing"?"":"blue")+'</div>').join("")+'</div></div>'+
'<div class="section">'+sectionHead("Fase belajar","Pilih fase untuk membuka kegiatan dan hasil yang diharapkan.")+'<div class="road-phase-grid">'+phases.map((x,j)=>'<button data-action="roadphase" data-id="'+j+'" class="road-phase '+(j===p?"active":"")+'"><span>'+esc(x.date)+' · Minggu '+(x.start+1)+'–'+(x.end+1)+'</span><strong>'+esc(x.name)+'</strong><small>'+esc(x.goal)+'</small></button>').join("")+'</div></div>'+
'<div class="card section">'+sectionHead(esc(phase.name),esc(phase.ratio))+'<div class="road-week-list">'+roadWeeks.slice(phase.start,phase.end+1).map(([title,output],j)=>{const idx=phase.start+j,k=roadDate(idx),w=state.weeks[k],done=w?.tasks?.filter(t=>t.done).length||0;return '<div class="road-week"><div class="road-week-n">'+(idx+1)+'</div><div><span class="small muted">'+esc(range(k))+'</span><h3>'+esc(title)+'</h3><p>'+esc(output)+'</p>'+(w?'<small class="muted">'+done+'/'+w.tasks.length+' kegiatan selesai · '+fmt(total(w,null,"actual"))+' jam aktual</small>':"")+'</div>'+action("Buka jadwal","roadweek","secondary",k)+'</div>'}).join("")+'</div></div>'+scheduleCard()+monthlyChart()}
function scheduleCard(){const w=getWeek(),i=roadIndex(week);return '<div class="card section">'+sectionHead("Jadwal editable · "+esc(range(week)),i>=0?esc(roadWeeks[i][0])+" — "+esc(roadWeeks[i][1]):"Alokasi waktu gabungan IELTS dan karier.",action("Atur alokasi","alloc","primary"))+'<div class="road-split"><div><label>Rencana IELTS</label><strong>'+fmt(total(w,"IELTS","plan"))+' jam</strong></div><div><label>Rencana karier</label><strong>'+fmt(total(w,"Karier","plan"))+' jam</strong></div><div><label>Target gabungan</label><strong>'+fmt(w.target)+' jam</strong></div></div><p class="small muted">Target 10–12 jam/minggu. Ubah aktivitas atau jam secara individual di dashboard. Alokasi template tidak menghapus catatan.</p><div class="row" style="margin-top:12px">'+action("Buka rencana mingguan","roadhome")+action("Alokasi sesuai fase","roadtemplate")+'</div></div>'}
function grammarPage(){const g=R().grammar;return '<div class="card section">'+sectionHead("Bootcamp grammar · 8 minggu","Mulai dari struktur kalimat hingga menghilangkan error berulang.")+'<div class="between"><strong>'+g.filter(Boolean).length+' / 8 unit selesai</strong>'+badge("Jan–Feb 2027","teal")+'</div>'+bar(g.filter(Boolean).length,8)+'<div class="road-week-list">'+grammarUnits.map(([name,topic,output],i)=>'<div class="road-week"><input type="checkbox" class="check" aria-label="Selesai unit '+(i+1)+'" data-grammar="'+i+'" '+(g[i]?"checked":"")+'><div><span class="small muted">Minggu '+(i+1)+' · '+esc(range(roadDate(i)))+'</span><h3>'+esc(name)+'</h3><p>'+esc(topic)+'</p><p class="small"><strong>Latihan:</strong> '+esc(output)+'</p></div>'+action("Jadwal","roadweek","secondary",roadDate(i))+'</div>').join("")+'</div></div><div class="card section">'+sectionHead("Bahan belajar","English Grammar in Use (Raymond Murphy), level intermediate. Gunakan unit yang sesuai dengan error pribadi.")+'<p>Setelah belajar satu konsep, coba menulis kalimat baru, gunakan konsepnya di essay, dan catat kesalahan dalam error log.</p>'+action("Buka error log","roadview","secondary","errors")+'</div>'}
const trackerDefs={
 errors:{title:"Personal grammar error log",sub:"Temukan pola kesalahan, koreksi dan uji ulang. Jangan berhenti setelah membaca koreksi.",add:"Tambah error",fields:[["date","Tanggal","date"],["category","Kategori","select",["Sentence structure","Tenses","Agreement","Articles & nouns","Clauses","Complex sentences","Prepositions","Vocabulary","Lainnya"]],["original","Kalimat yang salah","textarea"],["corrected","Kalimat yang benar","textarea"],["rule","Aturan / alasan koreksi","textarea"],["example","Kalimat baru buatan sendiri","textarea"],["review","Tanggal uji ulang","date"],["status","Status","select",["Perlu latihan","Sudah dikoreksi","Lulus uji ulang"]]],key:"original"},
 writing:{title:"Writing feedback tracker",sub:"Simpan tulisan, empat skor kriteria, feedback dan versi revisi untuk melihat perubahan.",add:"Tambah writing",fields:[["date","Tanggal","date"],["title","Topik / sumber","text"],["type","Jenis","select",["Task 1 Academic","Task 2","Paragraf grammar"]],["draft","Draft atau tautan","textarea"],["task","Task Achievement / Response (band)","band"],["coherence","Coherence & Cohesion (band)","band"],["lexical","Lexical Resource (band)","band"],["grammar","Grammatical Range & Accuracy (band)","band"],["feedback","Feedback (catat sumber penilaian)","textarea"],["revision","Versi revisi / tautan","textarea"],["next","Perbaikan berikutnya","textarea"],["status","Status","select",["Draft","Menunggu feedback","Feedback diterima","Sudah direvisi"]]],key:"title"},
 cambridge:{title:"Cambridge practice tracker",sub:"Catat buku, test, jenis latihan, skor aktual, dan kesalahan. Band diisi sesuai hasil/kunci latihan.",add:"Tambah practice",fields:[["date","Tanggal","date"],["book","Buku / volume (mis. Cambridge IELTS 18)","text"],["test","Test / section / passage","text"],["skill","Skill","select",["Listening","Reading","Writing","Speaking","Full mock"]],["minutes","Durasi (menit)","number"],["raw","Jumlah benar (opsional)","number"],["max","Jumlah soal (opsional)","number"],["band","Band latihan (opsional)","band"],["feedback","Kesalahan & analisis","textarea"],["next","Latihan ulang / langkah berikutnya","textarea"],["status","Status","select",["Direncanakan","Dikerjakan","Selesai","Diulang"]]],key:"book"}
};
function trackerPage(type){const def=trackerDefs[type],items=R()[type].slice().sort((a,b)=>String(b.date).localeCompare(String(a.date)));return '<div class="card section">'+sectionHead(def.title,def.sub,action("+ "+def.add,"roadadd","primary",type))+(items.length?'<div class="road-records">'+items.map(x=>'<article class="road-record"><div class="between"><div><small class="muted">'+esc(x.date||"")+'</small><h3>'+esc(x[def.key])+'</h3></div><div class="row">'+badge(x.status||"Tersimpan",x.status==="Selesai"||x.status==="Lulus uji ulang"||x.status==="Sudah direvisi"?"teal":"blue")+action("Edit","roadedit","secondary",type+"|"+x.id)+'</div></div><div class="road-record-fields">'+def.fields.filter(([k])=>!["date",def.key,"status"].includes(k)&&x[k]!==""&&x[k]!=null).map(([k,l])=>'<div><label>'+esc(l)+'</label><p>'+esc(x[k])+'</p></div>').join("")+'</div></article>').join("")+'</div>':empty("Belum ada catatan","Mulai dari satu latihan dan tambahkan feedback atau hasilnya."))+'</div>'}
const errorPage=()=>trackerPage("errors"),writingPage=()=>trackerPage("writing"),cambridgePage=()=>trackerPage("cambridge");
function trackerModal(type,id){const def=trackerDefs[type];if(!def)return;const existing=R()[type].find(x=>x.id===id);const item=existing||{id:uid(),date:today()};const inputs=def.fields.map(([k,l,t,opts])=>t==="textarea"?textField(l,k,item[k]||"","","span2"):t==="select"?selectField(l,k,opts,item[k]??opts[0]):t==="band"||t==="number"?'<div class="field"><label for="f-'+k+'">'+esc(l)+'</label>'+numInput(k,item[k]??"",0,t==="band"?9:1440,t==="band"?.5:1)+'</div>':field(l,k,item[k]??"","",t)).join("");modal((existing?"Edit ":"Tambah ")+def.title,'<div class="form-grid">'+inputs+'</div>',d=>{if(!String(d[def.key]||"").trim()){toast("Isi kolom utama.");return false}if(type==="cambridge"&&d.raw!==""&&d.max!==""&&Number(d.raw)>Number(d.max)){toast("Jumlah benar tidak boleh melebihi jumlah soal.");return false}Object.assign(item,d);if(!existing)R()[type].push(item)},{del:existing?()=>{R()[type]=R()[type].filter(x=>x.id!==id)}:null})}
function monthKey(i){return "2027-"+String(i+1).padStart(2,"0")}
function monthScore(i){const k=monthKey(i),entry=R().monthly[k];if(entry){const score=bandOverall({scores:entry.scores||{}});if(score!==null)return{score,source:"Assessment bulanan"}}
 const weeks=Object.keys(state.weeks).filter(x=>x.startsWith(k)).sort().reverse();for(const w of weeks){const score=bandOverall(state.weeks[w]);if(score!==null)return{score,source:"Skor mingguan "+range(w)}}return null}
function monthlyChart(){return '<div class="card section">'+sectionHead("Grafik aktual vs target","Overall IELTS per bulan · target latihan aspiratif. Aktual hanya ditampilkan bila 4 band lengkap.")+'<div class="chart-legend"><span><i class="target-swatch"></i> Target</span><span><i class="actual-swatch"></i> Aktual</span><span class="muted small">Skala 0–9</span></div><div class="road-chart">'+monthNames.map((m,i)=>{const t=monthTargets[i],a=monthScore(i);return '<div class="chart-row"><strong>'+m.slice(0,3)+'</strong><div class="chart-bars"><div class="chart-track"><div class="chart-target" style="width:'+(t?t/9*100:0)+'%"></div><span>'+(t?t.toFixed(1):"Diagnostic")+'</span></div><div class="chart-track"><div class="chart-actual" style="width:'+(a?a.score/9*100:0)+'%"></div><span title="'+esc(a?.source||"Belum ada data")+'">'+(a?a.score.toFixed(1):"—")+'</span></div></div></div>'}).join("")+'</div><p class="small muted">Aktual memakai assessment bulanan lengkap, atau hasil minggu lengkap terakhir pada bulan itu. Tidak ada konversi otomatis dari EF SET.</p>'+(tab==="roadmap"&&roadView==="monthly"?"":action("Buka assessment","roadview","secondary","monthly"))+'</div>'}
function monthlyPage(){return monthlyChart()+'<div class="card section">'+sectionHead("Monthly assessment & milestone","Satu penilaian terukur per bulan untuk mendeteksi gap dan memperbarui prioritas.")+'<div class="road-week-list">'+monthNames.map((m,i)=>{const k=monthKey(i),a=R().monthly[k],score=monthScore(i);return '<div class="road-week"><div class="road-week-n">'+(i+1)+'</div><div><h3>'+m+' 2027</h3><p>Target '+(monthTargets[i]===null?"diagnostic empat skill":monthTargets[i].toFixed(1))+' · Aktual '+(score?score.score.toFixed(1):"belum diukur")+'</p>'+(a?'<div class="small muted">'+skills.map(s=>s+' '+esc(a.scores?.[s]??"—")).join(" · ")+'</div><p>'+esc(a.notes||"")+'</p><p class="small">Prioritas: '+esc(a.next||"—")+'</p>':"")+'</div>'+action(a?"Edit":"Isi hasil","roadmonth","secondary",k)+'</div>'}).join("")+'</div></div>'}
function monthModal(k){const idx=Number(k.slice(-2))-1;if(idx<0||idx>9)return;const item=R().monthly[k]||{date:k+"-01",source:"",scores:{},notes:"",next:""};modal("Assessment "+monthNames[idx],'<div class="form-grid">'+field("Tanggal penilaian","date",item.date,"","date")+field("Sumber penilaian / mock","source",item.source,"Cambridge / tutor / diagnostic")+skills.map(s=>'<div class="field"><label for="f-'+s+'">'+s+' (band)</label>'+numInput(s,item.scores?.[s]??"",0,9,.5)+'</div>').join("")+textField("Evaluasi & feedback","notes",item.notes,"Apa yang membaik dan menghambat?","span2")+textField("Prioritas bulan berikutnya","next",item.next,"Dua kelemahan yang perlu diperbaiki","span2")+'</div>',d=>{if(!d.date.startsWith(k)){toast("Pilih tanggal dalam bulan assessment.");return false}R().monthly[k]={date:d.date,source:d.source,scores:Object.fromEntries(skills.map(s=>[s,d[s]===""?"":Number(d[s])])),notes:d.notes,next:d.next}})}
function allocationModal(template=false){const w=getWeek(),i=roadIndex(week),current=total(w,"IELTS","plan");modal(template?"Template jadwal sesuai fase":"Atur alokasi belajar",'<div class="form-grid"><div class="field"><label for="f-hours">Target gabungan (jam)</label>'+numInput("hours",Math.min(12,Math.max(10,w.target)),10,12,.5)+'</div><div class="field"><label for="f-ielts">Jam IELTS</label>'+numInput("ielts",Math.min(11,Math.max(1,template?(i>=35?9:8):current)),0,12,.25)+'</div><div class="note span2">'+(template?"Template menambahkan kegiatan bila jadwal kosong. Jika sudah ada kegiatan, alokasi menyesuaikan jam rencana tanpa menghapus atau mengganti nama, jam aktual, dan status.":"Jam karier = target gabungan dikurangi jam IELTS. Durasi rencana tiap kategori disesuaikan secara proporsional; jam aktual dan status tetap.")+'</div></div>',d=>{const h=Number(d.hours),ih=Number(d.ielts);if(h<10||h>12||ih<0||ih>h){toast("Alokasi IELTS harus berada dalam target 10–12 jam gabungan.");return false}w.target=h;for(const [cat,hours] of [["IELTS",ih],["Karier",h-ih]]){const tasks=w.tasks.filter(t=>t.category===cat);if(!tasks.length){w.tasks.push(...roadmapTasks(i,h,ih).filter(t=>t.category===cat));continue}const sum=tasks.reduce((a,t)=>a+Math.max(.25,n(t.plan)),0);let left=Math.round(hours*4);tasks.forEach((t,j)=>{let q=j===tasks.length-1?left:Math.min(left,Math.round(Math.max(.25,n(t.plan))/sum*hours*4));t.plan=q/4;left-=q})}if(template&&i>=0)w.focusIELTS=roadWeeks[i][0]})}
function examModal(){modal("Tanggal target IELTS",'<div class="form-stack">'+field("Tanggal ujian (Oktober 2027)","date",R().examDate,"","date")+'<p class="small muted">Tanggal awal 24 Oktober hanya placeholder perencanaan; sesuaikan setelah booking.</p></div>',d=>{if(!/^2027-10-(0[1-9]|[12][0-9]|3[01])$/.test(d.date)){toast("Pilih tanggal valid pada Oktober 2027.");return false}R().examDate=d.date})}
function roadAction(a,id){switch(a){case"goroad":roadView="plan";go("roadmap");break;case"roadhome":go("home");break;case"roadview":roadView=id;go("roadmap");break;case"roadphase":phaseChoice=Number(id);render();break;case"roadweek":week=id;go("home");break;case"roadadd":trackerModal(id);break;case"roadedit":{let [t,x]=id.split("|");trackerModal(t,x);break}case"roadmonth":monthModal(id);break;case"examdate":examModal();break;case"alloc":allocationModal();break;case"roadtemplate":allocationModal(true);break;default:return false}return true}
