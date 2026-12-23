"use strict";
// Global Track: original practice material, v2. All IDs are additive.
(function(){
const addG=(id,level,title,rows)=>BANK.push({id:"v2-g-"+id,skill:"Grammar",level,title,minutes:Math.ceil(rows.length*1.4),description:"Grammar drill · pilihan ganda dan pembahasan",questions:rows.map(([p,o,a,t,e])=>Q(p,o.split("|"),a,t,e))});
addG("basic-verbs","Easy","Fondasi · subject, verb & tense",[
["My students ___ Python every Friday.","learn|learns|learning","learn","Subject–verb agreement","Students is plural; use the base verb."],
["She ___ an online class at 7 a.m. every day.","teach|teaches|teaching","teaches","Subject–verb agreement","Third-person singular takes -es."],
["Yesterday we ___ a new lesson.","start|started|have start","started","Tenses & agreement","Yesterday signals completed past time."],
["I ___ my homework now.","do|am doing|did","am doing","Tenses & agreement","Now signals an ongoing action."],
["The teacher ___ the file last night.","sent|send|has send","sent","Tenses & agreement","Sent is the past form of send."],
["There ___ two reasons for the change.","is|are|was","are","Subject–verb agreement","Two reasons is plural."],
["She ___ not work on Sundays.","do|does|is","does","Subject–verb agreement","Does forms present simple negatives with she."],
["They ___ at home yesterday.","are|was|were","were","Tenses & agreement","They takes were in the past."]]);
addG("basic-nouns","Easy","Fondasi · articles & nouns",[
["I need ___ umbrella.","a|an|the one","an","Articles & nouns","Umbrella begins with a vowel sound."],
["She bought ___ new laptop.","a|an|many","a","Articles & nouns","A precedes a consonant sound."],
["We need some ___.","information|informations|an information","information","Articles & nouns","Information is uncountable."],
["There are three ___ in the room.","child|childs|children","children","Articles & nouns","Children is the irregular plural."],
["How ___ water do you drink?","many|much|few","much","Articles & nouns","Water is uncountable."],
["I sent ___ email yesterday. The email was short.","a|an|some","an","Articles & nouns","An introduces a singular countable noun beginning with a vowel sound."],
["She gave me useful ___.","advices|advice|an advice","advice","Articles & nouns","Advice is uncountable."],
["The students finished ___ projects.","their|they|them","their","Pronouns","Their is the possessive determiner."]]);
addG("basic-links","Easy","Fondasi · prepositions & sentence building",[
["The meeting starts ___ Monday.","on|at|in","on","Prepositions","Use on with days."],
["We arrived ___ 9 o’clock.","in|on|at","at","Prepositions","Use at for clock times."],
["She is interested ___ design.","in|on|at","in","Prepositions","Interested in is the fixed phrase."],
["I stayed home ___ it was raining.","but|because|so","because","Sentence structure","Because introduces the reason."],
["It was raining, ___ I took an umbrella.","so|because|although","so","Sentence structure","So introduces the result."],
["Choose the complete sentence.","Because it was cold.|The room was cold.|In the room.","The room was cold.","Sentence structure","A complete independent clause has a subject and verb."],
["The man ___ teaches me English is from Canada.","which|who|where","who","Relative clauses","Who refers to a person."],
["If it rains tomorrow, we ___ indoors.","will stay|stayed|staying","will stay","Conditionals","First conditional: if + present, will + base form."]]);
addG("basic-edit","Easy","Sentence repair · writing essentials",[
["Choose the correct sentence.","I am agree.|I agree.|I agreeing.","I agree.","Sentence structure","Agree is a main verb; do not add am."],
["Choose the correct sentence.","People are busy.|People is busy.|People busy.","People are busy.","Subject–verb agreement","People is plural in this meaning."],
["She is good ___ explaining ideas.","at|in|on","at","Prepositions","Good at + gerund."],
["He enjoys ___ books.","read|reading|to reading","reading","Verb patterns","Enjoy takes a gerund."],
["The test was ___.","difficulty|difficult|difficultly","difficult","Word forms","An adjective follows was to describe the test."],
["I have lived here ___ 2024.","for|since|during","since","Tenses & agreement","Since identifies the start point."],
["My course is ___ than his.","more long|longer|longest","longer","Comparisons","Long takes the comparative -er."],
["We ___ finish the work today.","must to|must|musting","must","Verb patterns","A modal is followed by a base verb."]]);
addG("time","Medium","Writing Task 1 · time and trends",[
["Between 2012 and 2018, revenue ___ by 30%.","has increased|increased|increases|had increase","increased","Tenses & agreement","A finished historical period requires past simple."],
["Since 2018, the rate ___ steadily.","has fallen|fell|fall|is fall","has fallen","Tenses & agreement","Since links a past start to now."],
["The figure fell ___ 15% to 10%.","by|from|on|with","from","Prepositions","From and to identify endpoint values."],
["The figure dropped from 15% to 10%, a decline of five ___.","percentages points|percentage points|percent point|percentages","percentage points","Word forms","Difference between percentages is expressed in percentage points."],
["The proportion of households ___ remained stable.","have|has|are|were","has","Subject–verb agreement","The head noun proportion is singular."],
["In 2030, demand is projected ___ sharply.","rise|rising|to rise|rose","to rise","Verb patterns","Be projected to + infinitive."],
["The highest figure was recorded ___ France.","in|on|to|with","in","Prepositions","In is used with countries."],
["The figures for 2020 and 2021 were 30 and 45, ___.","respectful|respectively|respective|respect","respectively","Word forms","Respectively links listed values in the same order."]]);
addG("argument","Medium","Writing Task 2 · argument accuracy",[
["Although the proposal is costly, ___ may be worthwhile.","but it|it|so it|because it","it","Subordination","Although already marks contrast; do not add but."],
["A policy ___ reduces emissions should be considered.","who|that|where|what","that","Relative clauses","That introduces a defining relative clause for a thing."],
["The company has invested in ___ employee skills.","improve|improving|improved to|improves","improving","Verb patterns","A preposition takes a gerund."],
["There is little ___ to support this claim.","evidences|evidence|an evidence|many evidence","evidence","Articles & nouns","Evidence is uncountable."],
["If cities invested in buses, congestion ___ decrease.","will|would|is|has","would","Conditionals","Second conditional uses would for hypothetical consequences."],
["The reforms are intended to reduce costs and ___ access.","improving|improve|improved|improvement","improve","Parallelism","Parallel verbs after to: reduce and improve."],
["The effects of the policy ___ difficult to measure.","is|are|has|was","are","Subject–verb agreement","Effects is plural."],
["Many workers depend ___ reliable internet.","of|on|at|for","on","Prepositions","Depend on is the standard combination."]]);
addG("complex","Hard","Academic editing · precision & complex clauses",[
["Were the funding to be withdrawn, the project ___ suspended.","would be|will have|had been|is being","would be","Conditionals","Were ... to is an inverted hypothetical condition."],
["Only after the audit ___ the mistake become apparent.","has|did|was|had been","did","Inversion","Only after at sentence start requires auxiliary inversion."],
["The report calls for each department ___ its spending.","reviews|to review|reviewed|reviewing","to review","Verb patterns","Call for + noun + to-infinitive."],
["Choose the clear sentence.","Having reviewed the figures, the analyst revised the forecast.|Having reviewed the figures, the forecast was revised.|Having reviewed the figures, the market declined.","Having reviewed the figures, the analyst revised the forecast.","Modifiers","The main subject must perform the participial action."],
["The extent to ___ the result can be generalised remains uncertain.","what|which|that|where","which","Relative clauses","To which follows a formal prepositional relative."],
["The committee proposed that the deadline ___ extended.","be|is|has|was always","be","Subjunctive","The mandative subjunctive uses the base form."],
["Not one of the estimates ___ supported by independent data.","are|were|is|have","is","Subject–verb agreement","Not one has singular agreement."],
["The study neither established causality nor ___ alternative explanations.","ruling out|ruled out|rules out to|rule out","ruled out","Parallelism","Parallel past verbs: established and ruled out."]]);
addG("nuance","Hard","Academic editing · hedging & cohesion",[
["The findings ___ suggest a link, but do not establish causality.","might|must to|ought|need to be","might","Modality","Might expresses cautious possibility."],
["Much of the evidence ___ drawn from small samples.","were|are|was|have been","was","Subject–verb agreement","Evidence is uncountable and singular."],
["Despite ___ a larger sample, the second study reached a similar conclusion.","it used|using|to use|used","using","Subordination","Despite takes a noun or gerund."],
["The policy, ___ benefits remain uncertain, will be reviewed next year.","which|whose|that|whom","whose","Relative clauses","Whose marks possession, including for things."],
["Had demand been lower, fewer staff ___ needed.","would have been|would be being|will have been|had been always","would have been","Conditionals","Counterfactual past: would have been."],
["The estimates are subject ___ revision.","for|to|with|by","to","Collocations","Subject to revision is a fixed phrase."],
["What the experiment demonstrates ___ that context matters.","are|were|is|have","is","Noun clauses","The nominal clause expresses one proposition."],
["Choose the most precise expression.","The results prove beyond doubt that all learners improve.|The results suggest improvement in this sample.|The results always show everybody improves.","The results suggest improvement in this sample.","Modality","Suggest and in this sample avoid overgeneralising."]]);
const addR=(id,level,title,passage,rows)=>BANK.push({id:"v2-r-"+id,skill:"Reading",level,title,minutes:level==="Hard"?15:10,description:"Original academic mini-passage · evidence, paraphrase, completion",passage:passage.map((p,i)=>[String.fromCharCode(65+i),p]),questions:rows.map(([p,o,a,t,e])=>Q(p,o==="TF"?TF:o?o.split("|"):null,a,t,e))});
addR("bike","Easy","A town bicycle library",[
"A town library began lending bicycles in May. Residents can borrow a bicycle for two days without paying. The library asks everyone to return it before closing time.",
"The project was designed for people who do not own bicycles. Volunteers check brakes and tyres each morning. The library hopes the scheme will help people travel locally, but it has not yet measured changes in traffic."],[
["The scheme began in May.","TF","True","True/False/Not Given","A states May."],["Borrowers must pay a fee.","TF","False","True/False/Not Given","A says without paying."],["The library has twenty bicycles.","TF","Not Given","True/False/Not Given","No number of bicycles is supplied."],["Who checks the brakes? ONE WORD.",null,"volunteers","Evidence & paraphrase","B identifies volunteers."],["What has not been measured?","Local traffic changes|Opening hours|Tyre pressure","Local traffic changes","Evidence & paraphrase","B states traffic changes have not been measured."]]);
addR("garden","Easy","A school garden",[
"A primary school converted an unused courtyard into a garden. Classes visit once a week to observe plants and record changes. Teachers use the garden for science lessons rather than as a source of school lunches.",
"During dry weather, pupils water the plants before class. A local gardener offers advice once a month. The school plans to add a small greenhouse next year if it receives enough funding."],[
["The garden replaced a classroom.","TF","False","True/False/Not Given","A says an unused courtyard."],["Classes visit weekly.","TF","True","Evidence & paraphrase","Once a week means weekly."],["The greenhouse has already been built.","TF","False","True/False/Not Given","B says it is planned for next year."],["The project cost $5,000.","TF","Not Given","True/False/Not Given","No cost is mentioned."],["Who offers advice? ONE WORD.",null,"gardener","Evidence & paraphrase","B says a local gardener."]]);
addR("cool","Medium","Cooling a city street",[
"Urban trees can shade pavements and cool surrounding air through evaporation. Yet their effect depends on species, canopy size, water availability and street geometry. In a fictional study, researchers compared three streets with similar traffic but different levels of tree cover.",
"Temperatures were recorded at six locations per street every afternoon over four weeks. The most shaded street had lower pavement temperatures, although differences in air temperature were smaller. Because the observations occurred only in summer, the group could not examine effects in winter.",
"The researchers urged planners to combine trees with other adaptations, such as reflective surfaces and shaded bus stops. They warned that planting a single species could increase vulnerability to disease."],[
["The study controlled traffic by choosing similar streets.","TF","True","Evidence & paraphrase","A explicitly says similar traffic."],["Air temperature differences exceeded pavement temperature differences.","TF","False","True/False/Not Given","B says differences in air temperature were smaller."],["The trees were watered daily.","TF","Not Given","True/False/Not Given","Water availability is mentioned but no schedule."],["Which paragraph discusses limits of the observation period?","A|B|C","B","Matching information","B explains the seasonal restriction."],["What could increase vulnerability to disease?","A single tree species|Reflective surfaces|Shaded bus stops","A single tree species","Evidence & paraphrase","C states this risk."],["What is the main conclusion?","Trees work in every street equally.|Cooling needs context and multiple measures.|Trees are ineffective.","Cooling needs context and multiple measures.","Main idea","A and C emphasise conditions and combined adaptations."]]);
addR("archive","Medium","Preserving local voices",[
"A regional archive began recording interviews with retired craftspeople. Unlike earlier collections, which concentrated on finished products, the new project documented decisions made during production. The team believed that practical knowledge was often absent from written records.",
"Participants approved transcripts before publication and could remove sections they considered private. Although the edited versions were easier to search, historians were concerned that some hesitations and changes of mind might disappear from the record.",
"The archive released the edited transcripts online while keeping the audio under restricted access. The approach was intended to balance public usefulness, consent and historical detail rather than maximise the number of publicly available files."],[
["Earlier collections focused on production decisions.","TF","False","True/False/Not Given","A says finished products."],["Participants could remove private sections.","TF","True","Evidence & paraphrase","B states that they could."],["The recordings were all made in a studio.","TF","Not Given","True/False/Not Given","No venue is identified."],["Which paragraph mentions a possible loss of subtle information?","A|B|C","B","Matching information","Historians feared hesitations and changes of mind could disappear."],["Which material was restricted? ONE WORD ONLY.",null,"audio","Evidence & paraphrase","C says audio was restricted."],["The policy mainly sought to:","Publish every file|Balance access and consent|Avoid digitisation","Balance access and consent","Main idea","C explicitly describes the trade-off."]]);
addR("metrics","Hard","The problem of measuring innovation",[
"Organisations often assess innovation through measurable outputs, such as patents or new product launches. These measures facilitate comparison across departments, yet they may systematically undervalue improvements that are difficult to classify. A small change to a workflow, for instance, can generate substantial savings without producing a recognisable new product.",
"One consultancy introduced a panel that reviewed projects according to both quantified benefits and narratives of unsuccessful experiments. The second category was included because failures sometimes revealed assumptions that would otherwise remain untested. However, critics argued that narratives could be shaped retrospectively to justify poor decisions.",
"The panel therefore required teams to record predictions before implementation and compare them with later observations. This did not eliminate judgement, but it made the basis of the judgement more transparent. Nor did the system settle how teams working on problems with different time horizons should be compared.",
"The proposal was not to abolish numerical indicators. Rather, the authors argued that indicators should be treated as incomplete evidence, and that review processes should be designed to reveal what the indicators omit."],[
["The author advocates eliminating all numeric indicators.","TF","False","True/False/Not Given","D explicitly rejects abolition."],["The consultancy treated unsuccessful experiments as potentially informative.","TF","True","Evidence & paraphrase","B explains why failures were included."],["The panel assessed exactly fifty projects.","TF","Not Given","True/False/Not Given","No number is given."],["Which paragraph describes an unresolved comparison problem?","A|B|C|D","C","Matching information","C mentions differing time horizons."],["Why were predictions recorded before implementation?","To guarantee success|To make later evaluation more transparent|To remove all judgement","To make later evaluation more transparent","Inference","C links prior predictions with transparent judgement."],["The author’s position is best described as:","Uncritical support for metrics|Qualified support for metrics|Rejection of evaluation","Qualified support for metrics","Writer's position","D retains indicators but recognises incompleteness."]]);
addR("adapt","Hard","When adaptation changes the problem",[
"Coastal communities are increasingly encouraged to adapt infrastructure to flooding. Conventional evaluations often estimate avoided damage by comparing an intervention with a scenario in which no protection is installed. Such estimates are useful, but they may assume that patterns of settlement remain unchanged.",
"Protection can alter those patterns. If a barrier reduces the apparent risk of flooding, developers may construct additional housing behind it. Over time, the value exposed to a rare but severe flood may increase, even as ordinary flood losses decline. This possibility does not mean barriers are necessarily undesirable; it means that the evaluation must account for behavioural responses.",
"A planning team in a fictional region compared a barrier with a package of drainage improvements, building restrictions and household grants. Its model included alternative development scenarios rather than a single forecast. Some combinations performed well under modest rainfall increases but poorly under assumptions of unusually rapid construction.",
"The team recommended a staged approach, with decisions reviewed as information about development and rainfall became available. The approach was criticised for leaving some investments uncertain. Its proponents replied that committing all resources early could make later adjustment more difficult."],[
["The conventional method may assume settlement patterns do not change.","TF","True","Evidence & paraphrase","A states this assumption."],["Barriers always increase ordinary flood losses.","TF","False","True/False/Not Given","B describes ordinary losses declining."],["The planning team obtained funding from an international bank.","TF","Not Given","True/False/Not Given","Funding is not stated."],["Which paragraph presents a criticism of the recommended strategy?","A|B|C|D","D","Matching information","D notes investment uncertainty."],["Why might the value at risk increase behind a barrier?","Developers build additional homes.|Rainfall automatically doubles.|The barrier raises property tax.","Developers build additional homes.","Inference","B describes development responding to lower perceived risk."],["The staged approach mainly aims to:","Avoid every investment|Preserve flexibility as evidence changes|Guarantee perfect forecasts","Preserve flexibility as evidence changes","Main idea","D emphasises reviewing decisions and later adjustment."]]);
const addL=(id,level,title,audio,rows)=>BANK.push({id:"v2-l-"+id,skill:"Listening",level,title,minutes:level==="Hard"?10:7,description:"Audio sintetis original · form completion dan detail",audio,questions:rows.map(([p,o,a,t,e])=>Q(p,o?o.split("|"):null,a,t,e))});
addL("class","Easy","Book a language class","Receptionist: Good morning. The beginner class meets on Tuesday at ten fifteen. The classroom is number twelve. Please bring a notebook. The course costs forty pounds. You can pay at reception.",[
["Day: ONE WORD.",null,"Tuesday","Spelling & names","The class meets on Tuesday."],["Time:","10:15|10:50|12:10","10:15","Times & numbers","Ten fifteen is 10:15."],["Room number: ONE NUMBER.",null,"12","Times & numbers","Room twelve."],["Bring a: ONE WORD.",null,"notebook","Evidence & paraphrase","The receptionist asks for a notebook."],["Course fee: ONE NUMBER.",null,"40","Times & numbers","Forty pounds."]]);
addL("clinic","Easy","A library appointment","Hello, this is a message for Maya. Your library appointment is on Thursday at half past two. Please go to the second floor and ask for Mr Green. Bring your membership card. If you cannot come, call us before Wednesday.",[
["Appointment day: ONE WORD.",null,"Thursday","Spelling & names","Thursday is stated."],["Time:","2:30|2:15|3:30","2:30","Times & numbers","Half past two is 2:30."],["Floor:","First|Second|Third","Second","Evidence & paraphrase","Go to the second floor."],["Surname: ONE WORD.",null,"Green","Spelling & names","Ask for Mr Green."],["Bring your membership ___. ONE WORD.",null,"card","Evidence & paraphrase","Bring your membership card."]]);
addL("trip","Medium","Field trip arrangements","Tutor: We originally planned to leave at eight thirty, but the bus company has changed the departure to nine fifteen. Meet at the south entrance, not the main gate. Lunch is included in the ticket, although you should bring your own water. The geology walk was planned for the afternoon; because of rain it will now come before the museum visit. Please submit your permission form by Friday.",[
["Confirmed departure:","8:30|9:15|9:50","9:15","Distractors & corrections","The earlier departure was changed."],["Meeting entrance: ONE WORD.",null,"south","Distractors & corrections","South entrance replaces the main gate."],["Bring your own ___. ONE WORD.",null,"water","Evidence & paraphrase","Lunch is included but water is not."],["First activity:","Museum visit|Geology walk|Lunch","Geology walk","Distractors & corrections","Walk is moved before the museum."],["Permission form deadline: ONE WORD.",null,"Friday","Times & numbers","Submit by Friday."]]);
addL("lab","Medium","Research volunteer briefing","Coordinator: The survey itself takes about twenty minutes, but allow forty minutes for the whole visit including instructions. We used to reimburse travel in cash; this term it is paid by bank transfer. You should avoid coffee for two hours before arrival, but ordinary meals are fine. The waiting area is beside the pharmacy, opposite the lift. If you need to cancel, email research support rather than telephone the lab.",[
["Whole visit duration in minutes: ONE NUMBER.",null,"40","Times & numbers","Twenty is survey only; forty is total."],["Travel reimbursement:","Cash|Bank transfer|Voucher","Bank transfer","Distractors & corrections","The method changed from cash."],["Avoid before arrival: ONE WORD.",null,"coffee","Evidence & paraphrase","Avoid coffee for two hours."],["Waiting area opposite the: ONE WORD.",null,"lift","Evidence & paraphrase","It is beside pharmacy, opposite lift."],["How to cancel?","Email|Telephone|In person","Email","Distractors & corrections","Email rather than telephone."]]);
addL("seminar","Hard","Seminar · evaluating training","Lecturer: The pilot training programme appeared effective because participants finished tasks more quickly. However, the follow-up showed that accuracy had declined, especially on unfamiliar tasks. We initially attributed this to insufficient content, but interviews suggested that learners were rushing because speed was rewarded. For the next trial, supervisors will record both time and errors, and the final assessment will include a task not covered during training. The trial will last six weeks, not four as announced in the initial schedule.",[
["Initial apparent improvement:","Accuracy|Speed|Retention","Speed","Evidence & paraphrase","Tasks were completed more quickly."],["What declined in the follow-up? ONE WORD.",null,"accuracy","Evidence & paraphrase","Accuracy declined."],["Likely explanation according to interviews:","Insufficient content|Incentive to rush|Lack of supervisors","Incentive to rush","Distractors & corrections","The initial content explanation was replaced by speed incentives."],["Final assessment includes a task not covered during ___. ONE WORD.",null,"training","Evidence & paraphrase","An unfamiliar task will be included."],["Revised trial length in weeks: ONE NUMBER.",null,"6","Distractors & corrections","Six replaces four."]]);
addL("museum","Hard","Project discussion · museum access","Ellie: I thought the main barrier was the entrance fee. Ravi: That may affect some visitors, but our interviews show that opening times are a bigger issue for shift workers. Ellie: So should we extend hours every day? Ravi: The budget would not allow that. Two weekday evenings would be feasible, and we can compare attendance with weekends. Ellie: The survey form currently asks about overall satisfaction, but we ought to ask which services people actually used. Ravi: Exactly. We also need to avoid counting repeat visitors as new visitors. Ellie: Let us collect data for eight weeks before deciding whether to extend the pilot.",[
["Main issue for shift workers:","Entrance fee|Opening times|Transport","Opening times","Distractors & corrections","Ravi contrasts fees and opening times."],["Feasible evening openings per week: ONE NUMBER.",null,"2","Times & numbers","Two weekday evenings."],["The survey should ask about which ___ visitors used. ONE WORD.",null,"services","Evidence & paraphrase","Ellie wants to ask which services were used."],["A counting risk is treating ___ visitors as new. ONE WORD.",null,"repeat","Evidence & paraphrase","Ravi explains this risk."],["Pilot evaluation period in weeks: ONE NUMBER.",null,"8","Times & numbers","Data collection lasts eight weeks."]]);
const w2=(id,level,title,prompt,review)=>BANK.push({id:"v2-w-"+id,skill:"Writing",level,title,kind:"task2",minutes:40,minWords:250,description:"IELTS Academic Task 2 · original",prompt:prompt+" Give reasons for your answer and include relevant examples. Write at least 250 words.",checklist:["Address every part of the question","Clear position and topic sentences","Explain and support each main idea","Check tenses, articles and agreement","Use accurate vocabulary and linking"],review});
w2("work","Easy","Opinion · working from home","Some people believe working from home is better than working in an office. To what extent do you agree or disagree?","Kerangka 4 paragraf; prioritaskan kalimat lengkap dan contoh yang spesifik.");
w2("library","Easy","Discuss both views · public libraries","Some people think public libraries should mainly lend books, while others believe they should provide digital services. Discuss both views and give your own opinion.","Bedakan dua pandangan, lalu nyatakan posisi sendiri.");
w2("skills","Medium","Advantages and disadvantages · online courses","More adults are choosing online courses to develop professional skills. Do the advantages of this trend outweigh the disadvantages?","Bandingkan dampak, bukan hanya membuat daftar.");
w2("transport","Medium","Problem and solution · urban transport","Traffic congestion is increasing in many cities. What are the main causes, and what measures could reduce the problem?","Jelaskan sebab dan solusi yang berhubungan langsung.");
w2("ai","Hard","Two-part question · automated decisions","Organisations increasingly use automated systems to make decisions affecting customers and employees. Why is this happening? What safeguards should organisations introduce?","Uji trade-off, accountability, dan solusi realistis; hindari klaim absolut.");
w2("research","Hard","Opinion · funding research","Some argue that public funding should prioritise research with immediate practical benefits rather than research whose benefits are uncertain. To what extent do you agree or disagree?","Bangun argumen bernuansa; gunakan qualifying language dan contoh terarah.");
const w1=(id,level,title,headers,rows,context)=>BANK.push({id:"v2-w-"+id,skill:"Writing",level,title,kind:"task1",minutes:20,minWords:150,description:"IELTS Academic Task 1 · data fiktif original",table:{headers,rows},prompt:context+" Summarise the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.",checklist:["Paraphrase the task","Clear overview covering main trends","Compare key figures accurately","Avoid opinions and unsupported causes","Check tense and comparative grammar"],review:"Pilih tren utama dan perbandingan; gunakan angka akurat, bukan opini."});
w1("commute","Easy","Table · commuting methods",["Method","2015 (%)","2025 (%)"],[["Car",55,40],["Bus",25,30],["Bicycle",10,20],["Walking",10,10]],"The table shows the percentage of commuters using four transport methods in a fictional city in 2015 and 2025.");
w1("energy","Medium","Table · household energy",["Source","2010 (%)","2015 (%)","2025 (%)"],[["Gas",50,45,33],["Electricity",35,38,43],["Solar",5,9,17],["Other",10,8,7]],"The table shows the share of household energy consumption supplied by four sources in a fictional region.");
w1("participation","Hard","Table · course completion by age",["Age group","Online 2020 (%)","Online 2025 (%)","Classroom 2020 (%)","Classroom 2025 (%)"],[["18–24",54,68,78,75],["25–34",60,73,81,77],["35–49",65,70,80,82],["50+",48,64,76,79]],"The table compares completion rates for online and classroom courses across four age groups in a fictional college.");
const sp=(id,level,title,p1,p2,p3)=>BANK.push({id:"v2-s-"+id,skill:"Speaking",level,title,minutes:14,description:"IELTS Speaking · tiga bagian original",parts:[["Part 1",p1],["Part 2 · 1 minute preparation, 1–2 minutes speaking",p2],["Part 3",p3]],checklist:["Answer in connected ideas","Develop Part 2 with detail","Explain and justify opinions in Part 3","Listen for pauses and grammar errors","Review pronunciation from recording"],review:"Rekam suara; cek fluency, grammar, vocabulary, pronunciation dengan rubrik resmi."});
sp("daily","Easy","Daily routines and learning","What do you do in the morning? Do you prefer studying alone?","Describe a skill you learned recently. Say what it was, how you learned it, why you learned it and how you felt.","Why do adults learn new skills? Is it easier to learn now than in the past?");
sp("place","Easy","Places and community","Where do you live? What places do you enjoy visiting?","Describe a place where you like to study or work. Say where it is, what it looks like, what you do there and why you like it.","What makes public spaces useful? Should cities invest in quiet places?");
sp("teaching","Medium","Teaching and feedback","What do you enjoy about learning? How do you know when you have improved?","Describe a time you helped someone learn something. Say who, what you taught, what difficulties arose and what you learned.","How should teachers measure progress? Is feedback from technology as useful as feedback from people?");
sp("work","Medium","Work and technology","What technology do you use for work? Do you prefer flexible working hours?","Describe a project that challenged you. Say what you did, what made it difficult, how you solved a problem and what happened.","How does remote work affect teamwork? Should employers assess performance by hours or outcomes?");
sp("ethics","Hard","Technology and responsibility","Do you use automated tools? How do you check information?","Describe a decision where you had to weigh competing priorities. Say what they were, how you decided, what the result was and what you would change.","Who should be responsible for automated decisions? Can regulation slow innovation? How can societies balance these concerns?");
sp("education","Hard","Education and social mobility","What subjects interest you? How have your studies changed over time?","Describe an educational opportunity that influenced your plans. Say what it was, how you found it, what impact it had and why it mattered.","To what extent can education reduce inequality? How should governments evaluate educational investment? Should countries compete for international graduates?");
})();

