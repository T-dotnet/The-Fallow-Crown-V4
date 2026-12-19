import test from 'node:test';
import assert from 'node:assert/strict';
import {phoneBar,phoneCommands} from './dist/v2/phone-command.mjs';
import {keyOrder} from './dist/v2/controls.mjs';

const desktop='<button data-do="in">Original desktop rail</button>';
function setup(edition='2'){
 const handlers=new Map(),values={},tray={hidden:true,contains:n=>n===tray};
 const trigger={focus(o){values.focus=o},setAttribute(k,v){values[k]=v}};
 const tools={dataset:{},style:{setProperty(k,v){values[k]=v}},querySelector:q=>q==='#camera-tray'?tray:trigger,
  ownerDocument:{
   addEventListener(type,fn,options){handlers.set(type,fn);if(type==='pointerdown')assert.equal(options.passive,true)},
   removeEventListener(type,fn){assert.equal(handlers.get(type),fn);handlers.delete(type)}
  }};
 const {layout,command,render}=phoneCommands(tools,edition);
 render(desktop);
 const measure=(w=390,h=844,head=60)=>layout(w,h,{bottom:head},{top:h-80});
 return {tools,handlers,tray,values,measure,render,command};
}

test('The phone bar keeps a single target for every action and places six camera commands in its closed tray',()=>{
 const html=phoneBar(),actions=Array.from(html.matchAll(/data-do="([^"]+)"/g),m=>m[1]);
 assert.deepEqual(actions,['camera','in','out','focus','rotate-left','rotate-right','reset','forecast','list','auto']);
 assert.match(html,/aria-expanded="false" aria-controls="camera-tray"/);
 assert.match(html,/id="camera-tray" [^>]* hidden>/);
 for(const label of ['Camera','Zoom in','Zoom out','Rotate left','Rotate right','Full view','Focus','Threats','Tiles','Auto'])
  assert.ok(html.includes(label+'</button>'),label);
 assert.ok(!phoneBar(true).includes('data-do="auto"'));
});

test('V1 retains the original rail. V2 fits portrait and sideways phones and restores desktop markup on resize',()=>{
 const classic=setup('1'),second=setup();
 for(const size of [[320,568],[390,844],[568,320],[844,390],[956,440]]){
  classic.measure(...size);
  second.measure(...size);
  assert.equal(classic.tools.innerHTML,desktop);
  assert.equal(classic.command('camera'),false);
  assert.deepEqual(classic.tools.dataset,{});
  assert.equal(second.tools.dataset.phone,size[0]>size[1]?'side':'row');
  assert.equal(second.tools.innerHTML,phoneBar());
 }
 second.command('camera');
 second.measure(1280,720);
 assert.equal(second.tools.innerHTML,desktop);
 assert.equal(second.handlers.size,0);
 assert.equal(second.command('camera'),false);
});

test('On a short screen a tall title leaves space for every text label and both zoom controls',()=>{
 const {measure,tools}=setup();
 measure(480,320,106);
 assert.equal(tools.dataset.compact,'');
 assert.ok(tools.innerHTML.includes('Zoom in')&&tools.innerHTML.includes('Zoom out'));
 measure(480,320,51);
 assert.equal(tools.dataset.compact,undefined);
});

test('The tray survives camera adjustments. Outside taps dismiss passively and Escape leaves a pending order intact',()=>{
 const {values,measure,command,handlers,tray}=setup();
 measure();
 const rail={...values};
 assert.equal(command('camera'),true);
 assert.equal(tray.hidden,false);
 for(const id of ['in','out','rotate-left','rotate-right','focus','reset']){
  assert.equal(command(id),false);
  assert.equal(tray.hidden,false);
 }
 assert.equal(values['--pc-h'],rail['--pc-h']);
 assert.equal(values['--pc-y'],rail['--pc-y']);
 handlers.get('pointerdown')({target:tray});
 assert.equal(tray.hidden,false);
 handlers.get('pointerdown')({target:{},preventDefault(){assert.fail('claimed a battlefield tap')}});
 assert.equal(handlers.size,0);
 assert.equal(tray.hidden,true);
 command('camera');
 const event={key:'Escape',preventDefault(){this.defaultPrevented=true}};
 handlers.get('keydown')(event);
 assert.equal(keyOrder(event,{pending:true}),null);
 assert.equal(tray.hidden,true);
 assert.deepEqual(values.focus,{preventScroll:true});
 for(const id of ['auto','forecast','arts','tile','guard','menu','confirm']){
  command('camera');
  assert.equal(command(id),false);
  assert.equal(handlers.size,0);
  assert.equal(tray.hidden,true);
 }
});
