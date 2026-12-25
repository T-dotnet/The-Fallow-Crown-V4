import {begin} from './kit.mjs';
import * as crypt from './crypt.mjs';
import * as foundry from './foundry.mjs';
import * as court from './court.mjs';
import * as castle from './castle.mjs';
const seed=name=>[...name].reduce((n,c)=>Math.imul(n^c.charCodeAt(0),16777619)>>>0,2166136261);
const books=[['dungeon',crypt],['dungeon',foundry],['dungeon',court],['siege',castle]];
const plates=new Map(books.flatMap(([folder,book])=>Object.entries(book.plates).map(([name,fn])=>[name,{folder,fn}])));
export const index=[...plates].map(([name,{folder}])=>({name,folder,seed:seed(name)%9973}));
export function draw(name,g){begin(g,seed(name));plates.get(name).fn()}
