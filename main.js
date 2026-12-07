import { mesh } from './mesh.js';
const scene=document.querySelector('.scene');
const canvas=scene?.querySelector('canvas');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if (canvas && !reduced.matches) {
  const ctx=canvas.getContext('2d',{alpha:true});
  if (ctx) {
    let width=0,height=0,ratio=1,frame=0,active=false,last=0,time=0,tx=0,ty=0,mx=0,my=0;
    const cool=['#526832','#799541','#a0bf59','#bfdf69','#d9f978','#f0ffb3'];
    function updateSize(){
      const b=canvas.getBoundingClientRect();
      width=b.width;height=b.height;ratio=Math.min(devicePixelRatio || 1,1.5);
      canvas.width=Math.max(1,Math.ceil(width*ratio));
      canvas.height=Math.max(1,Math.ceil(height*ratio));
      ctx.setTransform(ratio,0,0,ratio,0,0);
      draw();
    }
    function draw(){
      if(width<5||height<5)return;
      ctx.clearRect(0,0,width,height);
      const paths=mesh(width,height,-.56+time*.20+mx*.57,.49+my*.51,-.45+Math.sin(time*.32)*.09);
      ctx.lineCap='round';
      for(const p of paths){
        ctx.strokeStyle=cool[Math.min(5,Math.floor(p.level*5.5))];
        ctx.lineWidth=p.width;
        ctx.globalAlpha=p.opacity;
        ctx.beginPath();
        ctx.moveTo(p.a[0],p.a[1]);
        ctx.lineTo(p.b[0],p.b[1]);
        ctx.stroke();
      }
      ctx.globalAlpha=1;
      scene.classList.add('scene-live');
    }
    function tick(t){
      frame=0;
      if(!active||document.hidden||reduced.matches)return;
      if(!last)last=t;
      if(t-last>=30){
        time+=Math.min(t-last,70)/1000;last=t;
        mx+=(tx-mx)*.09;my+=(ty-my)*.09;
        draw();
      }
      frame=requestAnimationFrame(tick);
    }
    function run(){
      if(frame||!active||document.hidden||reduced.matches)return;
      last=0;frame=requestAnimationFrame(tick);
    }
    scene.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced.matches)return;
      const b=scene.getBoundingClientRect();
      tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5;
      scene.style.setProperty('--rx',`${-ty*8}deg`);
      scene.style.setProperty('--ry',`${tx*9}deg`);
    },{passive:true});
    scene.addEventListener('pointerleave',()=>{tx=0;ty=0;scene.style.removeProperty('--rx');scene.style.removeProperty('--ry');});
    const ro=new ResizeObserver(updateSize);ro.observe(canvas);
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active)run();else {cancelAnimationFrame(frame);frame=0;}},{threshold:.02});io.observe(canvas);
    }else{active=true;run();}
    document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;}else run();});
    reduced.addEventListener('change',()=>{if(reduced.matches){cancelAnimationFrame(frame);frame=0;scene.classList.remove('scene-live');}else {draw();run();}});
  }
}
