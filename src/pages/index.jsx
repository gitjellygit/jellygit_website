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
 const section=useRef(null),canvas=useRef(null),progressBar=useRef(null);
 const [active,setActive]=useState(0),[staticMode,setStaticMode]=useState(false);
 useEffect(()=>{
  const media=window.matchMedia('(prefers-reduced-motion: reduce)');
  const sync=()=>setStaticMode(media.matches);
  sync();media.addEventListener('change',sync);
  return()=>media.removeEventListener('change',sync);
 },[]);
 useEffect(()=>{
  const el=section.current, surface=canvas.current;
  if(!el||!surface)return;
  const renderer=makeGallery(surface);
  if(!renderer){setStaticMode(true);return;}
  let raf=0,p=0,target=0,previous=0,last=-1,visible=true;
  const measure=()=>{const r=el.getBoundingClientRect();target=clamp(-r.top/Math.max(1,r.height-surface.clientHeight));};
  const draw=()=>{
   raf=0;
   if(!visible)return;
   p=staticMode?0:p+(target-p)*.16;
   const motion=Math.min(1,Math.abs(p-previous)*350);
   previous=p;
   const i=Math.round(p*(count-1));
   if(i!==last){last=i;setActive(i);}
   if(progressBar.current)progressBar.current.style.width=(p*100)+'%';
   renderer.draw(p,count,motion);
   if(!staticMode&&Math.abs(target-p)>.00005)raf=requestAnimationFrame(draw);
  };
  const schedule=()=>{if(!raf&&visible)raf=requestAnimationFrame(draw);};
  const scroll=()=>{measure();schedule();};
  const resize=()=>{renderer.resize();scroll();};
  const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)scroll();});
  observer.observe(el);
  const ro=new ResizeObserver(resize);ro.observe(surface);
  window.addEventListener('scroll',scroll,{passive:true});
  resize();
  return()=>{cancelAnimationFrame(raf);observer.disconnect();ro.disconnect();window.removeEventListener('scroll',scroll);};
 },[staticMode]);
 function go(i){
  const el=section.current;if(!el)return;
  const r=el.getBoundingClientRect();
  window.scrollTo({top:window.scrollY+r.top+(r.height-canvas.current.clientHeight)*i/(count-1),behavior:'smooth'});
 }
 const current=chapters[active];
 return <main className={'jg-home'+(staticMode?' jg-static':'')}>
  <section ref={section} className="jg-journey" aria-label="A journey through JellyGit">
   <div className="jg-stage">
    <canvas ref={canvas} className="jg-world" aria-hidden="true"/>
    <div className="jg-vignette" aria-hidden="true"/>
    <span className="jg-intro">JellyGit / A journey of possibilities</span>
    <a className="jg-skip" href="#jg-directory">Skip to services ↓</a>
    {current[3]&&!staticMode&&<a key={current[3]} className={'jg-exhibit '+(active%2?'left':'right')} href={current[3]}>
     <span className="jg-kicker">Exhibition {String(active).padStart(2,'0')}</span>
     <img src={current[4]} alt="" loading="lazy"/>
     <strong>{current[0]}</strong><span>Explore details ↗</span>
    </a>}
    <div className="jg-copy">
     <div className="jg-kicker">{String(active+1).padStart(2,'0')} / {current[0]}</div>
     {active===0?<h1>{current[1]}</h1>:<h2>{current[1]}</h2>}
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
  <section className="jg-end"><h2>Let's build something together.</h2><a href="/contact">Start a project ↗</a></section>
 </main>;
}
