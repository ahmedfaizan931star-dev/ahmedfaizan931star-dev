// Orthographic detail is avoided: projection and visibility use z.
const N=88,M=20,TAU=2*Math.PI;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,n)=>a.map(v=>v*n);
const unit=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const light=unit([-.38,-.52,.86]);
const half=unit(add(light,[0,0,1]));
function center(t){const r=.86+.36*Math.cos(3*t);return [r*Math.cos(2*t),r*Math.sin(2*t)*.86,.40*Math.sin(3*t)]}
const points=Array.from({length:N},(_,i)=>{
  const t=TAU*i/N,c=center(t),tangent=unit(sub(center(t+.001),center(t-.001)));
  const b=unit(cross(tangent,[0,0,1])),n=unit(cross(b,tangent));
  const theta=t*.5+Math.sin(3*t)*.28, major=add(mul(b,Math.cos(theta)),mul(n,Math.sin(theta))),minor=add(mul(b,-Math.sin(theta)),mul(n,Math.cos(theta)));
  return Array.from({length:M},(_,j)=>{
    const a=TAU*j/M,w=.255+.05*Math.cos(3*t+.75),depth=.075+.038*(.5+.5*Math.cos(4*t));
    return {
      p:add(c,add(mul(major,w*Math.cos(a)),mul(minor,depth*Math.sin(a)))),
      n:unit(add(mul(major,Math.cos(a)/w),mul(minor,Math.sin(a)/depth)))
    };
  });
});
export function mesh(width,height,ay=-.37,ax=.58,az=-.31){
  const [sy,cy,sx,cx,sz,cz]=[Math.sin(ay),Math.cos(ay),Math.sin(ax),Math.cos(ax),Math.sin(az),Math.cos(az)];
  function rotate([x,y,z]){[x,z]=[x*cy+z*sy,-x*sy+z*cy];[y,z]=[y*cx-z*sx,y*sx+z*cx];return [x*cz-y*sz,x*sz+y*cz,z]}
  const size=Math.min(width,height)*.286;
  const cloud=points.map(row=>row.map(v=>{
    const [x,y,z]=rotate(v.p), n=rotate(v.n),p=size*4.9/(4.9-z);
    return {x:width*.5+x*p,y:height*.51+y*p,z,n};
  }));
  const faces=[];
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){
    const next=(i+1)%N, halfTwist=next===0?M/2:0;
    const a=cloud[i][j],b=cloud[next][(j+halfTwist)%M],c=cloud[next][(j+1+halfTwist)%M],d=cloud[i][(j+1)%M];
    const x=(a.n[0]+b.n[0]+c.n[0]+d.n[0])*.25,y=(a.n[1]+b.n[1]+c.n[1]+d.n[1])*.25,z=(a.n[2]+b.n[2]+c.n[2]+d.n[2])*.25;
    if(z<-.06)continue;
    const n=unit([x,y,z]), diffuse=clamp(dot(n,light)),s=Math.pow(clamp(dot(n,half)),23);
    const band=Math.pow(.5+.5*Math.sin(n[1]*10.2+n[0]*3.4+.4),5)*.53;
    const rim=Math.pow(clamp(1-z),2.7)*.18,haze=(.5+.5*Math.sin(i/N*TAU*2.1+j*.055))*.16;
    const v=clamp(.12+diffuse*.38+s*.59+band+rim+haze);
    const r=Math.round(clamp(33+v*191+haze*77,0,255)),g=Math.round(clamp(45+v*187+haze*14,0,255)),blue=Math.round(clamp(107+v*147+haze*27,0,255));
    faces.push({xy:[a.x,a.y,b.x,b.y,c.x,c.y,d.x,d.y],depth:(a.z+b.z+c.z+d.z)/4,color:`rgb(${r} ${g} ${blue})`});
  }
  return faces.sort((a,b)=>a.depth-b.depth);
}
