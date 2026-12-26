// The same eligibility check drives the roster, job picker, training and save.
export function availableJobs(profile, rules) {
 return rules.jobs.filter(job => Object.hasOwn(profile.jp, job.id) && rules.unlocked(profile, job.id));
}
export function memberTabs({captain, active, early, summons}) {
 const tabs = captain ? ['jobs','gear','skills'] : ['skills'];
 if (active && !early) tabs.push('gems');
 if (active && summons) tabs.push('summons');
 return [...tabs,'colours'];
}
export function canForge(bench) {
 return bench.shards >= 4 || bench.spares.some(n => n > 0);
}
