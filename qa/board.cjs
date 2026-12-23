// The map data inside the game file that ships, so the rules are checked against the real thing.
const fs=require('node:fs'),path=require('node:path');
const page=fs.readFileSync(path.resolve(process.env.GAME||path.join(__dirname,'..','Skyloom.html')),'utf8');
module.exports=JSON.parse(page.match(/const BOARD=(\{.*\});\n/)[1]);
