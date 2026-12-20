import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';

const title = 'CS2 Aim Training Routine：每次 20 分钟的一周练枪计划';
const description =
  '按一周排期练习 CS2 瞄准：每次先热身 10 分钟，再练步枪入场、压枪转火、AWP 甩枪或定位跟踪，两周后用相同设置复测。';

export const metadata: Metadata = {
  title,
  description,
  keywords: [
    'cs2 aim trainer',
    'cs2 aim training',
    'cs2 aim training routine',
    'cs2 practice routine',
    'aim trainer cs2',
    'practice cs2',
    'daily warmup routine cs2',
    'how to practice aim in cs2',
  ],
  alternates: { canonical: '/guides/cs2-aim-training' },
  openGraph: { title, description, type: 'article' },
};

const schedule = [
  ['周一', '步枪入场', '记录急停后首枪命中的次数。'],
  ['周二', 'AWP 甩枪', '区分甩过头和准星未到就点的失误。'],
  ['周三', '定位与跟踪', '观察目标变向时，准星是否跟得上。'],
  ['周四', '轻量日：只做 10 分钟热身', '保持轻松节奏，不补练。'],
  ['周五', '压枪与转火', '固定武器和距离，检查短扫的落点。'],
  ['周六', '复练本周最弱的一项', '沿用原设置，只盯一种重复失误。'],
  ['周日', '休息与复盘', '看一眼记录，选出下周要继续练的动作。'],
];

const headingClass = 'text-2xl font-bold text-white mb-4';
const listClass = 'list-disc pl-5 space-y-2';
const linkClass = 'font-semibold text-blue-300 hover:underline';

