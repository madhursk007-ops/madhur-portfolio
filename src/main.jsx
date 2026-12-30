import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './editorial.css';
import CinematicArrival from './CinematicArrival.jsx';

const projects = [
  {n:'01',type:'FULL-STACK WEB APPLICATION',tag:'MOVIE DISCOVERY',name:'MADHURPLAY',desc:'A movie discovery platform with search, genre browsing, details, trailers, authentication and personal watchlists. React/Vite frontend with a FastAPI backend.',stack:'REACT · VITE · PYTHON · FASTAPI · TMDB',live:'https://madhurplay-live.onrender.com',source:'https://github.com/madhursk007-ops/MADHURPLAY'},
  {n:'02',type:'BACKEND / KNOWLEDGE RETRIEVAL',tag:'DOCUMENT Q&A API',name:'KnowledgeDesk',desc:'A document-grounded technical Q&A workspace with TXT/Markdown ingestion, passage indexing, retrieval and inspectable evidence. Includes an optional generation layer and retrieval-only fallback.',stack:'PYTHON · FASTAPI · SQLITE · RETRIEVAL',live:'https://technical-knowledge-assistant.onrender.com',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/technical-knowledge-assistant'},
  {n:'03',type:'API ENGINEERING / TESTING',tag:'INDUSTRIAL DIAGNOSTICS',name:'Industrial Diagnostics Assistant',desc:'A sensor-analysis API that evaluates motor temperature, vibration and pressure using transparent diagnostic rules, severity levels and actionable findings. Includes validation and automated tests.',stack:'PYTHON · FASTAPI · PYTEST',live:'https://industrial-diagnostics-assistant.onrender.com/docs',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/industrial-diagnostics-assistant'},
  {n:'04',type:'MACHINE LEARNING / DATA PIPELINE',tag:'REGRESSION · STREAMLIT',name:'Vehicle Value Intelligence',desc:'A used-car price estimation workflow with preprocessing, numeric standardisation, categorical encoding and Ridge regression, plus dataset exploration and prediction checks.',stack:'PYTHON · PANDAS · SCIKIT-LEARN',live:'https://vehicle-value-intelligence.onrender.com',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/vehicle-value-intelligence'},
  {n:'05',type:'FULL-STACK APPLICATION',tag:'CREATOR MARKETPLACE',name:'Clip Connect',desc:'A video-editor marketplace with separate Client and Editor workspaces, protected routes, profiles, project discovery, proposal submission and acceptance. React frontend, Express API and PostgreSQL.',stack:'REACT · NODE.JS · EXPRESS · POSTGRESQL',live:'https://clipconnect-ce56.onrender.com',source:'https://github.com/madhursk007-ops/ClipConnect'},
  {n:'06',type:'PERSONAL PRODUCTIVITY',tag:'APPLICATION TRACKER',name:'ApplyTrack',desc:'A browser-based job-search tracker for application stages, interviews, follow-up dates and notes. Personal prototype with local persistence.',stack:'HTML · CSS · JAVASCRIPT · LOCAL STORAGE',live:'./projects/applytrack/',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/applytrack'},
  {n:'07',type:'IT SERVICE MANAGEMENT',tag:'SERVICE DESK PROTOTYPE',name:'ServiceFlow',desc:'A service-desk prototype for request intake, priority classification, team ownership, searchable queues and ticket lifecycle tracking. Not connected to Jira.',stack:'HTML · CSS · JAVASCRIPT',live:'./projects/serviceflow/',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/serviceflow'},
  {n:'08',type:'DIGITAL OPERATIONS / REPORTING',tag:'WORKFLOW DASHBOARD',name:'OpsBoard',desc:'An operations dashboard for owners, due dates, progress and delivery KPIs, with CSV import/export for spreadsheet-based reporting.',stack:'HTML · CSS · JAVASCRIPT · CSV',live:'./projects/opsboard/',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/opsboard'},
  {n:'09',type:'FLEET / MOBILITY PLATFORM',tag:'DASHBOARD CONCEPT',name:'ApexDrive',desc:'An early-stage mobility dashboard concept exploring fleet overview, vehicle records, trip history and operational alerts. Tracked in Jira; no public source repository yet.',stack:'HTML · CSS · JAVASCRIPT'},
  {n:'10',type:'ENTERPRISE DIGITALIZATION',tag:'INTEGRATED WORKSPACE',name:'WorkSuite',desc:'A digital-workplace prototype combining an issue board, categorized knowledge base and operational reports, with searchable documentation and CSV import/export.',stack:'HTML · CSS · JAVASCRIPT · CSV',live:'./projects/worksuite/',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/worksuite'},
  {n:'11',type:'PYTHON / DEVOPS TOOLING',tag:'HTTP HEALTH MONITOR',name:'API Pulse',desc:'A dependency-free endpoint monitor that records HTTP status and latency, handles timeouts and network errors, and exports JSON health reports. Includes offline unit tests.',stack:'PYTHON · URLLIB · JSON · UNITTEST',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/python-api-pulse'},
  {n:'12',type:'JAVA / OBJECT-ORIENTED DESIGN',tag:'PLACEMENT TRACKER',name:'Campus Placement Tracker',desc:'A console-based application tracker with domain models, status workflows, company and role search, summary reporting, validation and CSV persistence.',stack:'JAVA 17 · OOP · COLLECTIONS · CSV',source:'https://github.com/madhursk007-ops/madhur-portfolio/tree/main/projects/java-placement-tracker'}
];

function Scene3D(){
  const mount=useRef(null);
  useEffect(()=>{
    const host=mount.current;
    if(!host)return;
    let renderer,frame,observer;
    let scene,camera,core,wire,ringA,ringB,stars,starGeo;
    let disposed=false;
    try{
      scene=new THREE.Scene();
      camera=new THREE.PerspectiveCamera(38,1,.1,100);
      camera.position.set(0,0,9);
      renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
      renderer.setSize(host.clientWidth,host.clientHeight);
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.15;
      host.appendChild(renderer.domElement);
      scene.add(new THREE.AmbientLight(0xffffff,.75));
      const key=new THREE.PointLight(0xd7ff54,34,18);key.position.set(3,3,4);scene.add(key);
      const rim=new THREE.PointLight(0x7b8cff,22,16);rim.position.set(-4,-2,2);scene.add(rim);
      const geometry=new THREE.IcosahedronGeometry(1.45,5);
      const material=new THREE.MeshPhysicalMaterial({color:0xcaff45,metalness:.62,roughness:.19,transmission:.12,thickness:1.4,clearcoat:1,clearcoatRoughness:.12,flatShading:false});
      core=new THREE.Mesh(geometry,material);scene.add(core);
      wire=new THREE.Mesh(new THREE.IcosahedronGeometry(1.58,2),new THREE.MeshBasicMaterial({color:0xe5ff9b,wireframe:true,transparent:true,opacity:.22}));scene.add(wire);
      ringA=new THREE.Mesh(new THREE.TorusGeometry(2.25,.009,8,220),new THREE.MeshBasicMaterial({color:0xcaff45,transparent:true,opacity:.8}));ringA.rotation.set(1.15,.25,.1);scene.add(ringA);
      ringB=new THREE.Mesh(new THREE.TorusGeometry(2.7,.006,8,220),new THREE.MeshBasicMaterial({color:0x8798ff,transparent:true,opacity:.62}));ringB.rotation.set(.65,-.8,.45);scene.add(ringB);
      const count=900;starGeo=new THREE.BufferGeometry();const positions=new Float32Array(count*3);
      for(let i=0;i<count;i++){const radius=2.8+Math.random()*5.5;const theta=Math.random()*Math.PI*2;const phi=Math.acos(2*Math.random()-1);positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);positions[i*3+1]=radius*Math.sin(phi)*Math.sin(theta);positions[i*3+2]=radius*Math.cos(phi);}
      starGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));
      stars=new THREE.Points(starGeo,new THREE.PointsMaterial({color:0xdde8cf,size:.018,transparent:true,opacity:.72,sizeAttenuation:true}));scene.add(stars);
      const resize=()=>{if(!renderer||disposed)return;const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h);};
      observer=new ResizeObserver(resize);observer.observe(host);resize();
      const pointer={x:0,y:0,tx:0,ty:0};
      const move=e=>{const rect=host.getBoundingClientRect();pointer.tx=((e.clientX-rect.left)/rect.width-.5)*.8;pointer.ty=((e.clientY-rect.top)/rect.height-.5)*.55;};
      host.addEventListener('pointermove',move,{passive:true});
      const reduced=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const clock=new THREE.Clock();
      const render=()=>{
        if(disposed)return;
        frame=requestAnimationFrame(render);
        const t=clock.getElapsedTime();
        pointer.x+=(pointer.tx-pointer.x)*.035;pointer.y+=(pointer.ty-pointer.y)*.035;
        core.rotation.y=t*.12+pointer.x*.35;core.rotation.x=Math.sin(t*.18)*.12+pointer.y*.25;
        wire.rotation.copy(core.rotation);wire.rotation.y-=t*.035;
        ringA.rotation.z=t*(reduced?0:.11);ringB.rotation.x=.65+Math.sin(t*.2)*.08;ringB.rotation.z=-.8-t*(reduced?0:.08);
        stars.rotation.y=t*(reduced?0:.009);stars.rotation.x=Math.sin(t*.08)*.04;
        camera.position.x=pointer.x*.5;camera.position.y=-pointer.y*.4;camera.lookAt(0,0,0);
        if(!reduced){core.position.y=Math.sin(t*.55)*.09;wire.position.y=core.position.y;}
        renderer.render(scene,camera);
      };
      render();
      return()=>{disposed=true;cancelAnimationFrame(frame);observer?.disconnect();host.removeEventListener('pointermove',move);geometry.dispose();material.dispose();renderer?.dispose();renderer?.domElement.remove();wire?.geometry.dispose();wire?.material.dispose();ringA?.geometry.dispose();ringA?.material.dispose();ringB?.geometry.dispose();ringB?.material.dispose();starGeo?.dispose();stars?.material.dispose();};
    }catch(error){console.warn('3D scene unavailable; using CSS fallback.',error);if(renderer){renderer.dispose();renderer.domElement.remove();}}
  },[]);
  return <div className="scene-shell"><div className="scene-fallback" aria-hidden="true"><div className="fallback-orb"/></div><div className="scene-canvas" ref={mount} aria-hidden="true"/><div className="scene-hud hud-top"><span>MK / DIGITAL SPACE</span><span><i/> SYSTEM ONLINE</span></div><div className="scene-hud hud-bottom"><span>01 — ENGINEERING</span><span>ROTATE / EXPLORE</span></div><span className="scene-index">BACKEND / SYSTEMS</span></div>;
}

function Navbar(){
 const[open,setOpen]=useState(false);
 return <header className="nav"><a className="brand" href="#home" aria-label="Madhur Khadabadi home">MK<span>.</span></a><span className="nav-status"><i/> AVAILABLE FOR OPPORTUNITIES</span><button className="menu-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>☰</button><nav className={open?'open':''}>{[['ABOUT','#about'],['WORK','#work'],['EXPERIENCE','#experience'],['CONTACT','#contact']].map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}</nav></header>;
}
function Progress(){const[p,setP]=useState(0);useEffect(()=>{const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;setP(max>0?scrollY/max*100:0)};update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);return()=>{removeEventListener('scroll',update);removeEventListener('resize',update)}},[]);return <div className="progress"><span style={{width:p+'%'}}/></div>}
function Reveal({children,className=''}){const ref=useRef(null);useEffect(()=>{const node=ref.current;if(!node)return;const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){node.classList.add('in-view');io.disconnect()}},{threshold:.12});io.observe(node);return()=>io.disconnect()},[]);return <div ref={ref} className={'reveal '+className}>{children}</div>}
function Hero(){return <CinematicArrival/>;}
function Ticker(){const words=['C++','PYTHON','REACT','FASTAPI','JAVA','POSTGRESQL','REST APIS','GIT / GITHUB','TESTING','VITE','SQL'];return <div className="ticker"><span className="ticker-label">TECH / STACK</span><div className="ticker-mask"><div className="ticker-track">{[...words,...words].map((w,i)=><span key={w+i}>{w}<b>✳</b></span>)}</div></div></div>}
function SectionHead({number,label,title,accent,copy}){return <div className="section-head"><div className="section-kicker"><span>{number} / {label}</span><i/></div><div className="section-heading-row"><h2>{title}<em>{accent}</em></h2>{copy&&<p>{copy}</p>}</div></div>}
function About(){return <section id="about" className="section about-section"><div className="container"><SectionHead number="01" label="ABOUT" title="Engineer by " accent="curiosity." copy="I care about what happens beneath the interface: the APIs, data models and systems that make software dependable."/><div className="about-grid"><div className="about-statement"><span className="big-mark">“</span><p>Build with intent.<br/><em>Make it work.</em><br/>Make it last.</p><span className="statement-foot">A PRACTICAL APPROACH TO ENGINEERING</span></div><div className="about-detail"><p className="lead">I'm an Information Science & Engineering student at Bapuji Institute of Engineering and Technology, with six months of internship experience across full-stack development and cybersecurity.</p><p>I've built web applications and Python APIs, integrated relational databases, and worked on responsive interfaces, debugging, validation and testing. My interests include backend engineering, distributed systems, storage infrastructure and cloud applications.</p><div className="stats"><div><b>06<span> mo</span></b><small>INTERNSHIP EXPERIENCE</small></div><div><b>02</b><small>INTERNSHIP DOMAINS</small></div><div><b>12</b><small>SELECTED PROJECTS</small></div></div></div></div></div></section>}
const skillGroups=[['01','LANGUAGES',['C++','Python','JavaScript','Java · Basic','SQL']],['02','BACKEND & DATA',['FastAPI','REST APIs','PostgreSQL · MySQL · SQLite','SQLAlchemy']],['03','FRONTEND',['React','Vite','HTML · CSS','Responsive UI']],['04','TOOLS & SYSTEMS',['Git · GitHub','AWS','Pandas','pytest · API testing']]];
function Skills(){return <section className="section skills-section"><div className="container"><SectionHead number="02" label="CAPABILITIES" title="Tools of the " accent="trade." copy="A practical stack spanning application development, backend services, data and software quality."/><div className="skill-grid">{skillGroups.map(([n,name,items])=><article className="skill-card" key={n}><span className="skill-number">{n} / 04</span><h3>{name}</h3><ul>{items.map(x=><li key={x}>{x}</li>)}</ul><span className="skill-orb"/></article>)}</div></div></section>}
function Projects(){const[filter,setFilter]=useState('ALL');const filters=['ALL','APPLICATIONS','BACKEND','TOOLS'];const filtered=projects.filter(p=>filter==='ALL'||(filter==='APPLICATIONS'?/FULL-STACK|MARKETPLACE|PRODUCTIVITY/.test(p.type):filter==='BACKEND'?/BACKEND|API|MACHINE LEARNING/.test(p.type):/TOOLING|OPERATIONS|JAVA|SERVICE MANAGEMENT|FLEET|ENTERPRISE/.test(p.type)));return <section id="work" className="section work-section"><div className="container"><SectionHead number="03" label="SELECTED WORK" title="Made to " accent="be useful." copy="A selection of applications, APIs and engineering experiments built around practical problems."/><div className="work-toolbar"><div className="filters" role="group" aria-label="Filter projects">{filters.map(f=><button key={f} className={filter===f?'active':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><span>{String(filtered.length).padStart(2,'0')} / 12 PROJECTS</span></div><div className="project-list">{filtered.map((p)=><article className="project-card" key={p.n}><div className="project-number"><span>{p.n}</span><i>{p.type}</i></div><div className="project-main"><div className="project-meta">{p.tag}<span>SELECTED BUILD</span></div><h3>{p.name}</h3><p>{p.desc}</p><div className="project-bottom"><span>{p.stack}</span><div className="project-links">{p.live&&<a href={p.live} target={p.live.startsWith('http')?'_blank':undefined} rel={p.live.startsWith('http')?'noreferrer':undefined}>LIVE / DETAILS ↗</a>}{p.source&&<a href={p.source} target="_blank" rel="noreferrer">SOURCE ↗</a>}</div></div></div><div className="project-arrow">↗</div></article>)}</div></div></section>}
function Experience(){const rows=[['JUN — AUG 2023 / 2 MONTHS','Full-Stack Development Intern','UILATECH LLP','Responsive web interfaces, frontend/backend integration, database integration, API development, debugging and testing.'],['JAN — APR 2024 / 4 MONTHS','Internship Trainee — Cybersecurity','WINSUN GLOBAL TECH','Network security fundamentals, vulnerability assessment, security monitoring and risk analysis.'],['2024 — JUL 2027','B.E. Information Science & Engineering','Bapuji Institute of Engineering and Technology, Davangere','Expected graduation: July 2027.']];return <section id="experience" className="section experience-section"><div className="container"><SectionHead number="04" label="THE ROAD SO FAR" title="Experience & " accent="education." copy="Learning through internships, coursework and building things hands-on."/><div className="timeline">{rows.map(([date,title,place,desc],i)=><article key={title}><span className="timeline-no">0{i+1}</span><div className="timeline-date">{date}</div><div className="timeline-content"><h3>{title}</h3><p>{place}</p><small>{desc}</small></div><span className="timeline-mark">↗</span></article>)}</div></div></section>}
function Contact(){return <section id="contact" className="contact-section"><div className="container"><div className="contact-top"><span>05 / YOUR TURN</span><span>LET'S MAKE SOMETHING USEFUL</span></div><div className="contact-layout"><div><h2>Have a good<br/>problem?<br/><em>Let's build.</em></h2><p>Open to paid software engineering internships and entry-level roles. Based in Karnataka, India; available for onsite or hybrid opportunities and open to relocation. International roles require appropriate work authorisation.</p></div><div className="contact-card"><span>START A CONVERSATION</span><a className="contact-email" href="mailto:madhursk007@gmail.com">madhursk007@gmail.com ↗</a><div className="contact-socials"><a href="https://www.linkedin.com/in/madhur-khadabadi-81b9a63a8/" target="_blank" rel="noreferrer">LINKEDIN ↗</a><a href="https://github.com/madhursk007-ops" target="_blank" rel="noreferrer">GITHUB ↗</a><a href={import.meta.env.BASE_URL+'CV.html'} target="_blank" rel="noreferrer">RESUME ↗</a></div><div className="contact-availability"><i/> CURRENTLY OPEN TO OPPORTUNITIES</div></div></div><div className="contact-end"><span>MK. / MADHUR KHADABADI</span><a href="#home">BACK TO TOP ↑</a><span>DESIGNED & BUILT WITH INTENT</span></div></div></section>}
function App(){return <><Progress/><Navbar/><main><Hero/><Ticker/><About/><Skills/><Projects/><Experience/><Contact/></main></>}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
