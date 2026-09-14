import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import ConfigTroubleshooter from './ConfigTroubleshooter';
import ConfigValidationGuide from '@/components/commands/ConfigValidationGuide';
export const metadata:Metadata={title:'CS2 Config Not Working? Troubleshoot exec, Files & Key Conflicts',description:'Separate cfg loading errors from unsupported commands. Check filenames, use a minimal diagnostic and recover overwritten keys.',alternates:{canonical:'/commands/config-troubleshooter'},robots:{index:false,follow:true}};
export default async function Page(){
  const zh=(await cookies()).get('aimforge-locale')?.value==='zh';
  return <><Header/><main className="mx-auto max-w-3xl space-y-6 px-4 py-12 text-gray-300">
    <Link href="/commands" className="text-blue-400 underline">{zh?'返回配置工具':'Back to config tools'}</Link>
    <h1 className="text-3xl font-bold text-white">{zh?'CS2 配置不生效？按症状排错':'CS2 Config Not Working? Troubleshoot by Symptom'}</h1>
    <p>{zh?'按真实症状检查文件、权限、按键覆盖和重启后的配置变化。先保存原配置，再做一个可撤销的改动。':'Troubleshoot missing files, permission errors, overwritten keys and settings that change after restart. Save your original config before making one reversible change.'}</p>
    <ConfigTroubleshooter zh={zh}/><ConfigValidationGuide zh={zh}/>
    <section className="space-y-3"><h2 className="text-xl font-bold text-white">{zh?'仍然失败时记录什么':'What to record if it still fails'}</h2><p>{zh?'保留原始错误、失败的单条指令、私人/官方服务器类型和复现步骤。删除个人路径；不要把未知指令等同于权限问题。本站未实测你的游戏版本。':'Keep the exact error, the single failing command, private/official server type and reproduction steps. Remove personal paths. An unknown command is not automatically a permission problem. We have not tested your game build.'}</p></section>
  </main></>;
}
