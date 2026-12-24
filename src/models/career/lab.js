import { workspace } from '../core/runtime.js';

const CAREER_DATE = '23 Desember 2026';

const careerTracks = [
  {
    id: 'learn',
    name: 'Learning Designer / EdTech AI',
    priority: 'Utama',
    fit: 'Pengalaman tutor coding, pedagogi, proyek Loomi dan kelas internasional merupakan modal yang relevan; bukan otomatis memenuhi pengalaman analitik formal.',
    skills: [
      'Learning objectives terukur; assessment & rubrik',
      'Storyboard, scenario-based learning, H5P/LMS, accessibility',
      'Analisis data belajar di Sheets/Excel/SQL; intervention design',
      'AI-assisted content & quality evaluation; komunikasi tertulis English',
    ],
    proof: 'Learning intervention dashboard + microlearning case study + AI QA report',
    jobs: ['2hour', 'niit', 'trilogy', 'begun'],
  },
  {
    id: 'ops',
    name: 'Technical / AI Operations',
    priority: 'Kedua',
    fit: 'Python dan pengalaman mengelola kelas cocok sebagai awal. Butuh bukti SQL/API, troubleshooting, automasi dan business impact.',
    skills: [
      'Python, REST API, JSON, webhooks; SQL',
      'n8n atau Make, LLM API, evaluasi, retries, human approval',
      'Process mapping, SOP, KPI, root-cause analysis',
      'Log debugging, async stakeholder update, metric & cost trade-off',
    ],
    proof: 'AI operations workflow + support incident case + dashboard',
    jobs: ['samako', 'factory', 'typeform', 'hostaway'],
  },
  {
    id: 'docs',
    name: 'Technical Author / Developer Educator',
    priority: 'Alternatif kuat',
    fit: 'Mengajar coding dalam English adalah sinyal kemampuan menjelaskan. Perkuat tulisan, demonstrasi teknis dan kontribusi dokumentasi publik.',
    skills: [
      'English technical writing; Diátaxis: tutorial/how-to/reference/explanation',
      'Linux/CLI, Git, debugging, API documentation, docs-as-code',
      'Tutorial reproducible & user feedback; open-source PR',
      'Workshop/demo, explain trade-offs dan stakeholder communication',
    ],
    proof: 'Documentation hub + tutorial + open-source contribution',
    jobs: ['canonical', 'zyte', 'percona', 'tether'],
  },
  {
    id: 'full',
    name: 'Full-stack Products',
    priority: 'Stretch',
    fit: 'Full-stack internship adalah modal; level mid/senior tetap menuntut ownership dan pengalaman production yang belum terbukti.',
    skills: [
      'React/Vue + TypeScript; Python/FastAPI atau Node.js',
      'REST, PostgreSQL, auth, tests, CI/CD, Docker',
      'Observability, security, error handling, deployment',
      'Product metrics dan dokumentasi keputusan engineering',
    ],
    proof: 'SaaS portfolio yang digunakan penguji nyata; tes otomatis dan runbook',
    jobs: ['baires', 'binance'],
  },
  {
    id: 'web3',
    name: 'Web3 Apps',
    priority: 'Eksplorasi',
    fit: 'Jadikan spesialisasi setelah penguasaan full-stack; jangan beralih stack setiap minggu.',
    skills: [
      'React/Next.js, TypeScript, wallet UX',
      'Read/write contract menggunakan testnet; Solidity fundamentals',
      'Test smart contract + access control, error handling',
      'Dokumentasi risiko, demo dan product thinking',
    ],
    proof: 'DApp testnet tanpa dana nyata + threat model',
    jobs: ['tether', 'binance'],
  },
];

