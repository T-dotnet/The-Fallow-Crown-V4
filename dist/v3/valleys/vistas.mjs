// Home views allow a sliver of gold past the highest visible ornament.
// These are world points, so portrait and landscape fit the same silhouette
// while frameCourt continues to reserve the command rail and the board.
const summit={
 ford:[-.95,5.425,-4.05],ferry:[5.594,4.60,-3.536],archive:[0,5.61,-4.30],
 kiln:[.30,5.56,-4.04],gate:[0,5.58,-4.61],bell:[2.91,5.42,-4.75],
 scales:[0,5.69,-6.14],furrow:[5.52,5.03,-7.08],orchard:[3.71,5.42,-6.29],
 weir:[-.89,5.85,-6.48],mill:[-3.97,7.01,-5.81],letter:[0,6.78,-6.66],
 rope:[3.75,7.22,-6.68],thresh:[3.37,7.57,-6.50],
 honey:[4.24,4.71,-8.05],saltroad:[.24,4.87,-5.92],gorge:[1.01,6.29,-6.82]
};
export const valleyVista=id=>summit[id];
