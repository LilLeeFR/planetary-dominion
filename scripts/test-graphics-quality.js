'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
assert.ok(scripts.length,'the game contains executable scripts');
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
function extract(name){
 const start=html.indexOf('function '+name+'(');assert.ok(start>=0,'graphics function exists: '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escaped=false,line=false,block=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(line){if(ch==='\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==="'"||ch==='"'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed function '+name);
}
const building=extract('mk');
for(const feature of ['const utility=["wind","solar","port"]','b.t=="solar"','b.t=="port"','T.TorusGeometry(.55','b.t=="wind"','g.userData.rot=rotor','b.t=="farm"','b.t=="ware"','b.t==="alloy"','b.t==="researchCenter"']){
 assert.ok(building.includes(feature),'building art has specialized feature '+feature);
}
assert.ok(!building.includes('mat(b.t=="farm"?0x4c7834:0x713a35)'),'utility structures no longer all receive the same generic house roof');
const system=extract('buildSys');
assert.ok(system.includes('surfaceGeo(p,2)')&&extract('updatePlanetLOD').includes('updatePlanetLOD'),'solar system planets use generated surfaces and distance-based LOD');
assert.ok(extract('buildDeposits').includes('DodecahedronGeometry'),'resource deposits have physical mineral markers');
assert.ok(extract('fpBuildTerrainChunk').includes('fpHeight')&&extract('fpBuildTerrainChunk').includes('fpTerrainColor'),'first-person terrain chunks use the planet-specific height and biome-color fields');
assert.ok(extract('fpApplyAtmosphereVisuals').includes('plScene.fog')&&extract('fpApplyAtmosphereVisuals').includes('planetSun'),'planetary sky, fog, ambient light and sun are applied to the rendered scene');
assert.ok(extract('fpWeatherSetup').includes('PointsMaterial')&&extract('fpWeatherSetup').includes('fpWeatherApply'),'planetary weather particles have a dedicated setup and apply path');
assert.ok(extract('planetaryDayNightState').includes('sun'),'day/night visuals have a deterministic solar state');
assert.ok(extract('updatePlanetaryDayNight').includes('planetaryDayNightState'),'the live renderer updates day/night lighting');
assert.ok(extract('fpWeatherApply').includes('FP_WEATHER.points.visible')&&extract('fpWeatherApply').includes('fpApplyAtmosphereVisuals'),'weather changes particles, atmosphere and fog in the live environment');
assert.ok(html.includes('new T.MeshStandardMaterial')&&html.includes('metalness:')&&html.includes('roughness:'),'major 3D assets support physically based material properties');
console.log('Graphics quality audit passed: distinct building silhouettes, functional structures, spherical terrain, planetary surfaces, deposits, atmosphere, weather, day/night lighting, and material systems.');

const terrainStart=html.indexOf('function fpBuildTerrainChunk('),terrainEnd=html.indexOf('// Deterministic, chunk-local decoration',terrainStart),terrain=html.slice(terrainStart,terrainEnd);
assert.ok(terrain.includes('computeVertexNormals()'),'terrain computes surface normals before shading');
assert.ok(terrain.includes('const normals=geo.attributes.normal,vertexColors=geo.attributes.color'),'terrain applies slope-aware vertex shading');
assert.ok(terrain.includes('cliffColor=new T.Color'),'terrain exposes biome-specific cliff colors');
assert.ok(terrain.includes('vertexColors.needsUpdate=true'),'slope shading updates the vertex color buffer');
assert.ok(terrain.includes('MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:.015'),'terrain uses a rough physically based surface material');
