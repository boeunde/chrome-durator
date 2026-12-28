const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
class El {
 constructor(){this.children=[];this.listeners={};this.value='';}
 append(...items){this.children.push(...items);} replaceChildren(){this.children=[];}
 addEventListener(type,fn){this.listeners[type]=fn;}
}
const ids=['settings','status','save','calendars','empty','keywords','calendar-id','calendar-name','add-calendar','duration-format','language'];
const elements=Object.fromEntries(ids.map(id=>[id,new El()]));
let stored={durationEnabled:false,durationFilters:{keywords:['기존'],calendarIds:[]},knownCalendars:[{id:'one@example.com',name:'회사'}]};
let fail=false;
const context=vm.createContext({atob,document:{documentElement:{},querySelectorAll:()=>[],getElementById:id=>elements[id],createElement:()=>new El()},chrome:{storage:{local:{get:async defaults=>({...defaults,...stored}),set:async data=>{if(fail)throw Error('storage failed');Object.assign(stored,data);}}}}});
for(const name of ['i18n.js','filters.js','settings.js'])vm.runInContext(fs.readFileSync('extension/'+name,'utf8'),context);
(async()=>{
 await new Promise(setImmediate);
 assert.equal(elements['duration-format'].value,'hours-minutes');
 assert.equal(elements.language.value,'ko');
 elements.language.value='en';elements.language.listeners.change({target:elements.language});
 assert.equal(context.document.documentElement.lang,'en-001');
 elements['duration-format'].value='minutes';
 assert.equal(elements.keywords.value,'기존'); assert.equal(elements.calendars.children.length,1);
 const checkbox=elements.calendars.children[0].children[0];checkbox.checked=true;checkbox.listeners.change();
 elements.keywords.value='점심\n\n LUNCH \n점심';
 await elements.settings.listeners.submit({preventDefault(){}});
 assert.deepEqual([...stored.durationFilters.calendarIds],['one@example.com']);
 assert.deepEqual([...stored.durationFilters.keywords],['점심','LUNCH']);
 assert.equal(stored.durationEnabled,false);
 assert.equal(stored.durationFormat,'minutes');
 assert.equal(stored.uiLanguage,'en');
 elements['calendar-id'].value='other@example.com';elements['calendar-name'].value='개인';elements['add-calendar'].listeners.click();
 await elements.settings.listeners.submit({preventDefault(){}});
 assert.ok(stored.durationFilters.calendarIds.includes('other@example.com'));
 assert.ok(stored.knownCalendars.some(x=>x.name==='개인'));
 elements['duration-format'].value='decimal-hours';
 await elements.settings.listeners.submit({preventDefault(){}});
 assert.equal(stored.durationFormat,'decimal-hours');
 fail=true;await elements.settings.listeners.submit({preventDefault(){}});
 assert.ok(elements.status.textContent.includes('Could not save'));
 assert.equal(elements.save.disabled,false);
 vm.runInContext(fs.readFileSync('extension/settings.js','utf8'),context);
 await new Promise(setImmediate);assert.equal(elements.language.value,'en');
 assert.equal(elements['duration-format'].value,'decimal-hours');
 assert.equal(context.document.documentElement.lang,'en-001');
 assert.ok(stored.durationFilters.calendarIds.includes('other@example.com'));
 console.log('Language save/reload and settings: load, calendar selection, keyword normalization, manual calendar, save persistence and failure feedback passed');
})().catch(e=>{console.error(e);process.exitCode=1});
