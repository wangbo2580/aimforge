import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import Header from '@/components/layout/Header';
import CrosshairPreview from '@/components/ui/CrosshairPreview';
import CopyButton from '@/components/ui/CopyButton';
import { funnyCrosshairs } from '@/data/funny-crosshairs';
import { encodeShareCode } from '@/lib/crosshair-sharecode';
import CrosshairSelectionGuide from '@/components/training/CrosshairSelectionGuide';
export const metadata:Metadata={title:'Funny CS2 Crosshairs — Original Experimental Presets',description:'Preview original playful crosshairs, copy generated codes and edit the parameters. Includes backup and import checks.',alternates:{canonical:'/crosshairs/funny'},robots:{index:false,follow:true}};
export default async function FunnyCrosshairsPage(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return <><Header/><main className="mx-auto max-w-5xl space-y-8 px-4 py-12 text-gray-300"><Link href="/crosshairs" className="text-blue-400 underline">{zh?'准星集合':'Crosshair collection'}</Link><h1 className="text-3xl font-bold text-white">{zh?'CS2 趣味准星：原创实验预设':'Funny CS2 Crosshairs: Original Experiments'}</h1><p>{zh?'五款由本站参数独立组合的娱乐造型，不冒充职业选手或社区热门准星。预览是近似图，分享码通过本地编解码检查，但尚未逐个完成当前 CS2 客户端导入验收。':'Five playful parameter combinations created for this site—not attributed to pros or claimed to be community favorites. Previews are approximate. Codes pass local encoding checks, but current-client import has not been verified for every preset.'}</p>
    <section className="grid gap-5 md:grid-cols-2">{funnyCrosshairs.map(item=>{const code=encodeShareCode(item.crosshair);return <article key={item.slug} className="space-y-3 rounded-xl border border-gray-700 bg-gray-900 p-5"><h2 className="text-xl font-bold text-white">{zh?item.nameZh:item.name}</h2><div className="flex flex-wrap gap-3"><CrosshairPreview crosshair={item.crosshair} size={160}/><CrosshairPreview crosshair={item.crosshair} size={160} background="#c9c5b8"/></div><p>{zh?item.detailZh:item.detail}</p><code className="block break-all text-sm text-green-300">{code}</code><div className="flex flex-wrap gap-4"><CopyButton text={code} trackingEvent="copy_crosshair" trackingParams={{source:'funny_original',preset:item.slug}}/><Link className="text-blue-400 underline" href={`/tools/crosshair-generator?code=${encodeURIComponent(code)}`}>{zh?'编辑此预设':'Edit this preset'}</Link></div></article>;})}</section>
    <section className="space-y-3 rounded-xl border border-gray-700 p-5"><h2 className="text-xl font-bold text-white">{zh?'保存原设置，再测试':'Back up first, then test'}</h2><ol className="list-decimal space-y-2 pl-5"><li>{zh?'先在游戏准星设置中导出自己的分享码，保存在本地。':'Export your current crosshair share code in the game settings and save it locally.'}</li><li>{zh?'复制一款完整代码，在 CS2 的准星分享/导入界面导入。失败时检查是否漏掉字符。':'Copy a complete code and use CS2’s crosshair share/import dialog. If import fails, check for missing characters.'}</li><li>{zh?'在私人地图查看明暗背景、不同武器和目标遮挡。浏览器预览不能替代此步骤。':'Check light/dark map areas, different weapons and target occlusion in a private session. Browser previews cannot replace this.'}</li><li>{zh?'不合适就重新导入自己的备份。不要把更醒目等同于更高命中率。':'Re-import your backup if it is unsuitable. More visible does not necessarily mean better accuracy.'}</li></ol><Link className="inline-block text-blue-400 underline" href="/crosshairs/dot">{zh?'需要简洁竞技方向？查看点准星':'Prefer a minimal style? Explore dot crosshairs'}</Link></section>
    <CrosshairSelectionGuide zh={zh}/>
  </main></>;
}
