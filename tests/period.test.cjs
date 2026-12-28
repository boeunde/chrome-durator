const assert=require('node:assert/strict');const {parse}=require('../extension/duration.js');
for(const [text,expected] of [
 ['오후 12:00~ 4:00',240],['오후 1:00~2:30',90],['오전 9:30~11:00',90],
 ['오전 12:00~1:00',60],['1:00~오후 2:00',60],['9–10am',60],['1pm–2:30',90],
 ['오전 11:00~오후 1:00',120],['오후 11:00~1:00',null],['11–1pm',null],
 ['오후 1:00~14:00',null],['오후 1:00~0:30',null],['오후 1:00~1:00',null],['13:00~14:00',60]
])assert.equal(parse(text),expected,text);
console.log('Shared 오전/오후 and AM/PM marker forms pass; invalid and ambiguous crossings remain rejected');
