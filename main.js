import {mesh} from './mesh.js';
const scene=document.querySelector('.scene'),canvas=scene?.querySelector('canvas'),control=document.querySelector('#motion-toggle');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
if(canvas&&control){
  const ctx=canvas.getContext('2d',{alpha:true});
  if(ctx){
    let w=0,h=0,frame=0,active=false,last=0,time=0,tx=0,ty=0,mx=0,my=0,paused=false;
    function draw(){
      if(w<5||h<5||reduced.matches)return;
      ctx.clearRect(0,0,w,h);
      const faces=mesh(w,h,-.37+time*.26+mx*.69,.58+my*.59,-.31+Math.sin(time*.26)*.11);
      ctx.lineJoin='round';ctx.lineWidth=.55;
      for(const face of faces){
        const p=face.xy;ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(p[2],p[3]);ctx.lineTo(p[4],p[5]);ctx.lineTo(p[6],p[7]);ctx.closePath();
        ctx.fillStyle=ctx.strokeStyle=face.color;ctx.fill();ctx.stroke();
      }
      scene.classList.add('scene-live');
      control.hidden=false;
    }
    function size(){
      const box=canvas.getBoundingClientRect();w=box.width;h=box.height;
      const ratio=Math.min(devicePixelRatio||1,1.45);
      canvas.width=Math.max(1,Math.ceil(w*ratio));canvas.height=Math.max(1,Math.ceil(h*ratio));
      ctx.setTransform(ratio,0,0,ratio,0,0);if(active)draw();
    }
    function halt(){if(frame)cancelAnimationFrame(frame);frame=0;last=0}
    function canAnimate(){return active&&!document.hidden&&!reduced.matches&&!paused}
    function tick(t){
      frame=0;
      if(!canAnimate())return;
      if(!last)last=t;
      if(t-last>=36){time+=Math.min(t-last,80)/1000;last=t;mx+=(tx-mx)*.12;my+=(ty-my)*.12;draw()}
      frame=requestAnimationFrame(tick);
    }
    function run(){if(!frame&&canAnimate())frame=requestAnimationFrame(tick)}
    function resetTilt(){tx=ty=0;scene.style.removeProperty('--rx');scene.style.removeProperty('--ry')}
    scene.addEventListener('pointermove',e=>{
      if(e.pointerType==='touch'||reduced.matches||paused)return;
      const b=scene.getBoundingClientRect();tx=(e.clientX-b.left)/b.width-.5;ty=(e.clientY-b.top)/b.height-.5;
      scene.style.setProperty('--rx',`${-ty*7}deg`);scene.style.setProperty('--ry',`${tx*8}deg`);
    },{passive:true});
    scene.addEventListener('pointerleave',resetTilt);
    control.addEventListener('click',()=>{
      paused=!paused;control.setAttribute('aria-pressed',String(paused));
      control.querySelector('.motion-label').textContent=paused?'Resume rotation':'Pause rotation';
      if(paused){resetTilt();halt()}else run();
    });
    new ResizeObserver(size).observe(canvas);
    if('IntersectionObserver' in window){new IntersectionObserver(entries=>{
      active=entries[0].isIntersecting;if(active){draw();run()}else halt();
    },{threshold:.015}).observe(canvas)}
    else{active=true;size();run()}
    document.addEventListener('visibilitychange',()=>document.hidden?halt():run());
    reduced.addEventListener('change',()=>{
      if(reduced.matches){halt();resetTilt();control.hidden=true;scene.classList.remove('scene-live')}else if(active){draw();run()}
    });
  }
}
