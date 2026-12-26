// No bundler dependency. Each source is a function literal, never a string to evaluate.
'use strict';
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const root=fs.realpathSync(__dirname),argv=process.argv.slice(2);
if(argv.length&&!(argv.length===2&&argv[0]==='--out'))throw Error('Usage: node build.cjs [--out DIRECTORY]');
const who=process.env.SKYLOOM_FOR||'';
if(who&&!/^[A-Za-z]{1,12}$/.test(who))throw Error('Use a first name of 1 to 12 letters A–Z.');
let dest=path.resolve(argv[1]||path.join(root,'dist'));
const local=p=>p===root||p.startsWith(root+path.sep);
if(who&&local(dest))throw Error('Build a personal copy outside the source folder.');
fs.mkdirSync(dest,{recursive:true,mode:0o700});dest=fs.realpathSync(dest);
if(who&&local(dest))throw Error('Personal copy inside source folder');
const text=p=>fs.readFileSync(path.join(root,p),'utf8').replace(/\r\n?/g,'\n');
// Ship only our game modules, never a local experiment left beside them.
const files='app art audio book crafts flight guide input keys letters loom paint post routes save scenery stamps'.split(' ').map(f=>f+'.js');
const modules=files.map(f=>`'./${f.slice(0,-3)}':function(module,require){\n${text('src/'+f)}\n}`).join(',\n');
const js=`(function(){'use strict';\nconst bank={${modules}},loaded=Object.create(null);\nfunction use(id){if(!loaded[id]){const m={exports:{}};loaded[id]=m;bank[id](m,use)}return loaded[id].exports}\nuse('./app')(${JSON.stringify(who)});\n})();`;
if(/<\/script/i.test(js))throw Error('Unexpected script terminator');
const sha=b=>createHash('sha256').update(b);
const html=text('src/index.html').replace('@FOR@',who).replace('@ICON@',()=>encodeURIComponent(text('src/mark.svg'))).replace('@JS_HASH@',sha(js).digest('base64')).replace('@STYLE@',()=>text('src/style.css')).replace('@CODE@',()=>js).replace('@LICENSE@',()=>text('LICENSE'));
const file=path.join(dest,'Skyloom.html');
const st=fs.lstatSync(file,{throwIfNoEntry:false});
if(st){
 if(!st.isFile()||st.nlink!==1)throw Error('Not a regular standalone output file');
 const header=fs.readFileSync(file,'utf8').slice(0,1024);
 if(!header.includes('<meta name="skyloom:independent" content="2">'))throw Error('Not a standalone output file');
 if(!header.includes(`<meta name="skyloom:addressee" content="${who}">`))throw Error('Use a new folder for a different edition or address.');
}
const temp=file+'.'+process.pid+'.tmp';fs.writeFileSync(temp,html,{mode:0o600,flag:'wx'});fs.renameSync(temp,file);
console.log(who?'Personal':'Neutral',file,Buffer.byteLength(html),sha(html).digest('hex'));