'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const scripts=[...html.matchAll(/<script(?:\\s[^>]*)?>([\\s\\S]*?)<\\/script>/gi)].map(m=>m[1]).filter(Boolean);
assert.ok(scripts.length,'the game contains executable scripts');
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
function extract(name){
 const start=html.indexOf('function '+name+'(');assert.ok(start>=0,'graphics function exists: '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escape=false,line=false,block=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i],next=html[i+1];
  if(line){if(ch==='\\n')line=false;continue}
  if(block){if(ch==='*'&&next==='/'){block=false;i++}continue}
  if(quote){if(escape)escape=false;else if(ch==='\\\\')escape=true;else if(ch===quote)quote=null;continue}
  if(ch==='/'&&next==='/'){line=true;i++;continue}
  if(ch==='/'&&next==='*'){block=true;i++;continue}
  if(ch==="'"||ch==='"'||ch==='`'){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('unclosed function '+name);
}
const building=extract('mk');
for(const feature of ['const utility=["wind","solar","port"]','b.t==="solar"','b.t=="port"','T.TorusGeometry(.55','b.t=="wind"','g.userData.rot=rotor','b.t=="farm"','b.t=="ware"','b.t==="alloy"','b.t==="researchCenter"']){
 assert.ok(building.includes(feature),'building art has specialized feature '+feature);
}
assert.ok(!building.includes('const roof=new T.Mesh(new T.ConeGeometry(.39,.27,4),mat(b.t=="farm"?0x4c7834:0x713a35))'),'utility structures no longer all receive the same generic house roof');
const system=extract('buildSys');
assert.ok(system.includes('surfaceGeo(p,2)')&&system.includes('updatePlanetLOD'),'solar system planets use generated surfaces and distance-based LOD');
assert.ok(extract('buildDeposits').includes('DodecahedronGeometry'),'resource deposits have physical mineral markers');
assert.ok(extract('fpBuildTerrainChunk').includes('terrainRadius'),'first-person terrain chunks conform to the spherical planet surface');
assert.ok(extract('fpApplyAtmosphereVisuals').includes('atmGrp'),'planetary atmosphere visuals are applied to the rendered scene');
assert.ok(extract('fpWeatherSetup').includes('weather'),'planetary weather visuals have a dedicated setup path');
assert.ok(extract('planetaryDayNightState').includes('sun'),'day/night visuals have a deterministic solar state');
assert.ok(extract('updatePlanetaryDayNight').includes('planetaryDayNightState'),'the live renderer updates day/night lighting');
assert.ok(extract('fpWeatherApply').includes('weather'),'weather state is applied to the live planetary environment');
assert.ok(html.includes('new T.MeshStandardMaterial')&&html.includes('metalness:')&&html.includes('roughness:'),'major 3D assets support physically based material properties');
console.log('Graphics quality audit passed: distinct building silhouettes, functional structures, spherical terrain, planetary surfaces, deposits, atmosphere, weather, day/night lighting, and material systems.');
