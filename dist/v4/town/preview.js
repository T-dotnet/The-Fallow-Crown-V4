// Choose the village before the game modules load, including on bookmarked routes.
(()=>{
 const query=new URLSearchParams(location.search);
 let last='';
 try{last=localStorage.getItem('fallow.v2.last')||''}catch{}
 const winter=['scales','furrow','orchard','weir','mill','letter','rope','thresh','honey','saltroad','gorge'];
 const region=query.get('region');
 const north=region==='1'||region==='2'?region==='2':winter.includes(query.get('battle')||last);
 const key=north?'loafbridge':'reedmarket',name=north?'Loafbridge':'Reedmarket';
 const image=(location.hostname==='fallow-crown-glassfen-tactics.lagpostadi.chatgpt.site'?'https://fallow-crown-cinema.lagpostadi.chatgpt.site/atlas/':'/shrine/art/atlas-')+key+'.webp';
 const plate=document.querySelector('#quay img');
 document.body.dataset.village=key;
 plate.src=image;
 document.body.style.setProperty('--plate','url("'+image+'")');
 const loading=document.getElementById('city-loading');
 loading.style.setProperty('--city-art','url("'+image+'")');
 loading.querySelector('small').textContent=north?'Act II':'Act I';
 loading.querySelector('h1').textContent=name;
 loading.querySelector('p').textContent='Entering '+name+'…';
})();
