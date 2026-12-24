import {isWinter} from '../../shrine/winter-index.mjs'
import {campaignArt} from '../../shrine/campaign-art.mjs'

// Set the matching village plate before the town controller and 3D scene load.
const query=new URLSearchParams(location.search)
let last=''
try{last=localStorage.getItem('fallow.v2.last')||''}catch{}
const region=query.get('region')
const north=region==='1'||region==='2'?region==='2':isWinter(query.get('battle')||last)
const village=north?'loafbridge':'reedmarket'
const plate=document.querySelector('#quay img')
if(plate){
 document.body.dataset.village=village
 plate.src=campaignArt(village)
 document.body.style.setProperty('--plate','url("'+plate.src+'")')
}