const JOBS = [
  {
    id: 'samako',
    name: 'AI Automation Specialist',
    company: 'Samako',
    region: 'Belanda',
    track: 'ops',
    elig: 'Worldwide',
    status: 'LinkedIn publik; recheck',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Prioritas tinggi · stretch',
    skills:
      'Python, APIs, LLM APIs, n8n/Make/Zapier, automasi dengan impact terukur. RAG sebagai plus.',
    note: 'Full-time. Minta bukti workflow nyata, English kuat dan ownership. Konfirmasi kontrak, jam serta gaji Indonesia.',
    li: 'https://nl.linkedin.com/jobs/view/ai-automation-specialist-at-samako-4505175744',
    url: 'https://forms.clickup.com/9012569492/f/8ck1tcm-54852/LG6JLXV2AZMNEUBK33',
    source: 'Form aplikasi tercantum di iklan perusahaan; form belum diverifikasi independen.',
  },
  {
    id: 'canonical',
    name: 'Technical Author · Graduate to Senior',
    company: 'Canonical',
    region: 'UK / global',
    track: 'docs',
    elig: 'Worldwide',
    status: 'Laman resmi + Apply',
    pay: 'Tidak diungkap (berdasarkan lokasi)',
    target: 'unknown',
    fit: 'Prioritas tinggi · bridge',
    skills:
      'Technical documentation, Git, Linux CLI, software development context, Diátaxis; komunikasi dan komunitas.',
    note: 'Worldwide; travel event dua kali/tahun. CV/application harus ditulis dengan kata-kata sendiri, tanpa AI-generated content menurut form resmi.',
    li: 'https://id.linkedin.com/jobs/view/technical-author-multiple-roles-and-seniority-levels-at-canonical-4487870359',
    url: 'https://canonical.com/careers/3798310',
    source: 'Laman karier resmi aktif saat pengecekan.',
  },
  {
    id: '2hour',
    name: 'AI-Driven Learning Analyst',
    company: '2 Hour Learning via Crossover',
    region: 'US',
    track: 'learn',
    elig: 'Worldwide',
    status: 'Laman resmi + Apply',
    pay: 'US$60,000/tahun · US$30/jam',
    target: 'above',
    fit: 'Fit domain tinggi · gap & shift berat',
    skills:
      '≥1 tahun student coaching K–8, hands-on data analysis & learner support, spreadsheet, ≥6 bulan AI profesional.',
    note: 'Kandidat Indonesia tercantum di portal; syarat coaching 1:1/kelompok kecil, bukan sekadar mengajar kelas. 6 jam/hari weekday antara 06–14 US Central ≈ 18/19–02/03 WIB; cek kontrak, monitoring dan jam. Risiko mengganggu IELTS.',
    li: 'https://www.linkedin.com/jobs/search/?keywords=AI-Driven%20Learning%20Analyst%20Crossover',
    url: 'https://2hourlearning.crossover.com/jobs/5238/ai-driven-learning-analyst',
    source:
      'Role aktif di career page; LinkedIn pencarian, bukan listing exact yang terverifikasi.',
  },
  {
    id: 'factory',
    name: 'Technical Support Engineer – APAC',
    company: 'Factory',
    region: 'US · APAC',
    track: 'ops',
    elig: 'Konfirmasi Indonesia',
    status: 'Laman resmi + Apply',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Stretch · butuh production skills',
    skills:
      'Python/JS, cloud & networking, diagnostics, automation, dashboards, customer communication.',
    note: 'Remote APAC; negara yang diterima tidak disebutkan. Jangan menganggap Indonesia otomatis eligible.',
    li: 'https://au.linkedin.com/jobs/view/technical-support-engineer-remote-apac-at-factory-4475077551',
    url: 'https://factory.com/careers/technical-support-engineer-remote-apac',
    source: 'Laman resmi mencantumkan remote APAC dan tombol aplikasi.',
  },
  {
    id: 'niit',
    name: 'Learning Experience Designer',
    company: 'NIIT',
    region: 'India (international)',
    track: 'learn',
    elig: 'Remote Indonesia',
    status: 'Benchmark · cek aktif',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Bridge learning design',
    skills:
      'Learner research, scenario-based practice, stakeholder collaboration, technical learning (cloud/data/AI).',
    note: 'LinkedIn menyebut Jakarta remote, kontrak 1 tahun; perusahaan asing. Listing lama, status belum diverifikasi.',
    li: 'https://id.linkedin.com/jobs/view/learning-designer-at-niit-4176129540',
    url: 'https://id.linkedin.com/jobs/view/learning-designer-at-niit-4176129540',
    source: 'LinkedIn role benchmark; jangan dianggap aktif.',
  },
  {
    id: 'trilogy',
    name: 'Learning Designer',
    company: 'Trilogy via Crossover',
    region: 'US',
    track: 'learn',
    elig: 'Remote Indonesia',
    status: 'Benchmark · cek aktif',
    pay: 'US$100,000/tahun (iklan lama)',
    target: 'above',
    fit: 'Stretch',
    skills: '3+ tahun EdTech/L&D, curriculum development, educational data, GenAI tools.',
    note: 'Iklan historis; jangan dianggap sedang membuka lamaran. Target skill jangka panjang.',
    li: 'https://id.linkedin.com/jobs/view/learning-designer-trilogy-remote-%24100-000-year-usd-at-crossover-3918947834',
    url: 'https://www.crossover.com/jobs/education/id',
    source: 'LinkedIn iklan historis; portal resmi untuk role lain.',
  },
  {
    id: 'begun',
    name: 'Senior Instructional Designer',
    company: 'Begun',
    region: 'Belanda / AI lab client',
    track: 'learn',
    elig: 'Konfirmasi Indonesia',
    status: 'Benchmark · cek aktif',
    pay: 'US$70/jam, hingga US$1,400/minggu menurut iklan',
    target: 'above',
    fit: 'Senior stretch · bukan target awal',
    skills:
      '4+ tahun L&D, onboarding, facilitator guides, learning analytics spreadsheet, rubrik, evaluasi AI output.',
    note: 'Hourly/project-based, jam tidak dijamin. Negara kandidat belum jelas.',
    li: 'https://nl.linkedin.com/jobs/view/expert-opportunity-senior-instructional-designer-%2470-hr-up-to-%241-400-week-at-begun-4455152361',
    url: 'https://nl.linkedin.com/jobs/view/expert-opportunity-senior-instructional-designer-%2470-hr-up-to-%241-400-week-at-begun-4455152361',
    source: 'LinkedIn; belum verifikasi careers page.',
  },
  {
    id: 'typeform',
    name: 'AI Product Operations Lead',
    company: 'Typeform',
    region: 'Eropa',
    track: 'ops',
    elig: 'Geo-restricted',
    status: 'Benchmark · wilayah terbatas',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Benchmark lead',
    skills:
      'Product operations, cross-functional R&D processes, AI transformation and collaboration.',
    note: 'Remote hanya UK, Ireland, Germany, Netherlands. Bukan target lamaran dari Indonesia.',
    li: 'https://uk.linkedin.com/jobs/view/ai-product-operations-lead-at-typeform-4493038436',
    url: 'https://uk.linkedin.com/jobs/view/ai-product-operations-lead-at-typeform-4493038436',
    source: 'LinkedIn; untuk skill map saja.',
  },
  {
    id: 'hostaway',
    name: 'Remote Operations Specialist',
    company: 'Hostaway',
    region: 'Eropa',
    track: 'ops',
    elig: 'Geo-restricted',
    status: 'Benchmark · wilayah terbatas',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Benchmark',
    skills: 'Remote operations, stakeholder support, collaboration, process improvement.',
    note: 'Iklan secara eksplisit meminta kandidat tinggal di Eropa. Jangan apply dari Indonesia.',
    li: 'https://uk.linkedin.com/jobs/view/remote-operations-specialist-100%25-remote-europe-at-hostaway-4500043341',
    url: 'https://uk.linkedin.com/jobs/view/remote-operations-specialist-100%25-remote-europe-at-hostaway-4500043341',
    source: 'LinkedIn.',
  },
  {
    id: 'zyte',
    name: 'Developer Advocate',
    company: 'Zyte',
    region: 'Eropa / global',
    track: 'docs',
    elig: 'Konfirmasi Indonesia',
    status: 'Benchmark · cek aktif',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Stretch 3+ tahun',
    skills: 'Python, APIs, web data, tutorial, documentation, live demos, community feedback.',
    note: 'Remote menurut LinkedIn, izin hire Indonesia dan status aktif belum dikonfirmasi.',
    li: 'https://hr.linkedin.com/jobs/view/developer-advocate-remote-role-available-at-zyte-4317892516',
    url: 'https://hr.linkedin.com/jobs/view/developer-advocate-remote-role-available-at-zyte-4317892516',
    source: 'LinkedIn.',
  },
  {
    id: 'percona',
    name: 'Technical Writer – PostgreSQL',
    company: 'Percona',
    region: 'Portugal / global',
    track: 'docs',
    elig: 'Konfirmasi Indonesia',
    status: 'Benchmark · cek aktif',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Timezone stretch',
    skills:
      'PostgreSQL, technical documentation, installation, troubleshooting, AI-assisted drafts.',
    note: 'Worldwide; anjuran median UTC−2 ±4 jam, WIB UTC+7 di luar rentang tersebut. Konfirmasi overlap.',
    li: 'https://pt.linkedin.com/jobs/view/technical-writer-postgresql-remote-at-percona-4473525661',
    url: 'https://pt.linkedin.com/jobs/view/technical-writer-postgresql-remote-at-percona-4473525661',
    source: 'LinkedIn.',
  },
  {
    id: 'baires',
    name: 'Full Stack Engineer (React & Python)',
    company: 'BairesDev',
    region: 'US / global',
    track: 'full',
    elig: 'Worldwide',
    status: 'LinkedIn publik; recheck',
    pay: 'USD atau mata uang lokal; angka tidak diungkap',
    target: 'unknown',
    fit: 'Stretch · product engineering',
    skills: 'React, Python, full-stack product delivery.',
    note: 'Iklan menyatakan remote dari mana saja; cek job resmi dan requirement seniority sebelum apply.',
    li: 'https://am.linkedin.com/jobs/view/full-stack-engineer-react-python-remote-work-ref%23313960-at-bairesdev-4505485895',
    url: 'https://am.linkedin.com/jobs/view/full-stack-engineer-react-python-remote-work-ref%23313960-at-bairesdev-4505485895',
    source: 'LinkedIn diterbitkan 23 Des 2026; belum verifikasi ATS.',
  },
  {
    id: 'binance',
    name: 'Fullstack Engineer – Square',
    company: 'Binance',
    region: 'APAC',
    track: 'full',
    elig: 'Geo-restricted',
    status: 'Benchmark · wilayah terbatas',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Stretch engineering',
    skills: 'React/Vue, MySQL, caching Redis, Kafka, full product lifecycle, AI code review.',
    note: 'Laman resmi menyebut Hong Kong, Singapore, Taiwan. Bukan remote Indonesia.',
    li: 'https://sg.linkedin.com/jobs/view/fullstack-engineer-square-apac-remote-at-binance-4486986440',
    url: 'https://job-boards.greenhouse.io/binance/jobs/5028202101',
    source: 'Greenhouse resmi.',
  },
  {
    id: 'tether',
    name: 'Developer Advocate P2P',
    company: 'Tether',
    region: 'Global',
    track: 'web3',
    elig: 'Worldwide',
    status: 'Benchmark · cek aktif',
    pay: 'Tidak diungkap',
    target: 'unknown',
    fit: 'Stretch 3+ tahun',
    skills:
      'JS/TS/Node, production applications & APIs, sample apps/tutorials/workshops, developer feedback.',
    note: 'Worldwide menurut iklan. Membutuhkan pengalaman engineering + DevRel, belum verifikasi status aktif.',
    li: 'https://ae.linkedin.com/jobs/view/developer-advocate-p2p-100%25-remote-worldwide-at-tether-io-4407798555',
    url: 'https://ae.linkedin.com/jobs/view/developer-advocate-p2p-100%25-remote-worldwide-at-tether-io-4407798555',
    source: 'LinkedIn.',
  },
];

