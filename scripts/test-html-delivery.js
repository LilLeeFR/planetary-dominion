'use strict';
const fs=require('node:fs');
const vm=require('node:vm');
const assert=require('node:assert/strict');
const html=fs.readFileSync('index.html','utf8');
const downloadableHtml=fs.readFileSync('index.html.html','utf8');
assert.equal(downloadableHtml,html,'the repository standalone HTML artifact matches the complete current game source');
const scripts=html.split('<script').slice(1).map(part=>part.slice(part.indexOf('>')+1).split('</script>')[0]).filter(code=>code.trim());
assert.ok(scripts.length,'game inline script exists');
for(let i=0;i<scripts.length;i++)new vm.Script(scripts[i],{filename:'index.html inline script '+(i+1)});
function extract(name){
 const start=html.indexOf('function '+name+'(');assert.notEqual(start,-1,'function exists: '+name);
 const open=html.indexOf('{',start);let depth=0,quote=null,escape=false;
 for(let i=open;i<html.length;i++){
  const ch=html[i];
  if(quote){if(escape)escape=false;else if(ch==='\\')escape=true;else if(ch===quote)quote=null;continue}
  if(ch==="'"||ch==='"'||ch===String.fromCharCode(96)){quote=ch;continue}
  if(ch==='{')depth++;
  if(ch==='}'&&--depth===0)return html.slice(start,i+1);
 }
 throw new Error('Unclosed function '+name);
}
const builder=extract('buildStandaloneGameHTML'),downloader=extract('downloadGameHTML');
assert.ok(builder.includes('document.documentElement.cloneNode(true)'),'standalone source clones the complete document');
assert.ok(builder.includes('script.textContent.includes("window.PD_ICE_SERVERS=")')&&builder.includes('script.remove()'),'server-injected TURN credentials are removed from exported HTML');
assert.ok(builder.includes('return "<!DOCTYPE html>'),'export is a complete HTML document');
assert.ok(downloader.includes('new Blob([buildStandaloneGameHTML()]'),'download contains the standalone source');
assert.ok(downloader.includes('a.download="planetary-dominion.html"'),'download has a stable HTML filename');
assert.ok(downloader.includes('URL.createObjectURL(blob)'),'download uses a browser object URL');
assert.ok(html.includes('btn("COPY ALL HTML CODE",copyAllHTML'),'startup menu exposes Copy All HTML Code');
assert.ok(html.includes('btn("DOWNLOAD COMPLETE HTML",downloadGameHTML'),'startup menu exposes a downloadable HTML file');
const copy=html.slice(html.indexOf('async function copyAllHTML()'),html.indexOf('function downloadGameHTML()'));
assert.ok(copy.includes('buildStandaloneGameHTML()'),'clipboard export uses the same sanitized standalone source');
console.log('Stage 55 HTML delivery tests passed: complete standalone HTML, clipboard and file download actions, startup-screen access, and TURN credential sanitization.');
