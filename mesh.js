const N=126,M=15, TAU=Math.PI*2;
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const mul=(a,n)=>a.map(v=>v*n);
const norm=a=>mul(a,1/(Math.hypot(...a)||1));
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
function center(t){
  const a=2*t, b=3*t, r=.93+.39*Math.cos(b);
  return [r*Math.cos(a),r*Math.sin(a)*.78,.39*Math.sin(b)];
}
const obj=Array.from({length:N},(_,i)=>{
  const t=TAU*i/N, c=center(t), tangent=norm(sub(center(t+.001),center(t-.001))), b=norm(cross(tangent,[0,0,1])), n=norm(cross(tangent,b));
  const radius=.195+.055*Math.cos(t*6+.3);
  return Array.from({length:M},(_,j)=>{
    const a=TAU*j/M;
    return add(c,add(mul(n,radius*Math.cos(a)),mul(b,radius*1.22*Math.sin(a))));
  });
});
const edges=[];
for(let i=0;i<N;i++)for(let j=0;j<M;j++){
  edges.push([i,j,(i+1)%N,j,j%4===0?1:0]);
  if(i%3===0)edges.push([i,j,i,(j+1)%M,i%12===0?.7:.15]);
}
export function mesh(width,height,ay=-.56,ax=.49,az=-.45){
  const [sy,cy,sx,cx,sz,cz]=[Math.sin(ay),Math.cos(ay),Math.sin(ax),Math.cos(ax),Math.sin(az),Math.cos(az)];
  const k=Math.min(width,height)*.28;
  const dest=obj.map(row=>row.map(([x,y,z])=>{
    [x,z]=[x*cy+z*sy,-x*sy+z*cy];
    [y,z]=[y*cx-z*sx,y*sx+z*cx];
    [x,y]=[x*cz-y*sz,x*sz+y*cz];
    const p=k*(3.8/(3.8-z));
    return [width*.5+x*p,height*.50+y*p,z];
  }));
  const result=edges.map(([i,j,k,l,emphasis])=>{
    const a=dest[i][j],b=dest[k][l],depth=(a[2]+b[2])/2;
    const tint=Math.max(0,Math.min(1,(depth+.8)/1.57));
    return {a,b,depth,opacity:.08+tint*.53+emphasis*.24,level:tint+emphasis*.14,width:.55+emphasis*.37};
  });
  return result.sort((a,b)=>a.depth-b.depth);
}
