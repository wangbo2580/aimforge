import Link from 'next/link';
import Header from '@/components/layout/Header';
import CopyButton from '@/components/ui/CopyButton';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import PracticeCommandDisclosure from '@/components/commands/PracticeCommandDisclosure';

const GUIDES: Record<string, { title: string; intro: string; code: string; steps: string[]; note: string }> = {
  'jumpthrow-bind': { title: 'CS2 手动跳投与输入限制', intro: '旧的单键跳跃加释放脚本受到 Valve 限制。使用正常跳跃键并手动松开投掷按钮。', code: 'bind "space" "+jump"', steps: ['先记录空格的原绑定，只有需要时才覆盖。', '在私人地图确认站位与瞄准点。', '按住投掷按钮，跳跃后迅速手动松开。'], note: '此指令只绑定跳跃，不自动释放投掷物。不保证所有赛事或第三方平台适用；不要用宏绕过输入限制。' },
  'plant-bomb-bind': { title: 'CS2 下包操作与按键排错', intro: '使用键不是自动下包脚本。旧的切换武器加持续攻击写法已移除；请分开手动选择 C4、站位和按住安装输入。', code: 'bind "MOUSE5"', steps: ['先运行上方查询，记录 MOUSE5 的原绑定；这条查询不会修改按键。', '在游戏键鼠设置中确认 C4 选择和主要攻击对应的键。', '在私人地图携带 C4，手动选择它，进入合法包点并停下，再按住主要攻击尝试安装。', '检查松开输入能否正常结束动作；若旧脚本留下持续输入，在私人测试控制台分别执行 -attack 和 -use。', '只删除自己添加的配置行，并恢复记录的原绑定；不要覆盖整个配置文件。'], note: 'Valve 限制复合动作自动化，不要使用宏绕过。本站未在当前游戏客户端实测此流程，也不保证所有赛事适用。浏览器热身不能验证下包或 CS2 按键。' },
  'scroll-wheel-jump-bind': { title: 'CS2 滚轮跳绑定', intro: '使用滚轮触发跳跃，比单次空格输入更容易覆盖跳跃时机。', code: 'bind "mwheeldown" "+jump"\nbind "mwheelup" "+jump"\nbind "space" "+jump"', steps: ['将向上、向下滚轮绑定为跳跃。', '保留空格跳，避免影响原有操作习惯。', '进入训练服测试连续跳跃。'], note: '滚轮跳可以用于官方匹配；自动连跳相关服务器指令只能用于私人训练服。' },
  'fps-max-bind': { title: 'CS2 FPS 上限设置', intro: '设置帧率上限，或者在测试性能时临时取消限制。', code: 'fps_max 0\n// 示例：限制为 300 FPS\nfps_max 300', steps: ['使用 fps_max 0 取消帧率上限。', '使用 fps_max 300 等数值设置固定上限。', '观察帧时间稳定性后选择适合设备的数值。'], note: '更高 FPS 不一定更稳定，应同时观察温度、功耗和帧时间波动。' },
  'bind-say-message': { title: 'CS2 聊天消息绑定', intro: '把常用队伍沟通内容绑定到一个按键。', code: 'bind "p" "say_team Rotate B"\nbind "o" "say_team Need utility"', steps: ['选择不影响移动和道具的按键。', '使用 say_team 仅发送给队友。', '使用 say 发送到公共聊天。'], note: '避免频繁刷屏，并根据自己的报点习惯修改英文消息。' },
  'cheats-commands-list': { title: 'CS2 私人训练服 sv_cheats 指令', intro: '用于投掷物、站位和地图练习的官方私人服务器配置。', code: 'sv_cheats 1\nmp_warmup_end\nmp_roundtime_defuse 60\nsv_infinite_ammo 1\nsv_grenade_trajectory_prac_pipreview 1\nsv_rethrow_last_grenade', steps: ['先创建私人练习地图。', '开启 sv_cheats 1。', '按需要启用无限弹药和投掷物轨迹。', '使用 sv_rethrow_last_grenade 重放最后一次投掷。'], note: '这些是官方 sv_cheats 练习指令，不是外挂产品，也不能用于 Valve 匹配。CS2 Practice 不出售外挂、账号、代练或游戏内物品。' },
  'noclip-bind': { title: 'CS2 穿墙飞行绑定', intro: '快速移动到投掷物落点或地图站位，提高私人训练效率。', code: 'sv_cheats 1\nbind "v" "noclip"', steps: ['在私人服务器开启 sv_cheats 1。', '按 V 开启穿墙飞行。', '再次按 V 返回正常移动。'], note: 'noclip 无法在官方匹配服务器中使用。' },
  'bhop-console': { title: 'CS2 连跳训练指令', intro: '在私人服务器中调整空中加速和耐力参数，用于练习连续跳跃节奏。', code: 'sv_cheats 1\nsv_enablebunnyhopping 1\nsv_autobunnyhopping 1\nsv_staminamax 0\nsv_airaccelerate 2000', steps: ['创建私人服务器并开启作弊指令。', '粘贴连跳训练配置。', '配合滚轮跳或自动连跳练习空中转向。'], note: '训练服参数与正式匹配不同，适合学习动作，不代表正式服务器速度。' },
  'esp-command-practice': { title: 'CS2 私人服务器骨骼显示练习（sv_cheats）', intro: '只在你控制的离线地图或私人服务器中，用官方 sv_cheats 指令显示玩家骨骼，用来核对预瞄和非常规站位。', code: 'sv_cheats 1\nent_skeleton *', steps: ['在私人服务器开启 sv_cheats 1。', '加入机器人后启用实体骨骼显示。', '沿常用路线检查准星是否提前落在正确位置。'], note: '这是官方练习指令，不是外挂产品，也不能用于 Valve 匹配。CS2 Practice 不出售外挂、账号、代练或游戏内物品。练习完成后重启地图恢复显示。' },
};

