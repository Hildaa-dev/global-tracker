import {readFileSync,writeFileSync,mkdirSync,readdirSync} from "node:fs";
const types={html:"text/html; charset=utf-8",js:"text/javascript; charset=utf-8",css:"text/css; charset=utf-8"};
const assets=Object.fromEntries(readdirSync("web").map(file=>{const type=types[file.split(".").pop()];if(!type)throw Error("Unexpected asset "+file);return [file,{type,body:file==="config.js"?"globalThis.GLOBAL_TRACK_CLOUD = true;":readFileSync("web/"+file,"utf8")}]}));
mkdirSync("dist/server",{recursive:true});
writeFileSync("dist/server/index.js",readFileSync("worker/index.mjs","utf8").replace("/*BUILD_ASSETS*/ {}",()=>JSON.stringify(assets)));
console.log("Worker built with "+Object.keys(assets).length+" assets");
