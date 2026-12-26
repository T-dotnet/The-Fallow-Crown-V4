import {icon} from '../shrine/icons.mjs';
// Use the same watercolours as the Company page, including any recruits
// who have replaced Ivo or Sela. The campaign compass resolves the jobs
// route for Acts I–III. The two later maps dispatch the same command.
export function companyControl(members,href){
 const portraits=members.map(id=>'<img src="/v4/art/'+encodeURIComponent(id)+'.webp" alt="" draggable="false">').join('');
 const entry=href?'<a href="'+href.replaceAll('&','&amp;')+'"':'<button type="button" data-page-link="jobs"';
 return entry+' class="map-link cut map-company" aria-label="Company" title="Company · Party, jobs, skills and gear">'+
  '<span class="company-faces" aria-hidden="true">'+portraits+'</span><span>Company</span>'+
  (href?'</a>':'</button>');
}

// Go straight to Mara without changing the map's current chapter or save.
export function jobControl(href){
 return '<a class="map-link cut volume-change map-change-job" href="'+href.replaceAll('&','&amp;')+'#mara" title="Change Mara’s job">'+
  icon('job-warden')+'<span>Change job</span></a>';
}
