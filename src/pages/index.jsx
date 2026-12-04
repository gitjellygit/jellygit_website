import React, {useEffect,useRef,useState} from 'react';
import {makeGallery} from '../components/JourneyGallery.js';
import './journey.css';

const chapters=[
 ['Arrival','Every possibility begins with curiosity.','Walk with us through the world of JellyGit.'],
 ['Product engineering','Good ideas deserve great engineering.','Custom software and scalable enterprise applications.','/product-engineering-services','/img/services/custom-software-application.png'],
 ['Business technology','Make your business work smarter.','Connected systems, data and intelligent business workflows.','/business-technology-services','/img/services/digital-commerce.jpg'],
 ['Mobility services','Your business, wherever life happens.','Mobile experiences designed around real people.','/mobility-services','/img/services/Mobile-App-Maintenance.jpg'],
 ['Design services','Make every interaction meaningful.','Thoughtful interfaces and memorable digital experiences.','/design-services','/img/services/Perspective-PSD.jpg'],
 ['Digital transformation','Make complexity feel simple.','Modernize technology and connect your business processes.','/digital-transformation-services','/img/services/legacy-application.jpg'],
 ['Digital marketing','Be discovered. Be remembered.','SEO, content and digital growth strategies.','/digital-marketing-services','/img/services/contentmarketing.png'],
 ['Quality assurance','Confidence in every release.','Software testing and quality engineering.','/qat-services','/img/services/Software-Testing.png'],
 ['Technology consultancy','The right expertise changes everything.','Technology strategy and practical advisory services.','/technology-consultancy-services','/img/services/digital-strategy-counculting.png'],
 ['CMS development','Give your content room to grow.','Flexible, manageable web platforms.','/cmsdevelopment-services','/img/services/custom_cms.png'],
 ['Branding','Make your identity unmistakable.','Build a consistent, meaningful brand.','/branding','/img/Public_Relations.png'],
 ['Staffing solutions','Great work starts with great people.','Find technical talent for your business.','/staffingsolution','/img/team-1.jpg'],
 ['Our products','Technology with a purpose.','Discover JellyGit’s business software and platforms.','/products','/img/products/erp-img.png'],
 ['Your next chapter','Imagine what we could build together.','Your ambition. Our expertise. One shared journey.']
];
const count=chapters.length;
const clamp=n=>Math.max(0,Math.min(1,n));
export default function IndexPage(){
 const section=useRef(null),canvas=useRef(null),progressBar=useRef(null),stage=useRef(null);
 const [active,setActive]=useState(0),[staticMode,setStaticMode]=useState(false),[asset,setAsset]=useState('loading');
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setStaticMode(media.matches);
  sync();media.addEventListener('change',sync);
  return()=>media.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  const el=section.current, surface=canvas.current;
  if(!el||!surface)return;
  let renderer=null,cancelled=false,raf=0,p=0,target=0,previous=0,last=-1,visible=true,failed=false;
  let ro=null,observer=null;
  const fallback=(reason)=>{if(cancelled)return;failed=true;setAsset('fallback');console.warn('JellyGit 3D gallery:',reason);};
  const timeout=window.setTimeout(()=>fallback('Asset load timeout'),12000);
  const measure=()=>{const r=el.getBoundingClientRect();target=clamp(-r.top/Math.max(1,r.height-stage.current.clientHeight));};
  const draw=()=>{
   raf=0;if(!visible||cancelled)return;
   p=staticMode?0:p+(target-p)*.18;
   if(Math.abs(target-p)<.0001&&!staticMode)p=target;
   const motion=Math.min(1,Math.abs(p-previous)*350);previous=p;
   const i=Math.round(p*(count-1));if(i!==last){last=i;setActive(i);}
   if(progressBar.current)progressBar.current.style.width=(p*100)+'%';
   stage.current?.style.setProperty('--journey-progress',String(p));
   stage.current?.style.setProperty('--stride',String(Math.sin(p*950)*motion));
   if(renderer&&!failed)try{renderer.draw(p,count,motion);}catch(error){fallback(error);}
   if(!staticMode&&Math.abs(target-p)>.00005)raf=requestAnimationFrame(draw);
  };
  const schedule=()=>{if(!raf&&visible&&!cancelled)raf=requestAnimationFrame(draw);};
  const scroll=()=>{measure();schedule();};
  const resize=()=>{renderer?.resize();scroll();};
  const lost=event=>{event.preventDefault();fallback('WebGL context lost');};
  if(staticMode){clearTimeout(timeout);setAsset('static');setActive(0);return;}
  setAsset('loading');
  observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)scroll();});observer.observe(el);
  ro=new ResizeObserver(resize);ro.observe(surface);
  window.addEventListener('scroll',scroll,{passive:true});
  surface.addEventListener('webglcontextlost',lost);
  resize();
  makeGallery(surface,chapters,status=>{
   if(cancelled||failed)return;
   if(status==='error'){clearTimeout(timeout);fallback('Character asset unavailable');}
   else if(status==='ready'){clearTimeout(timeout);setAsset('ready');schedule();}
  }).then(value=>{
   if(cancelled||failed){value.dispose();return;}
   renderer=value;resize();
  }).catch(error=>{clearTimeout(timeout);fallback(error);});
  return()=>{cancelled=true;clearTimeout(timeout);cancelAnimationFrame(raf);observer?.disconnect();ro?.disconnect();window.removeEventListener('scroll',scroll);surface.removeEventListener('webglcontextlost',lost);renderer?.dispose();};
 },[staticMode]);
 function go(i){
  const el=section.current;if(!el)return;
  const r=el.getBoundingClientRect();
  window.scrollTo({top:window.scrollY+r.top+(r.height-canvas.current.clientHeight)*i/(count-1),behavior:'smooth'});
 }
 useEffect(()=>{
  if(staticMode||asset!=='ready')return;
  try{
   const saved=sessionStorage.getItem('jg-journey-return');
   if(saved!==null&&performance.getEntriesByType('navigation')[0]?.type==='back_forward'){
    window.scrollTo({top:Number(saved)||0,behavior:'instant'});
   }
   sessionStorage.removeItem('jg-journey-return');
  }catch{}
 },[asset,staticMode]);
 const current=chapters[active];
 return <main className={'jg-home'+(staticMode?' jg-static':'')+(asset==='ready'?' jg-ready':'')}>
  <section ref={section} className="jg-journey" aria-label="A journey through JellyGit">
   <div className="jg-stage" ref={stage}>
    <div className="jg-backup" aria-hidden="true">
      <div className="jg-architecture"><i/><i/><i/><i/><i/></div>
      <div className="jg-portrait"><svg viewBox="0 0 140 290" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="jg-jacket"><stop stopColor="#252e43"/><stop offset="1" stopColor="#101725"/></linearGradient><linearGradient id="jg-pants"><stop stopColor="#b6a88c"/><stop offset="1" stopColor="#82755e"/></linearGradient></defs><ellipse cx="70" cy="282" rx="45" ry="6" fill="#17151d" opacity=".4"/><g fill="url(#jg-pants)"><path d="M43 153L70 153 67 218 58 267 40 267 43 211Z"/><path d="M70 153L97 153 97 211 101 267 83 267 74 218Z"/></g><path d="M39 265h20l3 12-29 1q-5-6 6-13M82 265h20l10 12-29 1Z" fill="#e5e0d8"/><path d="M41 77Q70 65 99 77L106 157 34 157Z" fill="url(#jg-jacket)"/><path d="M45 82L27 145 35 191 46 188 43 146 56 90M95 82L113 145 105 191 94 188 97 146 84 90" fill="#243047"/><path d="M35 181l11 0-1 17q-8 6-11-3M94 181h11l1 14q-7 9-12 1" fill="#aa826b"/><path d="M60 62h20v22H60Z" fill="#a47c64"/><ellipse cx="70" cy="43" rx="21" ry="27" fill="#ae846a"/><path d="M49 45Q38 13 67 12 97 10 92 45L84 57 57 56Z" fill="#382e2a"/><path d="M40 147L101 81" stroke="#171b24" strokeWidth="4"/><path d="M29 143h23v35H29Z" fill="#1a202b"/></svg></div>
      </div><canvas ref={canvas} className="jg-world" aria-hidden="true"/>
    <div className="jg-vignette" aria-hidden="true"/>
    <span className="jg-intro">JellyGit <span>/</span> A journey of possibilities</span>{asset==='loading'&&!staticMode&&<div className="jg-loading" role="status">Preparing 3D detail…</div>}
    <a className="jg-skip" href="#jg-directory">Skip to services ↓</a>
    {current[3]&&!staticMode&&<a key={current[3]} className={'jg-exhibit '+(active%2?'left':'right')} href={current[3]} onClick={()=>{try{sessionStorage.setItem('jg-journey-return',String(window.scrollY));}catch{}}}>
     <span className="jg-kicker">Exhibition {String(active).padStart(2,'0')}</span>
     
     <strong>{current[0]}</strong><span>Explore service <b aria-hidden="true">↗</b></span>
    </a>}
    <div className="jg-copy">
     <div className="jg-kicker">{String(active+1).padStart(2,'0')} / {current[0]}</div>
     {active===0?<h1>Ideas deserve<br/>to go further.</h1>:<h2>{current[1]}</h2>}
     <p>{current[2]}</p>
     {active===count-1&&<a className="jg-contact" href="/contact">Start a conversation ↗</a>}
    </div>
    <nav className="jg-controls" aria-label="Journey chapters">
     <button type="button" onClick={()=>go(Math.max(0,active-1))} disabled={active===0} aria-label="Previous chapter">←</button>
     <span>{String(active+1).padStart(2,'0')} / {count}</span>
     <div className="jg-progress" aria-hidden="true"><i ref={progressBar}/></div>
     <button type="button" onClick={()=>go(Math.min(count-1,active+1))} disabled={active===count-1} aria-label="Next chapter">→</button>
    </nav>
   </div>
  </section>
  <section id="jg-directory" className="jg-directory">
   <span className="jg-kicker">Explore at your own pace</span>
   <h2>Software development and digital technology services</h2>
   <div className="jg-grid">{chapters.filter(c=>c[3]).map(c=><a key={c[3]} href={c[3]}><strong>{c[0]}</strong><span>{c[2]}</span><small>Explore details ↗</small></a>)}</div>
  </section>
  <p className="jg-credit">Character: <a href="https://vinish.dev/free-3d-models/business-people" target="_blank" rel="noreferrer">Man in Blazer and Chinos by vinish.dev</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a>.</p><section className="jg-end"><h2>Let's build something together.</h2><a href="/contact">Start a project ↗</a></section>
 </main>;
}
