// Export the Gullet Lily quick start and the complete V5 Castle Siege
// collection. The two launch paths share the same battle engine and saves.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {drawer} from '../dist/siege/fields/record.mjs';
import {sites} from '../dist/siege/board.mjs';
import {fields} from '../dist/siege/fields/battles.mjs';

if(!process.argv[2]||!process.argv[3])throw Error('Usage: node tools/stage-lily.mjs <staged V5 folder> <empty output folder>');
const base=path.resolve(process.argv[2]),out=path.resolve(process.argv[3]);
const source=fileURLToPath(new URL('../dist/',import.meta.url));
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Use an empty output folder');
const read=f=>fs.readFileSync(path.join(base,f),'utf8');
function put(f,contents){
 const file=path.join(out,f);
 fs.mkdirSync(path.dirname(file),{recursive:true});
 fs.writeFileSync(file,contents);
}
function take(f){
 const packed=path.join(base,f);
 put(f,fs.readFileSync(fs.existsSync(packed)?packed:path.join(source,f)));
}
const local=f=>fs.readFileSync(new URL('lily/'+f,import.meta.url),'utf8');
put('index.html',local('index.html').replace('fallow.dioramas.1',drawer));
put('orchard.css',local('orchard.css'));
for(const file of ['descent','works','compat','film-library','foes','three'])take('js/'+file+'.js');
put('js/field.js',local('field.js'));
const page=read('game/dungeon.html')
 .replace('<html ','<html data-siege-collection ')
 .replace(/<script src="..\/js\/compass.js".*?study.js"><\/script>/s,'<script src="../js/field.js"></script>')
 .replace(/<title>[^<]*<\/title>/,'<title>The Gullet Lily · The Fallow Crown V5</title>')
 .replace(/<meta name="description"[^>]+>/,'<meta name="description" content="Defeat the Gullet Lily in the Sunken Orchard.">')
 .replace(/<noscript>.*?<\/noscript>/s,'<noscript>Enable JavaScript to play this battle.</noscript>')
 .replaceAll('Dungeon Mode</h1>','Castle Siege</h1>')
 .replace("textContent=(castle?'The siege':'The stairs')+","textContent='The battle'+")
 .replace('href="/v4/menu/"','href="../"');
if(!page.includes('js/field.js'))throw Error('V5 page format changed');
put('play/index.html',page);

// Walk imports, including styles that the battle loads only after a move.
const seen=new Set();
function css(f){
 if(seen.has(f))return;
 seen.add(f);
 const body=read('css/'+f);
 put('css/'+f,body);
 for(const [,child] of body.matchAll(/@import "([^"]+)"/g))css(child);
 for(const [,asset] of body.matchAll(/url\("\.\.\/([^"?#]+)/g))take(asset);
}
for(const [,f] of page.matchAll(/href="\.\.\/css\/([^"]+)"/g))css(f);
for(const f of ['lantern__hud','lantern__overlay','lantern__battle','lantern__details','varda__hud',
 'shrine__battle-result','v2__command-rail','v2__phone-command','siege__choose'])css(f+'.css');
for(const f of fs.readdirSync(base+'/v4/ui'))take('v4/ui/'+f);
for(const f of fs.readdirSync(source+'/shrine/sound'))if(f.endsWith('.mp3'))take('shrine/sound/'+f);
take('siege/arrivals/sieges.webp');
for(const id of [...Object.keys(sites),...Object.keys(fields)]){
 take('siege/art/'+id+'.webp');
 take('siege/arrivals/'+id+'.webp');
}
for(const f of fs.readdirSync(source+'/dungeon/portraits'))if(f.endsWith('.webp'))take('dungeon/portraits/'+f);
for(const f of ['art/fen-warden-albedo','shrine/art/combat-mara',
 ...['mara','archer','guard','mage','ground','washes','brocade','faces/archer-mage','faces/guard-healer',
   'detail/archer-mage','detail/guard-healer','detail/brush','detail/brocade','detail/mara','detail/vesna',
   'battle-portraits/archer','battle-portraits/guard','battle-portraits/mage'].map(id=>'v4/art/'+id)])take(f+'.webp');
for(const dir of ['v4/diorama/scans','v4/diorama/acts/scans']){
 for(const file of fs.readdirSync(base+'/'+dir))take(dir+'/'+file);
}
