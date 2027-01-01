import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './editorial.css';
import './style.css';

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
  const shell=useRef(null);

  useEffect(()=>{
    const host=mount.current;
    const frameShell=shell.current;
    if(!host||!frameShell)return undefined;

    const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
    const isSmallScreen=window.matchMedia?.('(max-width: 760px)').matches??false;
    let renderer=null,scene=null,camera=null,observer=null,resizeObserver=null,frame=0;
    let disposed=false,visible=!document.hidden,scrollProgress=0,lastRender=0;
    let resizeHandler=null,scrollHandler=null,pointerMoveHandler=null,pointerLeaveHandler=null,visibilityHandler=null;
    const pointer={x:0,y:0,targetX:0,targetY:0,hover:0,targetHover:0};

    const disposeScene=()=>{
      if(scene)scene.traverse(object=>{
        object.geometry?.dispose?.();
        if(object.material){
          const materials=Array.isArray(object.material)?object.material:[object.material];
          materials.forEach(material=>material.dispose?.());
        }
      });
      if(renderer){
        renderer.domElement.removeEventListener('webglcontextlost',onContextLost);
        renderer.dispose();
        renderer.domElement.remove();
        renderer=null;
      }
    };
    const showFallback=()=>{
      if(disposed)return;
      cancelAnimationFrame(frame);
      frame=0;
      frameShell.classList.remove('is-webgl');
      frameShell.classList.add('has-fallback');
      disposeScene();
    };
    const onContextLost=event=>{
      event.preventDefault();
      showFallback();
    };

    try{
      renderer=new THREE.WebGLRenderer({
        alpha:true,
        antialias:!isSmallScreen,
        powerPreference:'low-power',
        failIfMajorPerformanceCaveat:false
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,isSmallScreen?1.2:1.5));
      renderer.outputColorSpace=THREE.SRGBColorSpace;
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.1;
      renderer.setClearColor(0x000000,0);
      renderer.domElement.setAttribute('aria-hidden','true');
      renderer.domElement.addEventListener('webglcontextlost',onContextLost,false);
      host.replaceChildren(renderer.domElement);

      scene=new THREE.Scene();
      camera=new THREE.PerspectiveCamera(38,1,.1,100);
      camera.position.set(0,0,9.2);

      scene.add(new THREE.AmbientLight(0xffffff,.9));
      const keyLight=new THREE.PointLight(0xd7ff54,28,20);
      keyLight.position.set(3,3,4);
      scene.add(keyLight);
      const rimLight=new THREE.PointLight(0x7b8cff,18,18);
      rimLight.position.set(-4,-2,2);
      scene.add(rimLight);

      const objectGroup=new THREE.Group();
      scene.add(objectGroup);
      const coreGeometry=new THREE.IcosahedronGeometry(1.42,4);
      const coreMaterial=new THREE.MeshStandardMaterial({
        color:0xcaff45,metalness:.58,roughness:.24,emissive:0x18220a,emissiveIntensity:.28
      });
      const core=new THREE.Mesh(coreGeometry,coreMaterial);
      objectGroup.add(core);

      const wireGeometry=new THREE.IcosahedronGeometry(1.56,2);
      const wireMaterial=new THREE.MeshBasicMaterial({
        color:0xe5ff9b,wireframe:true,transparent:true,opacity:.2
      });
      const wire=new THREE.Mesh(wireGeometry,wireMaterial);
      objectGroup.add(wire);

      const ringA=new THREE.Mesh(
        new THREE.TorusGeometry(2.18,.012,8,160),
        new THREE.MeshBasicMaterial({color:0xcaff45,transparent:true,opacity:.72})
      );
      ringA.rotation.set(1.15,.25,.1);
      objectGroup.add(ringA);
      const ringB=new THREE.Mesh(
        new THREE.TorusGeometry(2.58,.008,8,160),
        new THREE.MeshBasicMaterial({color:0x8798ff,transparent:true,opacity:.55})
      );
      ringB.rotation.set(.65,-.8,.45);
      objectGroup.add(ringB);

      const count=isSmallScreen?260:620;
      const starGeometry=new THREE.BufferGeometry();
      const positions=new Float32Array(count*3);
      for(let i=0;i<count;i++){
        const radius=2.8+Math.random()*5;
        const theta=Math.random()*Math.PI*2;
        const phi=Math.acos(2*Math.random()-1);
        positions[i*3]=radius*Math.sin(phi)*Math.cos(theta);
        positions[i*3+1]=radius*Math.sin(phi)*Math.sin(theta);
        positions[i*3+2]=radius*Math.cos(phi);
      }
      starGeometry.setAttribute('position',new THREE.BufferAttribute(positions,3));
      const stars=new THREE.Points(
        starGeometry,
        new THREE.PointsMaterial({color:0xdde8cf,size:isSmallScreen ? .025 : .018,transparent:true,opacity:.7})
      );
      scene.add(stars);

      const resize=resizeHandler=()=>{
        if(disposed||!renderer)return;
        const width=Math.max(host.clientWidth,1);
        const height=Math.max(host.clientHeight,1);
        camera.aspect=width/height;
        camera.updateProjectionMatrix();
        renderer.setSize(width,height,false);
        if(reducedMotion&&visible)draw(performance.now());
      };
      if('ResizeObserver' in window){
        resizeObserver=new ResizeObserver(resize);
        resizeObserver.observe(frameShell);
      }else{
        window.addEventListener('resize',resize,{passive:true});
      }
      const updateScroll=scrollHandler=()=>{
        if(reducedMotion)return;
        const rect=frameShell.getBoundingClientRect();
        scrollProgress=Math.max(0,Math.min(1,-rect.top/Math.max(rect.height,1)));
      };
      const onPointerMove=pointerMoveHandler=event=>{
        if(reducedMotion)return;
        const rect=frameShell.getBoundingClientRect();
        if(!rect.width||!rect.height)return;
        pointer.targetX=((event.clientX-rect.left)/rect.width-.5)*.7;
        pointer.targetY=((event.clientY-rect.top)/rect.height-.5)*.5;
        pointer.targetHover=1;
      };
      const onPointerLeave=pointerLeaveHandler=()=>{
        pointer.targetX=0;
        pointer.targetY=0;
        pointer.targetHover=0;
      };
      const onVisibility=visibilityHandler=()=>{
        visible=!document.hidden;
        if(!visible){cancelAnimationFrame(frame);frame=0;}
        else start();
      };

      const draw=timestamp=>{
        if(disposed||!renderer||!visible)return;
        if(isSmallScreen&&!reducedMotion&&timestamp-lastRender<32){
          frame=requestAnimationFrame(draw);
          return;
        }
        lastRender=timestamp;
        const time=timestamp*.001;
        if(!reducedMotion){
          pointer.x+=(pointer.targetX-pointer.x)*.055;
          pointer.y+=(pointer.targetY-pointer.y)*.055;
          pointer.hover+=(pointer.targetHover-pointer.hover)*.08;
          objectGroup.rotation.y=time*.12+pointer.x*.35+scrollProgress*.42;
          objectGroup.rotation.x=Math.sin(time*.18)*.08+pointer.y*.24+scrollProgress*.2;
          objectGroup.position.y=Math.sin(time*.55)*.07-scrollProgress*.32;
          const scale=1+pointer.hover*.025-scrollProgress*.12;
          objectGroup.scale.setScalar(scale);
          ringA.rotation.z=1.15+time*.09+scrollProgress*.3;
          ringB.rotation.z=-.8-time*.065-scrollProgress*.2;
          stars.rotation.y=time*.008;
        }
        camera.position.x=pointer.x*.42;
        camera.position.y=-pointer.y*.3;
        camera.lookAt(0,0,0);
        renderer.render(scene,camera);
        frameShell.classList.add('is-webgl');
        frameShell.classList.remove('has-fallback');
        if(!reducedMotion)frame=requestAnimationFrame(draw);
      };
      const start=()=>{
        if(disposed||!visible||frame)return;
        draw(performance.now());
      };
      resize();

      frameShell.classList.remove('has-fallback');
      frameShell.addEventListener('pointermove',onPointerMove,{passive:true});
      frameShell.addEventListener('pointerleave',onPointerLeave,{passive:true});
      window.addEventListener('scroll',updateScroll,{passive:true});
      document.addEventListener('visibilitychange',onVisibility);
      if('IntersectionObserver' in window){
        observer=new IntersectionObserver(([entry])=>{
          visible=entry.isIntersecting&&!document.hidden;
          if(!visible){cancelAnimationFrame(frame);frame=0;}
          else start();
        },{threshold:.01,rootMargin:'80px'});
        observer.observe(frameShell);
      }
      updateScroll();
      start();

      return ()=>{
        disposed=true;
        cancelAnimationFrame(frame);
        observer?.disconnect();
        resizeObserver?.disconnect();
        if(!resizeObserver)window.removeEventListener('resize',resizeHandler);
        frameShell.removeEventListener('pointermove',pointerMoveHandler);
        frameShell.removeEventListener('pointerleave',pointerLeaveHandler);
        window.removeEventListener('scroll',scrollHandler);
        document.removeEventListener('visibilitychange',visibilityHandler);
        frameShell.classList.remove('is-webgl');
        disposeScene();
      };
    }catch(error){
      console.warn('Three.js hero initialization failed; showing the CSS fallback.',error);
      showFallback();
      return ()=>{
        disposed=true;
        observer?.disconnect();
        resizeObserver?.disconnect();
        window.removeEventListener('resize',resizeHandler);
        window.removeEventListener('scroll',scrollHandler);
        document.removeEventListener('visibilitychange',visibilityHandler);
        frameShell.removeEventListener('pointermove',pointerMoveHandler);
        frameShell.removeEventListener('pointerleave',pointerLeaveHandler);
        disposeScene();
      };
    }
  },[]);

  return <div className="scene-shell" ref={shell}>
    <div className="scene-fallback" aria-hidden="true"><div className="fallback-orb"/></div>
    <div className="scene-canvas" ref={mount} aria-hidden="true"/>
    <div className="scene-hud hud-top"><span>MK / DIGITAL SPACE</span><span><i/> SYSTEM ONLINE</span></div>
    <div className="scene-hud hud-bottom"><span>01 — ENGINEERING</span><span>ROTATE / EXPLORE</span></div>
    <span className="scene-index">BACKEND / SYSTEMS</span>
  </div>;
}

