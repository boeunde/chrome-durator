const assert=require('node:assert/strict');
const {format}=require('../extension/duration.js');
for(const [minutes,normal,total] of [[120,'(2시간)','(120분)'],[98,'(1시간 38분)','(98분)'],[30,'(30분)','(30분)'],[1591,'(26시간 31분)','(1591분)']]){
 assert.equal(format(minutes),normal);assert.equal(format(minutes,'minutes'),total);assert.equal(format(minutes,'unknown'),normal);
}
console.log('Duration formats: hours/minutes and total minutes passed');

for (const [minutes, expected] of [[30,'0.5'],[90,'1.5'],[70,'1.17'],[99,'1.65'],[60,'1'],[1,'0.02'],[1591,'26.52']]) {
 assert.equal(format(minutes,'decimal-hours','ko'),`(${expected}시간)`);
 assert.equal(format(minutes,'decimal-hours','en'),`(${expected} hr)`);
}
