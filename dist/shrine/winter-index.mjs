// The north road and the three tavern contracts have independent progress.
// Keep these leaf constants free of scene, profile and DOM imports.
export const winterStory=Object.freeze(['scales','furrow','orchard','weir','mill','letter','rope','thresh']);
export const winterContracts=Object.freeze(['honey','saltroad','gorge']);
export const winterChapters=Object.freeze([...winterStory,...winterContracts]);
export const winterNames=Object.freeze({
 scales:'The Winter Scales',furrow:'The Sixth Harvest',orchard:'The Black Orchard',
 weir:'The Glass Weir',mill:'The Red Mill',letter:'The Paymaster’s Court',rope:'The Warning Rope',
 thresh:'The Gilded Thresher',honey:'The Apiary',saltroad:'The White Caravan',gorge:'The Night Watch'
});
export const isWinter=id=>winterChapters.includes(id);
export const isContract=id=>winterContracts.includes(id);
export const contractKey=Object.freeze({honey:'bell',saltroad:'orchard',gorge:'mill'});
export const winterTown=Object.freeze({
 name:'Loafbridge',market:'Flour Exchange',tavern:'The Crooked Loaf',
 description:'Smoke from the bakers’ chimneys drifts under the bridge. The mill hands bring news to The Crooked Loaf at dusk.'
});
export const winterFormation=Object.freeze(['smith','scout']);