// Additive diagnostics: computed from saved attempts, no rescoring or mutation.
const gtBC="https://learnenglish.britishcouncil.org/free-resources/";
const gtGrammar=gtBC+"grammar/b1-b2";
const gtRubric="https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail";
const gtMockUrl="https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests/academic";
const gtOfficial="https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test";
const gtResources={
 "Grammar":["British Council · B1–B2 Grammar",gtGrammar,"Baca penjelasan topik, kerjakan kuis, lalu buat 5 kalimat dan cek ulang dengan aturan yang sama."],
 "Listening":["British Council · A2 Listening",gtBC+"listening/a2","Putar sekali, jawab, lalu dengarkan lagi sambil membaca transkrip. Catat bagian yang tidak terdengar."],
 "Reading":["British Council · B2 Reading",gtBC+"reading/b2","Tandai kata kunci, cari kalimat bukti, dan tulis paraphrase dari setiap jawaban salah."],
 "Writing":["British Council · B1 Writing",gtBC+"writing/b1","Baca model paragraf, perbaiki satu paragraf, kemudian minta feedback menggunakan rubrik."],
 "Speaking":["IELTS · rubrik Speaking",gtRubric,"Rekam 2 menit; dengarkan ulang bersama tutor dan catat 3 perbaikan yang terukur."]
};
function gtTopic(skill,t,level){
 const base=gtResources[skill]||gtResources.Grammar;
 if(skill==="Grammar"||t==="Grammatical Range & Accuracy"){
  const map=[
   [/tense|perfect/i,"Present perfect · British Council",gtGrammar+"/present-perfect","Tentukan waktu kejadian; tulis 5 pasangan past simple vs present perfect."],
   [/agreement/i,"British Council · Grammar B1–B2",gtGrammar,"Garisbawahi subjek inti, coret modifier, lalu pilih verba tunggal/jamak. Buat 5 kalimat."],
   [/article|noun|countable/i,"British Council · Grammar B1–B2",gtGrammar,"Kelompokkan 10 noun: countable atau uncountable; pilih a/an/the/no article, lalu tulis 5 kalimat."],
   [/passive/i,"British Council · Passives",gtGrammar+"/passives","Ubah 5 kalimat aktif menjadi pasif; jaga tense dan gunakan past participle."],
   [/conditional|inversion|subjunctive/i,"British Council · Grammar B1–B2",gtGrammar,"Tentukan situasi nyata/hipotetis, lalu buat 5 pasangan if-clause dan result clause."],
   [/relative|modifier|subordin|sentence|parallel/i,"British Council · Grammar B1–B2",gtGrammar,"Pisahkan main clause dan dependent clause; gabungkan 5 pasang kalimat tanpa fragment atau double conjunction."],
   [/preposition|collocation|verb pattern|word form/i,"British Council · Grammar B1–B2",gtGrammar,"Catat 5 pola utuh dari koreksi, buat kalimat baru, ulangi besok tanpa melihat catatan."]
  ];const found=map.find(x=>x[0].test(t));return found?found.slice(1):gtResources.Grammar;
 }
 if(skill==="Listening"){
  const l=level==="Hard"?"b2":level==="Medium"?"b1":"a2";
  const drill=/distractor|correction/i.test(t)?"Tulis informasi awal → koreksi → jawaban final; dengarkan ulang dan tandai penanda seperti actually, instead, rather than.":/number|spell|name|time/i.test(t)?"Lakukan dikte 10 angka, jam, nama, atau tanggal. Cek transkrip dan ejaan.":base[2];
  return ["British Council · "+l.toUpperCase()+" Listening",gtBC+"listening/"+l,drill];
 }
 if(skill==="Reading"&&/true|false|not given/i.test(t))return ["IELTS · Academic Reading sample",gtOfficial,"Untuk tiap pernyataan, kutip bukti: True = didukung, False = bertentangan, Not Given = informasi tidak cukup. Jangan menebak dari pengetahuan luar."];
 if(skill==="Reading"&&/inference|main|position|matching|heading/i.test(t))return ["British Council · B2 Reading",gtBC+"reading/b2","Ringkas fungsi tiap paragraf satu kalimat; bedakan klaim penulis, contoh, dan batasan. Cocokkan jawaban dengan bukti."];
 if(/task achievement|task response|coherence|lexical|pronunciation|fluency/i.test(t))return ["IELTS · rubrik resmi",gtRubric,/coherence/i.test(t)?"Susun outline 4 paragraf dan cek apakah tiap ide berkembang secara logis.":/lexical/i.test(t)?"Ganti 5 kata berulang dengan collocation yang tepat; jangan memaksakan kosakata sulit.":/pronunciation|fluency/i.test(t)?"Rekam jawaban dan minta feedback audio; tandai pengulangan atau bagian yang tidak jelas.":"Bandingkan respons dengan instruksi dan descriptor; revisi bagian yang belum menjawab pertanyaan."];
 return base;
}
const gtLink=(label,url)=>'<a class="secondary resource-link" href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+' ↗</a>';
function gtWeak(a){
 const m=new Map();
 for(const d of (Array.isArray(a?.details)?a.details:[])){
  if(!d||typeof d.correct!=="boolean")continue;
  const t=String(d.topic||"Topik belum tercatat"),x=m.get(t)||{topic:t,total:0,miss:0};
  x.total++; if(!d.correct)x.miss++;m.set(t,x);
 }
 return [...m.values()].filter(x=>x.miss).sort((a,b)=>b.miss-a.miss||b.miss/b.total-a.miss/a.total);
}
function gtNextSet(skill,topic,current,level){
 const levels=["Easy","Medium","Hard"],order=s=>Math.abs(levels.indexOf(s.level)-Math.max(0,levels.indexOf(level)));
 return BANK.filter(s=>s.id!==current&&s.skill===skill&&(!topic||s.questions?.some(q=>q.topic===topic))).sort((a,b)=>Number(!!latestSet(a.id))-Number(!!latestSet(b.id))||order(a)-order(b))[0];
}
function gtAdviceRow(skill,topic,level,heading,current){
 const [label,url,drill]=gtTopic(skill,topic,level);
 const next=gtNextSet(skill,topic,current,level)||gtNextSet(skill,null,current,level);
 return '<div class="gt-coach-item"><h3>'+esc(heading||topic)+'</h3><p>'+esc(drill)+'</p><div class="row">'+gtLink(label,url)+(next?action("Latihan terkait","pstart","secondary",next.id):"")+'</div></div>';
}
function gtWritingFlags(txt){
 const rules=[
  [/\bI am agree\b/gi,"I agree","Sentence structure","Agree adalah main verb."],
  [/\b(informations|advices|evidences)\b/gi,m=>({informations:"information",advices:"advice",evidences:"evidence"}[m.toLowerCase()]),"Articles & nouns","Dalam pemakaian akademik umum, noun ini biasanya uncountable."],
  [/\bdiscuss about\b/gi,"discuss","Verb patterns","Discuss umumnya langsung diikuti objek."],
  [/\bdepends of\b/gi,"depends on","Prepositions","Pola yang lazim adalah depend on."],
  [/\bpeople is\b/gi,"people are","Subject–verb agreement","People umumnya plural ketika merujuk pada orang-orang."],
  [/\bcan to\b/gi,"can + base verb","Verb patterns","Modal can langsung diikuti base verb."],
  [/\bmore better\b/gi,"better","Comparisons","Better sudah comparative."],
  [/\b(is|are|was|were) consist of\b/gi,m=>m.toLowerCase().startsWith("is")?"consists of":"consist(s) of (sesuaikan tense/subjek)","Verb patterns","Consist biasanya digunakan tanpa be."]
 ];
 return rules.flatMap(([re,correction,topic,why])=>[...String(txt||"").matchAll(re)].slice(0,2).map(m=>({original:m[0],correction:typeof correction==="function"?correction(m[0]):correction,topic,why}))).slice(0,5);
}
function gtResultPanel(a,s){
 let content="";
 if(a.total>0){
  const weak=gtWeak(a);
  if(weak.length)content=weak.slice(0,3).map(x=>gtAdviceRow(s.skill,x.topic,s.level,x.topic+" · "+x.miss+"/"+x.total+" salah",s.id)).join("");
  else if(a.details?.length)content='<p>Semua detail jawaban tersimpan benar. Coba set baru dengan tingkat kesulitan sama atau lebih tinggi untuk menguji konsistensi.</p>';
  else content='<p>Detail per topik belum tersedia pada percobaan lama ini. Skor asli tetap tersimpan; kerjakan set baru untuk diagnosis lebih spesifik.</p>';
 }else{
  if(s.skill==="Writing"){
   const flags=gtWritingFlags(a.text);
   if(s.minWords&&wordCount(a.text)<s.minWords)content+='<div class="note"><strong>Word count:</strong> '+wordCount(a.text)+'/'+s.minWords+' kata minimum. Tambahkan penjelasan atau perbandingan yang relevan, bukan filler.</div>';
   if(flags.length)content+='<p><strong>Pola grammar yang perlu dicek manual</strong> (deteksi aturan sederhana; bukan koreksi AI atau penilaian band):</p>'+flags.map(f=>'<div class="gt-coach-item"><p><strong>'+esc(f.original)+'</strong> → '+esc(f.correction)+' · '+esc(f.why)+'</p>'+gtAdviceRow("Grammar",f.topic,s.level,f.topic,s.id)+'</div>').join("");
   else content+='<p class="small muted">Tidak ada pola dari pemeriksaan terbatas yang terdeteksi. Ini tidak berarti esai bebas kesalahan.</p>';
  }
  const rated=Object.entries(a.rubric||{}).filter(([k,v])=>v!==""&&v!=null&&Number.isFinite(Number(v))).sort((a,b)=>Number(a[1])-Number(b[1]));
  if(rated.length)content+=gtAdviceRow(s.skill,rated[0][0],s.level,"Rubrik terendah tercatat: "+rated[0][0]+" ("+rated[0][1]+")",s.id);
  else content+='<p>Belum ada rubrik penilai; tidak bisa menyimpulkan band atau kelemahan keseluruhan'+(s.skill==="Speaking"?" (khususnya pronunciation tanpa audio)":"")+'.</p>'+gtAdviceRow(s.skill,"Feedback rubrik",s.level,"Langkah berikutnya: review dengan rubrik",s.id);
  content+='<div class="row">'+action("Salin untuk feedback","pcopy","secondary",a.id)+gtLink("Rubrik IELTS",gtRubric)+'</div>';
 }
 return '<div class="card section gt-coach"><h2>Personal study plan · setelah latihan</h2><p class="subtitle">Berdasarkan jawaban atau feedback yang tersimpan. Skor dan pembahasan asli tidak diubah.</p>'+content+'<p class="small muted">Pilih satu prioritas saja. Latihan 15–25 menit, review dan uji ulang dalam 2–3 hari. Mini-test bukan estimasi band.</p></div>';
}
function gtHistoryPanel(){
 const grouped=new Map();
 for(const a of recentAttempts()){
  const s=getSet(a.set);if(!s||!a.total)continue;
  for(const x of gtWeak(a)){const k=s.skill+"|"+x.topic;const prior=grouped.get(k)||{skill:s.skill,topic:x.topic,miss:0,sets:0,level:s.level};prior.miss+=x.miss;prior.sets++;grouped.set(k,prior)}
 }
 const top=[...grouped.values()].sort((a,b)=>b.sets-a.sets||b.miss-a.miss).slice(0,3);
 return '<div class="card section gt-coach"><h2>Prioritas belajar dari riwayat</h2><p class="subtitle">Diambil dari percobaan terbaru setiap paket. Lebih banyak paket salah = indikasi prioritas, bukan diagnosis band.</p>'+(top.length?top.map(x=>gtAdviceRow(x.skill,x.topic,x.level,x.skill+" · "+x.topic+" — "+x.miss+" salah pada "+x.sets+" paket")).join(""):'<p>Belum cukup data kesalahan objektif. Mulai Grammar Easy dan Listening Easy sesuai baseline B1/A2.</p>')+['Writing','Speaking'].map(skill=>{const a=latestRubric(skill);if(!a)return "";const r=Object.entries(a.rubric).filter(([k,v])=>v!==""&&v!=null&&Number.isFinite(Number(v))).sort((a,b)=>+a[1]-+b[1]);return r.length?gtAdviceRow(skill,r[0][0],getSet(a.set)?.level,skill+" · rubrik "+r[0][0]+" ("+r[0][1]+")",a.set):""}).join("")+'</div>';
}
// Weekly mock records are additive and kept under existing practice storage/backup.
const gtMocks=["IELTS Academic · official samples","British Council · Academic practice tests","Cambridge IELTS Academic · buku milik lo","IDP IELTS · practice tests","Lainnya"];
const gtFormats=["Sectional (1–2 skill)","Full Academic (4 skill)"];
let gtMockWeek=null;
function gtMockData(k){return P().weeklyMocks?.[k]||{}}
function gtMockDefault(k){return {date:shift(k,6),format:k<"2027-03-01"?gtFormats[0]:gtFormats[1],source:gtMocks[1],status:"Direncanakan",duration:"",set:"",l:"",r:"",w:"",s:"",notes:"",next:"",...gtMockData(k)}}
function gtMockPanel(){
 const k=gtMockWeek||week||monday(),v=gtMockDefault(k),done=v.status==="Selesai";
 const records=Object.entries(P().weeklyMocks||{}).sort(([a],[b])=>b.localeCompare(a)).slice(0,10);
 return '<div class="card section gt-coach"><div class="between"><div><h2>Mock test mingguan</h2><p class="subtitle">Satu checkpoint per minggu · jadwal fleksibel.</p></div>'+badge(done?"Selesai":"Belum selesai",done?"teal":"blue")+'</div><div class="row">'+action("‹ Minggu lalu","gt-mock-week","secondary",shift(k,-7))+'<strong>'+esc(range(k))+'</strong>'+action("Minggu depan ›","gt-mock-week","secondary",shift(k,7))+action("Minggu ini","gt-mock-week","link-button",monday())+'</div><div class="gt-coach-item"><h3>'+esc(v.format)+'</h3><p><strong>Jadwal:</strong> '+esc(v.date)+' · '+esc(v.status)+'</p><p><strong>Sumber:</strong> '+esc(v.source)+(v.set?" · "+esc(v.set):"")+'</p><p class="small muted">'+(v.format===gtFormats[0]?"45–90 menit termasuk review. Jan–Feb: rotasi Listening, Grammar/Writing dan Reading; jangan memaksakan full mock saat fondasi belum stabil.":"Siapkan sekitar 2 jam 45 menit untuk empat skill, tambah 30–60 menit review. Gunakan sebagai pengganti sebagian blok IELTS, bukan tambahan di luar 10–12 jam.")+'</p>'+action("Atur jadwal / catat hasil","gt-mock-edit","primary",k)+(done?'<p><strong>Hasil tercatat:</strong> L '+esc(v.l||"—")+' · R '+esc(v.r||"—")+' · W '+esc(v.w||"—")+' · S '+esc(v.s||"—")+'</p>':"")+(v.notes?'<p>'+esc(v.notes)+'</p>':"")+(v.next?'<p><strong>Next:</strong> '+esc(v.next)+'</p>':"")+'</div><h3>Sumber mock terpercaya</h3><div class="row">'+gtLink("British Council Academic",gtMockUrl)+gtLink("IELTS official samples",gtOfficial)+gtLink("IDP practice tests","https://ielts.idp.com/prepare/practice-test")+'</div><p class="small muted">Cambridge: gunakan buku Academic yang lo punya, satu test baru per minggu. Soal di bank Global Track original, bukan salinan buku. Hasil mock dicatat manual; Writing/Speaking perlu feedback penilai.</p></div><div class="card section"><h2>Riwayat mock</h2>'+(records.length?records.map(([key,x])=>'<div class="gt-coach-item"><div class="between"><strong>'+esc(range(key))+'</strong>'+badge(x.status||"Direncanakan",x.status==="Selesai"?"teal":"blue")+'</div><p>'+esc(x.date||"")+' · '+esc(x.source||"")+' '+esc(x.set||"")+'</p>'+action("Lihat / edit","gt-mock-week","secondary",key)+'</div>').join(""):'<p class="muted">Belum ada catatan. Rencanakan satu mock untuk minggu ini.</p>')+'</div>';
}
function gtMockEdit(k){const v=gtMockDefault(k);modal("Mock test · "+range(k),'<div class="form-grid">'+field("Tanggal","date",v.date,"","date")+selectField("Format","format",gtFormats,v.format)+selectField("Sumber","source",gtMocks,v.source,"span2")+field("Buku/Test/section","set",v.set,"Cambridge 18 Test 1 / Listening","text","span2")+selectField("Status","status",["Direncanakan","Selesai","Dijadwalkan ulang"],v.status)+field("Durasi aktual (menit)","duration",v.duration,"Mis. 60","number")+field("Listening (raw/40 atau band)","l",v.l,"Mis. 30/40")+field("Reading (raw/40 atau band)","r",v.r,"Mis. 32/40")+field("Writing (hasil penilai)","w",v.w,"Mis. 6.5 / tutor")+field("Speaking (hasil penilai)","s",v.s,"Mis. 7 / tutor")+textField("Catatan hasil & sumber skor","notes",v.notes,"Kesalahan, feedback, sumber penilaian","span2")+textField("Fokus berikutnya","next",v.next,"Pilih satu skill / topik","span2")+'<p class="small muted span2">Tidak menghitung band otomatis atau mengganti skor IELTS/riwayat sebelumnya. Catat jam aktual di jadwal seperti biasa.</p></div>',d=>{if(!d.date||d.date<k||d.date>shift(k,6)){toast("Pilih tanggal dalam minggu ini atau pindah ke minggu lain.");return false}if(d.duration&&(!Number.isFinite(+d.duration)||+d.duration<0)){toast("Durasi harus positif.");return false}P().weeklyMocks??={};P().weeklyMocks[k]=d;})}
const gtOldResult=practiceResult;
practiceResult=function(a){const html=gtOldResult(a),s=a&&getSet(a.set);return s?html+gtResultPanel(a,s):html};
const gtOldHistory=practiceHistory;
practiceHistory=function(){return gtOldHistory()+gtHistoryPanel()};
const gtOldAction=practiceAction;
practiceAction=function(a,id){
 if(a==="gt-mock-open"){gtMockWeek=week;practiceView="mock";go("practice");return true}
 if(a==="gt-mock-week"){gtMockWeek=id;practiceView="mock";render();return true}
 if(a==="gt-mock-edit"){gtMockEdit(id);return true}
 return gtOldAction(a,id);
};
const gtOldGuide=weeklyGuide;
weeklyGuide=function(){const v=gtMockDefault(week);return gtOldGuide()+'<div class="card section gt-coach"><div class="between"><div><h2>Checkpoint IELTS mingguan</h2><p class="subtitle">'+esc(v.date)+' · '+esc(v.format)+' · '+esc(v.status)+'</p></div>'+action("Buka mock mingguan","gt-mock-open","secondary")+'</div><p class="small muted">Gantikan sebagian waktu IELTS dengan mock dan review, bukan menambah beban.</p></div>'};
