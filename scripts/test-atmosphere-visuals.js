'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
function extractFunction(source,name){
 const start=source.indexOf('function '+name+'(');
 assert.ok(start>=0,'missing function '+name);
 const open=source.indexOf('{',start);let depth=0,quote=null,escaped=false,line=false,block=false;
 for(let i=open;i<source.length;i++){
  const ch=source[i],next=source[i+1];
  if(line){if(ch==='\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==='"'||ch==="'"){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return source.slice(start,i+1);
 }
 throw new Error('unclosed function '+name);
}
const names=['fpWeatherPalette','fpMixAtmosphereHex','fpAtmosphereVisualState'];
const context=vm.createContext({Math,Number,String});
vm.runInContext(names.map(name=>extractFunction(html,name)).join('\n')+';globalThis.result={mix:fpMixAtmosphereHex,state:fpAtmosphereVisualState}',context);
const {mix,state}=context.result;
assert.equal(mix(0x000000,0xffffff,0),0x000000,'zero blend preserves source');
assert.equal(mix(0x000000,0xffffff,1),0xffffff,'full blend reaches target');
assert.equal(mix(0x000000,0xffffff,.5),0x808080,'hex blending interpolates each RGB channel');
const types=['forest','grass','agri','frozen','desert','volcanic','ocean','rocky','mineral','unknown'];
const weather=['Clear','Rain','Fog','Wind','Dust storm','Sandstorm','Heat wave','Snow','Blizzard','Extreme cold','Volcanic ash','Heat event','Electrical storm','Giant storm systems'];
for(const planet of types)for(const condition of weather){
 const visual=state(planet,condition,.5,.002,0);
 for(const key of ['skyColor','fogColor','ambientColor','sunColor'])assert.ok(Number.isInteger(visual[key])&&visual[key]>=0&&visual[key]<=0xffffff,planet+' '+condition+' '+key+' must be a valid hex color');
 for(const key of ['fogNear','fogFar','ambientIntensity','sunIntensity'])assert.ok(Number.isFinite(visual[key])&&visual[key]>0,planet+' '+condition+' '+key+' must be positive and finite');
 assert.ok(visual.fogFar>visual.fogNear,planet+' '+condition+' fog range must remain ordered');
}
const day=state('ocean','Clear',1,0,0),night=state('ocean','Clear',0,0,0);
assert.notEqual(day.skyColor,night.skyColor,'day and night must have different sky colors');
assert.ok(day.ambientIntensity>night.ambientIntensity,'daylight must raise ambient illumination');
assert.ok(day.sunIntensity>night.sunIntensity,'daylight must raise directional illumination');
const storm=state('desert','Sandstorm',.7,.014,0),clear=state('desert','Clear',.7,0,0);
assert.notEqual(storm.skyColor,clear.skyColor,'weather must tint the sky');
assert.ok(storm.fogFar<clear.fogFar,'dense weather must shorten atmospheric visibility');
const flash=state('volcanic','Electrical storm',.2,.004,.12),noFlash=state('volcanic','Electrical storm',.2,.004,0);
assert.ok(flash.sunIntensity>noFlash.sunIntensity+1.9,'storm flash must layer on the base solar intensity');
assert.ok(html.includes('fpApplyAtmosphereVisuals(state.daylight);'),'day/night update must refresh the shared atmosphere state');
assert.ok(html.includes('curP.type!==FP_WEATHER.lastPlanetType'),'switching planet biomes must refresh atmospheric colors even if weather name is unchanged');
assert.ok(html.includes('plScene.fog.color.setHex(state.fogColor)'),'fog color must track the computed atmosphere');
assert.ok(html.includes('planetAmbient.color.setHex(state.ambientColor)'),'ambient lighting must track the computed atmosphere');
assert.ok(html.includes('planetSun.color.setHex(state.sunColor)'),'sunlight color must track the computed atmosphere');
assert.ok(!html.includes('planetSun.intensity=2.7'),'storm effects must not permanently overwrite the day/night solar intensity');
console.log('Stage 66 atmosphere tests passed: planet-specific skies, day/night blending, weather tint and fog distance, ordered fog ranges, storm flash layering, and shared light-state integration.');
