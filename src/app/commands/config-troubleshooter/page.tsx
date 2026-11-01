import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import ConfigTroubleshooter from './ConfigTroubleshooter';
import ConfigValidationGuide from '@/components/commands/ConfigValidationGuide';
export const metadata:Metadata={title:'CS2 Config Not Working? Troubleshoot exec, Files & Key Conflicts',description:'Separate cfg loading errors from unsupported commands. Check filenames, use a minimal diagnostic and recover overwritten keys.',alternates:{canonical:'/commands/config-troubleshooter'},robots:{index:true,follow:true}};
export default async function Page(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return <><Header/><main className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-gray-300">
    <Link href="/commands" className="text-blue-400 underline">{zh?'返回配置工具':'Back to config tools'}</Link>
    <h1 className="text-3xl font-bold text-white">{zh?'CS2 配置不生效？按症状排错':'CS2 Config Not Working? Troubleshoot by Symptom'}</h1>
    <p>{zh?'按真实症状检查文件、权限、按键覆盖和重启后的配置变化。先保存原配置，再做一个可撤销的改动。':'Troubleshoot missing files, permission errors, overwritten keys and settings that change after restart. Save your original config before making one reversible change.'}</p>
    <ConfigTroubleshooter zh={zh}/><ConfigValidationGuide zh={zh}/>
    <section className="space-y-3 rounded-xl border border-gray-700 p-5"><h2 className="text-xl font-bold text-white">{zh?'autoexec 测试通过，但设置仍不对？':'Autoexec loads, but the setting is still wrong?'}</h2><ol className="list-decimal space-y-2 pl-5"><li>{zh?'先确认最小测试标记出现。没有标记就继续排查文件，不要改训练参数。':'Confirm the minimal test marker appears. Without the marker, keep diagnosing the file rather than changing training values.'}</li><li>{zh?'标记出现后，只加入一条你需要的设置。保存原值，再比较手动执行和重启后的结果。':'Once the marker appears, add only the one setting you need. Save its old value and compare manual execution with the result after restarting.'}</li><li>{zh?'只在重启后回退，重点检查后加载的个人配置；不要直接删除整个配置目录。':'If it reverts only after restart, inspect your later-loaded configuration. Do not delete the entire config directory.'}</li></ol><div className="flex flex-wrap gap-4"><Link href="/tools/viewmodel-generator#reset-checklist" className="text-blue-400 underline">{zh?'Viewmodel 恢复与覆盖检查':'Viewmodel reset and override checks'}</Link><Link href="/commands#smoke-practice-workflow" className="text-blue-400 underline">{zh?'烟雾练习验证流程':'Smoke practice verification workflow'}</Link></div></section>
    <section className="space-y-3"><h2 className="text-xl font-bold text-white">{zh?'仍然失败时记录什么':'What to record if it still fails'}</h2><p>{zh?'保留原始错误、失败的单条指令、私人/官方服务器类型和复现步骤。删除个人路径；不要把未知指令等同于权限问题。本站未实测你的游戏版本。':'Keep the exact error, the single failing command, private/official server type and reproduction steps. Remove personal paths. An unknown command is not automatically a permission problem. We have not tested your game build.'}</p><p>{zh?<>文件能加载之后，瞄准仍是另一件事，到 <Link href="/" className="text-blue-400 underline">CS2 aim trainer</Link> 里单独检查。</>:<>Once the file loads, aim is still a separate check in the <Link href="/" className="text-blue-400 underline">CS2 aim trainer</Link>.</>}</p></section>
  </main></>;
}
