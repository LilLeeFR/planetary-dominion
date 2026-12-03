'use strict';

const fs = require('node:fs');
const assert = require('node:assert/strict');

const html = fs.readFileSync('index.html', 'utf8');

assert.match(html, /function renderPixelCap\(\)\{[^}]*return touch\?1\.25:1\.6\}/,
  'adaptive rendering caps device pixel ratio more aggressively on touch devices');
assert.match(html, /const budget=touch\?1500:2200/,
  'planet decoration instance count has a lower touch-device budget');
assert.match(html, /function updatePlanetLOD\(\)\{[^}]*ratio<5\.5\?4:ratio<15\?3:2/,
  'solar-system planet geometry uses distance-based LOD');
assert.match(html, /const old=p\.sm\.geometry;p\.sm\.geometry=surfaceGeo\(p,level\);p\._lod=level;if\(old\)old\.dispose\(\)/,
  'replaced LOD geometry is disposed instead of leaked');
assert.match(html, /function clearGroup\(g\)\{[^}]*x\.geometry\.dispose\(\)[^}]*m\.dispose\(\)/,
  'removed scene groups dispose their geometry and materials');
assert.match(html, /if\(simAcc>=\.08\)/,
  'foreground simulation uses a bounded fixed-step cadence');
assert.match(html, /if\(backgroundAcc>=\.5\)/,
  'background colony simulation is throttled to a lower update cadence');

assert.match(html, /function scheduleGameLoop\(\)\{if\(!gameLoopFrame&&!document\.hidden\)gameLoopFrame=requestAnimationFrame\(loop\)\}/,
  'animation scheduling is guarded against hidden documents and duplicate frames');
assert.match(html, /function loop\(now\)\{gameLoopFrame=0;[^\n]*\nif\(document\.hidden\)return/,
  'render loop exits without scheduling another frame when the tab is hidden');
assert.match(html, /if\(document\.hidden\)\{if\(gameLoopFrame\)cancelAnimationFrame\(gameLoopFrame\);gameLoopFrame=0;/,
  'visibility changes cancel any queued animation frame');
assert.match(html, /last=performance\.now\(\);say\("Simulation resumed"\);scheduleGameLoop\(\)/,
  'animation loop restarts with a fresh frame delta when the tab becomes visible');
assert.match(html, /restoreAuthSession\(\);scheduleGameLoop\(\)/,
  'initial game startup uses the guarded animation scheduler');

console.log('Performance optimization tests passed: adaptive pixel ratio, touch instance budget, distance LOD, GPU resource disposal, throttled simulation, and hidden-tab animation suspension/resume.');
