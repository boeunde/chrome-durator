const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const context=vm.createContext({});
for(const f of ['duration.js','details.js'])vm.runInContext(fs.readFileSync('extension/'+f,'utf8'),context);
for(const [row,expected] of [
 ['12월 1일 (화요일)⋅오전 10:15~오후 6:50',515],
 ['2027년 1월 1일 (금요일)⋅오전 9:30~오후 6:30',540],
 ['12월 14일 (월요일)⋅오후 12:00~ 4:00',240]
]){const parsed=context.CalendarDuration.detailRange(row);assert.equal(parsed?.minutes,expected);assert.equal(parsed.end,row.trimEnd().length);}
console.log('Date row regression cases passed');
