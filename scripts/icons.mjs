import {writeFile} from 'node:fs/promises';import {deflateSync} from 'node:zlib';
function crc(b){let c=0xffffffff;for(const x of b){c^=x;for(let k=0;k<8;k++)c=(c>>>1)^((c&1)?0xedb88320:0)}return (c^0xffffffff)>>>0}
function chunk(t,v){const name=Buffer.from(t),len=Buffer.alloc(4),sum=Buffer.alloc(4);len.writeUInt32BE(v.length);sum.writeUInt32BE(crc(Buffer.concat([name,v])));return Buffer.concat([len,name,v,sum])}
for(const size of [192,512]){const data=Buffer.alloc((size*4+1)*size);for(let y=0;y<size;y++){for(let x=0;x<size;x++){const a=x/size*512,b=y/size*512,idx=y*(size*4+1)+1+x*4;let color=[23,23,31,255];if(a>=110&&a<=402&&b>=110&&b<=402)color=[124,58,237,255];let glyph=(a>=174&&a<=228&&b>=172&&b<=342)||(a>=228&&a<=315&&b>=172&&b<=223)||(a>=294&&a<=343&&b>=202&&b<=260)||(a>=228&&a<=318&&b>=252&&b<=294)||(b>=280&&b<=342&&Math.abs(a-(245+(b-280)*1.2))<25);if(glyph)color=[248,250,252,255];for(let k=0;k<4;k++)data[idx+k]=color[k]}}
 let header=Buffer.alloc(13);header.writeUInt32BE(size,0);header.writeUInt32BE(size,4);header[8]=8;header[9]=6;
 await writeFile('icon-'+size+'.png',Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),chunk('IHDR',header),chunk('IDAT',deflateSync(data)),chunk('IEND',Buffer.alloc(0))]));
}
