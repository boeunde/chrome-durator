const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const d = require('../extension/duration.js');
const context = vm.createContext({});
for (const f of ['duration.js','details.js']) vm.runInContext(fs.readFileSync('extension/'+f,'utf8'),context);
const cases = [
 ['2026년 9월 1일, 오후 12:30~2026년 9월 2일, 오전 2:10',820],
 ['2026년 12월 28일, 오전 9:00~2026년 12월 29일, 오전 11:31',1591],
 ['2026년 12월 31일, 오후 11:30~2027년 1월 1일, 오전 1:00',90],
 ['2026년 11월 30일, 오후 11:30~2026년 12월 2일, 오전 2:01',1591],
 ['2028년 2월 28일, 오전 9:00~2028년 3월 1일, 오전 9:00',2880],
 ['2026년 2월 28일, 오전 9:00~2026년 3월 1일, 오전 9:00',1440],
 ['2026년 9월 1일 (화요일), 오전 12:00~2026년 9월 2일 (수요일), 오전 12:00',1440],
 ['2026년 9월 1일, 오후 12:00~2026년 9월 1일, 오후 1:00',60],
 ['2026년 9월 1일, 오후 11:00~2026년 9월 1일, 오전 1:00',null],
 ['2026년 2월 29일, 오전 9:00~2026년 3월 1일, 오전 9:00',null],
 ['2026년 13월 1일, 오전 9:00~2027년 1월 2일, 오전 9:00',null],
 ['2026년 9월 1일, 오후 13:00~2026년 9월 2일, 오전 2:00',null],
 ['2026년 9월 1일~2026년 9월 2일',null]
];
for (const [text,expected] of cases) {
 assert.equal(d.parse(text),expected,text);
 const detail=context.CalendarDuration.detailRange(text);
 assert.equal(detail?.minutes ?? null,expected,text);
 if(detail) assert.equal(text.slice(detail.end).trim(),'');
}
assert.equal(d.format(1591),'(26시간 31분)');
assert.equal(d.format(2880),'(48시간)');
assert.equal(d.format(820),'(13시간 40분)');
const html = fs.readFileSync('tests/fixtures/multiday-popup.html','utf8');
const row = html.match(/<div class="AzuXid O2VjS CyPPBf">([^<]+)<\/div>/)[1];
assert.equal(d.parse(row),820);
assert.equal(context.CalendarDuration.detailRange(row).end,row.length);
assert.equal(d.parse(row+', 아크로버스'),820);
assert.equal(context.CalendarDuration.detailRange(row+', 메모'),null);
console.log('Dated ranges: supplied HTML, 26h31m, month/year boundaries, leap years, invalid dates and detail offsets passed');
