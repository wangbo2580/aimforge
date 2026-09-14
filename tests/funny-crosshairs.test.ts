import assert from 'node:assert/strict';
import test from 'node:test';
import {funnyCrosshairs} from '../src/data/funny-crosshairs.ts';
import {encodeShareCode,decodeShareCode} from '../src/lib/crosshair-sharecode.ts';

test('encoder matches independent akiver published reference, not only itself',()=>{
 // https://github.com/akiver/csgo-sharecode#crosshair (retrieved 2026-09-14)
 const example={gap:-2.2,outline:1,red:50,green:250,blue:50,alpha:200,splitDistance:3,followRecoil:true,fixedCrosshairGap:3,color:1,outlineEnabled:true,innerSplitAlpha:0,outerSplitAlpha:1,splitSizeRatio:1,thickness:0.6,centerDotEnabled:false,deployedWeaponGapEnabled:true,alphaEnabled:true,tStyleEnabled:false,style:2,length:10};
 const code='CSGO-WsnnD-eHaMw-QNDf9-oxuDh-ydOUD';
 assert.equal(encodeShareCode(example),code);assert.deepEqual(decodeShareCode(code),{...example,valid:true});
});
test('all original presets have distinct valid round-trip codes',()=>{
 const codes=funnyCrosshairs.map(item=>encodeShareCode(item.crosshair));assert.equal(new Set(codes).size,funnyCrosshairs.length);
 for(const code of codes){const decoded=decodeShareCode(code);assert.equal(decoded.valid,true);assert.equal(encodeShareCode(decoded),code);}
});
