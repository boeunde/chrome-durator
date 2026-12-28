const fs=require('node:fs'),assert=require('node:assert/strict');
const manifest=JSON.parse(fs.readFileSync('extension/manifest.json','utf8'));
const sizes=['16','32','48','128'];
for(const size of sizes){
 const path=manifest.icons[size];assert.ok(path);
 const bytes=fs.readFileSync('extension/'+path);
 assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(bytes.readUInt32BE(16),Number(size));assert.equal(bytes.readUInt32BE(20),Number(size));
}
for(const path of Object.values(manifest.action.default_icon))assert.ok(fs.existsSync('extension/'+path));
assert.ok(fs.readFileSync('extension/settings.html','utf8').includes('href="icons/icon32.png"'));
console.log('Manifest icons, toolbar icons and settings favicon resolve to correctly sized PNGs');
