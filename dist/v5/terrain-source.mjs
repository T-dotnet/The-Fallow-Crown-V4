// When run from the shared game tree, only the painted atlas is guaranteed.
// The campaign packer binds this import to the same scans as the 3D painter.
export const scanURL=()=>new URL('../v4/art/ground.webp',import.meta.url).href;
export const bankModels=()=>null;
