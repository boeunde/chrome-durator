const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let badge=null;
const row={textContent:'2026년 12월 28일, 오전 9:00~2026년 12월 29일, 오전 11:31'};
const heading={originalTitle:'회의',append(node){badge=node;}};
const summary={querySelector:()=>heading,querySelectorAll:()=>[row]};
const context=vm.createContext({document:{
 querySelectorAll:s=>s==='.calendar-duration-detail'?(badge?[badge]:[]):[summary],
 createElement:()=>({remove(){badge=null;}})
}});
for(const file of ['i18n.js','duration.js','details.js'])vm.runInContext(fs.readFileSync('extension/'+file,'utf8'),context);
const render=context.CalendarDuration.renderDetails;
render(()=>false);assert.equal(badge.textContent,' (26시간 31분)');assert.equal(heading.originalTitle,'회의');
let passedRow=false;render(candidate=>{passedRow=candidate===row;return true;});assert.equal(passedRow,true);assert.equal(badge,null);
render(()=>false);assert.equal(badge.textContent,' (26시간 31분)');
row.textContent='12월 28일 (월요일)⋅오전 9:15~오후 5:45';render(()=>false);assert.equal(badge.textContent,' (8시간 30분)');
render(()=>false,'minutes');assert.equal(badge.textContent,' (510분)');
row.textContent='2027년 1월 1일 (금요일)⋅오전 9:30~오후 6:30';render(()=>false);assert.equal(badge.textContent,' (9시간)');
render(()=>false,'minutes');assert.equal(badge.textContent,' (540분)');
row.textContent='12월 14일 (월요일)⋅오후 12:00~ 4:00';render(()=>false);assert.equal(badge.textContent,' (4시간)');
render(()=>false,'minutes');assert.equal(badge.textContent,' (240분)');
render(()=>false,'hours-minutes','en');assert.equal(badge.textContent,' (4 hr)');
render(()=>false,'minutes','en');assert.equal(badge.textContent,' (240 min)');
render(()=>false,'decimal-hours','ko');assert.equal(badge.textContent,' (4시간)');
render(()=>false,'decimal-hours','en');assert.equal(badge.textContent,' (4 hr)');
row.textContent='오전 9:00~10:30';render(()=>false,'decimal-hours','ko');assert.equal(badge.textContent,' (1.5시간)');
row.textContent='종일';render(()=>false);assert.equal(badge,null);
console.log('Popup title badge: same-day/multi-day, exclusion, stale cleanup, original title preservation');
