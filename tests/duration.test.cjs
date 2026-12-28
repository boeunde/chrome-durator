const assert = require('node:assert/strict');
const { parse, format } = require('../extension/duration.js');
for (const [text, expected] of [
  ['오전 9:30~오후 6:30, 아크로버스',540],
  ['오후 7:30~오후 9:00, 헬스장',90],
  ['9:30am to 6:30pm, Work',540],
  ['19:30–21:00, Gym',90],
  ['오전 12:00~오전 1:00',60],
  ['오후 12:00~오후 1:00',60],
  ['오전 9시 30분부터 오후 6시 30분까지',540],
  ['종일, 휴가',null], ['오후 7:30 헬스장',null],
  ['23:00–01:00',null], ['11–1pm, Lunch',null],
  ['오후 13:00~오후 14:00',null], ['09:70–10:30',null],
  ['회의 09:30–10:30',null], ['09:30–09:30',null]
]) assert.equal(parse(text),expected,text);
assert.equal(format(540),'(9시간)');
assert.equal(format(90),'(1시간 30분)');
assert.equal(format(30),'(30분)');
console.log('18 assertions passed');