export default function ChineseCommandGuide({ slug, children }: { slug: string; children?: React.ReactNode }) {
  const guide = GUIDES[slug];
  if (!guide) return null;
  return <div className={children ? 'min-h-screen [overflow-wrap:anywhere] [&_pre]:min-w-0 max-md:[&>header>div>div>div:first-child]:min-h-[52px] max-md:[&>header_nav>a]:whitespace-nowrap max-md:[&>header_nav]:min-h-[60px]' : 'min-h-screen'}><Header /><main className="mx-auto max-w-3xl px-4 py-12">
    <nav className="mb-6 text-sm text-gray-400"><Link href="/commands" className="hover:text-white">CS2 指令</Link><span className="mx-2">/</span><span className="text-white">{guide.title}</span></nav>
    <h1 className="text-3xl font-black text-white md:text-4xl">{guide.title}</h1><p className="mt-4 text-lg leading-8 text-gray-300">{guide.intro}</p>
    {(slug === 'esp-command-practice' || slug === 'cheats-commands-list') && <PracticeCommandDisclosure zh className="mt-6" />}
    <section className="mt-8"><h2 className="text-xl font-bold text-white">可直接复制的指令</h2><div className="mt-3 flex items-start gap-3 rounded-xl border border-gray-800 bg-gray-900 p-4"><pre className="flex-1 whitespace-pre-wrap break-all font-mono text-sm text-green-400">{guide.code}</pre><CopyButton text={guide.code} trackingEvent="copy_command" trackingParams={{ command: slug }} /></div></section>
    {slug === 'bhop-console' && <ContentTrainingCTA className="mt-8" sourcePage="command_bhop_console" title="配置好了？用 90 秒热身检查手感" description="复制完训练服参数后，先完成一轮短热身，再回到私人服务器练习连跳节奏。" />}
    <section className="mt-8"><h2 className="text-xl font-bold text-white">使用步骤</h2><ol className="mt-4 list-decimal space-y-3 pl-6 text-gray-300">{guide.steps.map((step) => <li key={step}>{step}</li>)}</ol></section>
    <section className="mt-8 rounded-xl border border-yellow-500/25 bg-yellow-500/10 p-5"><h2 className="font-bold text-yellow-100">注意事项</h2><p className="mt-2 text-sm leading-6 text-yellow-50/80">{guide.note}</p></section>
    <p className="mt-8 text-gray-300">这些指令只改私人服务器，不代替点击练习。浏览器里的 <Link href="/" className="text-blue-400 underline">CS2 aim trainer</Link> 用来单独练瞄准。{(slug === 'esp-command-practice' || slug === 'noclip-bind' || slug === 'cheats-commands-list') && <> 在创意工坊打机器人，用 <Link href="/maps/aim-training" className="text-blue-400 underline">workshop aim maps</Link>。</>}</p>
    <div className="mt-10 flex flex-wrap gap-3"><Link href="/commands" className="rounded-lg bg-gray-800 px-5 py-3 font-semibold text-white hover:bg-gray-700">查看更多指令</Link>{slug !== 'bhop-console' && <Link href="/play/quick-warmup" className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-500">配置完成，开始 90 秒热身</Link>}</div>
    {children}
  </main></div>;
}
