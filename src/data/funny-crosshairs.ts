import { CURRENT_CROSSHAIR as DEFAULT_CROSSHAIR } from '../lib/current-crosshair.ts';
import type { CrosshairV1 } from 'csgo-sharecode';
export const funnyCrosshairs: {slug:string;name:string;nameZh:string;detail:string;detailZh:string;crosshair:CrosshairV1}[] = [
  {slug:'long-arms',name:'Long arms',nameZh:'长臂十字',detail:'Long, thin arms exaggerate the cross shape; they can obscure targets.',detailZh:'细长线条突出十字造型，但可能遮挡目标。',crosshair:{...DEFAULT_CROSSHAIR,length:12,thickness:1,gap:2,red:0,green:255,blue:255}},
  {slug:'tiny-plus',name:'Tiny plus',nameZh:'迷你加号',detail:'A compact bright plus for a playful minimal look; check it on bright backgrounds.',detailZh:'紧凑的亮色加号；务必检查浅色背景可见性。',crosshair:{...DEFAULT_CROSSHAIR,length:1,thickness:1,gap:-2,red:255,green:255,blue:0}},
  {slug:'pink-t',name:'Pink T',nameZh:'粉色 T',detail:'A T shape with the top arm removed, in custom pink.',detailZh:'移除上方线条的 T 形，自定义粉色。',crosshair:{...DEFAULT_CROSSHAIR,length:6,thickness:1,gap:2,tStyleEnabled:true,red:255,green:80,blue:180}},
  {slug:'chunky-cross',name:'Chunky cross',nameZh:'粗线十字',detail:'Thick green arms for screenshots and casual experiments, not a competitive recommendation.',detailZh:'粗绿色线条适合截图和娱乐实验，不是竞技推荐。',crosshair:{...DEFAULT_CROSSHAIR,length:5,thickness:3,gap:2,red:0,green:255,blue:0}},
  {slug:'floating-center',name:'Floating center',nameZh:'悬浮中心点',detail:'A center dot surrounded by detached thin arms; a gap does not create a circular scope.',detailZh:'中心点与细线分离；间隙不会让它变成圆形瞄准镜。',crosshair:{...DEFAULT_CROSSHAIR,length:2,thickness:1,gap:8,centerDotEnabled:true,red:0,green:255,blue:255}},
];
