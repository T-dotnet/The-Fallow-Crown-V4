// compass.js supplies the campaign address for each packaged HTML page.
switch(location.pathname){
 case '/v3/scene/':await import('../../v2/scene/player.mjs');break;
 case '/v3/show/':await import('../../v2/show/player.mjs');break;
 case '/v3/summons/':await import('../../v3/summons/gallery.mjs');break;
 default:throw Error('Unknown screening room');
}
