// Integrate horizontal intervals between polygon vertices and edge intersections.
// Inside each strip the endpoints are linear, so the midpoint gives its exact area.
const LayoutGeometry = (() => {
  const eps=1e-8;
  const cross=(a,b,c)=>(b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x);
  function contains(poly,p) {
    let inside=false;
    for(let i=0,j=poly.length-1;i<poly.length;j=i++){
      const a=poly[j],b=poly[i];
      if(Math.abs(cross(a,b,p))<eps && (p.x-a.x)*(p.x-b.x)<=eps && (p.y-a.y)*(p.y-b.y)<=eps)return true;
      if((a.y>p.y)!==(b.y>p.y) && p.x<(b.x-a.x)*(p.y-a.y)/(b.y-a.y)+a.x)inside=!inside;
    }
    return inside;
  }
  function intersection(a,b,c,d){
    const dx=b.x-a.x,dy=b.y-a.y,ex=d.x-c.x,ey=d.y-c.y,k=dx*ey-dy*ex;
    if(Math.abs(k)<eps)return null;
    const t=((c.x-a.x)*ey-(c.y-a.y)*ex)/k,u=((c.x-a.x)*dy-(c.y-a.y)*dx)/k;
    return t>=0&&t<=1&&u>=0&&u<=1?{x:a.x+t*dx,y:a.y+t*dy}:null;
  }
  function coverage(regions,w,h,n){
    const area=Array(n).fill(0),ys=new Set([0,h]),edges=[];
    const record=y=>{if(y>0&&y<h)ys.add(y)};
    for(const r of regions)r.poly.forEach((a,i)=>{
      const b=r.poly[(i+1)%r.poly.length];record(a.y);
      if(a.y===b.y)return;
      const e={a,b,lo:Math.min(a.y,b.y),hi:Math.max(a.y,b.y),left:Math.min(a.x,b.x),right:Math.max(a.x,b.x),r};
      if(e.hi<=0||e.lo>=h)return;
      for(const x of [0,w])if(x>e.left&&x<e.right)record(a.y+(x-a.x)*(b.y-a.y)/(b.x-a.x));
      for(const f of edges){
        if(f.r===r||f.hi<=e.lo||e.hi<=f.lo||f.right<e.left||e.right<f.left)continue;
        const p=intersection(a,b,f.a,f.b);if(p)record(p.y);
      }
      edges.push(e);
    });
    const marks=[...ys].sort((a,b)=>a-b);
    let used=0,overlap=0;
    for(let i=1;i<marks.length;i++){
      const height=marks[i]-marks[i-1],y=(marks[i]+marks[i-1])/2,events=[];
      for(const e of edges)if(e.lo<y&&y<e.hi)events.push({x:Math.max(0,Math.min(w,e.a.x+(y-e.a.y)*(e.b.x-e.a.x)/(e.b.y-e.a.y))),r:e.r});
      events.sort((a,b)=>a.x-b.x);const active=new Set();let last=0;
      for(const {x,r} of events){
        const strip=(x-last)*height;
        if(active.size && strip>0){
          used+=strip;
          const ids=new Set([...active].map(v=>v.id));
          if(ids.size>1)overlap+=strip;
          for(const id of ids)area[id]+=strip;
        }
        if(active.has(r))active.delete(r);else active.add(r);
        last=x;
      }
    }
    return {area,used,overlap};
  }
  function between(poly,a,b){
    const dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy;if(!den)return false;
    const ts=[0,1];poly.forEach((p,i)=>{const q=intersection(a,b,p,poly[(i+1)%poly.length]);if(q)ts.push(((q.x-a.x)*dx+(q.y-a.y)*dy)/den)});
    ts.sort((v,w)=>v-w);
    return ts.some((t,i)=>i>0&&t-ts[i-1]>eps && contains(poly,{x:a.x+dx*(t+ts[i-1])/2,y:a.y+dy*(t+ts[i-1])/2}));
  }
  const grade=p=>p>90+eps?'极高':p>=85-eps?'良好':p>=70-eps?'达标':'不足';
  return {coverage,contains,between,grade};
})();
