import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';

const title = 'CS2 Jumpthrow Bind Not Working? Manual Throws & Input Rules';
const description = 'Why old multi-action jumpthrow aliases are restricted, how to practice manual throws, and how to remove conflicting binds.';
export const metadata: Metadata = { title, description, alternates: { canonical: '/commands/jumpthrow-bind' }, openGraph: { title, description, type: 'article', url: '/commands/jumpthrow-bind' } };

export default async function JumpthrowBindPage() {
  const zh = (await cookies()).get('aimforge-locale')?.value === 'zh';
  return <div className="min-h-screen"><Header /><main className="mx-auto max-w-3xl px-4 py-12">
    <nav className="mb-6 text-sm text-gray-400"><Link href="/commands">{zh ? 'CS2 指令' : 'Commands'}</Link> / Jumpthrow</nav>
    <h1 className="text-3xl font-bold text-white md:text-4xl">{zh ? 'CS2 跳投绑定失效：手动跳投与输入规则' : title}</h1>
    <p className="mt-4 text-lg text-gray-300">{zh ? '旧的单键跳跃加释放脚本，不是官方匹配的推荐设置。CS2 支持不依赖此类自动化的手动跳投。' : 'An old one-key jump-and-release alias is not a recommended official-match setup. CS2 supports manual jumpthrows without that automation.'}</p>
    <section className="mt-8 rounded-xl border border-yellow-500/30 bg-yellow-500/10 p-5">
      <h2 className="text-xl font-bold text-white">{zh ? '为什么旧绑定不工作？' : 'Why does the old bind stop working?'}</h2>
      <p className="mt-3 text-gray-300">{zh ? 'Valve 在 2024 年 8 月 19 日说明：将多个移动或攻击动作合并为一次输入的绑定受到限制。把脚本搬到 autoexec 或改 alias 名称，不能改变这条规则。' : 'Valve’s August 19, 2024 input policy restricts binds combining multiple movement or attack actions. Moving an alias into autoexec or renaming it does not change that restriction.'}</p>
      <a className="mt-3 inline-block text-blue-400 underline" href="https://store.steampowered.com/news/app/730/view/6500469346429600836">{zh ? 'Valve 官方说明' : 'Valve’s official explanation'}</a>
      <p className="mt-3 text-sm text-gray-300">{zh ? '不保证脚本适用于 Faceit、赛事或所有服务器。不提供规避输入限制的方法；参赛前核对主办方现行规则。' : 'We do not certify scripts for FACEIT, tournaments, or every server. Do not work around input restrictions; check the current rules of your competition.'}</p>
    </section>
    <section className="mt-8"><h2 className="text-2xl font-bold text-white">{zh ? '练习手动跳投' : 'Practice a manual jumpthrow'}</h2>
      <ol className="mt-4 list-decimal space-y-3 pl-6 text-gray-300">
        <li>{zh ? '在私人练习地图确认站位、瞄准点和投掷物。' : 'Establish the lineup position, aim point, and grenade on a private practice map.'}</li>
        <li>{zh ? '按住投掷按钮，用正常跳跃键起跳，然后迅速手动松开投掷按钮。' : 'Hold the throw button, jump with your normal jump key, then promptly release the throw button yourself.'}</li>
        <li>{zh ? '保持站位和移动条件不变，重复检查落点；跑跳投与静止跳投分别练习。' : 'Repeat under the same position and movement conditions. Practice running and stationary throws separately.'}</li>
      </ol>
      <p className="mt-4 text-gray-400">{zh ? '下面只绑定跳跃，不会自动释放投掷物。先查询并记录按键原值。' : 'The example binds jumping only, not grenade release. Inspect and record the previous key action first.'}</p>
      <CommandCodeBlock code={'bind "space"\n// Optional jump-only binding; replaces the current Space action\nbind "space" "+jump"'} label={zh ? '先查询，再按需设置' : 'Inspect first; apply only if needed'} commandSlug="jumpthrow-manual" />
    </section>
    <section className="mt-8"><h2 className="text-2xl font-bold text-white">{zh ? '移除旧脚本并恢复个人设置' : 'Remove old aliases and restore your settings'}</h2>
      <p className="mt-3 text-gray-300">{zh ? '备份 autoexec，删除旧跳投 alias 及引用它的 bind 行，再通过游戏设置恢复对应按键。下面只解除 MOUSE3，不能找回旧绑定。' : 'Back up autoexec, remove the old jumpthrow alias and the binds referencing it, then restore your intended key action in game settings. This example clears MOUSE3; it cannot recover the previous binding.'}</p>
      <CommandCodeBlock code={'// Only if MOUSE3 calls your old jumpthrow alias\nunbind "MOUSE3"'} label={zh ? '先确认实际按键' : 'Check the actual key first'} commandSlug="jumpthrow-remove" />
      <p className="mt-3 text-gray-400">{zh ? '重启并复查绑定。检查配置扩展名、文件是否加载及其他文件的重复绑定；不要改用宏或硬件自动化。' : 'Restart and inspect the binding. Check the file extension, whether the config executes, and conflicting binds in other files. Do not substitute macros or hardware automation.'}</p>
    </section>
    <div className="mt-10 flex flex-wrap gap-4 text-blue-400"><Link href="/commands">{zh ? '私人训练配置' : 'Private practice config'}</Link><Link href="/commands/scroll-wheel-jump-bind">{zh ? '滚轮跳' : 'Scroll-wheel jump'}</Link><Link href="/">CS2 aim trainer</Link><Link href="/play/quick-warmup">{zh ? '90 秒瞄准热身（不测跳投）' : '90-second aim warmup (not a jumpthrow test)'}</Link></div>
  </main></div>;
}
