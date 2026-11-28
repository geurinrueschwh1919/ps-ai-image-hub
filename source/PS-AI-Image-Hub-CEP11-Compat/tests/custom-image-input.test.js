"use strict";
const test=require('node:test'),assert=require('node:assert/strict');
const {OpenAICompatibleProvider}=require('../client/js/providers/openAICompatibleProvider');
const {normalizeProviderConfig}=require('../client/js/providers/providerConfig');
const {ProviderStore}=require('../client/js/storage/providerStore');
const {buildGenerationRequest}=require('../client/js/generation/requestBuilder');
function fixture(images,endpoint='/v1/images/edits') {let request;const initial={id:'custom-test',displayName:'Custom',type:'openai-compatible',baseUrl:'https://mock.invalid',endpointPath:'/v1/images/generations',imageEndpointPath:endpoint,modelId:'gpt-image-2',authType:'none'};const values=new Map(),storage={setItem:(k,v)=>values.set(k,v),getItem:k=>values.get(k)};new ProviderStore({storage}).save([normalizeProviderConfig(initial)]);const config=new ProviderStore({storage}).load()[0];const provider=new OpenAICompatibleProvider(config,{secretStore:{get:()=>null},apiClient:{async requestJson(url,options){request={url,...options};return{data:[]};}}});return {provider,send:async()=>{await provider.generate(buildGenerationRequest({providerId:config.id,modelId:config.modelId,prompt:'test',imageInputs:images}));return request;}};}
const image=n=>({mimeType:'image/png',base64:btoa('fixture-'+n)});
test('custom provider reload enables image/canvas/selection capability and uploads ordered image bytes',async()=>{const f=fixture({mainImage:image('selection'),referenceImages:[image('reference')]});assert.equal(f.provider.getCapabilities().supportsImageToImage,true);assert.equal(f.provider.getCapabilities().supportsMultipleReferences,true);const r=await f.send();assert.equal(r.url,'https://mock.invalid/v1/images/edits');assert.equal(r.headers['Content-Type'],undefined);const files=r.body.getAll('image[]');assert.equal(files.length,2);assert.equal(await files[0].text(),'fixture-selection');assert.equal(await files[1].text(),'fixture-reference');assert.equal(r.body.get('model'),'gpt-image-2');});
test('single image uses file upload and configured image endpoint survives storage',async()=>{const f=fixture({mainImage:image('canvas')},'/custom/edit');const r=await f.send();assert.equal(r.url,'https://mock.invalid/custom/edit');assert.equal(await r.body.get('image').text(),'fixture-canvas');});
test('text-only requests retain JSON generation route',async()=>{const r=await fixture({}).send();assert.equal(r.url,'https://mock.invalid/v1/images/generations');assert.equal(r.headers['Content-Type'],'application/json');assert.equal(JSON.parse(r.body).prompt,'test');});
test('invalid local image is rejected without network submission',async()=>{await assert.rejects(fixture({mainImage:{base64:'not valid base64!'}}).send());});

const {buildOpenAICompatibleHttpRequest,joinUrl}=require('../client/js/generation/requestBuilder');
test('OpenAI root and versioned base URLs produce the same generation and upload endpoints',()=>{
  for(const baseUrl of ['https://4router.ai','https://4router.ai/v1','https://4router.ai/v1/']) {
    const config={baseUrl,endpointPath:'/v1/images/generations',imageEndpointPath:'/v1/images/edits',authType:'none'};
    assert.equal(buildOpenAICompatibleHttpRequest({modelId:'gpt-image-2',prompt:'test'},config).url,'https://4router.ai/v1/images/generations');
    assert.equal(buildOpenAICompatibleHttpRequest({modelId:'gpt-image-2',prompt:'test',mainImage:image('canvas')},config).url,'https://4router.ai/v1/images/edits');
  }
});
test('custom and absolute endpoints retain their configured meaning; generic joining is unchanged',()=>{
  const config={baseUrl:'https://mock.invalid/v1',endpointPath:'/custom/images',authType:'none'};
  assert.equal(buildOpenAICompatibleHttpRequest({prompt:'test'},config).url,'https://mock.invalid/v1/custom/images');
  config.endpointPath='https://other.invalid/v1/images/generations';
  assert.equal(buildOpenAICompatibleHttpRequest({prompt:'test'},config).url,config.endpointPath);
  assert.equal(joinUrl('https://mock.invalid/v1','/v1/custom'),'https://mock.invalid/v1/v1/custom');
});

test('custom OpenAI request carries safe context so HTTP errors display actual service status',async()=>{const r=await fixture({}).send();assert.deepEqual(r.diagnostics,{provider:'custom-test',model:'gpt-image-2',stage:'submit'});assert.equal(r.diagnostics.apiKey,undefined);});

test('synchronous image generation uses generation timeout and auto size without another submission',()=>{const r=buildOpenAICompatibleHttpRequest({modelId:'gpt-image-2',prompt:'test',aspectRatio:'auto',mainImage:image('selection')},{baseUrl:'https://mock.invalid',authType:'none'});assert.equal(r.body.get('size'),'auto');});
test('custom generation does not inherit the 25 second connection budget',async()=>{const r=await fixture({}).send();assert.equal(r.timeout,600000);assert.equal(r.timeoutContext,'generation');});
