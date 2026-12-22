window.LOG=[];window.R=null;
// PUB2(file, lang, foot, trmap|'auto', dates{slug:'YYYY-MM-DDTHH:MM:SS' UTC})
window.PUB2=async function(file,lang,foot,trmap,dates){
 const L=m=>window.LOG.push(m);
 try{
 const n=await (await fetch('/wp-admin/admin-ajax.php?action=rest-nonce')).text();
 const H={'X-WP-Nonce':n};const HJ={'X-WP-Nonce':n,'Content-Type':'application/json'};
 const arts=await (await fetch('https://raw.githubusercontent.com/scienceinquiry12-max/tensorcore-gpu-prices/tmp-articles/'+file+'?t='+Date.now())).json();
 const hf=getComputedStyle(document.querySelector('h1,h2,body')).fontFamily;
 const out={};
 for(const a of arts){
  const ex=await (await fetch('/wp-json/wp/v2/posts?status=publish,future,draft&slug='+a.SLUG+'&_fields=id',{headers:H})).json();
  if(ex.length){L('dup '+a.SLUG);out[a.SLUG]=ex[0].id;continue}
  // resolve translations
  let tr={};
  if(trmap==='auto'&&a.EN){
   const ep=await (await fetch('/wp-json/wp/v2/posts?status=publish,future,draft&slug='+a.EN+'&_fields=id',{headers:H})).json();
   if(ep.length){const t=await (await fetch('/wp-json/tc/v1/pll',{method:'POST',headers:HJ,body:JSON.stringify({type:'post',id:ep[0].id,lang:'en',tr:{}})})).json();Object.assign(tr,(t&&t.tr)||{en:ep[0].id})}else L('noEN '+a.EN);
  }else if(trmap&&a.EN&&trmap[a.EN]){const v=trmap[a.EN];if(typeof v==='object')Object.assign(tr,v);else tr.en=v}
  const c=document.createElement('canvas');c.width=1200;c.height=675;const x=c.getContext('2d');
  x.fillStyle='#0b0f1a';x.fillRect(0,0,1200,675);
  const g=x.createRadialGradient(960,430,20,960,430,620);g.addColorStop(0,'rgba(34,197,94,0.35)');g.addColorStop(1,'rgba(34,197,94,0)');x.fillStyle=g;x.fillRect(0,0,1200,675);
  x.strokeStyle='rgba(148,163,184,0.08)';x.lineWidth=1;for(let i=0;i<=1200;i+=40){x.beginPath();x.moveTo(i+.5,0);x.lineTo(i+.5,675);x.stroke()}for(let j=0;j<=675;j+=40){x.beginPath();x.moveTo(0,j+.5);x.lineTo(1200,j+.5);x.stroke()}
  x.fillStyle='#22c55e';x.font='600 20px ui-monospace,"JetBrains Mono",monospace';x.fillText(a.LABEL,80,108);
  x.fillStyle='#eef2f7';x.font='800 58px '+hf;
  const words=a.IMG.split(' ');let lines=[],cur='';for(const w of words){const t=cur?cur+' '+w:w;if(x.measureText(t).width>640&&cur){lines.push(cur);cur=w}else cur=t}lines.push(cur);
  lines.forEach((l,i)=>x.fillText(l,80,215+i*70));
  x.fillStyle='#94a3b8';x.font='500 22px ui-monospace,"JetBrains Mono",monospace';x.fillText(foot,80,590);
  const cx=870,cy=300,s=180;x.fillStyle='#22c55e';
  for(let k=0;k<13;k++){const p=cx+14+k*12.5;x.fillRect(p,cy-14,6,14);x.fillRect(p,cy+s,6,14);x.fillRect(cx-14,cy+14+k*12.5,14,6);x.fillRect(cx+s,cy+14+k*12.5,14,6)}
  x.fillStyle='#111827';x.fillRect(cx,cy,s,s);x.strokeStyle='#22c55e';x.lineWidth=3;x.strokeRect(cx,cy,s,s);
  x.fillStyle='#eef2f7';let cs=34;x.font='800 '+cs+'px '+hf;while(x.measureText(a.CHIP).width>s-24&&cs>14){cs-=2;x.font='800 '+cs+'px '+hf}
  x.textAlign='center';x.textBaseline='middle';x.fillText(a.CHIP,cx+s/2,cy+s/2);x.textAlign='left';x.textBaseline='alphabetic';
  const blob=await new Promise(r=>c.toBlob(r,'image/webp',0.9));
  const fd=new FormData();fd.append('file',blob,a.SLUG+'-cover.webp');fd.append('alt_text',a.IMG+' – '+a.LABEL.toLowerCase());fd.append('title',a.IMG);
  const m=await (await fetch('/wp-json/wp/v2/media',{method:'POST',headers:H,body:fd})).json();
  if(!m.id){L('media fail '+a.SLUG);continue}
  const body={title:a.TITLE,slug:a.SLUG,content:a.content,excerpt:a.EXCERPT,status:'draft',categories:a.CATS.split(',').map(Number),featured_media:m.id,author:1,lang:lang};
  const p=await (await fetch('/wp-json/wp/v2/posts',{method:'POST',headers:HJ,body:JSON.stringify(body)})).json();
  if(!p.id){L('post fail '+a.SLUG+' '+JSON.stringify(p).slice(0,150));continue}
  out[a.SLUG]=p.id;
  await fetch('/wp-json/wp/v2/media/'+m.id,{method:'POST',headers:HJ,body:JSON.stringify({post:p.id})});
  tr[lang]=p.id;
  const pl=await fetch('/wp-json/tc/v1/pll',{method:'POST',headers:HJ,body:JSON.stringify({type:'post',id:p.id,lang:lang,tr:tr})});
  const d=dates&&dates[a.SLUG];let st={status:'publish',slug:a.SLUG};
  if(d&&Date.parse(d+'Z')>Date.now()+10*60000)st={status:'future',date_gmt:d,slug:a.SLUG};
  const pu=await (await fetch('/wp-json/wp/v2/posts/'+p.id,{method:'POST',headers:HJ,body:JSON.stringify(st)})).json();
  const rm=await fetch('/wp-json/rankmath/v1/updateMeta',{method:'POST',headers:HJ,body:JSON.stringify({objectID:p.id,objectType:'post',meta:{rank_math_title:a.TITLE,rank_math_description:a.META,rank_math_focus_keyword:a.FKW}})});
  L(a.SLUG+' id'+p.id+' tr'+Object.keys(tr).join('')+' pll'+pl.status+' '+pu.status+' '+(pu.date_gmt||'')+' rm'+rm.status);
 }
 window.R=out;
 }catch(e){L('ERR '+e.message);window.R={err:e.message}}
};'pub2'
