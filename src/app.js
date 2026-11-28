'use strict';
const Z=globalThis.ZeroBudget;
const $=id=>document.getElementById(id);
const el=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e;};
const labels={fits:'Within published cap',exceeds:'Over published cap',check:'Check your account',local:'Device-dependent'};
function draw(){
  let limits;
  try{
    if(!$('daily').value||!$('peak').value)throw Error('Enter daily and peak request counts.');
    limits=Z.plan({daily:Number($('daily').value),peak:Number($('peak').value),neurons:$('neurons').value===''?null:Number($('neurons').value)});$('error').textContent='';
  }catch(e){$('error').textContent=e.message;}
  $('cards').replaceChildren(...Z.providers.map(p=>{
    const c=el('article',undefined,'provider'),top=el('div',undefined,'card-top');top.append(el('span',p.type,'kicker'),el('span',p.tag,'chip'));c.append(top,el('h3',p.name),el('p',p.quota,'quota'));
    if(limits){const box=el('div',undefined,'verdict '+limits[p.id].status);box.append(el('strong',labels[limits[p.id].status]),el('span',limits[p.id].summary));c.append(box);}
    c.append(el('p',p.detail),el('p',p.billing,'billing'),el('p',p.caution,'caution'));
    const links=el('div',undefined,'links');for(const [url,title] of [[p.link,'Pricing / source'],[p.docs,'More documentation']]){const a=el('a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}c.append(links);return c;
  }));
}
for(const id of ['daily','peak','neurons'])$(id).addEventListener('input',draw);
let models=[],source='No registry loaded.';
function modelList(){
  const q=$('search').value.toLowerCase().trim(), matches=models.filter(m=>(m.name+' '+m.id).toLowerCase().includes(q));
  $('model-count').textContent=`${matches.length} matching / ${models.length} accepted · ${source}`;
  const rows=matches.map(m=>{const r=el('tr');r.append(el('td',m.name),el('td',m.id,'mono'),el('td',m.context===null?'Not reported':m.context.toLocaleString()));const td=el('td'),b=el('button','Use model','minor');b.type='button';b.addEventListener('click',()=>{$('code').value=Z.example(m.id);$('selected').textContent=m.id;$('example').scrollIntoView({behavior:'smooth'});});td.append(b);r.append(td);return r;});
  $('models').replaceChildren(...rows);$('model-empty').hidden=rows.length>0;
}
function accept(payload,origin){models=Z.freeModels(payload);source=origin+' · '+new Date().toISOString();modelList();}
$('refresh').addEventListener('click',async()=>{
  $('refresh').disabled=true;$('registry-status').textContent='Requesting public model metadata…';
  try{const r=await fetch('https://openrouter.ai/api/v1/models',{credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)});if(!r.ok)throw Error('HTTP '+r.status);const t=await r.text();if(t.length>8_000_000)throw Error('Response too large.');accept(JSON.parse(t),'Live metadata response');$('registry-status').textContent='Metadata loaded; no inference or billing check was performed.';}
  catch(e){$('registry-status').textContent='Could not refresh: '+e.message+'. You can import a saved public JSON response instead. Existing results were not replaced.';}
  finally{$('refresh').disabled=false;}
});
$('import').addEventListener('change',async e=>{const f=e.target.files[0];if(!f)return;try{if(f.size>8_000_000)throw Error('File exceeds 8 MB.');accept(JSON.parse(await f.text()),'Imported metadata (original date unknown)');$('registry-status').textContent='Imported file; authenticity and freshness are not verified.';}catch(err){$('registry-status').textContent='Import failed: '+err.message;}finally{e.target.value='';}});
$('search').addEventListener('input',modelList);
$('router').addEventListener('click',()=>{$('code').value=Z.example('openrouter/free');$('selected').textContent='openrouter/free';});
$('copy').addEventListener('click',async()=>{try{await navigator.clipboard.writeText($('code').value);$('copy-status').textContent='Copied.';}catch{$('code').select();$('copy-status').textContent='Select and copy the example manually.';}});
$('reviewed').textContent=Z.reviewed;$('code').value=Z.example('openrouter/free');draw();modelList();
