'use strict';
// Original NULL//ACCESS emblem: two neon slashes on a dark terminal tile.
// Run with @napi-rs/canvas available to regenerate the standalone head fragment.
const {createCanvas}=require('@napi-rs/canvas');
const fs=require('node:fs'),path=require('node:path');
function make(size){
 const c=createCanvas(size,size),ctx=c.getContext('2d');
 ctx.scale(size/64,size/64);
 ctx.beginPath();ctx.roundRect(2,2,60,60,12);ctx.fillStyle='#061017';ctx.fill();
 ctx.lineWidth=2;ctx.strokeStyle='#237675';ctx.stroke();
 // Broad high-contrast shapes remain distinct down to 16×16.
 ctx.lineCap='round';ctx.lineWidth=7;
 ctx.beginPath();ctx.moveTo(15,46);ctx.lineTo(27,18);ctx.strokeStyle='#48f59c';ctx.stroke();
 ctx.beginPath();ctx.moveTo(36,46);ctx.lineTo(48,18);ctx.strokeStyle='#38bdf8';ctx.stroke();
 return c.toBuffer('image/png');
}
const markup=[16,32,64].map(size=>'<link rel="icon" type="image/png" sizes="'+size+'x'+size+'" href="data:image/png;base64,'+make(size).toString('base64')+'">').join('\n')+'\n';
fs.writeFileSync(path.join(__dirname,'favicon.html'),markup);