export default function Cs2AimTrainingPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 py-12 px-4">
        <article lang="zh-CN" className="max-w-3xl mx-auto space-y-10 text-gray-300">
          <h1 className="text-3xl md:text-4xl font-bold text-white">
            <span lang="en">CS2 Aim Training Routine</span>：一周练枪计划
          </h1>

          <p lang="en" className="text-lg text-gray-200">
            Short answer: a cs2 aim trainer session only needs 10 minutes a day — 4 minutes of clicking, 3 of tracking, 3 of flicking — and the full breakdown is right below the trainer links.
          </p>

          {/* Tool entry: open-and-play, no download */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>Start training now — no download, runs in your browser</h2>
            <p>Every drill below opens instantly in your browser as a free cs2 aim trainer. Click one and you are training within seconds — no CS2 launch, no Workshop maps, nothing to install.</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/gridshot" className={linkClass}>Gridshot · click timing &amp; precision</Link><p className="mt-1 text-sm">Static targets for tap timing and first-shot accuracy.</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/tracking" className={linkClass}>Tracking · smooth crosshair control</Link><p className="mt-1 text-sm">Follow moving targets for sprays and transfers.</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/flicking" className={linkClass}>Flicking · fast target acquisition</Link><p className="mt-1 text-sm">Snap to targets for entry duels and AWP flicks.</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/warmup" className={linkClass}>Routine presets · guided 5-minute warm-up</Link><p className="mt-1 text-sm">A preset flow that chains all three skills in order.</p></li>
            </ul>
          </section>

          {/* Section 1: the verdict — how to split 10 minutes */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>The short answer: how to spend 10 minutes a day</h2>
            <p>You do not need an hour of aim training cs2 style to improve. Ten focused minutes a day beats one unfocused hour. Split them like this:</p>
            <ul className={listClass}>
              <li><strong>0:00–4:00 · Clicking (Gridshot):</strong> wake up click timing on static targets at a comfortable pace.</li>
              <li><strong>4:00–7:00 · Tracking:</strong> smooth crosshair control on moving targets, one fixed speed.</li>
              <li><strong>7:00–10:00 · Flicking:</strong> fast acquisition drills — land on the target, then stabilize before you click.</li>
            </ul>
            <p>Run this split 5–6 days a week and finish with a short CS2 practice session in an offline map or deathmatch to verify one in-game action per day. Consistency matters more than volume: same time, same settings, same drills.</p>
          </section>

          {/* Section 2: what each skill trains and for how long */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>What clicking, tracking and flicking each train — and how long</h2>
            <ul className={listClass}>
              <li><strong>Clicking / tap timing (Gridshot) — 4 min:</strong> trains stop-then-shoot discipline and first-shot accuracy. This is the skill behind rifle one-taps. Focus on clicking the instant the crosshair is on the target, not before.</li>
              <li><strong>Tracking — 3 min:</strong> trains smooth mouse control for sprays and target-to-target transfers. Keep one movement pattern per week so your corrections are comparable day to day.</li>
              <li><strong>Flicking — 3 min:</strong> trains fast acquisition for entry duels and AWP flicks. Land, stabilize, click — do not chase raw speed until your accuracy holds above 80%.</li>
            </ul>
            <p>Beginners can shift the split toward clicking (5/3/2); players preparing for rifling-heavy cs2 practice can keep the even 4/3/3. Browser drills train mouse control; counter-strafe timing, recoil and bullet landing must still be verified inside CS2.</p>
          </section>

          {/* Section 3: a ready-to-run sample flow */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>A ready-to-run example session (copy this today)</h2>
            <p>This is a complete practice cs2 session you can start right now. Every step is a clickable in-site preset:</p>
            <ol className="list-decimal pl-5 space-y-2">
              <li><strong>0:00–4:00</strong> — open <Link href="/play/gridshot" className={linkClass}>/play/gridshot</Link>. Large targets, comfortable pace, confirm the crosshair is on target before each click.</li>
              <li><strong>4:00–7:00</strong> — open <Link href="/play/tracking" className={linkClass}>/play/tracking</Link>. One speed setting, smooth follow, small corrections on direction changes.</li>
              <li><strong>7:00–10:00</strong> — open <Link href="/play/flicking" className={linkClass}>/play/flicking</Link>. Flick to the target, stabilize, then click. Slow down until accuracy holds.</li>
              <li><strong>Optional +5:00</strong> — short on time or new to this? Run the <Link href="/play/warmup" className={linkClass}>warm-up routine preset</Link> instead; it chains all three skills in one guided flow. For a rifle-specific day, use the <Link href="/play/routines/rifle-entry" className={linkClass}>Rifle Entry routine</Link>; for AWP days, the <Link href="/play/routines/awp-flick" className={linkClass}>AWP Flick routine</Link>.</li>
            </ol>
            <p>Total: 10–15 minutes, no download, no setup. Set your real sensitivity and DPI in the settings panel first so the practice matches your in-game aim.</p>
          </section>

          {/* Section 4: three self-check signals */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>How to know it is working: three signals you can check yourself</h2>
            <ul className={listClass}>
              <li><strong>Signal 1 — Accuracy holds while speed rises:</strong> your hit rate on the same drill stays at or above last week&apos;s while your score climbs. If accuracy drops as you speed up, slow back down — speed without accuracy is not progress.</li>
              <li><strong>Signal 2 — Your worst runs get less bad:</strong> compare your three runs per drill. When the gap between your best and worst run shrinks, your mouse control is stabilizing — the most reliable sign of improvement.</li>
              <li><strong>Signal 3 — One in-game action transfers:</strong> pick one action per week (for example, stopping fully before the first shot in a rifle entry). Count successes out of 5 attempts in CS2 practice or deathmatch. If that count rises, the browser training is paying off.</li>
            </ul>
            <p>Check these weekly, not daily. Day-to-day scores bounce with sleep and focus; week-over-week trends are what count.</p>
          </section>

          {/* Section 5: common mistakes and fixes */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>Common aim training cs2 mistakes — and the fix for each</h2>
            <ul className={listClass}>
              <li><strong>Chasing score instead of accuracy:</strong> clicking as fast as possible and training misses. Fix: cap your pace so accuracy stays above 80%, then speed up gradually.</li>
              <li><strong>Changing sensitivity every week:</strong> every change resets your muscle memory. Fix: lock one sensitivity (use the <Link href="/tools/sensitivity-converter" className={linkClass}>sensitivity converter</Link> if you are matching from another game) and keep it for at least two weeks.</li>
              <li><strong>Practicing everything at once:</strong> mixing six drills per session so nothing gets reps. Fix: one focus per day — the 4/3/3 split above already rotates the load.</li>
              <li><strong>Treating browser scores as in-game proof:</strong> counter-strafe timing, recoil and hit registration only exist in CS2. Fix: end each session with 2 minutes verifying one action in-game.</li>
              <li><strong>Skipping days and doubling up:</strong> missed days stacked into marathon sessions train fatigue, not aim. Fix: miss a day, just resume the schedule — never double.</li>
            </ul>
          </section>

          {/* Section 6: next step */}
          <section lang="en" className="space-y-3">
            <h2 className={headingClass}>Next step: open the training page and start</h2>
            <p>Reading is done — the rest is reps. Open the <Link href="/play" className={linkClass}>training page</Link>, pick today&apos;s drill from the 4/3/3 split, and run your first 10-minute session now. It is free, it runs in your browser, and your results are saved locally so next week&apos;s comparison is automatic. If you are unsure where to start, the <Link href="/play/warmup" className={linkClass}>5-minute warm-up routine</Link> is the fastest entry point.</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>这份路线解决什么（指南自己的开场）</h2>
            <p className="text-lg text-gray-200">
              CS2 瞄准训练可以从每次 20 分钟开始：先热身 10 分钟，再用 8 分钟专练当天的一项技能，最后在 CS2 练习地图或死斗里用约 2 分钟验证一个动作。按下面的排期练两周，再用相同设置复测。
            </p>
            <p>每次只纠正一个常见失误，比如急停前就点了首枪、甩枪过头，或目标变向时跟丢。热身负责找手感，专项负责纠错，进游戏只检查这个动作有没有做出来。</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>一周排期表：每天练什么</h2>
            <p>专项日按 10＋8＋2 分钟执行；周四只热身，周日不练。漏一天就按原排期继续，不用把两天的内容塞进一次训练。</p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-gray-700 text-white">
                  <tr>
                    <th scope="col" className="whitespace-nowrap p-2">日期</th>
                    <th scope="col" className="p-2">训练内容</th>
                    <th scope="col" className="p-2">当天观察点</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {schedule.map(([day, focus, cue]) => (
                    <tr key={day}>
                      <th scope="row" className="whitespace-nowrap p-2 font-semibold">{day}</th>
                      <td className="p-2">{focus}</td>
                      <td className="p-2">{cue}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>每日10分钟热身流程</h2>
            <ol className="list-decimal pl-5 space-y-2">
              <li><strong>0:00–2:00 · Gridshot：</strong>用舒服的速度点大目标，确认准星到位再点。</li>
              <li><strong>2:00–4:00 · Tracking：</strong>平滑跟住移动目标，变向时用小幅修正。</li>
              <li><strong>4:00–5:00 · Flicking：</strong>甩到目标后稳住再点，先不追速度。</li>
              <li><strong>5:00–10:00 · CS2 练习地图：</strong>用当天要练的武器做低强度热身。步枪找急停后点射的节奏，AWP 用开镜后的短距离微调找手感。</li>
            </ol>
            <p>前 5 分钟可以直接跑一遍<Link href="/play/warmup" className={linkClass}>免费浏览器热身</Link>。如果当天只有 5 分钟，做完这一轮即可，不必硬挤专项。</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>压枪与步枪入场日的练法</h2>
            <ul className={listClass}>
              <li><strong>周一步枪入场：</strong>先用 4 分钟做 Rifle Entry，练首枪点击和第二目标的准星重置；再用 4 分钟到 CS2 练习地图重复同一个出角动作：预瞄、急停、点射，然后重置。最后约 2 分钟检查首枪是否等到停稳才打。</li>
              <li><strong>周五压枪转火：</strong>先用 4 分钟做 Spray Transfer，练从第一个移动目标切到第二个后稳住准星；再用 4 分钟在 CS2 里用同一把步枪、同一距离对两个靶练短扫。最后约 2 分钟重复同样的动作，观察转火后弹着是否集中。</li>
            </ul>
            <p>浏览器练的是鼠标控制。急停时机、后坐力和弹着都要在 CS2 里验证，不用浏览器分数代替。</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>AWP 甩枪日的练法</h2>
            <p>专项前 4 分钟做 AWP Flick。先练小幅甩动，盯住「准星进目标再点击」；再练较远的目标，每次失误只记一类：过头、没甩够，或点早了。</p>
            <p>后 4 分钟进 CS2，用相同开镜倍率在练习地图重复同一条角度。最后约 2 分钟观察接下来的几次首枪，记下最常见的失误，而不是只看打中了几次。</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>定位与跟踪微调日</h2>
            <p>先花 4 分钟做 <Link href="/play/gridshot" className={linkClass}>Gridshot 定位</Link>：用小幅移动对准目标，尽量一次到位。再花 4 分钟做 <Link href="/play/tracking" className={linkClass}>Tracking 跟踪</Link>：固定一种目标速度和运动模式，留意变向时是落后还是修正过头。</p>
            <p>最后约 2 分钟进 CS2，只验证当天较弱的一项：检查准星在出角前是否已接近目标高度，或观察对手变向时能否用一次小修正跟上。</p>
          </section>

          <section className="space-y-3">
            <h2 className={headingClass}>两周检查点：怎么判断有没有进步</h2>
            <p>第一周第一次练某个专项时做基线，第二周对应的训练日复测。选同一个钻研项目中的短练习，各做三轮，保持轮次时长、目标设置、灵敏度、DPI 和浏览器输入模式一致。</p>
            <ul className={listClass}>
              <li><strong>准确率：</strong>比较三轮的中位数，不用一次最高分下结论；点击类练习也记下命中数，避免把明显放慢换来的准确率当成进步。</li>
              <li><strong>稳定性：</strong>比较最高与最低准确率的差距。中位数不降、差距缩小，说明动作更稳定。</li>
              <li><strong>游戏内表现：</strong>用相同的武器和场景检查同一个动作，例如两次各记 5 次步枪入场中有几次停稳再点。样本不满 5 次就记实际次数，有机会再补足比较。</li>
            </ul>
            <p>如果浏览器成绩变好，但进游戏仍然重复同一个失误，下周先保留原难度，把验证时间用在那个动作上。</p>
          </section>

          <section className="space-y-3 pb-8">
            <h2 className={headingClass}>把浏览器训练排进你的周计划</h2>
            <p>把下列免费入口存进日历或书签。开练时先做热身，再按当天排期打开一个专项；例行课可以练一轮或选一段，不必为跑完整套而延长训练。</p>
            <ul className="grid gap-3 sm:grid-cols-2">
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/warmup" className={linkClass}>Warmup · 5 分钟热身</Link><p className="mt-1 text-sm">每个训练日的前半段热身。</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/routines/rifle-entry" className={linkClass}>Rifle Entry · 步枪入场</Link><p className="mt-1 text-sm">周一练首枪时机和第二目标重置。</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/routines/awp-flick" className={linkClass}>AWP Flick · AWP 甩枪</Link><p className="mt-1 text-sm">周二练甩到目标后再点击。</p></li>
              <li className="rounded-lg bg-gray-800 p-4"><Link href="/play/routines/spray-transfer" className={linkClass}>Spray Transfer · 转火练习</Link><p className="mt-1 text-sm">周五练切换目标，实际压枪留到 CS2。</p></li>
            </ul>
          </section>
        </article>
      </main>
    </div>
  );
}
