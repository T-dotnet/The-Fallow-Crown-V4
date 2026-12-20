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
  challenge:'Ride the storm lift. Pull a winged serpent out of the clouds before the next lightning strike.'},
 daybreak:{name:'The Gilded Hunger',order:'hunger',element:'fire',
  objective:'Turn both mill wheels. Break both scythe claws, then open the spillway and defeat the wolf to free Dask.',
  challenge:'In the millers’ telling, Dask swallows the last enchanted grain. A wolf rises from the dam and hunts by scent.'}
};
export const lord=id=>Object.hasOwn(legend,id)?legend[id]:null;
