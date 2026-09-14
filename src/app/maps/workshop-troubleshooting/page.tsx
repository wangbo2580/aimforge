import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import MapShell from '@/components/maps/MapShell';
import CompatibilityChecklist from '@/components/maps/CompatibilityChecklist';
export const metadata:Metadata={title:'CS2 Workshop Map Not Working? Install & Compatibility Checklist',description:'Separate a missing download from a launch failure or broken map feature. Record your actual CS2 build and test results without uploading personal data.',alternates:{canonical:'/maps/workshop-troubleshooting'}};
export default async function Page({searchParams}:{searchParams:Promise<{item?:string}>}){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh'; const {item}=await searchParams;
  return <MapShell zh={zh} title={zh?'CS2 Workshop 地图安装与兼容性检查':'CS2 Workshop Map Install & Compatibility Check'} intro={zh?'把问题分成下载、启动和地图内功能三层。页面存在、标题写 CS2、有人订阅，都不能单独证明你的版本能正常运行。':'Separate download, launch and in-map features. A live page, a CS2 title or a subscriber count alone cannot prove that your current build works.'}>
    <section className="grid gap-5 md:grid-cols-3">{[
      [zh?'1 · 下载没有完成':'1 · Download missing',zh?'核对项目 ID、作者与 CS2 标签；在 Steam 中确认订阅和下载状态，下载完成后再启动游戏。不从不明网站获取修复安装器。':'Check the item ID, creator and CS2 tag. Confirm subscription and download status in Steam; start the game after completion. Do not fetch a repair installer from an unknown site.'],
      [zh?'2 · 下载完成但不能启动':'2 · Downloaded, but will not launch',zh?'确认从 Workshop 地图入口选择的是单张地图而不是合集。记录错误原文，先测试官方私人地图，分辨是游戏本身还是该 Workshop 项目。':'Select an individual map in the Workshop map entry, not a collection. Preserve the exact error and try an official private map to separate a game problem from an item-specific failure.'],
      [zh?'3 · 能启动但功能失效':'3 · Launches, but a feature fails',zh?'使用地图作者说明检查控制方式，先恢复你自己的额外练习配置，再逐个验证武器、机器人与复位。不要删除整个配置目录。':'Check controls against the creator’s instructions. Undo your own extra practice config, then test weapon, bot and reset controls separately. Do not delete the whole config directory.'],
    ].map(([title,copy])=><article key={title} className="rounded-xl border border-gray-700 p-5 space-y-3"><h2 className="text-xl font-bold text-white">{title}</h2><p>{copy}</p></article>)}</section>
    <CompatibilityChecklist zh={zh} initialItem={item}/>
    <section className="space-y-3"><h2 className="text-2xl font-bold text-white">{zh?'什么时候可以说兼容？':'What counts as compatible?'}</h2><p>{zh?'至少要记录日期、游戏版本、操作系统、具体地图 ID，并验证下载、启动、核心控制、复位和短时稳定性。通过只适用于该测试条件；官方地图或 Workshop 更新后需要重测。报点位置还应对照当前官方地图，不能用旧截图证明未变化。':'Record date, game build, OS and exact item ID, then check download, launch, core controls, reset and short-session stability. A pass applies only to those conditions; retest after game or Workshop updates. Compare callout positions with the current official map rather than assuming an old screenshot is unchanged.'}</p><p>{zh?'资料核对：2026-09-14。兼容性可能随 CS2 或 Workshop 更新变化。你提交的测试结果会作为社区反馈核对，不会自动变成兼容认证。':'References checked: 2026-09-14. Compatibility may change after CS2 or Workshop updates. Submitted test results are reviewed as community feedback, not automatic compatibility certification.'}</p></section>
  </MapShell>;
}
