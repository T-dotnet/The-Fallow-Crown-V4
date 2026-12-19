// Every line is one round of ordinary player orders, starting from start(board).
// Keep these in sync with foreshore-orders.test.mjs and the gameplay recorder.
export const routes={
 bridge:[
  ['move','H6'],['art','I4'],['select','archer'],['move','D7'],['art','E5'],['select','mage'],['move','K6'],['art','M5'],['end'],
  ['move','E4'],['attack','E5'],['select','archer'],['interact','D6'],['move','F8'],['select','mage'],['attack','M5'],['move','M7'],['end'],
  ['move','H4'],['art','I4'],['select','archer'],['move','I6'],['guard'],['end'],
  ['attack','I4'],['select','mage'],['interact','M7'],['end'],
 ],
 quarry:[
  ['move','F7'],['art','H5'],['select','archer'],['move','J9'],['attack','H5'],['select','mage'],['move','E7'],['art','F7'],['end'],
  ['move','H4'],['guard'],['select','archer'],['move','J4'],['art','L3'],['select','mage'],['move','G4'],['end'],
  ['move','K3'],['attack','L3'],['select','archer'],['move','L4'],['interact','L4'],['select','mage'],['art','L4'],['move','F5'],['end'],
  ['select','archer'],['move','G4'],['end'],
  ['select','archer'],['move','E7'],['guard'],['end'],
  ['select','archer'],['move','C8'],['interact','C8'],
 ],
 granary:[
  ['move','H6'],['art','H3'],['select','archer'],['move','D7'],['attack','F3'],['select','mage'],['move','K6'],['attack','J3'],['end'],
  ['move','H5'],['guard'],['select','archer'],['move','B6'],['interact','B6'],['select','mage'],['move','N8'],['interact','N8'],['end'],
  ['art','H3'],['move','H4'],['select','archer'],['move','D4'],['art','H3'],['select','mage'],['move','L5'],['interact','L4'],['end'],
  ['move','I3'],['attack','H3'],['select','archer'],['move','G4'],['interact','G5'],['select','mage'],['move','J4'],['interact','J4'],
 ]
};