const PROJECTS = [
  {
    id: 'intervention',
    track: 'learn',
    role: 'EdTech / AI',
    title: 'Learning Intervention Lab',
    time: '4–5 minggu · 12–16 jam',
    problem:
      'Tutor kesulitan menemukan kesalahan berulang, siapa perlu intervensi dan apakah feedback meningkatkan mastery.',
    stack: 'Python/pandas, SQL atau Sheets, Streamlit/React, AI API opsional',
    deliver: [
      'Dataset sintetis 100 sesi + data dictionary; label data sebagai simulasi',
      'Dashboard accuracy, mastery by topic, time-on-task dan missing data',
      'Rule-based intervention + prioritas; 10 skenario evaluasi',
      'Demo 2 menit dalam English + case study perbandingan sebelum/sesudah pada data sintetis',
    ],
    metric:
      'Hitung precision flag pada 20 kasus berlabel, waktu analisis manual vs prototype, dan keterbatasan. Jangan klaim dampak siswa nyata jika tidak diuji.',
    links: [
      [
        'Power BI business sample',
        'https://learn.microsoft.com/en-us/power-bi/create-reports/sample-sales-and-marketing',
      ],
      [
        'Crossover learning analyst',
        'https://2hourlearning.crossover.com/jobs/5238/ai-driven-learning-analyst',
      ],
    ],
    first:
      'Buat CSV sintetis: learner_id, topic, correct, attempts, duration; tulis 3 pertanyaan bisnis.',
  },
  {
    id: 'loomi',
    track: 'learn',
    role: 'Learning Designer / Developer',
    title: 'Loomi v2 · Learning Design Case Study',
    time: '3–4 minggu · 10–14 jam',
    problem:
      'Siswa pemula memahami materi tetapi sulit menerapkan algoritma. Tingkatkan kualitas instruction tanpa membangun ulang seluruh aplikasi.',
    stack: 'Loomi existing / Figma / H5P scenario / HTML, assessment rubric',
    deliver: [
      'Audit Loomi tanpa data siswa asli; personas & learning objective terukur',
      'Storyboard satu unit + branching scenario + feedback per miskonsepsi',
      'Pre/post assessment sejajar, rubrik dan accessibility checklist',
      'Uji 3–5 sukarelawan dewasa bila bersedia atau label dry run; demo dan English case study',
    ],
    metric:
      'Bandingkan skor pre/post secara deskriptif pada peserta yang setuju; jangan mengklaim kausalitas. Tampilkan pain point, keputusan dan revisi.',
    links: [
      ['H5P Branching Scenario examples', 'https://h5p.org/branching-scenario'],
      [
        'H5P authoring guide',
        'https://help.h5p.com/hc/en-us/articles/7506761308957-Branching-Scenario-Guide',
      ],
    ],
    first:
      'Pilih satu modul algoritma Loomi dan definisikan satu learning objective dengan kriteria keberhasilan.',
  },
  {
    id: 'automation',
    track: 'ops',
    role: 'Technical / Business Operations',
    title: 'AI Ops · Support Triage & Reporting',
    time: '4–5 minggu · 14–18 jam',
    problem:
      'Tim edukasi menerima ticket berulang (reset password, kelas, error code); triage manual lambat.',
    stack: 'Python/FastAPI, n8n atau workflow Python, LLM API opsional, SQLite/PostgreSQL',
    deliver: [
      'Synthetic ticket set dan process map as-is / to-be',
      'Workflow input → classify → suggested reply → human approval → log; dummy API',
      'Eval 30 kasus: label quality, hallucination, failure/retry, privacy, cost',
      'SOP, dashboard cycle time dan demo dengan fallback non-AI',
    ],
    metric:
      'Ukur median processing time pada benchmark reproducible, accuracy, false escalation, cost per ticket; jangan kirim ticket nyata.',
    links: [
      [
        'Samako role requirements',
        'https://nl.linkedin.com/jobs/view/ai-automation-specialist-at-samako-4505175744',
      ],
      ['FastAPI full-stack sample', 'https://github.com/fastapi/full-stack-fastapi-template'],
    ],
    first:
      'Buat 20 ticket fiktif dan manual label 5 kategori. Tentukan failure mode sebelum pakai LLM.',
  },
  {
    id: 'docs',
    track: 'docs',
    role: 'Learning Designer / Developer',
    title: 'Developer Documentation & Enablement',
    time: '3 minggu · 8–12 jam',
    problem:
      'Developer baru perlu mengikuti instalasi API dan menyelesaikan masalah tanpa support langsung.',
    stack: 'Markdown, Git, Linux CLI, MkDocs/Sphinx atau static docs',
    deliver: [
      'Tutorial hands-on Python/API dengan sample repo',
      'How-to untuk 3 error umum; API reference dan explanation',
      'Git issues/PR, lint/test contoh kode, reproducible setup',
      'Video English 3 menit; 2 user test dewasa atau self-test terlabel',
    ],
    metric:
      'Ukur task completion, error rate dan time-to-first-success. Perbaiki docs setelah feedback.',
    links: [
      ['Canonical documentation open roles', 'https://canonical.com/documentation/open-roles'],
      ['Diátaxis framework', 'https://diataxis.fr/'],
    ],
    first:
      'Tulis tutorial 1 halaman untuk API sederhana; verifikasi semua perintah di clean environment.',
  },
  {
    id: 'saas',
    track: 'full',
    role: 'Full-stack Products',
    title: 'Learning Ops SaaS · Mini Product',
    time: '5–7 minggu · 18–24 jam',
    problem:
      'Tim kecil perlu mengelola learning cohorts, progress dan support tanpa spreadsheet tersebar.',
    stack: 'React/TypeScript, Python/FastAPI, PostgreSQL, Docker, GitHub Actions',
    deliver: [
      'PRD singkat, user flow, architecture diagram',
      'CRUD cohort/learner sintetis, auth dan roles, REST API',
      'Automated tests, CI, error logs, deploy demo',
      'README English, metrics dan trade-offs; runbook deployment',
    ],
    metric:
      'Uji 3 critical flows, benchmark latency, test access isolation dan dokumentasikan batas beban. Tidak perlu data siswa asli.',
    links: [
      ['MIT full-stack FastAPI template', 'https://github.com/fastapi/full-stack-fastapi-template'],
      [
        'Binance product engineering benchmark',
        'https://job-boards.greenhouse.io/binance/jobs/5028202101',
      ],
    ],
    first:
      'Tentukan satu workflow penting, satu endpoint, satu tabel; deploy thin vertical slice dulu.',
  },
  {
    id: 'web3',
    track: 'web3',
    role: 'Web3 Apps',
    title: 'Verifiable Learning Credential · Testnet',
    time: '4–6 minggu · 12–18 jam (setelah full-stack)',
    problem: 'Verifier perlu memeriksa bukti sertifikat tanpa mempublikasikan data pribadi.',
    stack: 'React/TypeScript, Solidity, wallet connection, testnet atau local chain',
    deliver: [
      'Design credential hash dengan issuer/verifier roles; tanpa PII on-chain',
      'Contract issue/revoke/verify di testnet; tanpa uang nyata',
      'Tests access control, tampering, revoked credential; failure UX',
      'Threat model, demo, docs dan limitation statement',
    ],
    metric:
      'Uji positive/negative scenarios; dokumentasikan gas testnet, privacy dan risiko. Bukan produk finansial.',
    links: [
      ['Ethereum developer documentation', 'https://ethereum.org/en/developers/docs/'],
      [
        'Tether DevRel role benchmark',
        'https://ae.linkedin.com/jobs/view/developer-advocate-p2p-100%25-remote-worldwide-at-tether-io-4407798555',
      ],
    ],
    first: 'Sketsa threat model dan flow issue/verify secara offline sebelum deploy.',
  },
  {
    id: 'analytics',
    track: 'ops',
    role: 'Technical / Business Operations',
    title: 'Operational KPI & Incident Analysis',
    time: '3 minggu · 8–12 jam',
    problem:
      'Tim support perlu mengetahui bottleneck dan akar masalah SLA, bukan sekadar dashboard cantik.',
    stack: 'SQL, Python/Sheets; Power BI service atau Looker Studio',
    deliver: [
      'Synthetic support events, schema dan definisi KPI',
      'Queries backlog, response time, SLA breach, cohort dan p90',
      'Visual dashboard + 3 rekomendasi prioritas',
      'Executive memo English: problem, data limitations, proposed experiment',
    ],
    metric:
      'Reproduce KPI dari query dan data; jelaskan denominators, outliers, correlation vs causation.',
    links: [
      [
        'Microsoft Power BI sample',
        'https://learn.microsoft.com/en-us/power-bi/create-reports/sample-sales-and-marketing',
      ],
      [
        'Factory support role',
        'https://factory.com/careers/technical-support-engineer-remote-apac',
      ],
    ],
    first: 'Tulis metric dictionary dan lima SQL queries sebelum mendesain visual.',
  },
];

