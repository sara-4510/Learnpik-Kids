'use strict';
// Optional local preview and scoring server. No accounts or remote data storage.
const http=require('node:http');
const fs=require('node:fs');
const path=require('node:path');
const scores=require('./scripts/scoring.js');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2'};
function handle(req,res){
  const fail=status=>{res.writeHead(status);res.end()};
  if(req.method==='POST' && req.url==='/api/bubble-score'){
    let data='';
    req.on('data',part=>{if(data.length<=512)data+=part});
    req.on('end',()=>{
      if(data.length>512)return fail(413);
      try{
        const stars=scores.level(JSON.parse(data));
        res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});
        res.end(JSON.stringify({stars}));
      }catch{return fail(400)}
    });
    return;
  }
  if(!['GET','HEAD'].includes(req.method))return fail(405);
  let file=req.url.split('?')[0];
  if(file==='/')file='/index.html';
  const type=types[path.extname(file)];
  if(!type||!/^\/(?:scripts\/|styles\/|assets\/(?:adventures\/|stars\/|worlds\/)?)?[\w-]+\.\w+$/.test(file))return fail(404);
  fs.readFile(path.join(__dirname,file),(err,data)=>{
    if(err)return fail(404);
    if(file==='/index.html')data=data.toString().replace('<html lang="en">','<html lang="en" data-scoring="/api/bubble-score">');
    res.writeHead(200,{'Content-Type':type,'X-Content-Type-Options':'nosniff'});
    res.end(data);
  });
}
module.exports=handle;
if(require.main===module){
  http.createServer(handle).listen(8001,'127.0.0.1',()=>console.log('Learnpik Kids at http://127.0.0.1:8001/'));
}
