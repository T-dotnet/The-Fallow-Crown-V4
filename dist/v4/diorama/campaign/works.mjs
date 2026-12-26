// Acts IV and V and the dungeon are fought with the same modules, so in the
// package the model viewer can draw on both sets without a second bundle.
const scene=document.documentElement.dataset.encounter;
if(scene==='models')await import('../models/study.mjs');
else if(scene==='dungeon')await import('/dungeon/main.mjs');
else await import('/lantern/main.mjs');
