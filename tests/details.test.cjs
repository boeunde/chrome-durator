const vm=require('node:vm'); const fs=require('node:fs'); const assert=require('node:assert/strict');
const ctx=vm.createContext({});
for(const f of ['duration.js','details.js'])vm.runInContext(fs.readFileSync('extension/'+f,'utf8'),ctx);
const find=ctx.CalendarDuration.detailRange;
for(const [text, minutes] of [
 ['12월 29일 (화요일) · 오전 9:30~오후 6:30',540],
 ['오후 7:30~오후 9:00',90],
 ['2027년 1월 1일 (금요일)⋅오전 9:30~오후 6:30',540],
 ['2026년 12월 1일 (화요일)⋅오전 10:15~오후 6:50',515],
 ['12월 28일 (월요일)⋅오전 9:15~오후 5:45',510],
 ['  오전 9:30~오후 6:30  ',540],
 ['9:30am – 6:30pm',540],
 ['회의 메모 오전 9:30~오후 6:30',null],
 ['12월 29일 (화요일) · 종일',null],
 ['오후 11:00~오전 1:00',null],
 ['12월 29일 오전 9:30~12월 30일 오후 6:30',null]
]) {const result=find(text);assert.equal(result?.minutes??null,minutes,text); if(result)assert.equal(text.slice(result.end).trim(),'');}
console.log('Detail-row parsing and insertion offsets passed');