const INTERVIEW = [
  [
    'learn',
    'Behavioral',
    'Tell me about a time you helped a struggling learner improve.',
    'STAR: baseline, miskonsepsi, intervensi spesifik, bukti perubahan, refleksi. Jangan mengarang angka.',
    '3 menit',
  ],
  [
    'learn',
    'Learning design',
    'Design a ten-minute lesson for a novice learning Python loops.',
    'Audience and objective → example → active practice → feedback → assessment.',
    '8 menit',
  ],
  [
    'learn',
    'Assessment',
    'How would you distinguish a knowledge gap from a careless error?',
    'Use repeated evidence, explain reasoning, pattern across attempts; avoid diagnosing from one item.',
    '5 menit',
  ],
  [
    'learn',
    'Analytics',
    'A learner has high completion but low mastery. What would you investigate?',
    'Accuracy by skill, task difficulty, attempts, time, transfer; define targeted intervention and follow-up.',
    '5 menit',
  ],
  [
    'learn',
    'AI quality',
    'How would you evaluate AI-generated learning content for children?',
    'Accuracy, age suitability, accessibility, privacy, bias, citations when needed, human review and test cases.',
    '5 menit',
  ],
  [
    'learn',
    'Stakeholder',
    'A stakeholder wants more animations but learners are confused. What do you do?',
    'Clarify objective, cognitive load trade-offs, prototype with evidence, facilitate decision and measure outcomes.',
    '4 menit',
  ],
  [
    'learn',
    'Case',
    'Walk me through your Loomi project as a learning experience, not a coding demo.',
    'Problem, learners, constraints, objectives, design decisions, evaluation, limitations.',
    '5 menit',
  ],
  [
    'ops',
    'Technical',
    'Design a reliable automated ticket triage workflow.',
    'Trigger, schema validation, labels, idempotency/retry, approval, audit, metrics.',
    '8 menit',
  ],
  [
    'ops',
    'Data',
    'Write a SQL query to calculate weekly ticket volume and median resolution time.',
    'Define timestamp, status, grouping, nulls/time zone; explain median dialect and verify denominator.',
    '12 menit',
  ],
  [
    'ops',
    'Debugging',
    'An API returns HTTP 429 intermittently. How do you troubleshoot?',
    'Read headers/logs; rate limit, backoff/jitter, retry cap, queue, idempotency and monitoring.',
    '5 menit',
  ],
  [
    'ops',
    'AI evaluation',
    'How would you evaluate whether an LLM classifier is worth deploying?',
    'Baseline, labelled test set, precision/recall, high-risk errors, cost/latency, drift/human escalation.',
    '6 menit',
  ],
  [
    'ops',
    'Business case',
    'How do you prioritize five automation requests with limited resources?',
    'Impact, volume/time, risk, effort, stakeholders, dependency; choose small pilot and measure.',
    '5 menit',
  ],
  [
    'ops',
    'Incident',
    'Walk through an incident where an automation produces incorrect outputs.',
    'Stop unsafe downstream actions, investigate, communicate, rollback, root cause, postmortem and prevention.',
    '5 menit',
  ],
  [
    'docs',
    'Technical writing',
    'Explain an API authentication error to a beginner in English.',
    'Define symptom, likely causes, safe diagnostic steps, example without credentials and escalation.',
    '4 menit',
  ],
  [
    'docs',
    'Docs design',
    'How would you organize documentation for a new developer API?',
    'Diátaxis: tutorial, how-to, reference, explanation; user journeys, search, versioning, code tests.',
    '5 menit',
  ],
  [
    'docs',
    'Communication',
    'Explain a complex programming concept to a non-technical stakeholder.',
    'Audience, simple analogy, accurate example, check understanding without jargon.',
    '3 menit',
  ],
  [
    'docs',
    'Open source',
    'How do you ensure code examples in documentation remain correct?',
    'Reproducible setup, CI lint/tests, versions, review, issue feedback and update process.',
    '5 menit',
  ],
  [
    'docs',
    'DevRel',
    'How would you measure success of a developer workshop?',
    'Activation, time-to-first-success, completion, feedback, qualitative insights, follow-up adoption.',
    '5 menit',
  ],
  [
    'full',
    'Coding',
    'Implement a function that groups submissions by learner and calculates accuracy.',
    'Clarify input/nulls, O(n) aggregation, test edge cases, clear names; explain complexity.',
    '15 menit',
  ],
  [
    'full',
    'Design',
    'Design a multi-tenant learning management API.',
    'Entities, auth and tenancy, endpoint pagination, validation, data isolation, audit, scale and trade-offs.',
    '10 menit',
  ],
  [
    'full',
    'Debugging',
    "A user sees another user's records. How do you respond?",
    'Contain incident, authorization checks server-side, reproduce, test isolation, audit/communication.',
    '5 menit',
  ],
  [
    'full',
    'Quality',
    'What tests would you write before releasing cohort progress tracking?',
    'Unit calculation, integration DB/API, auth boundaries, empty data, error and E2E critical flow.',
    '5 menit',
  ],
  [
    'full',
    'Product',
    'Describe how you decide whether a feature is ready to ship.',
    'Criteria, tests, metrics, accessibility, security, rollout, rollback and user feedback.',
    '4 menit',
  ],
  [
    'web3',
    'Technical',
    'Explain the difference between storing data on-chain and a hash of data.',
    'Integrity versus privacy; immutable public records, off-chain storage, verification and limitations.',
    '4 menit',
  ],
  [
    'web3',
    'Technical',
    'Design a credential issue-and-revoke smart contract.',
    'Issuer authorization, IDs, revocation, events, tests, no PII and trust assumptions.',
    '8 menit',
  ],
  [
    'web3',
    'Troubleshooting',
    'What should a wallet UI do when a transaction fails?',
    'Explain pending/signature/revert/network states, user-safe recovery, never request seed phrase.',
    '5 menit',
  ],
  [
    'all',
    'Behavioral',
    'Tell me about yourself and why you want this role.',
    '60–90 sec: relevant teaching + technical skills, evidence, why employer, next contribution.',
    '2 menit',
  ],
  [
    'all',
    'Remote work',
    'How do you communicate progress when your team is in different time zones?',
    'Async update: goal, work done, evidence, blocker, next step, handoff & overlap.',
    '3 menit',
  ],
  [
    'all',
    'Career',
    'Why are you moving beyond coding tutoring?',
    'Positive rationale: learning impact, engineering, scalable systems; specific evidence and growth plan.',
    '3 menit',
  ],
  [
    'all',
    'Compensation',
    'What are your compensation expectations and availability?',
    'State gross target range, ask employer range and location policy; clarify hours, employee vs contractor, tax/benefits. Do not bluff offers.',
    '3 menit',
  ],
  [
    'all',
    'Behavioral',
    'Tell me about a project that failed and what you learned.',
    'STAR honest: responsibility, root cause, adjustment, validation and learning.',
    '3 menit',
  ],
  [
    'all',
    'English',
    'Give a two-minute walkthrough of a portfolio project in English.',
    'Problem, target user, design, key technical decision, measured result, caveat and next action.',
    '2 menit',
  ],
];

