(() => {
  'use strict';
  const tidy = s => s.normalize('NFKC').toLowerCase().replace(/[\s·•\-()（）]/g, '');
  const baseName = s => s.normalize('NFKC').trim().replace(/\s*\(?\d+(?:\.\d+)?\s*(?:kg|g|ml|l|千克|公斤|克|斤|毫升|升)(?:\s*[/每]\s*(?:箱|袋|盒|瓶))?\)?$/i,'').trim();
  const family = [
    ['红枣','干红枣','大枣','灰枣','骏枣'], ['芥蓝','芥兰'], ['蓝牙耳机','无线蓝牙耳机','真无线耳机'],
    ['土豆','马铃薯'], ['西红柿','番茄']
  ];
  const blocked = /插画|插画风|卡通|图标|手绘|绘画|线稿|素材包|渲染图|合成图|示意图|教程|表情包|海报|效果图|壁纸|设计稿|logo|矢量|模型|ai生成|ai绘|aigc|漫画|二维码|简笔画|怎么画/i;
  const otherItems = ['蛋糕','奶茶','酸奶','燕麦','豆浆','饼干','面包','糕点','饮料','奶昔','果汁','糖浆','甜品','罐头','八宝粥','凉拌','炖汤','炒饭','食谱','菜谱','做法','茶包','花茶','泡水','枣泥','枣夹核桃','红枣夹','枣片','枣糕','粽子','耳机套','耳套','保护套','保护壳','手机壳','充电线','配件','拆解','维修','苹果手机','iphone','ipad','笔记本电脑','一体机'];
  const nonProduct = /功效|营养价值|怎么选|哪款好|品牌排行|排行榜|评测对比|如何选|推荐榜/i;
  const hostOK = url => {try{ const u=new URL(url); return u.protocol==='https:' && /^img\d+\.baidu\.com$/i.test(u.hostname) && !u.username && !u.password; }catch{return false;}};
  const simplify = value => String(value||'').replace(/<\/?strong>/gi,'').replace(/&nbsp;/gi,' ').trim();
  function rank(row,name) {
    const title=simplify(row.fromPageTitleEnc || row.fromPageTitle), t=tidy(title), key=tidy(baseName(name));
    if(!key || !hostOK(row.thumbURL) || !/^(?:jpe?g|png|webp)$/i.test(row.type||'') ||
        Number(row.is_gif)||Number(row.isVideoSource)||blocked.test(t)||nonProduct.test(t)) return null;
    if(otherItems.some(x=>!key.includes(x) && t.includes(x))) return null;
    const aliases=family.find(group=>group.includes(key))||[];
    const exact=t.includes(key), hit=exact||aliases.some(s=>t.includes(s));
    if(!hit || (key.length===1 && t!==key))return null;
    const w=Number(row.width), h=Number(row.height);
    if(w && h && (Math.min(w,h)<100 || w/h>3 || h/w>3))return null;
    const score=(exact?15:8)+(t===key?20:0)+(t.startsWith(key)?4:0)
      +(/实拍|实物|白底|商品图|产品图|鲜果|免洗|皮薄肉厚|产品展示/.test(t)?8:0)
      +(Number(row.isCommodity)===1?3:0) - Math.min(6,t.length/25);
    return {score,title,url:row.thumbURL};
  }
  const cache=new Map();
  let active;
  function decode(url,signal) {
    return new Promise((resolve,reject)=>{
      const img=new Image();img.referrerPolicy='no-referrer';
      const finish=(fn,v)=>{clearTimeout(timer);signal.removeEventListener('abort',cancel);img.onload=img.onerror=null;fn(v);};
      const fail=()=>finish(reject,Error('photo unavailable')),cancel=()=>{img.removeAttribute('src');fail();};
      const timer=setTimeout(cancel,3000);
      if(signal.aborted){cancel();return;}
      signal.addEventListener('abort',cancel,{once:true});
      img.onload=()=>img.naturalWidth>=64 && img.naturalHeight>=64?finish(resolve,img):fail();
      img.onerror=fail;img.src=url;
    });
  }
  async function show(name) {
    active?.abort();
    const task=new AbortController();active=task;
    const host=document.getElementById('emoji'), label=document.createElement('small');
    host.replaceChildren(label);host.dataset.empty='';host.removeAttribute('title');
    const phrase=baseName(name),key=tidy(phrase);
    label.textContent='正在找图';
    if(!key || key.length>100){label.textContent='暂无匹配照片';return;}
    const limit=setTimeout(()=>task.abort(),12000);
    try {
      const query=new URLSearchParams({tn:'resultjson_com',ipn:'rj',ct:'201326592',word:phrase+' 实物',pn:'0',rn:'24'});
      let candidates=[];
      if(cache.has(key))candidates.push(cache.get(key));
      async function display(c) {
        const img=await decode(c.url,task.signal);
        if(task!==active || task.signal.aborted)return false;
        img.alt=name+'商品照片';host.replaceChildren(img);delete host.dataset.empty;
        if(cache.size>=64)cache.delete(cache.keys().next().value);
        cache.set(key,c);return true;
      }
      if(candidates.length){try{if(await display(candidates[0]))return;}catch{cache.delete(key);}}
      const response=await fetch('https://image.baidu.com/search/acjson?'+query,{signal:task.signal,credentials:'omit',referrerPolicy:'no-referrer'});
      if(!response.ok)throw Error('image search unavailable');
      const results=await response.json();
      if(!Array.isArray(results.data))throw Error('image search unavailable');
      candidates=results.data.map(row=>rank(row,name)).filter(Boolean).sort((a,b)=>b.score-a.score).slice(0,4);
      for(const c of candidates){if(task.signal.aborted)break;try{if(await display(c))return;}catch{}}
      if(task===active)label.textContent=candidates.length?'照片未加载':'暂无匹配照片';
    } catch {
      if(task===active)label.textContent='联网找图失败';
    } finally {clearTimeout(limit);}
  }
  window.pickingPhotoSearch={show};
})();
