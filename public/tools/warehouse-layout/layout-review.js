(() => {
  const board=document.querySelector('#board'), menu=document.querySelector('#menu'), shape=document.querySelector('#shape');
  const sheet=document.createElement('div');sheet.className='sheet-viewport';
  board.before(sheet);sheet.append(board);
  let userZoom=1;
  function fit(){
    const scale=Math.max(1,sheet.clientWidth/(board.clientWidth+4),sheet.clientHeight/(board.clientHeight+4));
    if(scale<=0)return;
    viewScale=scale*userZoom;board.style.zoom=viewScale;
    document.querySelector('#zoomReset').textContent=Math.round(userZoom*100)+'%';
  }
  function zoom(value){userZoom=Math.max(.5,Math.min(2,Math.round(value*10)/10));fit();clearSnapGuides();}
  document.querySelector('#zoomIn').onclick=()=>zoom(userZoom+.1);
  document.querySelector('#zoomOut').onclick=()=>zoom(userZoom-.1);
  document.querySelector('#zoomReset').onclick=()=>zoom(1);
  document.querySelector('.work').addEventListener('wheel',e=>{
    if(e.ctrlKey){e.preventDefault();e.stopImmediatePropagation();zoom(userZoom+(e.deltaY<0?.1:-.1));}
  },{capture:true,passive:false});
  new ResizeObserver(fit).observe(sheet);fit();

  function positionMenu(){
    if(!menu.classList.contains('show'))return;
    const v=document.documentElement, r=shape.getBoundingClientRect(), gap=8;
    menu.style.maxHeight=(v.clientHeight-2*gap)+'px';
    const top=Math.max(gap,Math.min(r.bottom+4,v.clientHeight-gap-menu.offsetHeight));
    menu.style.top=top+'px';
    menu.style.left=Math.max(gap,Math.min(r.left,v.clientWidth-gap-menu.offsetWidth))+'px';
  }
  shape.onclick=e=>{e.stopPropagation();if(menu.classList.toggle('show')){menu.scrollTop=0;positionMenu();}};
  window.addEventListener('resize',positionMenu);

  const rules=[
    {name:'收货验收区',label:/收货|收貨|验收|入库区/,lo:5,hi:8,items:['验收工作台','电子秤']},
    {name:'存储区',label:/存储|储存|存放|仓储区/,lo:60,hi:70,items:['存储货架','工业除湿机','通风机']},
    {name:'拣选区',label:/拣选|拣货/,lo:10,hi:15,items:['拣货车','RF手持终端']},
    {name:'分拣打包区',label:/分拣|打包|包装区/,lo:8,hi:12,items:['打包台','标签打印机']},
    {name:'发货区',label:/发货|出货|出库/,lo:5,hi:8,items:[]},
    {name:'退货区',label:/退货|退回/,lo:2,hi:3,items:['质检台']}
  ];
  const {coverage,contains,between,grade}=LayoutGeometry;
  const area=Number(new URLSearchParams(location.search).get('area'));
  const fmt=n=>Number(n.toFixed(2)).toLocaleString('zh-CN',{maximumFractionDigits:2});
  const dims=el=>{
    const s=getComputedStyle(el),v=k=>el.style[k].endsWith('px')?parseFloat(el.style[k]):Math.round(parseFloat(s[k]));
    return {x:v('left'),y:v('top'),w:v('width'),h:v('height'),angle:Number(el.dataset.angle||0)*Math.PI/180};
  };
  const center=el=>{const {x,y,w,h}=dims(el);return {x:x+w/2,y:y+h/2};};
  const classify=t=>rules.map((r,i)=>r.label.test(t)?i:-1).filter(i=>i>=0);
  // The resize frame defines the physical extent. Decorative SVG padding is not warehouse floor.
  function footprint(el){
    const kind=el.dataset.kind,{x,y,w,h,angle}=dims(el);
    const supported=['rect','zone','roundrect','process','parallelogram','trapezoid','ellipse','triangle','diamond','pentagon','hexagon','decision','io','terminator','cross','star'];
    if(!supported.includes(kind)||!w||!h)return null;
    let points;
    if(['rect','zone','process'].includes(kind))points=[[0,0],[1,0],[1,1],[0,1]];
    else {
      const g=el.querySelector('svg [data-fill]');if(!g)return null;
      const box=g.getBBox(),len=g.getTotalLength();if(!len||!box.width||!box.height)return null;
      const d=g.getAttribute('d');
      // Polygonal symbols contain only absolute M/L/H/V/Z; retain their corners exactly.
      if(d && !/[^MLHVZ\d\s.,+\-]/.test(d)){
        const tokens=d.match(/[MLHVZ]|[-+]?(?:\d*\.)?\d+/g),out=[];let i=0,cmd,px=0,py=0;
        while(i<tokens.length){if(/^[MLHVZ]$/.test(tokens[i]))cmd=tokens[i++];if(cmd==='Z')break;
          if(cmd==='M'||cmd==='L'){px=+tokens[i++];py=+tokens[i++];}else if(cmd==='H')px=+tokens[i++];else if(cmd==='V')py=+tokens[i++];else break;
          out.push([(px-box.x)/box.width,(py-box.y)/box.height]);}
        points=out;
      } else points=Array.from({length:128},(_,i)=>{const p=g.getPointAtLength(len*i/128);return [(p.x-box.x)/box.width,(p.y-box.y)/box.height];});
    }
    return points.map(([a,b])=>{const dx=(a-.5)*w,dy=(b-.5)*h;return {x:x+w/2+dx*Math.cos(angle)-dy*Math.sin(angle),y:y+h/2+dx*Math.sin(angle)+dy*Math.cos(angle)};});
  }
  function review(){
    const tips=[],frames=[],regions=[],w=board.clientWidth,h=board.clientHeight,full=w*h;
    const aliases=s=>s.replace(/\s+/g,'').replace(/^RF扫码终端$/i,'RF手持终端');
    const notes=[...board.querySelectorAll('.obj.text')].map(el=>({p:center(el),ids:classify(el.textContent)}));
    for(const el of board.querySelectorAll('.shape-obj')){
      const poly=footprint(el);if(!poly)continue;
      const ids=new Set(classify(el.querySelector('.shape-label')?.textContent||''));
      frames.push({ids,poly,p:center(el)});
    }
    for(const n of notes){
      if(!n.ids.length)continue;
      const hits=frames.filter(f=>contains(f.poly,n.p));
      if(hits.length===1)n.ids.forEach(id=>hits[0].ids.add(id));
      else tips.push(hits.length?'有分区文字落在多个区域框内，请移至唯一对应的框内。':'有分区文字不在区域框内，请为它划定区域。');
    }
    for(const f of frames){
      if(f.ids.size===1)regions.push({...f,id:[...f.ids][0]});
      else if(f.ids.size>1)tips.push('同一区域框内出现多个功能区名称，请分别划区。');
    }
    const {area:occupied,used,overlap}=coverage(regions,w,h,rules.length);
    const pct=100*used/full, validArea=Number.isFinite(area)&&area>0;
    if(!validArea)tips.push('请返回业务参数页填写有效的仓库总面积。');
    if(overlap>1e-5)tips.push('不同功能区存在重叠，请分开布置；重叠面积在总利用率中只计一次。');
    if(regions.some(r=>r.poly.some(p=>p.x<-.001||p.y<-.001||p.x>w+.001||p.y>h+.001)))tips.push('有分区超出仓库边界，仅仓库内部面积计入。');
    const devices=rules.map(()=>new Map()),unassigned=new Map();
    for(const el of board.querySelectorAll('.photo[data-device]')){
      const p=center(el),ids=new Set(regions.filter(r=>contains(r.poly,p)).map(r=>r.id));
      const bucket=ids.size===1&&p.x>=0&&p.x<=w&&p.y>=0&&p.y<=h?devices[[...ids][0]]:unassigned;
      const name=aliases(el.dataset.device);bucket.set(name,(bucket.get(name)||0)+1);
    }
    const rows=rules.map((r,id)=>{
      const percent=100*occupied[id]/full,missing=r.items.filter(s=>!devices[id].has(s)),mp=validArea?area*percent/100:0;
      if(!occupied[id])tips.push('缺少'+r.name+'：请划区并标注名称。');
      else if(percent<r.lo-1e-7||percent>r.hi+1e-7)tips.push(r.name+'面积偏'+(percent<r.lo?'小，请扩大':'大，请缩减')+'至总面积的 '+r.lo+'%–'+r.hi+'%。');
      if(missing.length)tips.push(r.name+'需在区内配置：'+missing.join('、')+'。');
      return [r.name,(validArea?fmt(mp)+' ㎡':'—')+' / '+fmt(percent)+'%',r.lo+'%–'+r.hi+'%'+(validArea?'（'+fmt(area*r.lo/100)+'–'+fmt(area*r.hi/100)+' ㎡）':''),!r.items.length?'无指定设备':missing.length?'缺：'+missing.join('、'):'齐全'];
    });
    const zone=id=>regions.filter(r=>r.id===id);
    if(zone(1).length && zone(2).length && zone(3).length &&
      !zone(2).every(p=>zone(1).some(s=>zone(3).some(b=>between(p.poly,s.p,b.p)))))
      tips.push('拣选区应位于存储区与分拣打包区之间，请调整位置，使两区中心连线经过拣选区。');
    return {pass:!tips.length,pct,rows,tips:[...new Set(tips)],used:validArea?area*used/full:null,devices,unassigned,area};
  }
  function openReport(){
    const r=review(),modal=document.querySelector('#checkModal'),summary=modal.querySelector('#result'),tips=modal.querySelector('#tips');
    summary.dataset.pass=String(r.pass);
    summary.textContent=(r.pass?'布局符合要求':'布局未符合要求')+'，空间利用率'+grade(r.pct)+'（'+fmt(r.pct)+'%）';
    let detail=modal.querySelector('#area-detail');
    if(!detail){detail=document.createElement('section');detail.id='area-detail';tips.before(detail);}
    detail.replaceChildren();
    const amount=document.createElement('p');amount.textContent=r.used==null?'仓库总面积未设置':'仓库总面积：'+fmt(area)+' ㎡　已利用面积（不重复）：'+fmt(r.used)+' ㎡';detail.append(amount);
    const table=document.createElement('table');detail.append(table);
    for(const [i,row] of [['功能区','实际面积 / 占比','目标范围','区内设备'],...r.rows].entries()){
      const tr=table.insertRow();for(const text of row){const cell=document.createElement(i?'td':'th');cell.textContent=text;tr.append(cell);}
    }
    tips.replaceChildren();for(const msg of r.tips){const li=document.createElement('li');li.textContent=msg;tips.append(li);}
    modal.classList.add('show');
  }
  document.querySelector('#check').onclick=openReport;
  window.initLayoutPlanSave(review);
})();
