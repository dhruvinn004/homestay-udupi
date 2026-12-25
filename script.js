const gallery=document.querySelector('.gallery-track');
document.querySelector('.next')?.addEventListener('click',()=>gallery?.scrollBy({left:gallery.clientWidth*.72,behavior:'smooth'}));
document.querySelector('.prev')?.addEventListener('click',()=>gallery?.scrollBy({left:-gallery.clientWidth*.72,behavior:'smooth'}));
const menu=document.querySelector('.menu');
const nav=document.querySelector('.nav nav');
menu?.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));menu.setAttribute('aria-label',open?'Close menu':'Toggle menu');menu.textContent=open?'×':'☰'});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{nav.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu){menu.textContent='☰';menu.setAttribute('aria-label','Toggle menu')}}));

// Give major content a gentle entrance as it scrolls into view.
const revealItems=document.querySelectorAll('.welcome>*,.section-head,.gallery-track figure,.facility-grid article,.places a,.contact .map,footer');
revealItems.forEach((item,index)=>{item.classList.add('reveal');item.style.setProperty('--reveal-delay',`${Math.min(index%5,4)*65}ms`)});
if('IntersectionObserver' in window){
  const revealObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');revealObserver.unobserve(entry.target)}}),{threshold:.13,rootMargin:'0px 0px -35px 0px'});
  revealItems.forEach(item=>revealObserver.observe(item));
}else revealItems.forEach(item=>item.classList.add('is-visible'));
document.body.classList.add('motion-ready');

// Small 3D response on the two featured room photos.
if(matchMedia('(hover: hover) and (pointer: fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  document.querySelectorAll('.photo-front,.welcome-photo').forEach(card=>{
    card.classList.add('tilting');
    card.addEventListener('pointermove',event=>{
      const rect=card.getBoundingClientRect();
      const x=(event.clientX-rect.left)/rect.width-.5;
      const y=(event.clientY-rect.top)/rect.height-.5;
      card.style.setProperty('--tilt-x',`${x*5}deg`);
      card.style.setProperty('--tilt-y',`${y*3}deg`);
      card.style.setProperty('--tilt-z',`${x*1.5}deg`);
      card.style.setProperty('--lift','-4px');
    });
    card.addEventListener('pointerleave',()=>{
      card.style.setProperty('--tilt-x','0deg');card.style.setProperty('--tilt-y','0deg');card.style.setProperty('--tilt-z','0deg');card.style.setProperty('--lift','0px');
    });
  });
}

// Keep a slim reading-position indicator at the top of the page.
const progress=document.createElement('div');
progress.className='scroll-progress';
progress.setAttribute('aria-hidden','true');
document.body.append(progress);
let progressQueued=false;
const updateProgress=()=>{
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.transform=`scaleX(${max>0?window.scrollY/max:0})`;
  progressQueued=false;
};
window.addEventListener('scroll',()=>{if(!progressQueued){requestAnimationFrame(updateProgress);progressQueued=true}},{passive:true});
updateProgress();

