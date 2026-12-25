// Acts IV and V and the dungeon are fought with the same modules, so in the
// package one script serves both pages. The page says which one it is.
await (document.documentElement.dataset.encounter==='dungeon'?import('/dungeon/main.mjs'):import('/lantern/main.mjs'));
