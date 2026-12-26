// Run against an isolated copy: none of these tests write to the real checkout.
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process'),{createHash}=require('node:crypto');
const base=path.resolve(__dirname,'..');
function model(t){
 const root=fs.mkdtempSync(path.join(os.tmpdir(),'skyloom proof ')),src=path.join(root,'source');
 t.after(()=>fs.rmSync(root,{recursive:true,force:true}));fs.mkdirSync(src);
 for(const f of ['build.cjs','src','LICENSE'])fs.cpSync(path.join(base,f),path.join(src,f),{recursive:true});
 const dest=path.join(root,'Parcel 1'),page=p=>path.join(p,'Skyloom.html');
 function build(to,name='',ok=true){
   const a=spawnSync(process.execPath,[path.join(src,'build.cjs'),'--out',to],{cwd:src,env:{...process.env,SKYLOOM_FOR:name},encoding:'utf8'});
   assert.ifError(a.error);assert.equal(a.status===0,ok,ok?a.stderr:'should refuse this destination or input');
   if(ok)return fs.readFileSync(page(to),'utf8');return a.stderr;
 }
 return {root,src,dest,build,page};
}
function check(html){
 const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
 assert.equal(html.split('<script>').length,2);
 assert.ok(html.includes(`script-src 'sha256-${createHash('sha256').update(script).digest('base64')}'`));
 assert.ok(html.includes("connect-src 'none'"));
 assert.ok(html.includes(fs.readFileSync(path.join(base,'LICENSE'),'utf8').replace(/\r\n?/g,'\n').trim()));
 assert.ok(html.includes('<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,'),'a self-contained game needs its own local icon');
 assert.ok(!html.includes('\r'));return html.replace(/sha256-[\w+/=]+/,'#integrity');
}
test('neutral and addressed editions are reproducible; only the envelope, addressee and script hash change',t=>{
 const {root,src,dest,build}=model(t),neutral=build(dest),name='WinterLetter';
 assert.ok(neutral.includes('<meta name="skyloom:addressee" content="">'));
 for(const f of fs.readdirSync(path.join(src,'src'))){const file=path.join(src,'src',f);fs.writeFileSync(file,fs.readFileSync(file,'utf8').replace(/\r?\n/g,'\r\n'))}
 assert.equal(build(dest),neutral);
 const named=build(path.join(root,'Gift'),name);assert.equal(named.split(name).length,3);
 assert.equal(check(named).replaceAll(name,''),check(neutral));assert.equal(build(path.join(root,'Gift'),name),named);
});
test('addressed outputs reject names outside the grammar, in-tree paths and aliases',t=>{
 const {root,src,dest,build,page}=model(t);
 for(const bad of ['Space Here','tab\t','LongerThanTwelve','2','<>','a/b'])build(dest,bad,false);
 for(const to of [src,path.join(src,'dist'),path.join(src,'src')])build(to,'Robin',false);
 const alias=path.join(root,'redirect');fs.symlinkSync(src,alias,'junction');build(alias,'Robin',false);
 assert.ok(!fs.existsSync(page(src)));assert.ok(!fs.existsSync(page(dest)));
});
test('assets come only from the declared sources, never a stray local script',t=>{
 const {src,dest,build}=model(t),before=build(dest);
 fs.writeFileSync(path.join(src,'src','scratch.js'),"// local experiment, not for release");
 const after=build(dest);assert.ok(!after.includes('local experiment'),'a stray file escaped into the release');assert.equal(after,before);
});
test('preserve unrelated files, previous dedications and public copies on an inconsistent rebuild',t=>{
 const {dest,build,page}=model(t);const first=build(dest);build(dest,'Robin',false);assert.equal(fs.readFileSync(page(dest),'utf8'),first);
 fs.unlinkSync(page(dest));const gift=build(dest,'Robin');build(dest,'Kite',false);build(dest,'',false);assert.equal(fs.readFileSync(page(dest),'utf8'),gift);
 fs.writeFileSync(page(dest),'an unrelated file');build(dest,'',false);assert.equal(fs.readFileSync(page(dest),'utf8'),'an unrelated file');
});