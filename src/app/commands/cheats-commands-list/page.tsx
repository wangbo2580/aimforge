import { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import { cookies } from 'next/headers';
import ChineseCommandGuide from '@/components/commands/ChineseCommandGuide';
import CopyButton from '@/components/ui/CopyButton';
import ContentTrainingCTA from '@/components/growth/ContentTrainingCTA';
import PracticeCommandDisclosure from '@/components/commands/PracticeCommandDisclosure';

export const metadata: Metadata = {
  title: 'CS2 sv_cheats Commands: Full Practice-Only Reference (2026)',
  description:
    'Every CS2 sv_cheats command worth knowing — noclip, buddha (replaces god), give weapon, infinite ammo, grenade trajectory, show impacts. Plus why these only work on private servers and what changed from CS:GO.',
  keywords: [
    'best console commands for cs2',
    'cs2 sv_cheats commands',
    'cs2 private server practice commands',
    'cs2 practice commands',
    'cs2 buddha command',
    'cs2 god mode command',
    'cs2 give weapon command',
  ],
  alternates: { canonical: '/commands/cheats-commands-list' },
  openGraph: {
    title: 'CS2 sv_cheats Commands — Full Practice Reference',
    description:
      'The full list of practice-only commands worth knowing in CS2 (2026 update). Covers buddha (replaces god), noclip, infinite ammo, grenade trajectory.',
    url: '/commands/cheats-commands-list',
    type: 'article',
  },
};

const ENABLE_CHEATS = 'sv_cheats 1';
const PRACTICE_BLOCK = `sv_cheats 1
sv_infinite_ammo 1
sv_showimpacts 1
sv_grenade_trajectory_prac_pipreview 1
ammo_grenade_limit_total 5
mp_warmup_end
mp_restartgame 1`;
const GIVE_WEAPONS = `give weapon_ak47
give weapon_m4a1
give weapon_awp
give weapon_deagle
give weapon_hegrenade
give weapon_smokegrenade
give weapon_flashbang
give weapon_molotov`;
const BUDDHA_VS_GOD = `// In CS:GO this was: god
// In CS2 the equivalent is:
buddha 1`;

const articleSchema = {
  '@context': 'https://schema.org',
  '@type': 'TechArticle',
  headline: 'CS2 sv_cheats Commands: Full Practice-Only Reference',
  description:
    'Complete reference of practice-only CS2 console commands, including the buddha command that replaced god, noclip, give weapon, grenade trajectory and show impacts.',
  datePublished: '2026-05-18',
  dateModified: '2027-01-02',
  author: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
  },
  publisher: {
    '@type': 'Organization',
    name: 'CS2 Practice',
    url: 'https://www.cs2practice.com',
    logo: { '@type': 'ImageObject', url: 'https://www.cs2practice.com/logo-512.png' },
  },
  mainEntityOfPage: {
    '@type': 'WebPage',
    '@id': 'https://www.cs2practice.com/commands/cheats-commands-list',
  },
};

const breadcrumbSchema = {
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.cs2practice.com/' },
    { '@type': 'ListItem', position: 2, name: 'Commands', item: 'https://www.cs2practice.com/commands' },
    {
      '@type': 'ListItem',
      position: 3,
      name: 'sv_cheats Command List',
      item: 'https://www.cs2practice.com/commands/cheats-commands-list',
    },
  ],
};

function CodeBlock({ code, label }: { code: string; label?: string }) {
  return (
    <div className="bg-gray-900 rounded-lg p-4 my-4 border border-gray-800">
      {label && <div className="text-xs text-gray-500 mb-2 uppercase tracking-wide">{label}</div>}
      <div className="flex items-start justify-between gap-3">
        <pre className="text-green-400 text-sm overflow-x-auto flex-1 whitespace-pre-wrap break-all font-mono">
          {code}
        </pre>
        <CopyButton
          text={code}
          trackingEvent="copy_command"
          trackingParams={{ command: 'cheats-commands-list' }}
        />
      </div>
    </div>
  );
}