// Interactive coastal hero: warm sky, bright sun, drifting clouds, two palms,
// layered surf and a sandy foreground. Pointer position subtly bends the surf.
const shore=document.querySelector('.coastal-canvas');
const hero=document.querySelector('.hero');
if(shore&&hero){
  const ctx=shore.getContext('2d');
  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scene={w:0,h:0,dpr:1,time:0,active:true,targetX:.5,targetY:.5,pointerX:.5,pointerY:.5};
  const clouds=[{x:.1,y:.2,s:.8,v:.008},{x:.43,y:.12,s:.62,v:.006},{x:.72,y:.25,s:.72,v:.009},{x:.93,y:.13,s:.5,v:.005}];
  function sizeShore(){
    scene.w=Math.max(1,window.innerWidth);scene.h=Math.max(1,window.innerHeight);
    scene.dpr=Math.min(window.devicePixelRatio||1,2);
    shore.width=Math.round(scene.w*scene.dpr);shore.height=Math.round(scene.h*scene.dpr);
    ctx.setTransform(scene.dpr,0,0,scene.dpr,0,0);
    paintShore(0);
  }
  function palm(x,baseY,scale,lean,shade){
    const sway=Math.sin(scene.time*.00065+shade)*scene.w*.003;
    const crownX=x+lean*scene.w+sway;
    const crownY=baseY-scene.h*.42*scale;
    const trunk=ctx.createLinearGradient(x,baseY,crownX,crownY);
    trunk.addColorStop(0,'#80552e');trunk.addColorStop(.55,'#9d6b3b');trunk.addColorStop(1,'#bd8951');
    ctx.lineCap='round';ctx.strokeStyle=trunk;ctx.lineWidth=Math.max(7,scene.h*.023*scale);
    ctx.beginPath();ctx.moveTo(x,baseY);ctx.bezierCurveTo(x+lean*scene.w*.48,baseY-scene.h*.18*scale,crownX-lean*scene.w*.28,crownY+scene.h*.13*scale,crownX,crownY);ctx.stroke();
    ctx.strokeStyle='#e0b37466';ctx.lineWidth=Math.max(1.3,scene.h*.004*scale);
    for(let i=1;i<7;i++){const u=i/8;ctx.beginPath();ctx.moveTo(x+lean*scene.w*u,baseY-scene.h*.42*scale*u);ctx.lineTo(x+lean*scene.w*u-scene.h*.016*scale,baseY-scene.h*.42*scale*u-scene.h*.006*scale);ctx.stroke()}
    ctx.save();ctx.translate(crownX,crownY);ctx.rotate(sway/scene.w*4);
    for(let i=0;i<10;i++){
      const a=(Math.PI*2*i/10)-Math.PI/2;
      const length=scene.h*(.12+(i%3)*.012)*scale;
      ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,2*scale);ctx.bezierCurveTo(length*.25,-length*.13,length*.78,-length*.5,length,-length*.17);ctx.quadraticCurveTo(length*.58,length*.03,length*.15,length*.1);ctx.closePath();
      ctx.fillStyle=i%2?'#176f53':'#23835d';ctx.fill();ctx.restore();
    }
    for(let i=0;i<3;i++){ctx.beginPath();ctx.arc((i-1)*4*scale,5*scale,4.2*scale,0,Math.PI*2);ctx.fillStyle=i===1?'#8a5228':'#a86a32';ctx.fill()}
    ctx.restore();
  }
  function wave(base,amp,period,phase,color,foam){
    ctx.beginPath();ctx.moveTo(0,scene.h);ctx.lineTo(0,base);
    for(let x=0;x<=scene.w+10;x+=9){const y=base+Math.sin(x/period+phase)*amp+Math.sin(x/(period*.46)-phase*.7)*amp*.28;ctx.lineTo(x,y)}
    ctx.lineTo(scene.w,scene.h);ctx.closePath();ctx.fillStyle=color;ctx.fill();
    if(foam){ctx.beginPath();for(let x=0;x<=scene.w+10;x+=8){const y=base+Math.sin(x/period+phase)*amp+Math.sin(x/(period*.46)-phase*.7)*amp*.28;if(x===0)ctx.moveTo(x,y);else ctx.lineTo(x,y)}ctx.strokeStyle='#edffffa8';ctx.lineWidth=1.5;ctx.stroke()}
  }
  function paintShore(time){
    if(!ctx)return;
    scene.time=time;const w=scene.w,h=scene.h;
    ctx.clearRect(0,0,w,h);
    const sky=ctx.createLinearGradient(0,0,0,h*.65);sky.addColorStop(0,'#70d4ed');sky.addColorStop(.56,'#b7edf0');sky.addColorStop(1,'#edf7dc');ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
    const sunX=w*(.77+(scene.pointerX-.5)*.018),sunY=h*.18,sunR=Math.min(57,h*.092);
    const glow=ctx.createRadialGradient(sunX,sunY,5,sunX,sunY,sunR*3.3);glow.addColorStop(0,'#fffbd6c9');glow.addColorStop(1,'#fff9cc00');ctx.fillStyle=glow;ctx.fillRect(sunX-sunR*3.3,sunY-sunR*3.3,sunR*6.6,sunR*6.6);
    ctx.beginPath();ctx.arc(sunX,sunY,sunR,0,Math.PI*2);ctx.fillStyle='#fff5b4';ctx.fill();
    clouds.forEach((cloud,index)=>{
      if(!reduceMotion)cloud.x=(cloud.x+cloud.v*(1/60))%1.18;
      const x=(cloud.x>1.08?cloud.x-1.18:cloud.x)*w,y=cloud.y*h+Math.sin(time*.00022+index)*h*.008,s=cloud.s*Math.max(.55,w/1050);
      ctx.fillStyle='#f7ffffcf';ctx.beginPath();ctx.ellipse(x,y,scene.h*.062*s,scene.h*.017*s,0,0,Math.PI*2);ctx.ellipse(x-scene.h*.027*s,y-scene.h*.012*s,scene.h*.025*s,scene.h*.023*s,0,0,Math.PI*2);ctx.ellipse(x+scene.h*.005*s,y-scene.h*.019*s,scene.h*.033*s,scene.h*.03*s,0,0,Math.PI*2);ctx.ellipse(x+scene.h*.039*s,y-scene.h*.009*s,scene.h*.023*s,scene.h*.019*s,0,0,Math.PI*2);ctx.fill();
    });
    const horizon=h*.58;const sea=ctx.createLinearGradient(0,horizon,0,h*.88);sea.addColorStop(0,'#41b7c4');sea.addColorStop(.42,'#168ca7');sea.addColorStop(1,'#08708d');ctx.fillStyle=sea;ctx.fillRect(0,horizon,w,h*.31);
    const speed=reduceMotion?0:time*.00072,mouse=(scene.pointerY-.5)*7;
    wave(h*.64,h*.018,67,speed,'#58c7c9',true);
    wave(h*.704,h*.022,94,-speed*.82+1.5+mouse*.03,'#2ca7b5',true);
    wave(h*.758,h*.026,123,speed*.58+3.2+mouse*.05,'#117f99',false);
    const reflection=ctx.createLinearGradient(sunX,horizon,sunX,h*.8);reflection.addColorStop(0,'#fff6b65c');reflection.addColorStop(1,'#fff6b600');ctx.fillStyle=reflection;
    for(let i=0;i<9;i++){const yy=h*(.64+i*.017)+Math.sin(time*.001+i)*h*.004,ww=(Math.sin(i*7+time*.001)+1)*w*.026+w*.012;ctx.fillRect(sunX-ww/2+Math.sin(i*3)*w*.025,yy,ww,Math.max(1.5,h*.003))}
    const sandTop=h*.805;const sand=ctx.createLinearGradient(0,sandTop,0,h);sand.addColorStop(0,'#f1d49c');sand.addColorStop(.52,'#e8c184');sand.addColorStop(1,'#dcae72');
    ctx.beginPath();ctx.moveTo(0,sandTop+h*.015);for(let x=0;x<=w+8;x+=12)ctx.lineTo(x,sandTop+Math.sin(x/115+time*.0004)*h*.009+Math.sin(x/49)*h*.003);ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=sand;ctx.fill();
    ctx.fillStyle='#fff8dc88';for(let i=0;i<90;i++){const x=((i*97)%Math.max(1,w)),y=sandTop+h*.045+((i*37)%(Math.max(1,h*.15)));const r=(i%3)+.7;ctx.beginPath();ctx.ellipse(x,y,r*1.5,r,0,0,Math.PI*2);ctx.fill()}
    palm(w*.055,h*.84,.92,.09,1);palm(w*.925,h*.84,.75,-.07,2);
  }
  window.addEventListener('pointermove',event=>{scene.targetX=event.clientX/Math.max(1,window.innerWidth);scene.targetY=event.clientY/Math.max(1,window.innerHeight)},{passive:true});
  window.addEventListener('blur',()=>{scene.targetX=.5;scene.targetY=.5},{passive:true});
  window.addEventListener('resize',sizeShore,{passive:true});
  sizeShore();
  let frame;
  function animateShore(time){scene.pointerX+=(scene.targetX-scene.pointerX)*.045;scene.pointerY+=(scene.targetY-scene.pointerY)*.045;paintShore(time);frame=requestAnimationFrame(animateShore)}
  if(!reduceMotion){frame=requestAnimationFrame(animateShore)}
}
