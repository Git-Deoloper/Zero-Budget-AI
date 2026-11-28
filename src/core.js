/* Pure functions shared by the browser and Node tests. No network or side effects. */
(function (root) {
  'use strict';
  const reviewed = '2026-11-28';
  const providers = [
    {id:'openrouter',name:'OpenRouter',type:'Hosted',tag:'Quantified free tier',quota:'50 requests/day; 20 requests/minute',detail:'Use explicit :free model variants or the free router. Failed attempts consume quota; model availability varies. Higher daily limits require a credit purchase.',caution:'API key required for inference. Provider data policies vary. Check the free-model terms before sending private data.',link:'https://openrouter.ai/collections/free-models/',docs:'https://openrouter.ai/docs/api/api-reference/models/get-models',billing:'No credit purchase required for :free variants.'},
    {id:'groq',name:'GroqCloud',type:'Hosted',tag:'Account-specific limits',quota:'Model and organization-specific limits',detail:'The Free tier has request and token caps. Review your account limits for the model you select.',caution:'Remain on Free; upgrading to Developer enables usage charges. Data handling and model availability require separate review.',link:'https://console.groq.com/docs/rate-limits',docs:'https://console.groq.com/docs/billing-faqs',billing:'Payment method required to upgrade to Developer.'},
    {id:'gemini',name:'Gemini Developer API',type:'Hosted',tag:'Account-specific limits',quota:'Selected models have free input and output',detail:'Verify the model, service tier and active project quota. Free access does not cover every model or feature.',caution:'Google says free-tier content may be used to improve its products. Avoid confidential data; review applicable terms and do not enable billing if your budget is zero.',link:'https://ai.google.dev/gemini-api/docs/pricing',docs:'https://ai.google.dev/gemini-api/docs/rate-limits',billing:'Free project versus paid project; check account eligibility.'},
    {id:'cloudflare',name:'Cloudflare Workers AI',type:'Hosted',tag:'Quantified free allocation',quota:'10,000 neurons/day on Workers Free',detail:'Neurons are compute units, not tokens or requests. The free plan rejects usage past the allocation; some models require paid billing even below it.',caution:'Paid plans can charge for overages. Confirm that your chosen model is eligible on Workers Free.',link:'https://developers.cloudflare.com/workers-ai/platform/pricing/',docs:'https://developers.cloudflare.com/workers-ai/models/',billing:'Stay on Workers Free; avoid prepaid or paid-only models.'},
    {id:'local',name:'Local inference',type:'Local',tag:'No hosted inference fee',quota:'Limited by your own hardware',detail:'Run a downloaded model locally with a compatible runtime such as Ollama. Model size, memory, disk space and performance depend on your device.',caution:'Hardware, electricity and downloads are not free. Check model licensing and use local mode, not a cloud model.',link:'https://ollama.com/',docs:'https://docs.ollama.com/api/introduction',billing:'No hosted API fee for local-only inference.'}
  ];
  function plan({daily,peak,neurons}) {
    if (!Number.isSafeInteger(daily)||daily<0||!Number.isSafeInteger(peak)||peak<0||peak>daily) throw Error('Enter whole nonnegative counts; peak per minute cannot exceed daily requests.');
    if (neurons!==null && (!Number.isFinite(neurons)||neurons<0)) throw Error('Neurons per request must be nonnegative.');
    const total = neurons===null ? null : daily*neurons;
    if (total!==null && !Number.isFinite(total)) throw Error('Neuron estimate is too large.');
    return {
      openrouter:{status:daily<=50&&peak<=20?'fits':'exceeds',summary:`${daily} / 50 daily; ${peak} / 20 peak per minute`,dailyRemaining:50-daily,peakRemaining:20-peak},
      cloudflare:{status:total===null?'check':total<=10000?'fits':'exceeds',summary:total===null?'Enter your estimated neurons/request to compare.':`${Math.round(total*100)/100} / 10,000 neurons per day`},
      groq:{status:'check',summary:'Compare your selected model against the limits in your account.'},
      gemini:{status:'check',summary:'Confirm your selected model, free project and account quotas.'},
      local:{status:'local',summary:'No hosted request quota; check device resources.'}
    };
  }
  // Pricing fields must be decimal strings; reject numbers, coercion and exponent notation.
  function exactZero(v){return typeof v==='string'&&/^0+(?:\.0+)?$/.test(v);}
  function freeModels(payload){
    if (!payload || !Array.isArray(payload.data)) throw Error('Expected an OpenRouter models response with a data array.');
    if(payload.data.length>10000) throw Error('Model list exceeds 10,000 entries.');
    const out=[],seen=new Set();
    for(const m of payload.data){
      if (!m||typeof m.id!=='string'||!/^[-A-Za-z0-9_.]+\/[-A-Za-z0-9_.]+(?::free)?$/.test(m.id)||!(m.id.endsWith(':free')||m.id==='openrouter/free')||seen.has(m.id)) continue;
      if(!m.pricing||typeof m.pricing!=='object'||Array.isArray(m.pricing)||!exactZero(m.pricing.prompt)||!exactZero(m.pricing.completion)||!Object.values(m.pricing).every(exactZero)) continue;
      if(!Array.isArray(m.architecture?.input_modalities)||!m.architecture.input_modalities.includes('text')||!Array.isArray(m.architecture?.output_modalities)||!m.architecture.output_modalities.includes('text')) continue;
      seen.add(m.id);
      out.push({id:m.id,name:typeof m.name==='string'?m.name.slice(0,160):m.id,context:Number.isSafeInteger(m.context_length)&&m.context_length>0?m.context_length:null});
    }
    return out.sort((a,b)=>(b.context??0)-(a.context??0)||a.id.localeCompare(b.id));
  }
  function example(model){
    if(typeof model!=='string'||!/^[-A-Za-z0-9_.]+\/[-A-Za-z0-9_.]+(?::free)?$/.test(model)||!(model.endsWith(':free')||model==='openrouter/free')) throw Error('Only the documented free router or explicit :free IDs are supported.');
    return `# POSIX shell: set OPENROUTER_API_KEY in your environment first.\n# Review current pricing and account limits before running.\ncurl --fail-with-body --max-time 60 https://openrouter.ai/api/v1/chat/completions \\\n  -H "Authorization: Bearer $OPENROUTER_API_KEY" \\\n  -H 'Content-Type: application/json' \\\n  --data '${JSON.stringify({model,messages:[{role:'user',content:'Explain a binary search in three sentences.'}],max_tokens:256})}'`;
  }
  const api={reviewed,providers,plan,exactZero,freeModels,example};
  if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.ZeroBudget=api;
})(globalThis);
