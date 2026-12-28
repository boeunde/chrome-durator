const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
let listener,opened=0,fail=false;
const context=vm.createContext({chrome:{runtime:{onMessage:{addListener:fn=>listener=fn},openOptionsPage:async()=>{opened++;if(fail)throw Error('unavailable');}}}});
vm.runInContext(fs.readFileSync('extension/background.js','utf8'),context);
(async()=>{
 assert.equal(listener({type:'unknown'},{},()=>{}),undefined);assert.equal(opened,0);
 let response;
 assert.equal(listener({type:'calendar-duration-open-settings'},{},result=>response=result),true);
 await new Promise(setImmediate);assert.equal(opened,1);assert.equal(response.ok,true);
 fail=true;listener({type:'calendar-duration-open-settings'},{},result=>response=result);
 await new Promise(setImmediate);assert.equal(response.ok,false);
 console.log('Settings shortcut service worker handles option opening and failures');
})().catch(e=>{console.error(e);process.exitCode=1});
