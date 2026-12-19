// The highest finial on the far bank for each diorama. Use only in an
// overview. The projected tread centres, inspection and summons still use
// the same board positions in every edition.
const summits={
 feast:[0,7.3,-6.9],
 witness:[0,7.46,-6.52],
 dye:[0,6.49,-6.51],
 cistern:[0,7.71,-5.89],
 glass:[.5,7.02,-6.76],
 hospice:[0,7.34,-5.75],
 lastkey:[2.337,7.914,-8.66],
 courier:[.12,6.87,-5.43],
 salvage:[-2.97,7.819,-6.98],
 toll:[0,6.27,-5.38]
};
export const capitalVista=id=>summits[id];
