const KEY='applytrack-applications-v1';
const seedRows=[["sierra","Sierra","Software Engineer, Agent (New Grad 2027)","Rejected","2026-12-18","Rejection received 18 Dec 2026; employer moved forward with other candidates."],["resonance","Resonance","Graduate Applied AI Engineer","Under Review","2026-12-14","Application submitted; receipt confirmed by Resonance Hiring Team on 14 Dec 2026."],["rolls-royce","Rolls-Royce","Intern – Software Testing & Diagnostics (2027)","Under Review","2026-12-04","Receipt confirmed by Rolls-Royce Asia Pacific Recruitment; screening in progress."],["imc","IMC Trading","Graduate Software Engineer (2027)","Rejected","2026-12-03","Application rejected on 4 Dec 2026 after initial review."],["seb","SEB","Tech Trainee Programme 2027–28 – Junior Cloud Platform Engineer (Stockholm)","Rejected","2026-12-06","Rejection received 21 Dec 2026; SEB declined this application after review."],["cambridge-consultants","Cambridge Consultants","Graduate AI Engineer (2027 start)","Under Review","2026-12-14","Application submitted; receipt confirmed by Cambridge Consultants on 14 Dec 2026."],["intuit","Intuit","Graduate Software Engineer 1","Under Review","2026-12-08","Application received; talent acquisition review pending."],["brainlab","Brainlab","Quality Assurance Engineer","Rejected","2026-12-02","Passed to department on 2 Dec; rejection received 7 Dec 2026."],["revolut-java","Revolut","Graduate Programme 2027 – Software Engineer (Java)","Under Review","2026-12-04","Application confirmation received."],["revolut-android","Revolut","Graduate Programme 2027 – Software Engineer (Android)","Under Review","2026-12-03","Application confirmation received."],["revolut-ios","Revolut","Internship Programme 2027 – Software Engineer (iOS)","Under Review","2026-12-01","Application confirmation received."],["arista","Arista Networks","Software Engineer Graduate 2026/2027","Rejected","2026-12-18","Rejection received 18 Dec 2026 after application review."],["palantir","Palantir","Software Engineer, New Grad","Under Review","2026-12-10","Application received; team reviewing."],["infomedics","Infomedics","Junior Software Engineer","Rejected","2026-12-11","Rejected: employer requires candidates to reside in the Netherlands; applicant is currently based in India."],["odoo","Odoo","Software Developer","Rejected","2026-12-10","Rejected after shortlisting; recruiter noted strong competition and recommended a concise, role-tailored one-page CV."],["hackerrank","HackerRank","Software Development Engineer Intern","Rejected","2026-12-06","Application receipt received; rejection received 6 Dec 2026."],["snowflake","Snowflake","Software Engineer Intern – Berlin (2027)","Rejected","2026-12-11","Rejected after review of HackerRank score and background/skillset."],["drw","DRW","Role not stated in confirmation email","Rejected","2026-12-12","Software Engineer (Commodities Data Engineering) rejected after application review; company advised reapplying in the next campus recruiting cycle in 2027 if eligibility requirements are met."],["scalable","Scalable Capital","Junior Kotlin / Java Software Engineer – Clearing & Settlement","Rejected","2026-12-03","Rejection received 3 Dec 2026."],["jane-street","Jane Street","Role not stated in confirmation email","Rejected","2026-12-11","Rejected: recruiting team said it could not find a match for current skills and credentials."],["stripe","Stripe","Software Engineer, New Grad","Under Review","2026-12-06","Application received by University Recruiting."],["databricks","Databricks","Software Engineer – New Grad (2027 Start), London","Under Review","2026-12-05","Application received; awaiting review."],["gemini","Gemini","Software Engineering Intern – Winter 2027","Under Review","2026-12-01","Application received; awaiting review."],["marshall-wace","Marshall Wace","Role not stated in confirmation email","Rejected","2026-12-12","Software/Infrastructure Graduate – 2027 (Hong Kong) rejected after team review; feedback cited other candidates as a closer match based on prior experience."],["susquehanna","Susquehanna International Group","Site Reliability Engineer Graduate: 2027 / Graduate and Intern Programmes","Assessment","2026-12-11","CodeSignal assessment completed 12 Dec 2026; report to employer pending. No employer outcome found in latest Gmail review."],["bosch","Bosch","Internship – Software Development & Data Analysis","Under Review","2026-11-30","Application receipt confirmed; application review pending."],["sentry","Sentry","Software Engineer, Intern – Summer 2027","Under Review","2026-11-29","Application received; under review."],["g-p","G-P","Software Engineering Intern – 6-Month Placement (Jan–Jun 2027)","Under Review","2026-11-29","Application received; awaiting review."],["redbull","Red Bull Media House","Internship – AI Product","Rejected","2026-11-29","Application received 29 Nov; rejection received 4 Dec 2026."],["natixis","Natixis","Trainee Programme 2027 – Season 1 (Portugal)","Not Eligible","2026-11-29","Feedback on 1 Dec said eligibility requirements were not met, including work-authorisation/timing criteria."],["cloudflare","Cloudflare","Software Engineer Intern (2027) – London","Rejected","2026-11-29","Rejection received 1 Dec 2026."],["freiheit","freiheit.com","Role not stated in confirmation email","Under Review","2026-12-03","Application receipt confirmed; role title needs matching against the original application."],["zalando","Zalando","Algorithmic Software Engineer – Junior/Mid-Level","Under Review","2026-12-02","Application received; awaiting review."],["hennge","HENNGE","Global Internship Programme","Rejected","2026-11-22","Coding challenge and documents reviewed; rejection received 2 Dec 2026."],["quantco-fullstack","QuantCo","Full-Stack Engineer","Under Review","2026-11-24","Application history indicates submission; confirmation email is generic and does not name the role."],["quantco-software","QuantCo","Software Engineer","Under Review","2026-11-24","Application history indicates submission; confirmation email is generic and does not name the role."],["quantco-ai","QuantCo","AI Engineer","Under Review","2026-11-24","Application history indicates submission; confirmation email is generic and does not name the role."],["arm","Arm","Graduate GPU Software Applications Engineer (Job ID 2026-19572)","Under Review","2026-12-04","Application received; currently under review."],["thales","Thales","Software Intern (R0347867)","Under Review","2026-11-14","Application received 14 Nov. On 26 Dec, Thales said no final decision had been made but it had likely progressed with another candidate; keep Under Review pending an explicit final outcome."],["mongodb","MongoDB","Software Engineer Intern – Dublin (6-Month Internship, 2027)","Rejected","2026-11-23","Rejection received 23 Nov 2026."],["porsche","Porsche Engineering","Intern – Digitalisation & Information Systems","Rejected","2026-11-19","Application received 19 Nov; rejection received 24 Nov 2026."],["sap","SAP","SAP Labs iXp Intern – Software Developer (REF3698U)","Under Review","2026-11-20","Application received; no final outcome found in the reviewed mail."],["honeywell","Honeywell","Intern – Bachelors Software Engineering (161639)","Closed","2026-11-30","Receipt confirmed; subsequent application opportunity was reported unavailable."],["nvidia","NVIDIA","Software Engineering Intern (JR2029967)","Rejected","2026-11-29","Application received 29 Nov; rejection reported 4 Dec 2026."],["analog-devices","Analog Devices","FY27 Software Engineering Graduate Opportunities (Ireland)","Applied","2026-12-10","Application submitted 10 Dec 2026; confirmation received."],["microsoft","Microsoft","Software Engineering, CoreAI (Job 200070000)","Under Review","2026-12-08","Application completed 8 Dec 2026; role title needs matching against the original application."],["nasdaq","Nasdaq","2027 Software Development Intern – Bengaluru","Applied","2026-12-01","User-reported submission on 1 Dec 2026; no status email located in this review."],
["stryker","Stryker","Role not specified – application closed","Closed","2026-11-20","Stryker confirmed the application was closed and could not be reopened."],["bmw","BMW Group","Intern Agentic AI and Industrial Foundation Models (f/m/x) – 199541","Rejected","2026-12-18","Rejection received 18 Dec 2026; BMW said other applicants were a closer match."],["dynatrace","Dynatrace","Role not specified in available application history","Applied","2026-11-20","Previously reported as submitted; no current status established in this email review."],["sap-other","SAP","Other SAP application (role not specified)","Applied","2026-11-20","Previously reported as applied; kept separate from the confirmed SAP Labs iXp role pending reconciliation."]];
seedRows.push(
["indeed-se-front","Indeed – employer not shown","Software Engineer Intern – Front End (6 Sep 2026)","Under Review","2026-09-06","Indeed confirmed submission; employer name is not included in the receipt."],
["optimspace-fe","Optimspace","Front-End Developer Intern","Under Review","2026-09-06","Application confirmation received via Recooty."],
["optimspace-web","Optimspace","Web Developer Intern","Under Review","2026-08-31","Application confirmation received via Recooty and matching Indeed receipt; counted once."],
["primenumbers","Primenumbers Technologies","Data Quality – Intern","Under Review","2026-08-30","Application confirmation received via Recooty and matching Indeed receipt; counted once."],
["cognologix","Cognologix","Intern (role title not specified)","Under Review","2026-10-03","Application/profile received; role title was not included in the email."],
["amex","American Express","Software Engineer III (26015346)","Under Review","2026-10-26","Application receipt confirmed. Seniority/experience fit not independently verified."],
["soranova","Soranova Technologies Pvt. Ltd.","Software Developer – Fresher","Under Review","2026-09-16","Application confirmation received via Recooty and matching Indeed receipt; counted once."],
["rubrik","Rubrik","Role not stated in confirmation email","Under Review","2026-11-09","Application received; exact job title not present in confirmation email."],
["rockstar","Rockstar Games","Associate QA Tester – Game Functionality","Under Review","2026-04-05","Application receipt confirmed; no outcome found in the reviewed email."],
["wayfair","Wayfair","Software Engineer Intern","Rejected","2026-10-19","Rejection email received 19 Oct 2026."],
["elip","Elip","Software Development Engineer Intern","Under Review","2026-11-17","Application sent to hiring team; no final outcome found."],
["tradelab","Tradelab","Front-End Developer","Under Review","2026-09-10","Application confirmation received via Keka and matching Indeed receipt; counted once."],
["spyne","SPYNE","SDE Intern","Under Review","2026-09-03","Application confirmation received via Keka and matching Indeed receipt; counted once."],
["clickpost","Clickpost","Software Engineer – Intern","Under Review","2026-09-07","Application confirmation received via Keka and matching Indeed receipt; counted once."],
["k12hunar","K12 Hunar","Full-Stack Developer Intern","Under Review","2026-10-04","Application 119-K12-7659 submitted."],
["gokwik","GoKwik Commerce Solutions Pvt. Ltd.","Intern – Software Development","Under Review","2026-11-14","Application confirmation received via Keka."],
["donatekart-video","Donatekart","Video Editor","Rejected","2026-03-09","Application received 8 Mar; rejection/status update received 9 Mar 2026."],
["nova-benefits","Nova Benefits","SDE Intern","Under Review","2026-09-06","Application receipt confirmed."],
["pearson","Pearson","Associate, Software Engineer – Intern (25450)","Under Review","2026-09-03","Application receipt confirmed; no final outcome found."],
["prophandy","PROPHANDY TECHNOLOGY","Data Analysis Intern","Under Review","2026-10-27","Application confirmation received via Keka and matching Indeed receipt; counted once."],
["acron","Acron Aviation","Software Engineer Intern – India Site","Under Review","2026-11-06","Application received; no final outcome found."],
["google-phd","Google","Software Engineering PhD Intern – Summer 2027","Rejected","2026-11-02","Rejection received 2 Nov 2026."],
["ibm","IBM","Internship – Software Developer (f/m/x), 135502","Rejected","2026-11-20","Rejection received 20 Nov 2026."],
["intelleq","IntelleQ Academy","Data Analytics Internship","Rejected","2026-11-30","Application submitted 31 Oct; assessment invite 29 Nov; rejection received 30 Nov 2026."],
["deloitte","Deloitte","Full Stack Developer – Bengaluru","Rejected","2026-12-06","LinkedIn confirmed application sent 6 Dec; rejection notification received 9 Dec 2026."],
["potionlabs","Potionlabs AI Technologies Pvt. Ltd.","AI Engineer Intern","Rejected","2026-11-13","Rejection received 13 Nov 2026."],
["zetheta","Zetheta Algorithms Pvt. Ltd.","Full Stack Engineer","Rejected","2026-10-05","LinkedIn application rejection notification received 5 Oct 2026."],
["mobileum","Mobileum","Information Technology Intern","Rejected","2026-10-22","LinkedIn application rejection notification received 22 Oct 2026."],
["99digital","99Digital","Web Developer & AI Automation Intern","Rejected","2026-10-07","LinkedIn application rejection notification received 7 Oct 2026."],
["glassmate","GlassMate Media","Junior Video Editor – Full Time (Pune)","Rejected","2026-03-04","LinkedIn application rejection notification received 4 Mar 2026."],
["wonderla","Wonderla Holidays Ltd.","Junior Video Editor","Rejected","2026-03-15","LinkedIn application rejection notification received 15 Mar 2026."],
["mecn tec","MECNTEC","Video Editor","Rejected","2026-03-02","LinkedIn application rejection notification received 2 Mar 2026."],
["sixsense","SixSense","Frontend Developer Intern","Under Review","2026-11-14","Recruiter confirmed application receipt."],
["remote-programmer","Remote Programmer Pvt. Ltd.","Web Application Development Intern","Under Review","2026-11-08","Application receipt acknowledged; role matched to related application email."],
["freighttiger","Freight Tiger","Intern (Engineering)","Under Review","2026-09-11","Application submitted; exact role description not specified."],
["developers-arena","The Developers Arena","Web Development Internship","Under Review","2026-07-24","Application submitted through Unstop."],
["mckinley-rice","McKinley & Rice","Technical Internship","Under Review","2026-07-25","Application submitted through Unstop."],
["caspian","Caspian","Software Engineering Internship","Under Review","2026-07-25","Application submitted through Unstop."],
["codeatrix-business","Codeatrix","Business Analytics Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["webboost","Webboost Solutions","Data Analyst Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["research-engine","Research Engine","Data Analyst Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["cornixe","Cornixe Edutech Pvt. Ltd.","Data Analyst Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["zenotalent-ds","Zenotalent","Data Science Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["aalteon","Aalteon","Data Analyst Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["codeatrix-da","Codeatrix","Data Analyst Internship","Under Review","2026-10-31","Separate Data Analyst Internship application submitted through Unstop."],
["sclaria","Sclaria","Data Analyst Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["vortizo","Vortizo AI","Data Analytics Internship","Under Review","2026-10-31","Application submitted through Unstop."],
["zenotalent-da","Zenotalent","Data Analytics Internship","Under Review","2026-10-31","Separate Data Analytics Internship application submitted through Unstop."],
["indeed-fullstack-1027","Indeed – employer not shown","Full Stack Developer Intern (27 Oct 2026)","Under Review","2026-10-27","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-fullstacktrainee","Indeed – employer not shown","Full Stack Developer Trainee – Student Opportunity","Under Review","2026-09-15","Indeed confirmed submission; employer name is not included in the receipt."],
["genpact","Genpact","Global Internships (referral listing)","Under Review","2026-09-12","Indeed confirmed submission; exact internship track not included in receipt."],
["indeed-fullstack-react","Indeed – employer not shown","Full Stack Intern – React/Next.js","Under Review","2026-09-06","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-se-intern","Indeed – employer not shown","Software Engineer Intern (20 Sep 2026)","Under Review","2026-09-20","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-appdev","Indeed – employer not shown","App Development Intern","Under Review","2026-10-27","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-se","Indeed – employer not shown","Software Engineer (27 Oct 2026)","Under Review","2026-10-27","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-jrse","Indeed – employer not shown","Junior Software Engineer Intern","Under Review","2026-09-25","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-swe","Indeed – employer not shown","Software Engineering Intern","Under Review","2026-09-22","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-front-end","Indeed – employer not shown","Front-End Developer (10 Sep 2026)","Under Review","2026-09-10","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-software-intern","Indeed – employer not shown","Software Intern","Under Review","2026-09-10","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-se-backend","Indeed – employer not shown","Software Engineer Intern – Back End","Under Review","2026-09-06","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-webdev","Indeed – employer not shown","Web Developer Intern (6 Sep 2026)","Under Review","2026-09-06","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-front-end-2","Indeed – employer not shown","Front End Developer Intern (2 Sep 2026)","Under Review","2026-09-02","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-fullstack-2","Indeed – employer not shown","Full Stack Developer Intern (2 Sep 2026)","Under Review","2026-09-02","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-front-end-aug31","Indeed – employer not shown","Front End Developer (31 Aug 2026)","Under Review","2026-08-31","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-reactvoice","Indeed – employer not shown","Software Developer Intern – React / Voice AI Core","Under Review","2026-08-31","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-uiux","Indeed – employer not shown","UI/UX Intern","Under Review","2026-08-31","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-sde","Indeed – employer not shown","SDE Intern / SDE 1 – Full Stack Web Development","Under Review","2026-08-31","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-uiuxdesigner","Indeed – employer not shown","UI/UX Designer – Internship / Fresher","Under Review","2026-08-31","Indeed confirmed submission; employer name is not included in the receipt."],
["indeed-front-end-swe","Indeed – employer not shown","Front End Software Engineering Intern","Under Review","2026-08-30","Indeed confirmed submission; employer name is not included in the receipt."]
);
seedRows.push(
["ha idrix","Haidrix Technologies","AI & Software Engineering Intern","Under Review","2026-11-06","LinkedIn confirmed application sent to employer; no outcome found."],
["webenoid","Webenoid Inc","Software Development Internship","Under Review","2026-10-27","LinkedIn confirmed application sent to employer; no outcome found."],
["rmz","RMZ","Associate – Land Acquisition","Under Review","2026-10-02","LinkedIn confirmed application sent; non-software role."],
["binated","Binated","Full Stack Developer","Under Review","2026-11-06","LinkedIn confirmed application sent to employer; no outcome found."],
["ivoyant","iVoyant","Internship Hiring – Multiple Domains","Under Review","2026-10-19","LinkedIn confirmed application sent; specific track not stated."],
["joveo","Joveo","Frontend Developer","Under Review","2026-10-04","LinkedIn confirmed application sent to employer; no outcome found."],
["greedygame1","GreedyGame","Fullstack Developer – Intern (posting 4472153913)","Under Review","2026-10-04","LinkedIn confirmed application; separate posting from the other GreedyGame internship."],
["greedygame2","GreedyGame","Fullstack Developer – Internship (posting 4473724223)","Under Review","2026-10-03","LinkedIn confirmed application; separate posting from the other GreedyGame internship."],
["drdesign","DR. DESIGN PVT. LTD.","IT Intern","Under Review","2026-10-04","LinkedIn confirmed application sent to employer; no outcome found."],
["townmanor","Townmanor Technologies P-Ltd","Software Engineer Intern","Under Review","2026-10-04","LinkedIn confirmed application sent to employer; no outcome found."],
["oswar","OSWAR teck","Software & AI Engineering Intern","Under Review","2026-10-04","LinkedIn confirmed application; later application-view notification received."],
["nirmata","Nirmata","Software Engineering Intern – AI & Security","Under Review","2026-09-30","LinkedIn confirmed application sent to employer; no outcome found."],
["repowise","Repowise","SDE Intern (Founding Team) – AI x Developer Tools","Under Review","2026-09-30","LinkedIn confirmed application sent to employer; no outcome found."],
["humanemotion","Human and Emotion Learning","Cloud Internship (2/3/4/6 months)","Under Review","2026-09-28","LinkedIn confirmed application; later application-view notification received."],
["codemonk","Codemonk","Software Engineering Intern – Frontend (React.js)","Under Review","2026-09-27","LinkedIn confirmed application sent to employer; no outcome found."],
["vivre","Vivre Panels","UI-UX Designer Intern","Under Review","2026-09-27","LinkedIn confirmed application; later application-view notification received."],
["linde","Linde","Artificial Intelligence Intern","Under Review","2026-09-27","LinkedIn confirmed application sent to employer; no outcome found."],
["venxr","Venxr","FullStack Developer Intern","Under Review","2026-09-27","LinkedIn confirmed application sent to employer; no outcome found."],
["codexaon","Codexaon","Web Development Intern","Under Review","2026-09-26","LinkedIn confirmed application sent to employer; no outcome found."],
["flam","Flam","Software Engineering Intern","Under Review","2026-09-22","LinkedIn confirmed application sent to employer; no outcome found."],
["weekday","Weekday (YC W21)","Software Engineer Intern","Under Review","2026-09-09","LinkedIn confirmed application sent to employer; no outcome found."],
["crossinghurdles","Crossing Hurdles","Video Editor – Remote","Under Review","2026-03-16","LinkedIn confirmed application sent; non-software role."],
["tholons","Tholons Inc.","Social Media Content Creator","Under Review","2026-03-01","LinkedIn confirmed application; later application-view notification received."]
);
seedRows.push(
["sapphireiq","Sapphire IQ","Business Analytics Internship","Shortlisted","2026-11-30","Repeated shortlist and orientation invitations for the same internship; counted once. No final selection or joining confirmation found."],
["labmentix","Labmentix","Internship Program (domain not specified)","Shortlisted","2026-11-04","Invited to internship orientation; stipend up to ₹15,000 subject to performance was stated. Final selection not confirmed."]
);
seedRows.push(
["indeed-dataanalysis","Indeed – employer not shown","Data Analysis Intern","Under Review","2026-10-27","Indeed submission confirmation; employer name is not included in the receipt."],
["indeed-fullstack-sep6","Indeed – employer not shown","Full Stack Developer Intern (6 Sep 2026)","Under Review","2026-09-06","Indeed submission confirmation; employer name is not included in the receipt."],
["indeed-webdev-aug31","Indeed – employer not shown","Web Developer Intern (31 Aug 2026)","Under Review","2026-08-31","Indeed submission confirmation; employer name is not included in the receipt."],
["indeed-frontend-aug31","Indeed – employer not shown","Front End Developer (31 Aug 2026)","Under Review","2026-08-31","Indeed submission confirmation; employer name is not included in the receipt."],
["indeed-fullstack-aug31","Indeed – employer not shown","Full Stack Developer Intern (31 Aug 2026)","Under Review","2026-08-31","Indeed submission confirmation; employer name is not included in the receipt."],
["indeed-fullstack-1027-2","Indeed – employer not shown","Full Stack Developer Intern (27 Oct 2026 – second receipt)","Under Review","2026-10-27","Second separate Indeed submission receipt for this title on the same date."]
);
seedRows.push(
["callabri","Callabri","Software Developer Trainee","Applied","2026-12-17","Submitted 17 Dec 2026. Application tracking code: 719C645F39."],
["dataclap","DATACLAP DIGITAL","AI Engineering Intern – AI Agents and Computer Vision","Applied","2026-12-17","User-confirmed application submitted 17 Dec 2026."],
["alehar","Alehar","AI & Software Engineering Intern","Applied","2026-12-17","User-reported application submitted 17 Dec 2026."],
["goaly","Goaly","Applied AI Engineer – Early Career","Applied","2026-12-16","User-confirmed application submitted 16 Dec 2026; posting stated visa sponsorship, not guaranteed."],
["insiderone-ai","InsiderOne AI","AI / Python Engineering Internship (exact track unconfirmed)","Assessment","2026-12-18","Reminder received 18 Dec: complete seven skill-verification tasks (Prompt design, Git, SQL, FastAPI, TypeScript, REST APIs, API integration) by 19 Dec 2026."]
);
seedRows.push(
["bmw-202156","BMW Group","Intern AI-Based Context Engineering and Intelligent Mobility (f/m/x) – 202156","Under Review","2026-12-17","Application receipt confirmed by BMW Group Recruiting on 17 Dec 2026; separate from BMW role 199541, which was rejected."],
["akira-advisors","AKIRA Advisors LLP","Software Engineer – Python, AWS & Applied AI (2–3 years)","Rejected","2026-12-18","LinkedIn rejection notification received 21 Dec 2026; role required 2–3 years' experience."],
["cast","CAST","Role not stated in LinkedIn confirmation","Applied","2026-12-17","LinkedIn confirmed application sent on 17 Dec 2026; exact role title not present in the email."],
["tecnod8","Tecnod8.AI","Role not stated in LinkedIn confirmation","Applied","2026-12-16","LinkedIn confirmed application sent on 16 Dec 2026; exact role title not present in the email."],
["adhoc-softwares","Adhoc Softwares","Python Full Stack Developer – Fresher","Applied","2026-12-17","Application email sent to the hiring team on 17 Dec 2026; employer receipt not confirmed."],
["techneutron","TechNeutron","Python & AI/LLM Developer Intern","Applied","2026-12-17","Application email sent to the hiring team on 17 Dec 2026; employer receipt not confirmed."],
["fueint","FUEiNT","Trainee Developer","Applied","2026-12-17","Application email sent to the hiring team on 17 Dec 2026; employer receipt not confirmed."],
["livingai","LivingAI Solutions","Applied AI Intern","Applied","2026-12-16","Application email sent to the hiring team on 16 Dec 2026; employer receipt not confirmed."],
["wayam-ai","Wayam AI","AI Engineering Intern","Applied","2026-12-16","Application email sent to the hiring team on 16 Dec 2026; employer receipt not confirmed."],
["convin-ai","Convin.AI","Backend Intern","Under Review","2026-12-16","Convin.AI confirmed application receipt on 16 Dec 2026."],
["sdtc-digital","SDTC Digital","Intern","Under Review","2026-12-16","SDTC Digital confirmed application receipt on 16 Dec 2026."],
["generation-ai","Generation AI","Full-stack Developer Intern","Under Review","2026-12-16","Generation AI confirmed application receipt on 16 Dec 2026."],
["isomorph-ai","Isomorph AI","Software Engineering Intern","Under Review","2026-12-16","Wellfound confirmed application submission on 16 Dec 2026."]
);
seedRows.push(["curriculum-associates","Curriculum Associates","Software Engineer Intern (JR05884-1)","Applied","2026-12-19","User-confirmed application submission on 19 Dec 2026; employer confirmation/status email not yet established."]);
seedRows.push(
["trafigura-fde-india","Trafigura","Associate Forward Deployed Engineer – India","Rejected","2026-12-22","Rejection received 23 Dec 2026; employer will not progress this application."],
["stripe-swe-intern-us","Stripe","Software Engineer, Intern – US offices","Rejected","2026-12-22","Rejection received 23 Dec 2026; Stripe is filling its US intern class."],
["phoenix-paspl","Phoenix Advanced Softwares Pvt Ltd","Software Developer – Online Assessment (PASPL-SW)","Assessment","2026-12-24","Assessment link supplied 23 Dec 2026; no fee; three attempts available through 31 Dec 2026. Completion not confirmed."],
["oracle-coreinfra-354715","Oracle","Core Infrastructure Engineer 2 (354715)","Under Review","2026-12-23","Application receipt received 23 Dec 2026; exact location and sponsorship not verified."],
["webai-jrdev","webAI","Jr Software Developer","Rejected","2026-12-23","Rejection received 24 Dec 2026; employer moved forward with another candidate."],
["dfx5-aws-entry","DFX5","AWS Developer – Entry Level","Under Review","2026-12-22","Application receipt received 22 Dec 2026; Toronto location was previously indicated, but role-specific sponsorship is unconfirmed."]
);
seedRows.push(["prabodh","Prabodh","Full-stack Developer Intern","Under Review","2026-12-25","Application receipt received from Prabodh on 25 Dec 2026; Pune, India. Internship, not an overseas full-time role."]);
const seedApps=seedRows.map(([key,company,role,stage,emailDate,notes])=>({id:'mail-'+key,company,role,stage,emailDate,notes,emailSynced:true}));
let apps=[];try{const parsed=JSON.parse(localStorage.getItem(KEY)||'[]');apps=Array.isArray(parsed)?parsed:[]}catch{apps=[]}
const $=s=>document.querySelector(s),modal=$('#modal'),form=$('#appForm');let editing=null;
function syncEmailRecords(){for(const incoming of seedApps){const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();const found=apps.find(a=>norm(a.company)===norm(incoming.company)&&norm(a.role)===norm(incoming.role));if(!found){apps.push(incoming);continue}const previousDate=String(found.lastEmailDate||found.emailDate||'');if(!found.manualEdited&&String(incoming.emailDate||'')>=previousDate){found.stage=incoming.stage;found.emailDate=incoming.emailDate;found.lastEmailDate=incoming.emailDate;found.emailSynced=true;found.notes=[found.notes,incoming.notes].filter(Boolean).filter((v,i,a)=>a.indexOf(v)===i).join(' · ')}}}
function save(){localStorage.setItem(KEY,JSON.stringify(apps));render()}
function render(){const q=$('#search').value.toLowerCase(),f=$('#filter').value;const shown=apps.filter(a=>(f==='All'?a.stage!=='Rejected':f==='Rejected'?false:a.stage===f)&&[a.company,a.role,a.notes].join(' ').toLowerCase().includes(q));const rejected=apps.filter(a=>a.stage==='Rejected'&&[a.company,a.role,a.notes].join(' ').toLowerCase().includes(q));$('#total').textContent=apps.length;$('#progress').textContent=apps.filter(a=>['Applied','Under Review','Assessment','Interview','Shortlisted'].includes(a.stage)).length;$('#interviews').textContent=apps.filter(a=>a.stage==='Interview').length;$('#offers').textContent=apps.filter(a=>a.stage==='Offer').length;$('#rejectedCount').textContent=apps.filter(a=>a.stage==='Rejected').length;$('#list').innerHTML=shown.length?shown.map(a=>'<article class="item"><div><h3>'+esc(a.role)+' · '+esc(a.company)+'</h3><p>'+ (a.emailDate?'Applied: '+esc(a.emailDate)+' · ':'') +(a.followup?'Follow up: '+esc(a.followup)+' · ':'')+esc(a.notes||'No notes')+'</p>'+(a.url?'<a target="_blank" rel="noreferrer" href="'+safeUrl(a.url)+'">View job ↗</a>':'')+'</div><div class="actions"><span class="tag">'+esc(a.stage)+'</span><button data-edit="'+esc(a.id)+'">Edit</button><button data-delete="'+esc(a.id)+'">Delete</button></div></article>').join('') :' <div class="empty">No applications match this view.</div>';$('#rejectedList').innerHTML=rejected.length?rejected.map(a=>'<article class="item"><div><h3>'+esc(a.role)+' · '+esc(a.company)+'</h3><p>'+(a.emailDate?'Applied: '+esc(a.emailDate)+' · ':'')+esc(a.notes||'Rejection confirmed')+'</p></div><div class="actions"><span class="tag rejected-tag">Rejected</span><button data-edit="'+esc(a.id)+'">Edit</button></div></article>').join(''):'<div class="empty">No rejected applications recorded.</div>'}
function esc(s=''){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function safeUrl(s=''){try{const u=new URL(s);return ['http:','https:'].includes(u.protocol)?esc(u.href):'#'}catch{return '#'}}
$('#addBtn').onclick=()=>{editing=null;form.reset();$('#formTitle').textContent='Add application';modal.showModal()};
$('#close').onclick=()=>modal.close();
form.onsubmit=e=>{e.preventDefault();const d=Object.fromEntries(new FormData(form));if(editing){apps=apps.map(a=>a.id===editing?{...a,...d,manualEdited:true}:a)}else apps.unshift({id:crypto.randomUUID(),...d});save();modal.close()};
const handleListClick=e=>{const del=e.target.dataset.delete,edit=e.target.dataset.edit;if(del){apps=apps.filter(a=>a.id!==del);save()}if(edit){const a=apps.find(a=>a.id===edit);editing=edit;Object.keys(a).forEach(k=>{if(form.elements[k])form.elements[k].value=a[k]});$('#formTitle').textContent='Edit application';modal.showModal()}};$('#list').onclick=handleListClick;$('#rejectedList').onclick=handleListClick;
$('#search').oninput=render;$('#filter').onchange=render;
const GMAIL_API='https://applytrack-gmail-sync.onrender.com';
const gmailStatus=$('#gmailStatus'),gmailConnect=$('#gmailConnect'),gmailSync=$('#gmailSync'),gmailApiKey=$('#gmailApiKey'),gmailSaveKey=$('#gmailSaveKey');
const API_KEY_STORAGE='applytrack-gmail-api-key-v1';
gmailApiKey.value=localStorage.getItem(API_KEY_STORAGE)||'';
function apiHeaders(){return {'X-ApplyTrack-Key':localStorage.getItem(API_KEY_STORAGE)||''}}
const stageRank={'Applied':1,'Under Review':2,'Assessment':3,'Shortlisted':4,'Interview':5,'Offer':6,'Rejected':7,'Not Eligible':7,'Closed':7};
function normText(v){return String(v||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()}
async function refreshGmailStatus(){
 try{const r=await fetch(GMAIL_API+'/api/status',{headers:apiHeaders()});if(!r.ok)throw Error('API unavailable');const d=await r.json();gmailStatus.textContent=d.connected?'Connected: '+d.account+' · '+d.events+' detected emails'+(d.last_sync?' · Last sync '+new Date(d.last_sync).toLocaleString():''):'Not connected. Connect your Gmail account to enable automatic detection.';gmailConnect.textContent=d.connected?'Gmail connected':'Connect Gmail';gmailConnect.dataset.connected=String(d.connected)}
 catch{gmailStatus.textContent='Enter the private sync key and finish backend setup to enable Gmail sync.'}
}
async function importGmailEvents(){
 const r=await fetch(GMAIL_API+'/api/events',{headers:apiHeaders()});if(!r.ok)return 0;const events=await r.json();let changed=0;
 for(const ev of events){
  const hay=normText((ev.subject||'')+' '+(ev.snippet||'')+' '+(ev.company||'')+' '+(ev.role||''));
  if(!hay)continue;
  const matches=apps.filter(a=>{
   const company=normText(a.company),role=normText(a.role);
   if(!company||company.length<3||!hay.includes(company))return false;
   if(role&&role!=='role not stated in confirmation email'&&!hay.includes(role))return false;
   return true;
  });
  if(matches.length!==1)continue;
  const a=matches[0],eventDate=String(ev.email_date||'');
  if(eventDate&&a.lastEmailDate&&eventDate<String(a.lastEmailDate))continue;
  if((stageRank[ev.stage]||0)<(stageRank[a.stage]||0)&&a.stage!=='Applied'&&a.stage!=='Under Review')continue;
  if(a.stage!==ev.stage){a.stage=ev.stage;a.lastEmailDate=eventDate||a.lastEmailDate;a.emailSynced=true;a.notes=[a.notes,'Gmail update: '+(ev.subject||ev.stage)+' ('+eventDate+')'].filter(Boolean).join(' · ');changed++}
 }
 if(changed)save();
 return changed;
}
async function runGmailSync(){
 gmailSync.disabled=true;gmailSync.textContent='Syncing…';
 try{const r=await fetch(GMAIL_API+'/api/sync',{method:'POST',headers:apiHeaders()});const d=await r.json();if(!r.ok||!d.ok)throw Error(d.error||'Sync failed');const n=await importGmailEvents();gmailStatus.textContent='Sync complete · '+d.checked+' emails checked · '+d.new_events+' new events · '+n+' application records updated.';await refreshGmailStatus()}
 catch(e){gmailStatus.textContent='Sync unavailable: '+e.message}
 finally{gmailSync.disabled=false;gmailSync.textContent='Sync now'}
}
gmailSaveKey.onclick=()=>{const v=gmailApiKey.value.trim();if(v){localStorage.setItem(API_KEY_STORAGE,v);gmailStatus.textContent='Private sync key saved in this browser.';refreshGmailStatus()}else{localStorage.removeItem(API_KEY_STORAGE);gmailStatus.textContent='Private sync key cleared.'}};
gmailConnect.onclick=()=>{if(!localStorage.getItem(API_KEY_STORAGE)){gmailStatus.textContent='Enter and save the private sync key before connecting Gmail.';return}window.location.href=GMAIL_API+'/auth/google'};
gmailSync.onclick=runGmailSync;

syncEmailRecords();save();refreshGmailStatus();importGmailEvents().then(refreshGmailStatus).catch(()=>{});window.setInterval(()=>importGmailEvents().catch(()=>{}),300000);