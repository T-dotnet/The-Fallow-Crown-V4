// Legal commands from a fresh deployment. A missing tile means the current
// square. The same paths drive headless tests and can be replayed in the UI.
export const winterRoutes={
 scales:{
  solo:'move.J7 lightning.K3 end move.J6 strike.J5 end lightning.J5 move.G7 end move.H9 parry end parry end',
  company:'move-scout.J4 art-scout.K3 move-smith.F6 move.G6 lightning.E3 end art-scout.J3 move-scout.M7 move-smith.F5 art-smith.F4 move.F6 lightning.F4 end lightning.J6 move.I6 end move.I6 strike.J6 end dodge end'
 },
 furrow:{
  solo:'move.G8 lightning.G4 end lightning.H7 move.D8 end strike.D7 move.C6 end move.C5 beacon end move.D3 end move.F3 parry end move.H2 beacon',
  company:'move-scout.L8 art-scout.L7 move-smith.G7 move.H7 lightning.L7 end art-scout.L7 move-smith.H6 art-smith.H5 lightning.H5 move.E7 end art-smith.H5 move-smith.H8 move.C6 end move.C5 beacon end move.D3 end move.F3 end move.H2 beacon'
 },
 orchard:{
  solo:'move.D7 end move.F7 end lightning.I7 move.H6 end strike.I6 move.F7 end move.I7 lightning.K4 end lightning.I4 move.J5 end strike.J4 move.K3 end move.L2 beacon',
  company:'move-scout.F7 move-smith.D6 move.D7 end move-smith.D5 art-smith.D4 move-scout.G7 art-scout.I7 move.F7 lightning.I7 end art-smith.D4 art-scout.H7 lightning.H7 move.H6 end lightning.K4 move.J7 end move.J6 strike.J5 end strike.J5 move.K4 end move.L2 beacon'
 },
 weir:{
  solo:'move.C5 lightning.F5 end lightning.D5 end move.B5 strike.C5 end move.E5 end move.H5 dodge end end move.J6 dodge end move.K3 dodge end move.N2 beacon',
  company:'move-scout.F6 art-scout.F5 move-smith.D9 move.D6 lightning.F5 end move.F6 strike.F5 move-smith.D7 move-scout.D5 end move.F5 counter end move-smith.E5 counter end move.F4 move-smith.F5 art-smith.G5 end move.H5 end move.J4 end move.K4 lightning.M3 end move.L2 dodge end move.N2 beacon'
 },
 mill:{
  solo:'move.M5 lightning.K2 end lightning.K2 move.L7 end lightning.J5 move.K8 end counter move.K7 end move.K7 strike.K6 end move.K7 counter end strike.J7 end move.K7 strike.J7 end move.H7 end move.E7 end move.C6 end move.C3 end move.D2 beacon',
  company:'move-scout.J7 move-smith.K7 move.M5 lightning.K2 end lightning.K2 art-scout.J5 move-scout.L8 move-smith.H7 art-smith.G7 move.L5 end move-smith.H7 art-smith.G7 strike.K5 move.M5 end art-scout.L6 move-smith.H7 art-smith.G7 move.L7 end move.I7 end move.F7 end move.D6 end move.C4 end move.D2 beacon'
 },
 letter:{
  solo:'lightning.K8 move.F9 end lightning.H8 move.C9 end move.C7 end counter end counter end strike.C6 move.C4 end move.C3 beacon end lightning.H2 move.F3 end move.I3 dodge end move.M3 beacon',
  company:'move-scout.J8 art-scout.K8 move-smith.H8 move.K10 lightning.K8 end move-smith.I8 art-smith.I7 art-scout.I7 move-scout.L9 move.K9 strike.K8 end art-smith.J8 move-smith.F8 move-scout.I8 art-scout.I7 lightning.I7 move.M8 end move.M5 end move.M3 beacon end move.J3 lightning.H2 end move.G3 dodge end move.D3 end move.C3 beacon'
 },
 rope:{
  solo:'move.C7 lightning.C4 end lightning.C4 end move.D5 counter end move.E3 end move.H3 lightning.L3 end move.K3 strike.L3 end strike.L3 move.L2 end beacon',
  company:'move-scout.D7 move-smith.C8 move.C7 lightning.C4 end move-smith.D6 move-scout.D5 art-scout.C4 move.C6 lightning.C4 end move-scout.E5 move-smith.D5 art-smith.D4 move.D4 end move.F3 end move.I3 lightning.L3 end move.K3 strike.L3 end strike.L3 move.L2 end beacon'
 },
 honey:{
  solo:'move.F8 lightning.E7 end lightning.E7 end move.F7 strike.E7 end lightning.G6 move.D6 end move.C5 beacon end strike.D5 move.D3 end move.F2 dodge end beacon',
  company:'move-scout.G7 art-scout.E7 move-smith.F7 art-smith.E7 move.F8 lightning.E7 end art-scout.E7 move-scout.J7 move-smith.G7 art-smith.G6 lightning.G6 move.E6 end art-smith.G6 move.C5 beacon end move.D3 strike.E3 end move.F2 dodge end beacon'
 },
 saltroad:{
  solo:'end lightning.D4 move.A7 end counter move.A6 end strike.B6 end counter end counter end strike.A7 move.D6 end lightning.F3 move.E8 end move.F6 lightning.F3 end move.H7 end move.J6 end move.M6 end move.O5 end',
  company:'move-scout.H7 art-scout.J7 move-smith.E6 move.E7 lightning.J7 end art-smith.E5 art-scout.I7 move-scout.G8 move-smith.F7 lightning.E5 end art-smith.G7 strike.E6 move.H7 end move.I6 lightning.I3 end move-scout.I5 art-scout.I3 move.J5 dodge end art-scout.I3 move.K5 end move.M4 end move.O4 end'
 },
 gorge:{
  solo:'move.J10 lightning.K8 end counter move.H9 end strike.I9 move.F10 end lightning.H9 move.D9 end lightning.H9 end lightning.H9 move.D6 end move.E4 end move.D4 beacon end move.F3 dodge end move.H2 dodge end move.K3 dodge end move.L4 beacon',
  company:'move-scout.K9 art-scout.K8 move-smith.G10 move.J10 lightning.K8 end art-scout.K8 move-scout.L9 lightning.K8 move.H9 move-smith.E10 end art-smith.E9 lightning.E9 move.F10 end art-smith.E9 move.D9 end move.D6 end move.E4 end move.D4 beacon end move.F3 dodge end move.H2 dodge end move.K3 dodge end move.L4 beacon'
 }
};