export default async function CheatsCommandsListPage() {
  if ((await cookies()).get('aimforge-locale')?.value === 'zh') return <ChineseCommandGuide slug="cheats-commands-list">
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">先确定这次私人训练要验证什么</h2>
      <p>打开私人练习地图之前，先给自己定一个可以复查的结果。练烟雾弹时，可以要求自己从同一个角落出发，连续几次把烟送到指定门口。练急停首发时，可以观察停步之后的第一发是否落在选定的墙面标记附近。这两个任务需要的辅助画面不同。如果刚进去就把所有提示全打开，最后即使打得顺手，也很难说清究竟是哪一项帮助了你。</p>
      <p>只在自己控制的离线地图或经过授权的私人训练服上使用这些设置。与队友共用地图时，先确认当前由谁管理服务器，说明要改哪些练习条件，尤其留意结束热身和重新开始回合的操作。地图另一侧的人可能正在对准一个投掷参照点，突然重开会让他刚才的站位消失。平常比赛使用的配置和这次练习用的命令分开保存，方便退出之后找回熟悉的环境。</p>
      <p>上面的复制按钮会把多行文本一起交给剪贴板。第一次使用时，可以先贴进本地文本编辑器，逐行读一遍，再选出眼前需要的一条。等地图加载完，打开控制台，先确认当前会话允许修改相关设置，再逐项检查实际效果。控制台能识别一个名字、服务器允许修改它、画面出现预期变化，这三件事要分开验证。最后一条如果需要已经存在的投掷记录，空白回合里就没有可供重复的样本。</p>
    </section>
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">用一颗烟验证站位和出手</h2>
      <p>选定起点时，给脚下和准星各找一个参照。脚下可以使用墙角与地面接缝，眼前可以选择屋顶边缘的一处突起。把站姿、是否贴墙、按键方式和松手时机一起记下来。需要向前移动时，另记起跑的位置和松手时经过的标记。许多人只截一张准星对着房顶的画面，第二天回来才发现脚下还能站出好几种角度。</p>
      <p>学习路线时先观察第一次碰撞发生在哪里。站位只偏移一点，投掷物就可能从碰到台阶正面变成擦过上沿，最后落点相差很远。先让第一次碰撞稳定，再考虑怎样修正最后的落点。假如连续几次的第一处反弹都不一样，优先回到起点检查身体有没有贴紧墙角，出手时是否还在移动，暂时别追着最后的烟团改瞄点。</p>
      <p>有了一次理想的投掷之后，再看重复上一颗投掷物的功能。它适合让你换一个观察位置，检查刚才那一条路线覆盖了哪里。它无法证明你能够亲手连续做出同样的动作。把重复观察和重新出手分别记在两列，尤其不要把一次成功之后反复观看的几次回放算成多次成功。</p>
      <p>走到对方可能经过的通道，从入口旁边、远处和不同高度分别看一看。站在投掷位置上觉得已经封住的门口，换到门框边缘有时还能看见一条细缝。如果有队友，安排一个人留在投掷位置，另一个人站在需要遮挡的角度，先约定观察的是门框哪一边。两个人各说一句看到的范围，比笼统地问烟好不好更容易发现差异。</p>
    </section>
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">去掉轨迹后再做五次</h2>
      <p>离开刚才的墙角，按实际回合可能经过的路线重新走过去。第一次把起点找准之后，关掉辅助预览，用同一种出手方式试五次。每次都从墙角外重新进入，避免一直贴着原位置只重复按键。记下第一次找到参照需要多长时间，烟是否落到预定范围，出手后能不能及时回到安全的位置。</p>
      <p>假设五次里面有四次封住了门口，一次撞在近处墙面上。先回想失败的那一次是不是提前松手，或者身体还没走到标记就开始出手。其余四次都成功，说明原来的参照仍然值得保留。下一组只练进角落和松手这两步。如果五次都偏向门框同一侧，才考虑把瞄点移动很小的一段，并给新的位置单独留张记录。</p>
      <p>在私人地图上能够从容摆好位置，只能说明线路本身可行。再给自己加一个出发时间，从平常可能停留的位置开始走，找到站位，完成投掷，然后回到预定的架枪点。如果路线太远，等烟落下时队友已经经过需要掩护的区域，就要和队友重新安排分工。练习记录里最好同时写清谁出手、谁等烟、谁负责看近点。</p>
    </section>
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">把停步首发和连续射击分开观察</h2>
      <p>选一面平整墙壁，在接近头部高度的地方找一个小记号。固定武器和距离，先保持静止，一次只打一发。每次开火之间留出恢复时间，弹孔重叠以后换到相邻的干净位置。查看落点可以知道这一发落在了哪里，但单独一个弹孔无法辨别偏差来自鼠标、脚步，还是武器自身的散布。</p>
      <p>第二组从横向移动开始，停住之后再点一次。把这一组同刚才的静止组放在一起看。如果新增偏差都出现在刚刚停步的那一刻，先降低移动节奏，给自己多一点确认停稳的时间。若静止时落点已经很分散，可以先站近一些，换一个更容易辨认的墙面标记，确认准星停下的位置，再逐步退回原距离。</p>
      <p>换到另一块墙面做短连发，第一发的位置单独记下来。第一发正好落在记号上，后面几发逐渐向上走，和第一发就已经偏向侧面，需要安排的练习不一样。无限弹药能省去重复准备的时间，最终还是要换回正常弹量和换弹节奏，检查你是否会在不合适的时候用光弹匣。</p>
    </section>
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">命令组只有一部分生效时</h2>
      <p>如果整组粘贴后没有变化，先读控制台最早出现的提示。确认地图加载完成，当前确实是自己建立的练习会话。服务器明确拒绝修改时就停止，在自己控制的地图重新开始，或者请训练服管理员按实际需求设置。能打开控制台并不代表拥有远程服务器的管理权限。普通匹配里也不应尝试修改受保护的服务器规则。</p>
      <p>如果只有某一行没有反应，把这一行单独放到新回合里检查。去掉从网页带来的标题、说明文字和编辑器自动补上的引号，对照当前版本控制台显示的候选名称。旧版攻略里存在的项目，在当前版本里可能已经变化。把无法识别的那一项先留在笔记里，继续使用其他已经验证过的功能。保留具体提示，下次更新后才知道该从哪一行重新检查。</p>
      <p>如果效果只出现了一小会儿，刚重新开始回合就消失，记下当时的执行顺序。先让回合进入正常状态，然后只启用一种视觉提示，比较它与回合开始前执行的差别。这个小实验可以帮助分清时机问题和版本问题。不要为了修一项临时效果，就把整份练习配置写进每次游戏启动都会运行的文件。</p>
    </section>
    <section data-practical className="mt-10 space-y-4 leading-8 text-gray-300"><h2 className="text-xl font-semibold text-white">结束练习时留一份能让队友复现的记录</h2>
      <p>结束当前训练会话，重新打开一张采用日常设置的本地地图。先确认行走、弹药、换弹和视野都恢复正常，再做一遍不依赖轨迹提示和自由移动的动作。把地图名称、站位、出手方式、有效的命令行和关闭辅助后的结果写在同一页。地图更新之后，先核对原先使用的墙角和道具位置。碰撞表面发生变化，即使配置完全相同，投掷路线也可能改变。</p>
      <p>最后请一名队友只看你的文字记录，自己从出生点走到练习位置。不要提前演示，观察他在哪一步停下来。如果他找对了墙角却看向另一扇窗，就把瞄点附近的第二个参照补进笔记。如果位置和窗口都正确，投掷物却总在出手时碰到墙，重点补充移动和松手的时机。这样留下的记录才方便下次直接拿来训练。</p>
      <p>可以把最后一轮写成一份简短的交接记录。例如第一位队员从箱子左侧出发，第二位队员固定在门框右侧观察，五次里有三次看不到通道，两次还能看见靠墙的半个身位。接下来先让观察者移到门框左侧，投掷者仍按原方法出手。若缺口总在同一边，就把需要封住的具体位置画在地图笔记上。若缺口跟着观察者变化，说明之前用来验收的视角太单一，需要为两个方向分别定一个观察点。</p>
      <p>下次只有几分钟练习时间时，优先复现上次失败的那一步。先用一次正常出手确认问题还能出现，再决定是否需要打开轨迹提示。如果地图结构已经变化，把旧记录标记为待复查，另存这次的站位与落点。这样就能分清旧方法已经失效，还是今天恰好少走了一步。</p>
    </section>
  </ChineseCommandGuide>;
  return (
    <div className="min-h-screen flex flex-col max-md:[&>header>div>div>div:first-child]:min-h-[52px] max-md:[&>header_nav>a]:whitespace-nowrap max-md:[&>header_nav]:min-h-[60px]">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <Header />

      <main className="min-w-0 flex-1 py-12 px-4 [overflow-wrap:anywhere] [&_pre]:min-w-0">
        <article className="container mx-auto max-w-3xl">
          <nav className="mb-6 text-sm">
            <Link href="/commands" className="text-gray-400 hover:text-white">Commands</Link>
            <span className="text-gray-600 mx-2">/</span>
            <span className="text-white">sv_cheats Command List</span>
          </nav>

          <header className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white mb-3">
              CS2 sv_cheats Commands: Full Practice-Only Reference
            </h1>
            <p className="text-gray-400 text-lg">
              Official CS2 console commands for solo practice on an offline map or a private server you
              control. None of these work on Valve matchmaking.
            </p>
            <PracticeCommandDisclosure className="mt-5" />
          </header>

          <div className="prose-invert text-gray-300 space-y-8">
            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Step 1: Enable cheats</h2>
              <CodeBlock code={ENABLE_CHEATS} label="Required before any cheat command works" />
              <p>
                For protected commands on this page, enable{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                first. Use an offline map (loaded via{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">map de_mirage</code>{' '}
                in the console) or a private community server you control. Try it on Valve matchmaking or
                Premier and the console will tell you &ldquo;Can&apos;t use cheats on a server that
                is not a private/local game.&rdquo;
              </p>
              <p className="mt-3">
                Keep these exercises in your own private practice environment. This reference covers built-in console settings. It does not cover third-party software or modified clients.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Player state</h2>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">buddha 1 (replaces god mode)</h3>
              <CodeBlock code={BUDDHA_VS_GOD} label="CS2 changed the syntax" />
              <p>
                In CS:GO the command was{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">god</code>. In CS2
                it&apos;s <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">buddha 1</code>{' '}
                — your HP can drop down to 1 but never below, so you can&apos;t actually die. Useful for
                practicing spray patterns at point-blank without resetting the map. To turn it off,{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">buddha 0</code>.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">noclip</h3>
              <p>
                Toggle fly-mode. Type{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">noclip</code>{' '}
                once to fly, again to land. Combined with{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_grenade_trajectory</code>,
                it&apos;s the standard setup for learning smoke lineups. Full setup is on the{' '}
                <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">
                  noclip bind page
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Weapons and ammo</h2>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">give weapon_X</h3>
              <CodeBlock code={GIVE_WEAPONS} label="Drops the weapon at your feet — pick it up" />
              <p>
                Spawns a weapon for you to pick up. Works with every standard CS2 weapon name:{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ak47</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">m4a1</code> (and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">m4a1_silencer</code>),
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">awp</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">scar20</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">deagle</code>,
                etc. Grenades work too —{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">hegrenade</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">smokegrenade</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">flashbang</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">molotov</code>.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">sv_infinite_ammo 1</h3>
              <p>
                Set to <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">1</code>{' '}
                for infinite reserve ammo. Set to{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">2</code> for
                infinite magazine (no reload needed at all). Spray pattern practice usually wants
                the <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">2</code>{' '}
                version so you don&apos;t reset your spray every magazine.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">ammo_grenade_limit_total 5</h3>
              <p>
                Bumps the per-player grenade cap from the default 4 up to whatever you set.
                Useful when practicing lineups so you don&apos;t have to spam{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">give weapon_hegrenade</code>{' '}
                every two throws.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Visibility and feedback</h2>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">sv_showimpacts 1</h3>
              <p>
                Shows red dots wherever your bullets land, even through walls. The single most
                useful spray-practice command — you can finally see if your sprays go where you
                think they do.{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">0</code> off,{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">1</code> client
                shots only, <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">2</code>{' '}
                also shows bot/enemy shots.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">sv_grenade_trajectory_prac_pipreview 1</h3>
              <p>
                Shows the trajectory of any grenade you throw, plus a picture-in-picture view of
                where it lands. The exact tool for learning smoke and flash lineups. Pair with{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">noclip</code> and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_rethrow_last_grenade</code>{' '}
                for the full lineup-learning kit.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">sv_rethrow_last_grenade</h3>
              <p>
                Throws the same grenade with the same trajectory from the same spot. Useful when
                you found a lineup and want to verify it consistently. Bind this to a key so
                you&apos;re not typing it every time.
              </p>

              <h3 className="text-lg font-semibold text-white mt-6 mb-2">Private-server visibility overlay (changed in CS2)</h3>
              <p>
                CS:GO had{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">r_drawothermodels 2</code>{' '}
                for a debug model overlay. Valve removed it in CS2. The closest official replacements are{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>{' '}
                (draws player skeletons through geometry on a server you control) and{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">toggle r_aoproxy_show 0 1</code>{' '}
                (a coarse debug outline). Full setup is on the{' '}
                <Link href="/commands/esp-command-practice" className="text-blue-400 hover:underline">
                  private-server visibility overlay page
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Movement</h2>
              <p>
                Bhop and air-acceleration commands (<code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_autobunnyhopping</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_airaccelerate</code>,
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_staminajumpcost</code>,{' '}
                etc.) all need <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats 1</code>{' '}
                and only work on private servers. They&apos;re a category on their own — the full
                bhop command set is on the{' '}
                <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">
                  bhop console commands page
                </Link>
                .
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Standard practice routine block</h2>
              <CodeBlock code={PRACTICE_BLOCK} label="Paste at the start of any solo practice session" />
              <p>
                Open a deathmatch or aim_botz map, paste the block, and you&apos;ve got infinite
                ammo, bullet impact dots, grenade trajectories, and a higher grenade cap. The{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_warmup_end</code>{' '}
                +{' '}
                <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">mp_restartgame 1</code>{' '}
                at the end resets the round timer so you have full buy time without the warmup phase
                getting in the way.
            </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">Limits and important notes</h2>
              <ol className="list-decimal pl-6 space-y-3 mt-3">
                <li>
                  <strong className="text-white">Only on private servers.</strong>{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">sv_cheats</code>{' '}
                  is gated to local games and community servers. Valve matchmaking, Premier, FaceIt,
                  ESEA all block these. Trying to type them just shows an error in the console.
                </li>
                <li>
                  <strong className="text-white">VAC and server rules.</strong> Check the rules of the server you use. No guide can guarantee an account outcome. Leave protected settings out of your matchmaking configuration.
                </li>
                <li>
                  <strong className="text-white">Some commands changed from CS:GO.</strong>{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">god</code> →{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">buddha 1</code>.{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">r_drawothermodels 2</code> →{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">ent_skeleton</code>{' '}
                  /{' '}
                  <code className="bg-gray-800 px-1.5 py-0.5 rounded text-green-400">r_aoproxy_show</code>.
                  Old CS:GO command lists are unreliable for CS2.
                </li>
                <li>
                  <strong className="text-white">Cheats reset on map change.</strong> Set them once
                  per map. The standard practice block above puts them all in a single paste.
                </li>
              </ol>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-white mb-3">What to set up next</h2>
              <p>
                The four practice setups most CS2 players build:{' '}
                <Link href="/commands/noclip-bind" className="text-blue-400 hover:underline">
                  noclip on a key
                </Link>{' '}
                (for lineup learning),{' '}
                <Link href="/commands/bhop-console" className="text-blue-400 hover:underline">
                  bhop console block
                </Link>{' '}
                (for movement practice),{' '}
                <Link href="/commands/esp-command-practice" className="text-blue-400 hover:underline">
                  private-server visibility overlay
                </Link>{' '}
                (for pre-aim practice on a server you control), and a{' '}
                <Link href="/commands/jumpthrow-bind" className="text-blue-400 hover:underline">
                  jumpthrow bind
                </Link>{' '}
                (consistent grenade lineups, this one works in matchmaking too). None of these
                commands replace a click drill. Use the{' '}
                <Link href="/" className="text-blue-400 hover:underline">
                  CS2 aim trainer
                </Link>{' '}
                in the browser, or move the same setup onto{' '}
                <Link href="/maps/aim-training" className="text-blue-400 hover:underline">
                  workshop aim maps
                </Link>
                .
              </p>
            </section>
          </div>

          <ContentTrainingCTA
            sourcePage="cheats_commands_list"
            title="Use the commands, then train the mechanic"
            description="Console setup helps you repeat situations. Follow it with a short browser warm-up to practice the actual mouse movement before queueing."
          />

          <aside className="mt-16 pt-8 border-t border-gray-800">
            <h2 className="text-lg font-bold text-white mb-4">Related commands</h2>
            <div className="grid md:grid-cols-3 gap-4">
              <Link href="/commands/noclip-bind" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">noclip bind</h3>
                <p className="text-sm text-gray-400">Free-fly setup for lineup practice.</p>
              </Link>
              <Link href="/commands/bhop-console" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">bhop console commands</h3>
                <p className="text-sm text-gray-400">Full bunny hop server setup.</p>
              </Link>
              <Link href="/commands/esp-command-practice" className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors block">
                <h3 className="font-bold text-white mb-1">Private-server visibility overlay</h3>
                <p className="text-sm text-gray-400">Official sv_cheats replacements for r_drawothermodels.</p>
              </Link>
            </div>
          </aside>
          <div className="my-10 space-y-8 leading-7 text-gray-300">
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Build a private practice session you can repeat</h2>
              <p>Choose a result before copying a block. For a smoke lineup, a useful result is reaching the same landing area from the same starting corner several times in a row. For first bullet practice, it might be placing an impact near a chosen mark after stopping. These tasks benefit from different visual aids. Loading every aid at once makes it harder to notice which one changed the outcome.</p>
              <p>Start a local practice map that you control. If you are using a private server with teammates, confirm that the person managing it agrees to the settings and that everyone is ready before restarting a round. A restart can interrupt another player who is checking a lineup on the other side of the map. Keep a clean copy of your regular configuration separate from a temporary practice block.</p>
              <p>Copy a single line first and read the console response before adding anything else. When a line is unavailable in your current build, leave it out of the block. Keep a note of the exact spelling and the response so you can identify the same problem on a future visit. A command being recognized, permission to change a value and a visible change in the world are three separate checks.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Rehearse one grenade from both ends</h2>
              <p>Pick a starting corner with two clear references. One reference should tell you where to put your feet. The other should tell you where to aim. An edge on a distant roof can be easy to find while the position against a nearby wall is ambiguous. Make a short note of both. Use the same stance and release method each time. If you move forward before releasing, mark where the movement starts and where the release happens.</p>
              <p>Use the trajectory aid while learning how the grenade travels. Watch where the first bounce occurs. A slight change in the starting position can move that bounce from one side of a ledge to the other, producing a large difference at the landing point. Compare the bounce before trying to correct the final position. If the first bounce changes on every throw, work on your setup first.</p>
              <p>After finding a promising throw, inspect the landing area from the path an opponent could take. A smoke that looks solid from the throwing position may leave a gap at the edge of a doorway. Check from a second height or a slightly different angle. Use free movement only for inspection, then return to normal movement and walk back into the setup. Starting in a position you could never reach during a round gives you an unusable reference.</p>
              <p>Give yourself five attempts without the visual preview. Leave the starting corner after each attempt and return to it. Count how often you reach the intended area without searching for the reference. Write down the failure you saw most often. If four throws land correctly and one hits the near wall, practice the release position before changing the aim point that worked four times.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Separate the first shot from a burst</h2>
              <p>For an impact check, stand at a repeatable distance from a flat surface. Choose a small feature on the wall at head height. Begin with one deliberate shot at a time. Pause between attempts and move to a fresh mark when the old impacts overlap. Keep the weapon and distance fixed. A visible mark describes where a shot landed. It cannot by itself tell you whether the miss came from your hand, movement or weapon spread.</p>
              <p>Make a second set after stepping sideways and stopping. Compare that set with the stationary one before changing any mouse settings. If most of the new errors appear just after the step, repeat the movement at a slower pace and give yourself more time to settle. If the stationary shots are already scattered, move closer and choose a clearer reference to make the next comparison easier to read.</p>
              <p>Next try a short burst on a different patch of wall. Keep the first shot separate in your notes. A group that starts on the chosen mark and then climbs calls for a different practice block from a group whose first shot already starts to one side. Unlimited ammunition can make repetition convenient during this stage. Return to ordinary ammunition and reload timing before testing whether the routine works under normal constraints.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Diagnose a block that only partly works</h2>
              <p>If the whole block seems to do nothing, confirm that the map has finished loading and you are in the intended local session. Review the first console response. When a server rejects a protected setting, stop there. Move the exercise to a practice session you own or ask its administrator to configure it. Being able to open the console does not give a player control over a remote server.</p>
              <p>If only one item fails, isolate it in a new practice round. Remove copied formatting, quotation marks added by a text editor and any explanatory labels. Read the current build’s console suggestions and compare the spelling with the copied line. Do not assume that a name from an old guide still exists or behaves in the same way. Leave out an unsupported item and keep the working part of the session.</p>
              <p>If an effect appears briefly and disappears after a restart, note the order of operations. Try starting the round first and applying one visual aid after the round settles. Compare the result with applying it before the restart. This small experiment can distinguish a timing problem from an unsupported command. Keep the sequence that worked for your local build in a dated practice note.</p>
            </section>
            <section data-practical className="space-y-4"><h2 className="text-xl font-semibold text-white">Finish with an unaided round</h2>
              <p>End the practice session and start a fresh local map with your regular settings. Check that you walk normally, use normal ammunition and see the usual game view. Repeat the throw or the movement without a preview, impact overlay or free movement. Start from a position you would actually occupy during a round and include the travel time to the lineup. A throw that always lands from a prepared corner can still be impractical if getting there takes too long.</p>
              <p>Keep a short record of the map, starting position, weapon or grenade, command group, supported lines and results without assistance. If the map changes, revisit the physical reference first. A moved prop or a changed collision surface can invalidate a familiar lineup even when the configuration is identical. Save the previous note until you have checked the new version so you can explain the difference to a teammate.</p>
              <p>For a shared practice, ask a teammate to follow your written instructions without watching your demonstration. Observe where they hesitate. If they find the right corner but aim at a different window, improve the visual reference in the note. If they choose the correct window but miss the release, describe the movement more precisely. This is a practical way to check whether another person can reproduce the task without copying every setting you used.</p>
            </section>
          </div>
        </article>
      </main>
    </div>
  );
}
