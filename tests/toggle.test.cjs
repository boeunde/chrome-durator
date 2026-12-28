const vm = require('node:vm');
const fs = require('node:fs');
const assert = require('node:assert/strict');
class Element {
  constructor(tag='div') { this.tag=tag; this.attrs={}; this.children=[]; this.listeners={}; }
  cloneNode() { const clone=new Element(this.tag); clone.textContent=this.textContent || ''; return clone; }
  getBoundingClientRect() { let node=this; while(node) { if(node.invisible) return {width:0,height:0}; node=node.parentElement; } return {width:40,height:40}; }
  setAttribute(k,v) { this.attrs[k]=v; }
  getAttribute(k) { return this.attrs[k] ?? null; }
  append(...items) { for (const item of items) { item.remove(); item.parentNode=this; item.parentElement=this; this.children.push(item); } }
  remove() { if(this.parentNode) this.parentNode.children=this.parentNode.children.filter(x=>x!==this); this.parentNode=this.parentElement=null; }
  before(item) { const parent=this.parentNode; item.remove(); const i=parent.children.indexOf(this); item.parentNode=item.parentElement=parent; parent.children.splice(i,0,item); }
  get nextElementSibling() { return this.parentNode?.children[this.parentNode.children.indexOf(this)+1]; }
  closest(selector) { if(selector==='.d6McF' && this.className==='d6McF') return this; return this.parentElement?.closest(selector) ?? null; }
  querySelectorAll(selector) { const out=[]; for(const child of this.children) { if(selector==='[data-eventid]' && child.attrs['data-eventid']) out.push(child); if(selector==='[aria-label]' && child.attrs['aria-label']) out.push(child); if(selector.startsWith('.') && child.className===selector.slice(1)) out.push(child); out.push(...child.querySelectorAll(selector)); } return out; }
  querySelector(s) { return this.querySelectorAll(s)[0] || null; }
  addEventListener(k,fn) { this.listeners[k]=fn; }
}
const body=new Element(); const controller=new Element(); controller.className='d6McF';
const hiddenController=new Element(); hiddenController.invisible=true;
const hiddenSearch=new Element('button'); hiddenSearch.setAttribute('aria-label','검색'); hiddenSearch.setAttribute('jsname','KzBUhd'); hiddenController.append(hiddenSearch); body.append(hiddenController);
const search=new Element('button'); search.setAttribute('aria-label','검색'); controller.append(search); body.append(controller);
const event=new Element(); event.setAttribute('data-eventid','event1'); event.setAttribute('aria-label','오후 7:30~오후 9:00, 헬스장');
const title=new Element(); title.className='I0UMhf'; title.textContent='헬스장'; event.append(title); body.append(event);
let stored=true, changeListener, observerCallback;
const genericSearch=new Element('button');genericSearch.setAttribute('aria-label','검색');genericSearch.invisible=true;
const searchField=new Element('input'); searchField.invisible=true;
let openedSettings=false;
const document={ body, createElement:t=>new Element(t), querySelector:s=>s.startsWith('button[')?search:body.querySelector(s), querySelectorAll:s=>s.startsWith('button[')?[hiddenSearch,search,genericSearch]:s.startsWith('input[')?[searchField]:body.querySelectorAll(s), getElementById:id=>{ const walk=n=>n.id===id?n:n.children.map(walk).find(Boolean); return walk(body); } };
const context=vm.createContext({document,console,atob,setTimeout,clearTimeout,getComputedStyle:el=>({display:el.invisible?'none':'block',visibility:'visible',opacity:'1'}),window:{addEventListener:(type,fn)=>{if(type==='resize') global.resizeHandler=fn;}},chrome:{ runtime:{sendMessage:async message=>{openedSettings=message.type==='calendar-duration-open-settings';return {ok:true};}}, storage:{local:{get:async()=>({durationEnabled:stored}),set:async value=>{stored=value.durationEnabled;}},onChanged:{addListener:fn=>changeListener=fn}}},MutationObserver:class {constructor(fn){observerCallback=fn;} disconnect(){} observe(){} }});
vm.runInContext(fs.readFileSync('extension/i18n.js','utf8'),context);
vm.runInContext(fs.readFileSync('extension/duration.js','utf8'),context);
vm.runInContext(fs.readFileSync('extension/filters.js','utf8'),context);
vm.runInContext(fs.readFileSync('extension/details.js','utf8'),context);
vm.runInContext(fs.readFileSync('extension/content.js','utf8'),context);
(async()=>{
 await new Promise(setImmediate);
 const toggle=document.getElementById('calendar-duration-toggle');
 assert.equal(toggle.nextElementSibling,document.getElementById('calendar-duration-settings'));
 assert.equal(document.getElementById('calendar-duration-settings').nextElementSibling,controller);
 // Reproduce an older version's toggle stranded in a hidden header.
 hiddenController.append(toggle); observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(toggle.nextElementSibling,document.getElementById('calendar-duration-settings'));
 assert.equal(document.getElementById('calendar-duration-settings').nextElementSibling,controller);
 assert.equal(toggle.getAttribute('role'),'switch');
 assert.equal(toggle.getAttribute('aria-checked'),'true');
 assert.equal(title.children[0].textContent,' (1시간 30분)');
 await toggle.listeners.click({stopPropagation(){}});
 assert.equal(stored,false); assert.equal(toggle.getAttribute('aria-checked'),'false'); assert.equal(title.children.length,0);
 await toggle.listeners.click({stopPropagation(){}});
 assert.equal(stored,true); assert.equal(title.children.length,1);
 toggle.remove(); observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(document.getElementById('calendar-duration-toggle').nextElementSibling,document.getElementById('calendar-duration-settings'));
 assert.equal(document.getElementById('calendar-duration-settings').nextElementSibling,controller);
 changeListener({durationEnabled:{newValue:false}},'local');
 assert.equal(title.children.length,0);
 changeListener({durationEnabled:{newValue:true}},'local');
 assert.equal(title.children.length,1);
 // Responsive toolbar swaps must move the existing toggle to the visible copy.
 controller.invisible=true; hiddenController.invisible=false; global.resizeHandler();
 await new Promise(r=>setTimeout(r,150));
 assert.equal(document.getElementById('calendar-duration-settings').nextElementSibling,hiddenSearch);
 event.setAttribute('aria-label','2026년 12월 28일, 오전 9:00~2026년 12월 29일, 오전 11:31, 일정');
 observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(title.children[0].textContent,' (26시간 31분)');
 changeListener({durationFilters:{newValue:{keywords:['헬스'],calendarIds:[]}}},'local');
 assert.equal(title.children.length,0);
 changeListener({durationFilters:{newValue:{keywords:[],calendarIds:[]}}},'local');
 assert.equal(title.children.length,1);
 event.setAttribute('data-eventid', btoa('occurrence test@example.com'));
 changeListener({durationFilters:{newValue:{keywords:[],calendarIds:['test@example.com']}}},'local');
 assert.equal(title.children.length,0);
 changeListener({durationFilters:{newValue:{keywords:[],calendarIds:[]}}},'local');
 assert.equal(title.children.length,1);
 const settings=document.getElementById('calendar-duration-settings');
 await settings.listeners.click({stopPropagation(){}}); assert.equal(openedSettings,true);
 // An unrelated visible search input must not hide the normal toolbar.
 searchField.invisible=false; observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(settings.hidden,false); assert.equal(document.getElementById('calendar-duration-toggle').hidden,false);
 // Search mode hides the main toolbar but leaves a search-form magnifier.
 hiddenController.invisible=true;genericSearch.invisible=false;observerCallback();await new Promise(r=>setTimeout(r,150));
 assert.equal(document.getElementById('calendar-duration-toggle').hidden,true); assert.equal(settings.hidden,true);
 searchField.invisible=true;hiddenController.invisible=false;genericSearch.invisible=true; observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(document.getElementById('calendar-duration-toggle').hidden,false); assert.equal(settings.hidden,false);
 hiddenController.invisible=true; observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(settings.hidden,true); assert.equal(document.getElementById('calendar-duration-toggle').hidden,true);
 hiddenController.invisible=false; observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(settings.hidden,false);
 const popupEvent=new Element(); popupEvent.setAttribute('data-eventid','popup');
 let popupBadgeKept=true;
 popupEvent.querySelector=selector=>selector==='[id="xDetDlgWhen"]'?{}:selector==='.calendar-duration-badge'?{remove(){popupBadgeKept=false;}}:null;
 body.append(popupEvent); observerCallback(); await new Promise(r=>setTimeout(r,150));
 assert.equal(popupBadgeKept,true);
 changeListener({durationFormat:{newValue:'minutes'}},'local');
 assert.equal(title.children[0].textContent,' (1591분)');
 changeListener({durationFormat:{newValue:'hours-minutes'}},'local');
 assert.equal(title.children[0].textContent,' (26시간 31분)');
 changeListener({uiLanguage:{newValue:'en'}},'local');
 assert.equal(title.children[0].textContent,' (26 hr 31 min)');
 assert.equal(settings.textContent,'Settings');
 assert.equal(document.getElementById('calendar-duration-toggle').children[0].textContent,'Duration');
 changeListener({durationFormat:{newValue:'minutes'}},'local');assert.equal(title.children[0].textContent,' (1591 min)');
 changeListener({uiLanguage:{newValue:'ko'}},'local');assert.equal(title.children[0].textContent,' (1591분)');
 changeListener({durationFormat:{newValue:'decimal-hours'}},'local');assert.equal(title.children[0].textContent,' (26.52시간)');
 changeListener({uiLanguage:{newValue:'en'}},'local');assert.equal(title.children[0].textContent,' (26.52 hr)');
 console.log('Decimal hours and language switching, duration unit switching, popup badge ownership, settings shortcut and search-mode visibility, filter updates, dated event label, hidden duplicate selection, migration, resize, toggle placement, on/off, persistence write, cross-tab update and remount checks passed');
})().catch(e=>{console.error(e);process.exitCode=1});
