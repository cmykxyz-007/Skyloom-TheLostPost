const defaults=()=>({left:'ArrowLeft',right:'ArrowRight',hop:'Space',sew:'KeyX'});
const all=Object.keys(defaults());
const fallback={KeyA:'left',KeyD:'right',ArrowUp:'hop',KeyW:'hop',KeyJ:'hop',KeyK:'sew'};
const allowed=v=>typeof v==='string'&&/^(Key[A-Z]|Arrow(Up|Down|Left|Right)|Space|Digit[0-9])$/.test(v);
function valid(m){return !!m&&Object.keys(m).length===all.length&&all.every(i=>allowed(m[i]))&&new Set(Object.values(m)).size===all.length}
const lookup=(m,code)=>all.find(k=>m[k]===code)||fallback[code];
function assign(m,k,code){
 if(!all.includes(k)||!allowed(code))return false;
 const old=all.find(i=>m[i]===code);if(old)m[old]=m[k];m[k]=code;return true;
}
const labels={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'Space'};
const observed=new Map();
function printed(code,key){if(allowed(code)&&/^\p{L}$/u.test(key))observed.set(code,key.toUpperCase())}
function label(code){return labels[code]||observed.get(code)||code.replace(/^(Key|Digit)/,'')}
module.exports={defaults,valid,all,lookup,assign,label,printed};
