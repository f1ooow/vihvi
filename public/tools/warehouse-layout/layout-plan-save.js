'use strict';
window.initLayoutPlanSave = function (review) {
  const $=s=>document.querySelector(s), make=t=>document.createElement(t);
  const button=make('button');button.id='savePlan';button.type='button';button.textContent='保存方案';
  $('.tools').append(button);
  const dialog=make('dialog');dialog.className='plan-form';
  dialog.innerHTML='<form><h2>保存方案</h2><label>方案名称<input name="planName" maxlength="80" required autocomplete="off"></label><p role="status"></p><footer><button type="button">取消</button><button type="submit">保存并导出</button></footer></form>';
  document.body.append(dialog);
  const form=dialog.querySelector('form'),input=form.elements.planName,status=form.querySelector('[role="status"]'),cancel=form.querySelector('[type="button"]');
  const type=new URLSearchParams(location.search).get('layout')||'';
  let busy=false;
  button.onclick=()=>{status.textContent='';if(!input.value)input.value=type+'型仓储布局方案';dialog.showModal();input.select();};
  cancel.onclick=()=>dialog.close();dialog.oncancel=e=>{if(busy)e.preventDefault();};
  form.onkeydown=e=>e.stopPropagation();input.oninput=()=>input.setCustomValidity('');
  const fmt=n=>Number(n.toFixed(2)).toLocaleString('zh-CN');
  const counts=map=>[...map].map(([k,n])=>k+' × '+n).join('、')||'无';
  function report(name,r,now) {
    const doc=document.implementation.createHTMLDocument(name+' · 参数报告');
    doc.documentElement.lang='zh-CN';
    const el=(parent,tag,text)=>{const n=doc.createElement(tag);if(text!=null)n.textContent=text;parent.append(n);return n;};
    const meta=el(doc.head,'meta');meta.setAttribute('charset','UTF-8');doc.head.prepend(meta);
    el(doc.head,'style','body{font:15px/1.6 "Microsoft YaHei",sans-serif;color:#243f55;margin:36px auto;padding:0 20px;max-width:960px}h1,h2{line-height:1.3}h2{margin:24px 0 8px;font-size:18px}table{width:100%;border-collapse:collapse}td,th{padding:7px 9px;text-align:left;border:1px solid #bbcbd4}th{background:#eef3f5}img{display:block;width:min(100%,660px);height:auto;border:1px solid #c9d3da}tr{break-inside:avoid}@media print{body{margin:0;padding:0}thead{display:table-header-group}img{max-height:78vh;object-fit:contain}}');
    const table=(headers,rows)=>{const t=el(doc.body,'table'),tr=t.createTHead().insertRow();for(const h of headers)el(tr,'th',h);const b=t.createTBody();for(const row of rows){const tr=b.insertRow();for(const v of row)el(tr,'td',v);}};
    el(doc.body,'h1',name);el(doc.body,'p',type+' 型仓储布局　|　'+now.toLocaleString('zh-CN',{hour12:false}));
    const p=JSON.parse(document.documentElement.dataset.business||'{}');
    el(doc.body,'h2','业务基础参数');
    table(['项目','数值','项目','数值'],[
      ['仓库总面积',fmt(r.area)+' ㎡','存储条件',p.condition??'未填写'],
      ['包装类型',p.packageType??'未填写','单箱尺寸（cm）',p.boxSize??'未填写'],
      ['单箱重量（kg）',p.boxWeight??'未填写','日均入库 / 出库（箱）',(p.dailyIn??'未填写')+' / '+(p.dailyOut??'未填写')]
    ]);
    el(doc.body,'h2','功能区面积与设备清单');
    el(doc.body,'p',(r.pass?'布局符合要求':'布局未符合要求')+'；已利用面积（不重复）：'+fmt(r.used??0)+' ㎡；空间利用率：'+fmt(r.pct)+'%（'+LayoutGeometry.grade(r.pct)+'）。');
    table(['功能区','实际面积 / 占比','目标范围','实际配置及数量','配置检查'],r.rows.map((row,i)=>[...row.slice(0,3),counts(r.devices[i]),row[3]]));
    el(doc.body,'p','未归入唯一区域的设备：'+counts(r.unassigned));
    if(r.tips.length){el(doc.body,'h2','校验建议');const ul=el(doc.body,'ul');for(const s of r.tips)el(ul,'li',s);}
    el(doc.body,'h2','当前布局图');const image=el(doc.body,'img');image.src='布局图.png';image.alt='完整布局图';
    return '<!doctype html>\n'+doc.documentElement.outerHTML;
  }
  async function snapshot(board) {
    const copy=board.cloneNode(true);
    copy.id='plan-export-canvas';
    for(const node of [...copy.children])if(!node.classList.contains('obj'))node.remove();
    for(const node of copy.querySelectorAll('.selected,.multi-selected,.editing,.text-overflow'))node.classList.remove('selected','multi-selected','editing','text-overflow');
    const originals=[...board.querySelectorAll('.obj svg *')],symbols=[...copy.querySelectorAll('.obj svg *')];
    for(let i=0;i<symbols.length;i++){const css=getComputedStyle(originals[i]);for(const k of ['fill','stroke','stroke-width','stroke-dasharray','stroke-linecap','stroke-linejoin','vector-effect'])symbols[i].style.setProperty(k,css.getPropertyValue(k));}
    const images=[...board.querySelectorAll('.obj img')],cloned=[...copy.querySelectorAll('.obj img')];
    for(let i=0;i<images.length;i++){
      const img=images[i];await img.decode();const c=make('canvas'),ratio=Math.min(1,1024/Math.max(img.naturalWidth,img.naturalHeight));
      c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));c.getContext('2d').drawImage(img,0,0,c.width,c.height);cloned[i].src=c.toDataURL('image/png');
    }
    const w=board.clientWidth,h=board.clientHeight;
    copy.style.cssText='position:absolute;top:0;left:-20000px;overflow:hidden;background:white;isolation:isolate;border:0;box-sizing:content-box;width:'+w+'px;height:'+h+'px;zoom:1';
    document.body.append(copy);
    try{
      const canvas=await html2canvas(copy,{backgroundColor:'#ffffff',scale:2,width:w,height:h,logging:false});
      const blob=await new Promise((ok,no)=>canvas.toBlob(b=>b?ok(b):no(Error('无法生成布局图')),'image/png'));
      return new Uint8Array(await blob.arrayBuffer());
    }finally{copy.remove();}
  }
  form.onsubmit=async e=>{
    e.preventDefault();if(busy)return;
    const name=input.value.trim();
    if(!name){input.setCustomValidity('请填写方案名称');input.reportValidity();return;}
    busy=true;form.querySelectorAll('button,input').forEach(n=>n.disabled=true);status.textContent='正在生成布局图和参数报告…';
    try{
      const summary=report(name,review(),new Date()),png=await snapshot($('#board'));
      const zip=fflate.zipSync({'布局图.png':[png,{level:0}],'参数报告.html':fflate.strToU8(summary)});
      // One user-initiated download keeps the diagram and its report together.
      const url=URL.createObjectURL(new Blob([zip],{type:'application/zip'})),a=make('a');
      let base=name.replace(/[<>:"/\\|?*\x00-\x1f]/g,'_').replace(/[. ]+$/,'')||'布局方案';
      if(/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(base))base='方案_'+base;
      a.href=url;a.download=base+'.zip';document.body.append(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),60000);dialog.close();
    }catch(err){console.error('布局方案导出失败',err);status.textContent='未能生成方案文件，请确认设备图片已加载后重试。';}
    finally{busy=false;form.querySelectorAll('button,input').forEach(n=>n.disabled=false);}
  };
};
