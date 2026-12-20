// Optional echoes are revisits. A lord never replaces the standard chapter.
export const legend={
 quarry:{name:'Kamen, the Cairn King',order:'kamen',element:'earth',
  objective:'Fracture three faults and break both gauntlets. Then strike Kamen.',
  challenge:'Split the aqueduct beneath a giant of gilded stone. Watch the line of his hammer.'},
 rimeway:{name:'Iney, the Winter Hart',order:'iney',element:'ice',
  objective:'Open both sluices, thaw both springs and shatter the antlers. Then strike Iney.',
  challenge:'Guide warm water beneath the ice while a cathedral of antlers closes in.'},
 stormlift:{name:'Volnya, the Storm Coil',order:'volnya',element:'storm',
  objective:'Charge the lower relay. Ground both coils at the side relays or destroy them. Use the hoist to bring Volnya down.',
  challenge:'Ride the storm lift. Pull a winged serpent out of the clouds before the next lightning strike.'}
};
export const lord=id=>Object.hasOwn(legend,id)?legend[id]:null;