function CL() {
  if (!workspace.state.careerLab || typeof workspace.state.careerLab !== 'object')
    workspace.state.careerLab = {};
  let c = workspace.state.careerLab;
  c.jobs ??= {};
  c.skills ??= {};
  c.interviews ??= {};
  c.extra ??= [];
  c.projectIds ??= {};
  return c;
}

function clTrack(id) {
  return careerTracks.find((x) => x.id === id)?.name || 'Semua role';
}

function clAllJobs() {
  return [...JOBS, ...CL().extra];
}

function clJob(id) {
  return clAllJobs().find((j) => j.id === id);
}

function clJobState(id) {
  return (
    CL().jobs[id] ?? {
      stage: 'Belum disimpan',
      note: '',
      next: '',
    }
  );
}

const SPRINTS = [
  [
    'Jan · minggu 1–4',
    'Loomi v2',
    '1 learning objective; storyboard + assessment; publish case study English; satu dokumentasi teknis.',
  ],
  [
    'Feb · minggu 5–8',
    'Learning Intervention Lab',
    'Data sintetis, SQL/Sheets, dashboard, eval 20 kasus, demo.',
  ],
  [
    'Mar · minggu 9–12',
    'AI Ops workflow',
    'Satu end-to-end automation + tests + human approval + SOP.',
  ],
  [
    'Apr–Mei · minggu 13–22',
    'Portfolio & interview',
    'Polish 2 proyek flagship; 2 mock English/minggu, dokumentasi yang bisa direproduksi; apply 2 lowongan cocok/minggu bila eligible.',
  ],
  [
    'Jun–Agu · minggu 23–35',
    'Job search / feedback loop',
    'Track 2–4 aplikasi berkualitas; perbaiki rejection gaps. Full-stack vertical slice hanya jika jalur utama stabil.',
  ],
  [
    'Sep–Okt · minggu 36–42',
    'IELTS peak',
    'Prioritaskan IELTS mock dan target band; karier maintenance 1–2 jam/minggu, pilih aplikasi high-fit.',
  ],
  [
    'Setelah tes',
    'Graduate education',
    'Gunakan portfolio sebagai bukti untuk S2 EdTech/AI, education technology, CS atau IT-business; buat shortlist program dan funding, cek syarat resmi, deadline, visa/return obligations sebelum keputusan.',
  ],
];

export {
  CAREER_DATE,
  CL,
  INTERVIEW,
  PROJECTS,
  SPRINTS,
  careerTracks,
  clAllJobs,
  clJob,
  clJobState,
  clTrack,
};