function Navbar(){
 const[open,setOpen]=useState(false);
 return <header className="nav"><a className="brand" href="#home" aria-label="Madhur Khadabadi home">MK<span>.</span></a><span className="nav-status"><i/> AVAILABLE FOR OPPORTUNITIES</span><button className="menu-toggle" onClick={()=>setOpen(!open)} aria-label="Toggle navigation" aria-expanded={open}>☰</button><nav className={open?'open':''}>{[['ABOUT','#about'],['WORK','#work'],['EXPERIENCE','#experience'],['CONTACT','#contact']].map(([label,href])=><a key={href} href={href} onClick={()=>setOpen(false)}>{label}</a>)}</nav></header>;
}
function Progress(){const[p,setP]=useState(0);useEffect(()=>{const update=()=>{const max=document.documentElement.scrollHeight-innerHeight;setP(max>0?scrollY/max*100:0)};update();addEventListener('scroll',update,{passive:true});addEventListener('resize',update);return()=>{removeEventListener('scroll',update);removeEventListener('resize',update)}},[]);return <div className="progress"><span style={{width:p+'%'}}/></div>}
function Reveal({children,className=''}){const ref=useRef(null);useEffect(()=>{const node=ref.current;if(!node)return;const io=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){node.classList.add('in-view');io.disconnect()}},{threshold:.12});io.observe(node);return()=>io.disconnect()},[]);return <div ref={ref} className={'reveal '+className}>{children}</div>}
function Hero(){return <section id="home" className="hero"><div className="hero-noise"/><div className="hero-grid"/><div className="hero-copy"><p className="eyebrow"><span>SOFTWARE ENGINEER / INDIA</span><span>INFORMATION SCIENCE & ENGINEERING</span></p><h1><span>MADHUR</span><span className="outline">KHADABADI<span className="accent-dot">.</span></span></h1><p className="hero-intro">I turn complex problems into <em>working software.</em><br/>Backend systems, full-stack products and practical AI.</p><div className="hero-actions"><a className="button button-fill" href="#work">EXPLORE MY WORK <span>↘</span></a><a className="text-link" href={import.meta.env.BASE_URL+'CV.html'} target="_blank" rel="noreferrer">VIEW RESUME ↗</a></div><div className="hero-meta"><span>BASED IN KARNATAKA, INDIA</span><span>OPEN TO RELOCATION</span></div></div><div className="hero-visual"><Scene3D/><div className="orbit-caption">INTERACTIVE OBJECT / 001</div></div><div className="hero-bottom"><span>SCROLL TO EXPLORE</span><span>SCROLL / DISCOVER / CONNECT ↓</span></div></section>}
function Ticker(){const words=['C++','PYTHON','REACT','FASTAPI','JAVA','POSTGRESQL','REST APIS','GIT / GITHUB','TESTING','VITE','SQL'];return <div className="ticker"><span className="ticker-label">TECH / STACK</span><div className="ticker-mask"><div className="ticker-track">{[...words,...words].map((w,i)=><span key={w+i}>{w}<b>✳</b></span>)}</div></div></div>}
function SectionHead({number,label,title,accent,copy}){return <div className="section-head"><div className="section-kicker"><span>{number} / {label}</span><i/></div><div className="section-heading-row"><h2>{title}<em>{accent}</em></h2>{copy&&<p>{copy}</p>}</div></div>}
function About(){return <section id="about" className="section about-section"><div className="container"><SectionHead number="01" label="ABOUT" title="Engineer by " accent="curiosity." copy="I care about what happens beneath the interface: the APIs, data models and systems that make software dependable."/><div className="about-grid"><div className="about-statement"><span className="big-mark">“</span><p>Build with intent.<br/><em>Make it work.</em><br/>Make it last.</p><span className="statement-foot">A PRACTICAL APPROACH TO ENGINEERING</span></div><div className="about-detail"><p className="lead">I'm an Information Science & Engineering student at Bapuji Institute of Engineering and Technology, with six months of internship experience across full-stack development and cybersecurity.</p><p>I've built web applications and Python APIs, integrated relational databases, and worked on responsive interfaces, debugging, validation and testing. My interests include backend engineering, distributed systems, storage infrastructure and cloud applications.</p><div className="stats"><div><b>06<span> mo</span></b><small>INTERNSHIP EXPERIENCE</small></div><div><b>02</b><small>INTERNSHIP DOMAINS</small></div><div><b>12</b><small>SELECTED PROJECTS</small></div></div></div></div></div></section>}
const skillGroups=[['01','LANGUAGES',['C++','Python','JavaScript','Java · Basic','SQL']],['02','BACKEND & DATA',['FastAPI','REST APIs','PostgreSQL · MySQL · SQLite','SQLAlchemy']],['03','FRONTEND',['React','Vite','HTML · CSS','Responsive UI']],['04','TOOLS & SYSTEMS',['Git · GitHub','AWS','Pandas','pytest · API testing']]];
function Skills(){return <section className="section skills-section"><div className="container"><SectionHead number="02" label="CAPABILITIES" title="Tools of the " accent="trade." copy="A practical stack spanning application development, backend services, data and software quality."/><div className="skill-grid">{skillGroups.map(([n,name,items])=><article className="skill-card" key={n}><span className="skill-number">{n} / 04</span><h3>{name}</h3><ul>{items.map(x=><li key={x}>{x}</li>)}</ul><span className="skill-orb"/></article>)}</div></div></section>}
function Projects(){
 const[filter,setFilter]=useState('ALL');
 const[activeProject,setActiveProject]=useState(0);
 const filters=['ALL','APPLICATIONS','BACKEND','TOOLS'];
 const filtered=projects.filter(p=>filter==='ALL'||(filter==='APPLICATIONS'?/FULL-STACK|MARKETPLACE|PRODUCTIVITY/.test(p.type):filter==='BACKEND'?/BACKEND|API|MACHINE LEARNING/.test(p.type):/TOOLING|OPERATIONS|JAVA|SERVICE MANAGEMENT|FLEET|ENTERPRISE/.test(p.type)));
 useEffect(()=>{
   setActiveProject(0);
   const cards=[...document.querySelectorAll('#work .project-card')];
   if(!('IntersectionObserver' in window))return undefined;
   const observer=new IntersectionObserver(entries=>{
     const visible=entries.filter(entry=>entry.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio)[0];
     if(visible)setActiveProject(Number(visible.target.dataset.projectIndex)||0);
   },{threshold:[.2,.4,.6,.8],rootMargin:'-18% 0px -18% 0px'});
   cards.forEach(card=>observer.observe(card));
   return()=>observer.disconnect();
 },[filter]);
 const active=filtered[Math.min(activeProject,filtered.length-1)]||filtered[0];
 return <section id="work" className="section work-section"><div className="container"><SectionHead number="03" label="SELECTED WORK" title="Made to " accent="be useful." copy="A selection of applications, APIs and engineering experiments built around practical problems."/><div className="work-toolbar"><div className="filters" role="group" aria-label="Filter projects">{filters.map(f=><button key={f} className={filter===f?'active':''} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div><span>{String(filtered.length).padStart(2,'0')} / 12 PROJECTS</span></div><div className="project-showcase-layout"><div className="project-list">{filtered.map((p,i)=><article className="project-card" data-project-index={i} key={p.n}><div className="project-number"><span>{p.n}</span><i>{p.type}</i></div><div className="project-main"><div className="project-meta">{p.tag}<span>SELECTED BUILD</span></div><h3>{p.name}</h3><p>{p.desc}</p><div className="project-bottom"><span>{p.stack}</span><div className="project-links">{p.live&&<a href={p.live} target={p.live.startsWith('http')?'_blank':undefined} rel={p.live.startsWith('http')?'noreferrer':undefined}>LIVE / DETAILS ↗</a>}{p.source&&<a href={p.source} target="_blank" rel="noreferrer">SOURCE ↗</a>}</div></div></div><div className="project-arrow">↗</div></article>)}</div><aside className="project-showcase-rail" aria-live="polite" aria-label="Currently featured project"><div className="showcase-rail-top"><span>SCROLLING THROUGH THE WORK</span><i/></div><div className="showcase-rail-center"><span className="showcase-index">{active?.n||'01'}</span><span className="showcase-overline">NOW IN FOCUS / {String(activeProject+1).padStart(2,'0')} OF {String(filtered.length).padStart(2,'0')}</span><h3 key={active?.n}>{active?.name||'Selected work'}</h3><p>{active?.tag||'PROJECT SHOWCASE'}</p></div><div className="showcase-rail-bottom"><span>{active?.stack||''}</span><div className="showcase-progress"><i style={{width:`${((activeProject+1)/Math.max(filtered.length,1))*100}%`}}/></div><span>SCROLL TO EXPLORE ↓</span></div></aside></div></div></section>
}
function Experience(){const rows=[['JUN — AUG 2023 / 2 MONTHS','Full-Stack Development Intern','UILATECH LLP','Responsive web interfaces, frontend/backend integration, database integration, API development, debugging and testing.'],['JAN — APR 2024 / 4 MONTHS','Internship Trainee — Cybersecurity','WINSUN GLOBAL TECH','Network security fundamentals, vulnerability assessment, security monitoring and risk analysis.'],['2024 — JUL 2027','B.E. Information Science & Engineering','Bapuji Institute of Engineering and Technology, Davangere','Expected graduation: July 2027.']];return <section id="experience" className="section experience-section"><div className="container"><SectionHead number="04" label="THE ROAD SO FAR" title="Experience & " accent="education." copy="Learning through internships, coursework and building things hands-on."/><div className="timeline">{rows.map(([date,title,place,desc],i)=><article key={title}><span className="timeline-no">0{i+1}</span><div className="timeline-date">{date}</div><div className="timeline-content"><h3>{title}</h3><p>{place}</p><small>{desc}</small></div><span className="timeline-mark">↗</span></article>)}</div></div></section>}
function Contact(){return <section id="contact" className="contact-section"><div className="container"><div className="contact-top"><span>05 / YOUR TURN</span><span>LET'S MAKE SOMETHING USEFUL</span></div><div className="contact-layout"><div><h2>Have a good<br/>problem?<br/><em>Let's build.</em></h2><p>Open to paid software engineering internships and entry-level roles. Based in Karnataka, India; available for onsite or hybrid opportunities and open to relocation. International roles require appropriate work authorisation.</p></div><div className="contact-card"><span>START A CONVERSATION</span><a className="contact-email" href="mailto:madhursk007@gmail.com">madhursk007@gmail.com ↗</a><div className="contact-socials"><a href="https://www.linkedin.com/in/madhur-khadabadi-81b9a63a8/" target="_blank" rel="noreferrer">LINKEDIN ↗</a><a href="https://github.com/madhursk007-ops" target="_blank" rel="noreferrer">GITHUB ↗</a><a href={import.meta.env.BASE_URL+'CV.html'} target="_blank" rel="noreferrer">RESUME ↗</a></div><div className="contact-availability"><i/> CURRENTLY OPEN TO OPPORTUNITIES</div></div></div><div className="contact-end"><span>MK. / MADHUR KHADABADI</span><a href="#home">BACK TO TOP ↑</a><span>DESIGNED & BUILT WITH INTENT</span></div></div></section>}
function useCinematicScroll(){
  useEffect(()=>{
    const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false;
    if(reduced)return undefined;
    const targets=[...document.querySelectorAll('.section-head,.about-statement,.about-detail,.skill-card,.project-card,.timeline article,.contact-layout > *, .contact-top,.contact-end')];
    targets.forEach((node,index)=>{
      node.classList.add('cinematic-pending');
      node.style.setProperty('--reveal-order',String(index%4));
      node.style.setProperty('--reveal-delay',`${(index%4)*65}ms`);
    });
    const revealObserver=new IntersectionObserver(entries=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          entry.target.classList.add('cinematic-in');
          revealObserver.unobserve(entry.target);
        }
      });
    },{threshold:.14,rootMargin:'0px 0px -7% 0px'});
    targets.forEach(node=>revealObserver.observe(node));

    const sections=[...document.querySelectorAll('.hero,.about-section,.skills-section,.work-section,.experience-section,.contact-section')];
    let raf=0;
    const update=()=>{
      raf=0;
      const vh=Math.max(window.innerHeight,1);
      sections.forEach(section=>{
        const rect=section.getBoundingClientRect();
        const progress=Math.max(0,Math.min(1,(vh-rect.top)/(vh+rect.height)));
        section.style.setProperty('--scroll-progress',progress.toFixed(3));
        section.style.setProperty('--hero-shift',`${-28*progress}px`);
        section.style.setProperty('--visual-shift',`${-42*progress}px`);
        section.style.setProperty('--noise-shift',`${24*progress}px`);
        section.style.setProperty('--hero-scale',String(1-.025*progress));
        section.style.setProperty('--visual-scale',String(1-.045*progress));
        section.style.setProperty('--ambient-opacity',String(.22*progress));
        section.style.setProperty('--ambient-shift',`${35*(1-progress)}px`);
        section.style.setProperty('--contact-shift',`${65*(1-progress)}px`);
      });
    };
    const onScroll=()=>{
      if(!raf)raf=requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',onScroll,{passive:true});
    return ()=>{
      revealObserver.disconnect();
      window.removeEventListener('scroll',onScroll);
      window.removeEventListener('resize',onScroll);
      if(raf)cancelAnimationFrame(raf);
    };
  },[]);
}

function App(){
  useCinematicScroll();
  const [introDone,setIntroDone]=useState(()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false);
  useEffect(()=>{
    if(introDone)return undefined;
    const timer=window.setTimeout(()=>setIntroDone(true),2150);
    return ()=>window.clearTimeout(timer);
  },[introDone]);
  const finishIntro=event=>{
    if(event.target===event.currentTarget)setIntroDone(true);
  };
  return <>
    <div className={introDone?'site-frame intro-ready':'site-frame intro-pending'}>
      <Progress/><Navbar/>
      <main><Hero/><Ticker/><About/><Skills/><Projects/><Experience/><Contact/></main>
    </div>
    {!introDone&&<div className="cinematic-intro" role="status" aria-label="Loading Madhur's portfolio" onAnimationEnd={finishIntro}>
      <div className="intro-logo" aria-hidden="true">MK<span>.</span></div>
      <p>ENGINEERING / DIGITAL EXPERIENCE</p>
      <span className="intro-loading">INITIALIZING</span>
    </div>}
  </>;
}
createRoot(document.getElementById('root')).render(<React.StrictMode><App/></React.StrictMode>);
