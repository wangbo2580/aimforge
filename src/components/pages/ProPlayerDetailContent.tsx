'use client';

import Link from 'next/link';
import { useI18n, useTranslation } from '@/lib/i18n';
import { ProPlayer, countryToFlag, getPlayerConfig, getPlayerFaqs, getPlayerCrosshairDescription, proPlayers } from '@/data/pro-players';
import CopyButton from '@/components/ui/CopyButton';
import CommandCodeBlock from '@/components/ui/CommandCodeBlock';
import { CrosshairCodePreview } from '@/components/ui/CrosshairPreview';
import CrosshairCodeNotice from '@/components/ui/CrosshairCodeNotice';
import AdsterraAdSlot from '@/components/ads/AdsterraAdSlot';
import { amazonSearchLink } from '@/lib/amazon-affiliate';
import { trackEvent } from '@/lib/analytics';
import { useEntitlements } from '@/lib/entitlements/context';
import UpgradeLink from '@/components/upgrade/UpgradeLink';
import CheckoutPausedLabel from '@/components/billing/CheckoutPausedLabel';
import LandingTaskCTA from '@/components/growth/LandingTaskCTA';
import TrackedLink from '@/components/ui/TrackedLink';

interface ProPlayerDetailContentProps {
  player: ProPlayer;
  similarPlayers: ProPlayer[];
}

function GearRow({
  label,
  value,
  gearType,
  playerSlug,
  playerName,
  note,
}: {
  label: string;
  value: string;
  gearType: string;
  playerSlug: string;
  playerName: string;
  note?: string;
}) {
  const href = amazonSearchLink(value);
  const handleClick = () => {
    trackEvent('click_pro_gear', {
      player: playerSlug,
      player_name: playerName,
      gear_type: gearType,
      product: value,
      outbound_url: href,
      link_destination: 'amazon_search',
    });
  };

  return (
    <div className="bg-gray-900/50 hover:bg-gray-900 rounded-lg transition-colors group">
      <a
        href={href}
        target="_blank"
        rel="sponsored noopener noreferrer"
        onClick={handleClick}
        onAuxClick={handleClick}
        className="flex justify-between items-center py-3 px-4"
      >
        <span className="text-gray-400">{label}</span>
        <span className="text-white font-medium group-hover:text-blue-400 flex flex-col items-end text-right">
          <span className="flex items-center gap-1">
            {value}
            <svg className="w-3 h-3 opacity-40 group-hover:opacity-100 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"/>
            </svg>
          </span>
          <span className="text-xs font-normal text-gray-500 group-hover:text-blue-300">
            Compare current listings
          </span>
        </span>
      </a>
      {note && (
        <p className="text-gray-500 text-xs px-4 pb-3 -mt-1 leading-relaxed">{note}</p>
      )}
    </div>
  );
}

function SettingRow({ label, value, accent = false }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-700 last:border-b-0">
      <span className="text-gray-400">{label}</span>
      <span className={`font-bold ${accent ? 'text-blue-400' : 'text-white'}`}>{value}</span>
    </div>
  );
}

export default function ProPlayerDetailContent({ player, similarPlayers }: ProPlayerDetailContentProps) {
  const { isPro } = useEntitlements();
  const { t } = useTranslation();
  const { locale } = useI18n();
  const zh = locale === 'zh';
  const config = getPlayerConfig(player);
  const faqs = getPlayerFaqs(player);
  const crosshairDesc = getPlayerCrosshairDescription(player);
  const roleText = player.role.toLowerCase();
  const isDonk = player.slug === 'donk';
  const isS1mple = player.slug === 's1mple';
  const isM0nesy = player.slug === 'm0nesy';
  const isBrollan = player.slug === 'brollan';
  const isSensitivityClusterPlayer = isDonk || isM0nesy;
  const recommendedRoutine = roleText.includes('awp')
    ? {
        href: '/play/routines/awp-flick',
        label: 'Run the AWPer flick routine',
        reason: 'Test the setup through scoped target acquisition and controlled flicks.',
      }
    : roleText.includes('entry') || roleText.includes('rifl')
    ? {
        href: '/play/routines/rifle-entry',
        label: 'Run the rifle entry routine',
        reason: 'Test the setup through entry-style target switches and first-bullet control.',
      }
    : {
        href: '/play/quick-warmup',
        label: 'Run the 90-second setup test',
        reason: 'Test the setup across precision, tracking, and flicking before committing to it.',
      };

  // Sensitivity-cluster comparison list: m0NESY swaps in donk so the two cluster pages
  // interlink as a pro-settings hub alongside adjacent eDPI profiles.
  const comparisonSlugs = isM0nesy ? ['donk', 'device', 'zywoo', 'niko'] : ['m0nesy', 'niko', 'zywoo', 'hunter'];
  const comparisonPlayers = comparisonSlugs
    .map((slug) => proPlayers.find((p) => p.slug === slug))
    .filter((p): p is ProPlayer => Boolean(p));
  const m0nesyProfile = proPlayers.find((p) => p.slug === 'm0nesy');
  const donkProfile = proPlayers.find((p) => p.slug === 'donk');

  // m0NESY is rebuilt as a full "m0nesy settings" direct-answer page: the weekly data
  // shows this URL ranking 20-33 for settings-cluster keywords while the old first
  // screen only answered sensitivity, so the layout below answers the whole cluster
  // up front (full settings table as the first screen) and follows the owner-approved
  // 8-section order: quick answer, mouse, crosshair, autoexec, keyboard, video, gear,
  // FAQ. Every other player page keeps the original layout untouched.
  if (isM0nesy) {
    const sensAt800 = player.edpi / 800;
    const sensAt1600 = player.edpi / 1600;
    const zywooProfile = proPlayers.find((p) => p.slug === 'zywoo');
    const checkedDate = player.lastUpdated === '2026-06' ? (zh ? '2026 年 6 月' : 'June 2026') : player.lastUpdated;
    const compareRows = [player, donkProfile, zywooProfile].filter((p): p is ProPlayer => Boolean(p));
    const moreComparisonPlayers = comparisonPlayers.filter((p) => p.slug !== 'donk' && p.slug !== 'zywoo');
    const tocLinks = [
      { href: '#m0nesy-mouse', label: zh ? '鼠标' : 'Mouse' },
      { href: '#m0nesy-crosshair', label: zh ? '准星' : 'Crosshair' },
      { href: '#m0nesy-autoexec', label: 'autoexec' },
      { href: '#m0nesy-keyboard', label: zh ? '键盘' : 'Keyboard' },
      { href: '#m0nesy-video', label: zh ? '视频' : 'Video' },
      { href: '#m0nesy-gear', label: zh ? '外设' : 'Gear' },
      { href: '#m0nesy-faq', label: 'FAQ' },
    ];

    return (
      <div className="container mx-auto max-w-4xl">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm">
          <Link href="/pro" className="text-gray-400 hover:text-white">{t('pro_all_players')}</Link>
          <span className="text-gray-600 mx-2">/</span>
          <span className="text-white">{player.name}</span>
        </nav>

        {/* Player header */}
        <header className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 mb-8 border border-gray-700">
          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
            <div>
              <span className="text-3xl" aria-label={player.country}>{countryToFlag(player.country)}</span>
              <h1 className="mt-2 text-3xl font-bold leading-tight text-white md:text-4xl">
                {zh
                  ? `${player.name} CS2 设置（2026）：灵敏度、DPI、eDPI、准星与配置`
                  : `${player.name} CS2 settings (2026): sens, DPI, eDPI, crosshair & config`}
              </h1>
              <p className="text-gray-400 text-lg mt-2">{player.realName}</p>
              <div className="flex items-center gap-4 mt-3">
                <span className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm font-medium">
                  {player.team}
                </span>
                <span className="px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm">
                  {player.role}
                </span>
              </div>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300">
                {zh
                  ? `全套设置快照核验于 ${checkedDate}；数值来自公开渠道，请把下面每个数值当作测试起点，逐项复制后在训练器实测。`
                  : `Full settings snapshot checked ${checkedDate}. Values come from public channels — treat each value below as a test starting point: copy it, then measure it in the trainer.`}
              </p>
              <nav aria-label={zh ? '本页目录' : 'On this page'} className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                {tocLinks.map((s) => (
                  <a key={s.href} href={s.href} className="text-blue-400 hover:underline">{s.label}</a>
                ))}
              </nav>
            </div>
            <div className="flex gap-3">
              {player.twitter && (
                <a
                  href={`https://twitter.com/${player.twitter}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                  title="Twitter"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                  </svg>
                </a>
              )}
              {player.twitch && (
                <a
                  href={`https://twitch.tv/${player.twitch}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-3 bg-gray-700 hover:bg-purple-600 rounded-lg transition-colors"
                  title="Twitch"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z" />
                  </svg>
                </a>
              )}
            </div>
          </div>
          {player.achievements.length > 0 && (
            <div className="mt-6 pt-6 border-t border-gray-700">
              <div className="flex flex-wrap gap-2">
                {player.achievements.map((achievement, i) => (
                  <span key={i} className="px-3 py-1 bg-yellow-600/20 text-yellow-400 rounded-full text-sm">
                    {achievement}
                  </span>
                ))}
              </div>
            </div>
          )}
        </header>

        {/* 1) Quick answer — the full settings table is the first screen */}
        <section
          id="m0nesy-quick-answer"
          aria-label={zh ? 'm0NESY CS2 全套设置直答' : 'm0NESY CS2 settings quick answer'}
          className="mb-8 rounded-xl border border-blue-500/40 bg-gradient-to-r from-blue-600/15 to-purple-600/15 p-6"
        >
          <h2 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
            <span>⚡</span> {zh ? '1. 全套设置直答' : '1. Full settings — quick answer'}
          </h2>
          <p className="text-sm leading-relaxed text-gray-300">
            {zh
              ? `m0NESY 现役 CS2 全套设置：灵敏度 ${player.sensitivity}，${player.dpi} DPI，${player.edpi} eDPI，准星为青色经典静态准星、无中点，分辨率 ${player.resolution}（${player.aspectRatio}，${player.scalingMode}）。快照核验于 ${checkedDate}，下表即取即用。`
              : `m0NESY plays CS2 at ${player.sensitivity} sensitivity on ${player.dpi} DPI (${player.edpi} eDPI), a ${crosshairDesc.toLowerCase()}, and ${player.resolution} ${player.aspectRatio} ${player.scalingMode.toLowerCase()}. Snapshot checked ${checkedDate} — the whole setup is in this table.`}
          </p>
          <table className="mt-4 w-full text-sm">
            <tbody>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">{zh ? '灵敏度 (Sensitivity)' : 'Sensitivity'}</th>
                <td className="py-2.5 text-right font-bold text-white">{player.sensitivity}</td>
              </tr>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">DPI</th>
                <td className="py-2.5 text-right font-bold text-white">{player.dpi}</td>
              </tr>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">eDPI</th>
                <td className="py-2.5 text-right font-bold text-blue-400">{player.edpi}</td>
              </tr>
              <tr className="border-b border-white/10">
                <th scope="row" className="py-2.5 pr-4 text-left align-top font-medium text-gray-300">{zh ? '准星代码' : 'Crosshair code'}</th>
                <td className="py-2.5">
                  <div className="flex items-center justify-end gap-2">
                    <code className="text-green-400 text-xs break-all">{player.crosshairCode}</code>
                    <CopyButton
                      text={player.crosshairCode}
                      trackingEvent="copy_crosshair"
                      trackingParams={{ source: 'pro_player_page', player: player.slug }}
                    />
                  </div>
                </td>
              </tr>
              <tr>
                <th scope="row" className="py-2.5 pr-4 text-left font-medium text-gray-300">{zh ? '分辨率' : 'Resolution'}</th>
                <td className="py-2.5 text-right font-bold text-white">
                  {player.resolution} · {player.aspectRatio} {player.scalingMode}
                </td>
              </tr>
            </tbody>
          </table>
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link
              href="/tools/edpi-calculator"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/edpi-calculator',
                  tool: 'edpi_calculator',
                })
              }
              className="text-blue-400 hover:underline"
            >
              {zh ? '用 eDPI 计算器核对 →' : 'Verify the eDPI in the calculator →'}
            </Link>
            <Link
              href="/tools/aim-trainer-cs2"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/aim-trainer-cs2',
                  tool: 'aim_trainer',
                })
              }
              className="text-purple-400 hover:underline"
            >
              {zh ? '免费网页瞄准训练器实测 →' : 'Test it in the free aim trainer →'}
            </Link>
          </div>
        </section>

        <AdsterraAdSlot slotId="player_after_summary" />

        {/* 2) Mouse — sensitivity, DPI, eDPI, cm/360° */}
        <section id="m0nesy-mouse" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🖱️</span> {zh ? '2. 鼠标：灵敏度、DPI、eDPI、cm/360°' : '2. Mouse: sensitivity, DPI, eDPI, cm/360°'}
          </h2>
          <SettingRow label={t('pro_sensitivity')} value={String(player.sensitivity)} />
          <SettingRow label="DPI" value={String(player.dpi)} />
          <SettingRow label="eDPI" value={String(player.edpi)} accent />
          <SettingRow label="cm/360°" value={`${player.cm360.toFixed(2)} cm`} />
          <SettingRow label={t('pro_zoom_sens')} value={String(player.zoomSensitivity)} />
          <p className="mt-4 text-sm text-gray-300 leading-relaxed">
            {zh
              ? `eDPI = DPI × 游戏内灵敏度 = ${player.dpi} × ${player.sensitivity} = ${player.edpi}，适合在同一游戏内比较鼠标速度；cm/360° 是手移动多少厘米让视角转满 360°，约 ${player.cm360.toFixed(1)} cm，跨游戏比较时看这个数字。`
              : `eDPI = DPI × in-game sensitivity = ${player.dpi} × ${player.sensitivity} = ${player.edpi}, the standard way to compare mouse speed inside CS2. cm/360° is how many centimeters your hand travels for a full 360° turn — about ${player.cm360.toFixed(1)} cm here — and is the number to compare across games.`}
          </p>
          {player.settingsSource && (
            <p className="mt-3 text-xs text-gray-400">
              <a href={player.settingsSource.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">Settings source</a>
              {' '}· Checked {player.settingsSource.checkedAt}. {player.settingsSource.note}
            </p>
          )}
          <div className="mt-4 flex flex-wrap gap-4 text-sm">
            <Link
              href="/tools/edpi-calculator"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/edpi-calculator',
                  tool: 'edpi_calculator',
                })
              }
              className="text-blue-400 hover:underline"
            >
              {zh ? '用 eDPI 计算器核对自己的数值 →' : 'Check your own numbers in the eDPI calculator →'}
            </Link>
            <Link
              href={`/settings?sens=${player.sensitivity}&dpi=${player.dpi}&source=pro_${player.slug}`}
              onClick={() =>
                trackEvent('pro_setup_apply', {
                  player: player.slug,
                  sensitivity: player.sensitivity,
                  dpi: player.dpi,
                })
              }
              className="text-purple-400 hover:underline"
            >
              {zh ? '把这套数值应用到浏览器 →' : 'Apply these numbers in the browser →'}
            </Link>
          </div>

          <div className="mt-6 space-y-6 border-t border-gray-700 pt-6 text-sm leading-relaxed text-gray-300">
            <section>
              <h3 className="mb-2 text-base font-semibold text-white">
                {zh ? 'm0NESY 在 800 和 1600 DPI 下的灵敏度：直答' : "m0NESY's sens at 800 DPI and 1600 DPI: the direct answer"}
              </h3>
              <p>
                {zh
                  ? `要匹配 m0NESY 的 CS2 灵敏度，800 DPI 用 ${sensAt800}，1600 DPI 用 ${sensAt1600}。这两组都是 ${player.edpi} eDPI 的等效设置；公开快照记录的是 ${player.dpi} DPI 下的 ${player.sensitivity}，并非他使用另外两个 DPI 档位。`
                  : `To match m0NESY's CS2 sensitivity, use ${sensAt800} at 800 DPI or ${sensAt1600} at 1600 DPI. Both match m0NESY's ${player.edpi} eDPI. The public snapshot lists ${player.sensitivity} at ${player.dpi} DPI; the other two are equivalents, not settings he is reported to use.`}
              </p>
            </section>

            <section>
              <h3 className="mb-2 text-base font-semibold text-white">
                {zh ? '换算示例' : 'Worked example'}: {player.sensitivity} @ {player.dpi} → {player.edpi} eDPI → {sensAt800} @ 800 → {sensAt1600} @ 1600
              </h3>
              <p>
                {zh
                  ? `先用原灵敏度乘以原 DPI：${player.sensitivity} × ${player.dpi} = ${player.edpi} eDPI。再用 eDPI 除以目标 DPI：${player.edpi} ÷ 800 = ${sensAt800}，${player.edpi} ÷ 1600 = ${sensAt1600}。`
                  : `Multiply the original sensitivity by its DPI: ${player.sensitivity} × ${player.dpi} = ${player.edpi} eDPI. Then divide by your target DPI: ${player.edpi} ÷ 800 = ${sensAt800}, and ${player.edpi} ÷ 1600 = ${sensAt1600}.`}
              </p>
              <p className="mt-2">
                <TrackedLink
                  href="/tools/sensitivity-converter"
                  eventName="pro_settings_tool_click"
                  eventParams={{ player: player.slug, destination: '/tools/sensitivity-converter', tool: 'sensitivity_converter' }}
                  className="text-blue-400 hover:underline"
                >
                  {zh ? '打开灵敏度换算器' : 'Open the sensitivity converter'}
                </TrackedLink>
                {zh
                  ? `，选择 CS2，逐组输入 DPI 和灵敏度，核对未开镜转满一圈的距离是否都约为 ${player.cm360.toFixed(1)} 厘米。`
                  : `, select CS2, and enter each DPI and sensitivity pair separately to check that all three give about ${player.cm360.toFixed(1)} cm per full unscoped turn.`}
              </p>
            </section>

            <section>
              <h3 className="mb-2 text-base font-semibold text-white">
                {zh ? 'eDPI 相同，手感不一定相同' : 'Same eDPI, different feel'}
              </h3>
              <p>
                {zh
                  ? '偏航系数不变时，相同的 eDPI 意味着相同的未开镜转身距离。但更高的 DPI 会让同样一小段鼠标位移产生更多计数，配合更低的游戏内灵敏度，每个计数对应的转角更小，细微调整的手感可能不同。eDPI 不包含开镜倍率；对比 DPI 档位时，先保持开镜灵敏度不变。'
                  : 'At the same yaw setting, matching eDPI preserves the unscoped turn distance. Higher DPI produces more counts over the same mouse movement, and the lower in-game sensitivity turns less per count, so tiny adjustments can feel different. eDPI does not include the zoom multiplier; keep zoom sensitivity fixed when comparing DPI settings.'}
              </p>
            </section>

            <section>
              <h3 className="mb-2 text-base font-semibold text-white">
                {zh ? `常见问题：${player.edpi} eDPI 对狙击手来说算快吗？` : `FAQ: is ${player.edpi} eDPI fast for an AWPer?`}
              </h3>
              <p>
                {zh
                  ? '算偏快，但并不极端。以页面下方的 ZywOo 设置为例，相比他的 800 eDPI，这套设置用更短的鼠标移动就能转过相同角度。如果开镜甩枪时经常划过目标，可以保持开镜倍率不变，再用稍低的 eDPI 做同一项练习，对比两组命中率。'
                  : "It's on the fast side, but not extreme. Compared with ZywOo's 800 eDPI in the table below, it takes less mouse travel to turn through the same angle. If you often overshoot on scoped flicks, keep the zoom multiplier fixed and compare your accuracy on the same drill at a slightly lower eDPI."}
              </p>
            </section>
          </div>
        </section>

        {/* 3) Crosshair code — one-click copy */}
        <section id="m0nesy-crosshair" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🎯</span> {zh ? '3. 准星代码（一键复制）' : '3. Crosshair code (one-click copy)'}
          </h2>
          <CrosshairCodeNotice code={player.crosshairCode} />
          <div className="flex items-center gap-4 mb-4">
            <div className="w-20 h-20 shrink-0 bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
              <CrosshairCodePreview code={player.crosshairCode} size={76} background="transparent" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="bg-gray-900 rounded-lg p-4">
                <div className="flex items-center justify-between gap-2">
                  <code className="text-green-400 text-sm break-all">{player.crosshairCode}</code>
                  <CopyButton
                    text={player.crosshairCode}
                    trackingEvent="copy_crosshair"
                    trackingParams={{ source: 'pro_player_page', player: player.slug }}
                  />
                </div>
              </div>
              <p className="text-gray-400 text-sm mt-2">{crosshairDesc}</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <Link
              href={`/tools/crosshair-generator?code=${encodeURIComponent(player.crosshairCode)}`}
              onClick={() =>
                trackEvent('pro_crosshair_edit_click', {
                  player: player.slug,
                  source: 'pro_player_page',
                })
              }
              className="text-blue-400 hover:underline"
            >
              {zh ? '在准星生成器里微调 →' : 'Edit this crosshair in the generator →'}
            </Link>
            <Link
              href="/crosshairs/pro"
              onClick={() =>
                trackEvent('pro_crosshair_library_click', {
                  player: player.slug,
                  destination: '/crosshairs/pro',
                })
              }
              className="text-green-400 hover:underline"
            >
              {zh ? '对比全部职业选手准星 →' : 'Compare all pro crosshair codes →'}
            </Link>
          </div>
          <p className="text-gray-500 text-xs mt-3">{t('pro_crosshair_tip')}</p>
        </section>

        {/* 4) autoexec config — one-click copy */}
        <section id="m0nesy-autoexec" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>⚙️</span> {zh ? `4. ${player.name} autoexec 配置（一键复制）` : `4. ${player.name} autoexec config (one-click copy)`}
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed mb-2">
            {zh
              ? `配置由上表核验过的设置生成：灵敏度、准星、视角模型一条不落。把内容存为 autoexec.cfg 放进 CS2 的 cfg 目录，并在启动项加 +exec autoexec。`
              : `Generated from the verified settings above — mouse, crosshair and viewmodel commands in one paste. Save it as autoexec.cfg in CS2's cfg folder and add +exec autoexec to your launch options.`}
          </p>
          <CommandCodeBlock code={config} label="autoexec.cfg" commandSlug={`pro-${player.slug}`} />
          <p className="text-gray-500 text-xs">{t('pro_config_tip')}</p>
        </section>

        {/* 5) Keyboard — actuation & Rapid Trigger */}
        <section id="m0nesy-keyboard" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>⌨️</span> {zh ? '5. 键盘：触发键程与 Rapid Trigger 设置' : '5. Keyboard: actuation and Rapid Trigger settings'}
          </h2>
          <p className="text-sm text-gray-300 leading-relaxed">
            {zh
              ? `快照记录的键盘是 ${player.keyboard}。这是磁轴（Hall 效应）键盘：触发键程与 Rapid Trigger 都在键盘驱动软件里调，CS2 控制台里没有对应命令。`
              : `The snapshot lists ${player.keyboard}. It is a Hall-effect (analog switch) board, so actuation and Rapid Trigger are tuned in the keyboard driver app — CS2 has no console commands for either.`}
          </p>
          <dl className="mt-4 space-y-3 text-sm">
            <div>
              <dt className="font-semibold text-white">{zh ? '触发键程（actuation）' : 'Actuation'}</dt>
              <dd className="mt-1 text-gray-300 leading-relaxed">
                {zh
                  ? '按键需要下压多远才触发输入。调浅触发更快，但太浅会让搭在键上的手指误触。'
                  : 'How far a key must travel before the input registers. Shallower actuation fires taps sooner; too shallow and fingers resting on the keys fire inputs by accident.'}
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-white">Rapid Trigger</dt>
              <dd className="mt-1 text-gray-300 leading-relaxed">
                {zh
                  ? '按键回弹的瞬间立即重置，下一次下压不必回到满行程就能再次触发，左右急停与连点比固定键程键盘更快。'
                  : 'Re-arms the key the instant it starts moving back up, so the next press fires without returning through full travel — counter-strafe taps and repeat presses register faster than on fixed-actuation boards.'}
              </dd>
            </div>
          </dl>
          <h3 className="mt-5 text-base font-semibold text-white">
            {zh ? '从零设置的起点数值' : 'Starting points to set it up'}
          </h3>
          <ol className="mt-2 list-decimal space-y-2 pl-5 text-sm text-gray-300 leading-relaxed">
            <li>
              {zh
                ? '在驱动里把移动键（A/D）的基础触发键程设为 0.5–1.5 mm，死亡竞赛打几轮后再小步下调。'
                : 'In the driver app, set base actuation for the movement keys (A/D) between 0.5 and 1.5 mm; play a few deathmatch rounds, then lower it in small steps.'}
            </li>
            <li>
              {zh
                ? '为移动键开启 Rapid Trigger，从中等默认值起步；出现误触或「松键没反应」再回调。'
                : 'Enable Rapid Trigger for the movement keys and start from the default mid setting; retune only if you get accidental inputs or dropped releases.'}
            </li>
            <li>
              {zh
                ? '买枪、道具等按键保持默认键程并关闭 Rapid Trigger，避免买枪阶段误触。'
                : 'Keep buy and utility keys on default actuation with Rapid Trigger off so nothing misfires during the buy phase.'}
            </li>
            <li>
              {zh
                ? '在瞄准训练里做左右急停对比：同一目标距离下比较急停后的第一发命中率，再决定是否沿用。'
                : 'A/B it in aim training: compare first-bullet accuracy after strafe-stops at the same target distance before committing.'}
            </li>
          </ol>
          <p className="mt-4 text-xs text-gray-500">
            {zh
              ? '公开直播与采访显示 m0NESY 使用磁轴键盘并开启 Rapid Trigger，但他每个键的具体数值没有官方公布——网上流传的精确数字多为猜测，按手感微调。'
              : 'Public streams and interviews show m0NESY playing on a Hall-effect board with Rapid Trigger enabled, but his exact per-key values have never been officially published — treat precise numbers found elsewhere as guesses and tune by feel.'}
          </p>
        </section>

        {/* 6) Video settings & viewmodel */}
        <section id="m0nesy-video" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🖥️</span> {zh ? '6. 视频设置与 Viewmodel' : '6. Video settings and viewmodel'}
          </h2>
          <SettingRow label={t('pro_resolution')} value={player.resolution} />
          <SettingRow label={t('pro_aspect_ratio')} value={player.aspectRatio} />
          <SettingRow label={t('pro_scaling_mode')} value={player.scalingMode} />
          {player.viewmodel && (
            <div className="mt-4 pt-2">
              <h3 className="text-base font-semibold text-white mb-1">{t('pro_viewmodel')}</h3>
              <SettingRow label="viewmodel_fov" value={String(player.viewmodel.fov)} />
              <SettingRow
                label="viewmodel_offset_x / y / z"
                value={`${player.viewmodel.offsetX} / ${player.viewmodel.offsetY} / ${player.viewmodel.offsetZ}`}
              />
              {player.viewmodel?.presetPos !== undefined && (
                <SettingRow label="viewmodel_presetpos" value={String(player.viewmodel.presetPos)} />
              )}
            </div>
          )}
          <p className="mt-4 text-sm text-gray-300 leading-relaxed">
            {player.scalingMode.toLowerCase() === 'stretched'
              ? (zh
                ? `拉伸模式会把 ${player.resolution} 横向铺满屏幕：人物模型显得更宽，代价是比 16:9 更窄的视野。想与 m0NESY 同屏对比，就按 ${player.resolution}（${player.aspectRatio}，${player.scalingMode}）原样设置。`
                : `Stretched mode fills the 16:9 panel by widening ${player.resolution} horizontally: models read wider, at the cost of a narrower field of view than 16:9. To compare like-for-like with m0NESY, match ${player.resolution} (${player.aspectRatio}, ${player.scalingMode}) exactly.`)
              : (zh
                ? `按 ${player.resolution}（${player.aspectRatio}，${player.scalingMode}）设置即可与 m0NESY 同屏对比。`
                : `Match ${player.resolution} (${player.aspectRatio}, ${player.scalingMode}) to compare like-for-like with m0NESY.`)}
          </p>
          <p className="mt-3 text-sm">
            <Link
              href="/tools/viewmodel-generator"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/viewmodel-generator',
                  tool: 'viewmodel_generator',
                })
              }
              className="text-blue-400 hover:underline"
            >
              {zh ? '在 Viewmodel 生成器里预览调整 →' : 'Preview and adjust it in the viewmodel generator →'}
            </Link>
          </p>
        </section>

        {/* 7) Gear list */}
        <section id="m0nesy-gear" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
            <span>🎮</span> {zh ? `7. ${player.name} 外设清单` : `7. ${player.name} gear list`}
          </h2>
          <p className="text-sm text-gray-400 mb-4 leading-relaxed">
            {zh
              ? `${player.name} 公开使用的整套外设。每个链接打开 Amazon 搜索结果，方便对比在售型号、评价与库存后再决定。`
              : `The full reported setup. Each link opens Amazon search results for the gear name so you can compare current listings, reviews and availability before buying.`}
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <GearRow label={t('pro_mouse')} value={player.mouse} gearType="mouse" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.mouse} />
            <GearRow label={t('pro_mousepad')} value={player.mousepad} gearType="mousepad" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.mousepad} />
            <GearRow label={t('pro_keyboard')} value={player.keyboard} gearType="keyboard" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.keyboard} />
            <GearRow label={t('pro_monitor')} value={player.monitor} gearType="monitor" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.monitor} />
            <div className="md:col-span-2">
              <GearRow label={t('pro_headset')} value={player.headset} gearType="headset" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.headset} />
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4">
            Product links go to Amazon. As an Amazon Associate we may earn from qualifying purchases at no extra cost to you. Gear data can change, so verify the exact model and seller before checkout.
          </p>
        </section>

        {/* 8) FAQ + donk / ZywOo comparison — visible FAQ mirrors the FAQPage JSON-LD in the route */}
        <section id="m0nesy-faq" className="mb-8 bg-gray-800 rounded-xl p-6 md:p-8">
          <h2 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
            <span>❓</span> {zh ? '8. 常见问题' : '8. FAQ'}
          </h2>
          {faqs.length > 0 && (
            <div className="space-y-5">
              {faqs.map((faq, i) => (
                <div key={i}>
                  <h3 className="text-base font-semibold text-white mb-1.5">{faq.q}</h3>
                  <p className="break-all text-gray-300 leading-relaxed text-sm">{faq.a}</p>
                </div>
              ))}
            </div>
          )}

          <h3 className="mt-8 text-lg font-semibold text-white">
            {zh ? '与 donk、ZywOo 的灵敏度对比' : 'm0NESY vs. donk and ZywOo'}
          </h3>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-700 text-left text-gray-400">
                  <th scope="col" className="py-2 pr-4 font-medium">{zh ? '选手' : 'Player'}</th>
                  <th scope="col" className="py-2 pr-4 font-medium">{zh ? '灵敏度 @ DPI' : 'Sens @ DPI'}</th>
                  <th scope="col" className="py-2 pr-4 font-medium">eDPI</th>
                  <th scope="col" className="py-2 font-medium">cm/360°</th>
                </tr>
              </thead>
              <tbody>
                {compareRows.map((p) => (
                  <tr key={p.slug} className="border-b border-gray-800 last:border-b-0">
                    <th scope="row" className="py-2.5 pr-4 text-left font-semibold">
                      {p.slug === player.slug ? (
                        <span className="text-white">{p.name}</span>
                      ) : (
                        <Link
                          href={`/pro/${p.slug}`}
                          onClick={() =>
                            trackEvent('pro_similar_player_click', {
                              from_player: player.slug,
                              to_player: p.slug,
                            })
                          }
                          className="text-blue-400 hover:underline"
                        >
                          {p.name}
                        </Link>
                      )}
                    </th>
                    <td className="py-2.5 pr-4 text-gray-300">{p.sensitivity} @ {p.dpi}</td>
                    <td className="py-2.5 pr-4 text-gray-300">{p.edpi}</td>
                    <td className="py-2.5 text-gray-300">{p.cm360.toFixed(1)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-4 text-sm text-gray-300 leading-relaxed">
            {zh
              ? `m0NESY 的 ${player.edpi} eDPI 在狙击手里属于偏快的一档：高于 ZywOo 这类 800 上下的标准狙击设置，仍保留开镜跟枪的精度；步枪手里与他最接近的是 donk。各选手快照核验时间不同，比较时以各自页面标注的日期为准。`
              : `m0NESY's ${player.edpi} eDPI sits on the fast side of the AWPer range — above standard sniper setups around 800 eDPI like ZywOo's, while keeping scoped tracking precise. Among riflers, donk's eDPI is the closest to his. Each snapshot is checked at a different time, so compare using the dates on each page.`}
          </p>
          {moreComparisonPlayers.length > 0 && (
            <p className="mt-3 text-sm text-gray-300">
              {zh ? '更多对比：' : 'More comparisons: '}
              {moreComparisonPlayers.map((p, i) => (
                <span key={p.slug}>
                  {i > 0 && ' · '}
                  <Link
                    href={`/pro/${p.slug}`}
                    onClick={() =>
                      trackEvent('pro_similar_player_click', {
                        from_player: player.slug,
                        to_player: p.slug,
                      })
                    }
                    className="text-blue-400 hover:underline"
                  >
                    {p.name} — {p.edpi} eDPI
                  </Link>
                </span>
              ))}
            </p>
          )}
        </section>

        {/* Closing conversion: copy above → verify eDPI → test in the trainer */}
        <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl p-6 mb-8 border border-blue-500/30">
          <h2 className="text-lg font-bold text-white">
            {zh ? '复制完就实测' : 'Copied it? Now test it'}
          </h2>
          <p className="mt-2 text-sm text-gray-300">
            {zh
              ? `把准星代码和 autoexec 粘进游戏，用 eDPI 计算器核对 ${player.edpi}，再到免费网页瞄准训练器用同一数值跑几轮，与你现在的设置对比命中率。`
              : `Paste the crosshair code and autoexec into CS2, verify the ${player.edpi} eDPI with the calculator, then run a few rounds in the free web aim trainer with the exact same numbers and compare accuracy against your current setup.`}
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Link
              href="/tools/edpi-calculator"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/edpi-calculator',
                  tool: 'edpi_calculator',
                })
              }
              className="rounded-lg border border-blue-400/30 bg-gray-950/35 px-4 py-3 text-center font-semibold text-blue-100 transition-colors hover:border-blue-300 hover:bg-blue-500/10"
            >
              {zh ? `核对 ${player.edpi} eDPI` : `Check ${player.edpi} eDPI`}
            </Link>
            <Link
              href="/tools/aim-trainer-cs2"
              onClick={() =>
                trackEvent('pro_settings_tool_click', {
                  player: player.slug,
                  destination: '/tools/aim-trainer-cs2',
                  tool: 'aim_trainer',
                })
              }
              className="rounded-lg bg-blue-600 px-4 py-3 text-center font-semibold transition-colors hover:bg-blue-500"
            >
              {zh ? '免费瞄准训练器实测' : 'Test in the free aim trainer'}
            </Link>
            <Link
              href={`/settings?sens=${player.sensitivity}&dpi=${player.dpi}&source=pro_${player.slug}`}
              onClick={() =>
                trackEvent('pro_setup_apply', {
                  player: player.slug,
                  sensitivity: player.sensitivity,
                  dpi: player.dpi,
                })
              }
              className="rounded-lg border border-purple-400/30 bg-gray-950/35 px-4 py-3 text-center font-semibold text-purple-100 transition-colors hover:border-purple-300 hover:bg-purple-500/10"
            >
              {zh ? '应用到浏览器' : 'Apply in the browser'}
            </Link>
          </div>
        </div>

        {/* Pro-settings hub: donk and m0NESY interlink */}
        <nav aria-label={zh ? '职业选手参数区' : 'Pro settings hub'} className="mb-8 pt-4 border-t border-gray-700">
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
            {zh ? '职业选手参数区' : 'Pro settings hub'}
          </p>
          <div className="flex flex-wrap gap-4 text-sm">
            {proPlayers
              .filter((p) => (p.slug === 'donk' || p.slug === 'm0nesy') && p.slug !== player.slug)
              .map((p) => (
                <Link
                  key={p.slug}
                  href={`/pro/${p.slug}`}
                  onClick={() =>
                    trackEvent('pro_similar_player_click', {
                      from_player: player.slug,
                      to_player: p.slug,
                    })
                  }
                  className="text-blue-400 hover:underline"
                >
                  {p.name} — {p.sensitivity} @ {p.dpi} DPI · {p.edpi} eDPI
                </Link>
              ))}
          </div>
        </nav>

        {player.launchOptions && (
          <div className="bg-gray-800 rounded-xl p-6 mb-8">
            <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
              <span>🚀</span> {player.name} {t('pro_launch_options')}
            </h2>
            <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-between gap-3">
              <code className="text-green-400 text-sm break-all font-mono">{player.launchOptions}</code>
              <CopyButton
                text={player.launchOptions}
                trackingEvent="copy_launch_options"
                trackingParams={{ source: 'pro_player_page', player: player.slug }}
              />
            </div>
            <p className="text-gray-500 text-xs mt-3">
              Steam → right-click CS2 → Properties → Launch Options → paste.
            </p>
          </div>
        )}

        {player.analysis && (
          <div className="bg-gray-800 rounded-xl p-6 md:p-8 mb-8">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <span>📖</span> {zh ? `关于 ${player.name} 的设置` : `About ${player.name}'s setup`}
            </h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Playstyle</h3>
                <p className="text-gray-300 leading-relaxed">{player.analysis.playstyle}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Why These Settings</h3>
                <p className="text-gray-300 leading-relaxed">{player.analysis.settingsContext}</p>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Who Should Try This</h3>
                <p className="text-gray-300 leading-relaxed">{player.analysis.suitableFor}</p>
              </div>
              {player.analysis.careerHighlights && (
                <div>
                  <h3 className="text-lg font-semibold text-white mb-2">Career Highlights</h3>
                  <p className="text-gray-300 leading-relaxed">{player.analysis.careerHighlights}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Similar players */}
        {similarPlayers.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4">{t('pro_similar_players')}</h2>
            <div className="grid md:grid-cols-3 gap-4">
              {similarPlayers.map((p) => (
                <Link
                  key={p.slug}
                  href={`/pro/${p.slug}`}
                  onClick={() =>
                    trackEvent('pro_similar_player_click', {
                      from_player: player.slug,
                      to_player: p.slug,
                    })
                  }
                  className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span>{countryToFlag(p.country)}</span>
                    <span className="font-bold text-white">{p.name}</span>
                  </div>
                  <div className="text-sm text-gray-400">{p.team}</div>
                  <div className="text-sm text-gray-500 mt-1">eDPI: {p.edpi}</div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl">
      {/* Breadcrumb */}
      <nav className="mb-6 text-sm">
        <Link href="/pro" className="text-gray-400 hover:text-white">{t('pro_all_players')}</Link>
        <span className="text-gray-600 mx-2">/</span>
        <span className="text-white">{player.name}</span>
      </nav>

      {/* Player Header */}
      <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-8 mb-8 border border-gray-700">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            {isDonk || isS1mple || isM0nesy || isBrollan ? (
              <div className="mb-2">
                <span className="text-3xl" aria-label={player.country}>{countryToFlag(player.country)}</span>
                <h1 className="mt-2 text-3xl font-bold leading-tight text-white md:text-4xl">
                  {isBrollan
                    ? (zh
                      ? `${player.name} CS2 设置（2026）：灵敏度、DPI 与准星`
                      : `${player.name} CS2 Settings: Sensitivity, DPI & Crosshair`)
                    : (zh
                      ? `${player.name} CS2 灵敏度：${player.sensitivity} @ ${player.dpi} DPI（${player.edpi} eDPI）`
                      : `${player.name} CS2 Sensitivity: ${player.sensitivity} @ ${player.dpi} DPI (${player.edpi} eDPI)`)}
                </h1>
              </div>
            ) : (
              <div className="mb-2 flex items-center gap-3">
                <span className="text-4xl">{countryToFlag(player.country)}</span>
                <h1 className="text-4xl font-bold text-white">{player.name}</h1>
              </div>
            )}
            <p className="text-gray-400 text-lg">{player.realName}</p>
            <div className="flex items-center gap-4 mt-3">
              <span className="px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-sm font-medium">
                {player.team}
              </span>
              <span className="px-3 py-1 bg-gray-700 text-gray-300 rounded-full text-sm">
                {player.role}
              </span>
            </div>
            {(isDonk || isS1mple || isM0nesy) && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-gray-300">
                {zh
                  ? `设置快照核验于 ${player.lastUpdated === '2026-06' ? '2026 年 6 月' : player.lastUpdated}。${player.sensitivity} 灵敏度与 ${player.dpi} DPI 对应 ${player.edpi} eDPI；请把这些数值当作测试起点，再与自己的结果比较。`
                  : `Settings snapshot checked ${player.lastUpdated === '2026-06' ? 'June 2026' : player.lastUpdated}. ${player.sensitivity} sensitivity at ${player.dpi} DPI equals ${player.edpi} eDPI; copy the numbers as a test, then compare them with your own result.`}
              </p>
            )}
          </div>
          <div className="flex gap-3">
            {player.twitter && (
              <a
                href={`https://twitter.com/${player.twitter}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                title="Twitter"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                </svg>
              </a>
            )}
            {player.twitch && (
              <a
                href={`https://twitch.tv/${player.twitch}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-3 bg-gray-700 hover:bg-purple-600 rounded-lg transition-colors"
                title="Twitch"
              >
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M11.571 4.714h1.715v5.143H11.57zm4.715 0H18v5.143h-1.714zM6 0L1.714 4.286v15.428h5.143V24l4.286-4.286h3.428L22.286 12V0zm14.571 11.143l-3.428 3.428h-3.429l-3 3v-3H6.857V1.714h13.714z"/>
                </svg>
              </a>
            )}
          </div>
        </div>

        {/* Achievements */}
        {player.achievements.length > 0 && (
          <div className="mt-6 pt-6 border-t border-gray-700">
            <div className="flex flex-wrap gap-2">
              {player.achievements.map((achievement, i) => (
                <span key={i} className="px-3 py-1 bg-yellow-600/20 text-yellow-400 rounded-full text-sm">
                  {achievement}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Quick Answer — plain-language summary for featured snippets & AI answer engines */}
      <div className="bg-gray-800/60 rounded-xl p-6 mb-8 border-l-4 border-blue-500">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-bold text-blue-400 uppercase tracking-wide">{t('pro_quick_answer')}</h2>
          {player.lastUpdated && (
            <span className="text-xs text-gray-500">{t('pro_last_updated')} {player.lastUpdated}</span>
          )}
        </div>
        <p className="text-gray-200 leading-relaxed">
          {player.name} plays CS2 at <strong className="text-white">{player.sensitivity} sensitivity</strong> on{' '}
          <strong className="text-white">{player.dpi} DPI</strong> (eDPI {player.edpi}, {player.cm360.toFixed(1)} cm/360°),
          at <strong className="text-white">{player.resolution}</strong> {player.aspectRatio} {player.scalingMode.toLowerCase()}.
          {` His crosshair is a ${crosshairDesc.toLowerCase()}.`} He uses a{' '}
          <strong className="text-white">{player.mouse}</strong> and a <strong className="text-white">{player.keyboard}</strong>.
          The crosshair code, a copy-paste config and full gear are below.
        </p>
        <p className="mt-3 text-sm text-gray-400">
          {zh ? (
            <>
              复制这组数值不会自动检验瞄准。可以先用{' '}
              <Link href="/" className="text-blue-400 hover:underline">免费 CS2 aim trainer</Link>{' '}
              做一次浏览器练习，或在{' '}
              <Link href="/maps/aim-training" className="text-blue-400 hover:underline">workshop aim map</Link>{' '}
              里用同一灵敏度打机器人。
            </>
          ) : (
            <>
              Copying the snapshot does not test your aim. Check it in the{' '}
              <Link href="/" className="text-blue-400 hover:underline">free CS2 aim trainer</Link>, or
              take the same sensitivity onto a{' '}
              <Link href="/maps/aim-training" className="text-blue-400 hover:underline">workshop aim map</Link>.
            </>
          )}
        </p>
      </div>

      {isDonk && (
        <LandingTaskCTA
          sourcePage="/pro/donk"
          queryCluster="donk_settings"
          title={zh ? '应用 donk 的设置，比较后用相同数值测试' : "Apply donk's setup, compare it, then test the same numbers"}
          description={zh ? `从 ${player.sensitivity} 灵敏度、${player.dpi} DPI（${player.edpi} eDPI，${player.cm360.toFixed(1)} cm/360°）开始。浏览器会在本地保存已应用的灵敏度，因此请先应用，再用相同设置进行步枪突破测试。` : `Start with ${player.sensitivity} sensitivity at ${player.dpi} DPI (${player.edpi} eDPI, ${player.cm360.toFixed(1)} cm/360°). The browser stores applied sensitivity locally, so use Apply first, then run the rifle-entry test with the same setup.`}
          actions={[
            {
              href: `/settings?sens=${player.sensitivity}&dpi=${player.dpi}&source=pro_${player.slug}`,
              destination: '/settings',
              label: zh ? '应用 donk 的设置' : "Apply donk's setup",
              uiSource: 'donk_setup_apply',
              variant: 'primary',
            },
            {
              href: '/tools/sensitivity-converter',
              label: zh ? '与我的灵敏度比较' : 'Compare with my sensitivity',
              uiSource: 'donk_setup_compare',
              variant: 'secondary',
            },
            {
              href: '/play/routines/rifle-entry',
              label: zh ? '立即测试相同设置' : 'Test the same setup now',
              uiSource: 'donk_setup_training',
              variant: 'tertiary',
            },
          ]}
          className="mb-8"
        />
      )}

      {/* Settings Grid */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        {/* Mouse Settings */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>🖱️</span> {t('pro_mouse_settings')}
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">{t('pro_sensitivity')}</span>
              <span className="text-white font-bold text-lg">{player.sensitivity}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">DPI</span>
              <span className="text-white font-bold text-lg">{player.dpi}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">eDPI</span>
              <span className="text-blue-400 font-bold text-lg">{player.edpi}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">cm/360°</span>
              <span className="text-white font-bold text-lg">{player.cm360.toFixed(2)} cm</span>
            </div>
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-400">{t('pro_zoom_sens')}</span>
              <span className="text-white font-bold">{player.zoomSensitivity}</span>
            </div>
          </div>
        </div>

        {/* Video Settings */}
        <div className="bg-gray-800 rounded-xl p-6">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>🖥️</span> {t('pro_video_settings')}
          </h2>
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">{t('pro_resolution')}</span>
              <span className="text-white font-bold">{player.resolution}</span>
            </div>
            <div className="flex justify-between items-center py-2 border-b border-gray-700">
              <span className="text-gray-400">{t('pro_aspect_ratio')}</span>
              <span className="text-white font-bold">{player.aspectRatio}</span>
            </div>
            <div className={`flex justify-between items-center py-2 ${player.viewmodel ? 'border-b border-gray-700' : ''}`}>
              <span className="text-gray-400">{t('pro_scaling_mode')}</span>
              <span className="text-white font-bold">{player.scalingMode}</span>
            </div>
            {player.viewmodel && (
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-400">{t('pro_viewmodel')}</span>
                <span className="text-white font-bold text-sm">
                  FOV {player.viewmodel.fov} · {player.viewmodel.offsetX}/{player.viewmodel.offsetY}/{player.viewmodel.offsetZ}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      <AdsterraAdSlot slotId="player_after_summary" />

      <section className="mb-8 rounded-xl border border-blue-500/25 bg-blue-500/10 p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
          {zh ? '用工具复核这套设置' : 'Check this setup with the tools'}
        </p>
        <h2 className="mt-2 text-xl font-bold text-white">
          {zh ? `从 ${player.name} 的数值建立自己的基准` : `Turn ${player.name}'s numbers into your own baseline`}
        </h2>
        <p className="mt-2 text-sm leading-6 text-gray-300">
          {zh
            ? `先核对 ${player.dpi} DPI × ${player.sensitivity} 灵敏度是否等于 ${player.edpi} eDPI，再预览和调整 Viewmodel。职业选手设置只是测试起点。`
            : `Verify that ${player.dpi} DPI × ${player.sensitivity} sensitivity equals ${player.edpi} eDPI, then preview and adjust the viewmodel. A pro setup is a test starting point, not a guaranteed fit.`}
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Link
            href="/tools/edpi-calculator"
            onClick={() =>
              trackEvent('pro_settings_tool_click', {
                player: player.slug,
                destination: '/tools/edpi-calculator',
                tool: 'edpi_calculator',
              })
            }
            className="rounded-lg border border-blue-400/30 bg-gray-950/35 px-4 py-3 font-semibold text-blue-100 transition-colors hover:border-blue-300 hover:bg-blue-500/10"
          >
            {zh ? `核对 ${player.edpi} eDPI →` : `Check ${player.edpi} eDPI →`}
          </Link>
          <Link
            href="/tools/viewmodel-generator"
            onClick={() =>
              trackEvent('pro_settings_tool_click', {
                player: player.slug,
                destination: '/tools/viewmodel-generator',
                tool: 'viewmodel_generator',
              })
            }
            className="rounded-lg border border-purple-400/30 bg-gray-950/35 px-4 py-3 font-semibold text-purple-100 transition-colors hover:border-purple-300 hover:bg-purple-500/10"
          >
            {zh ? '预览并调整 Viewmodel →' : 'Preview and adjust the viewmodel →'}
          </Link>
        </div>
      </section>

      {/* Sensitivity cluster — donk DPI and practice guide followed by shared comparison sections */}
      {isSensitivityClusterPlayer && (
        <div className="bg-gray-800 rounded-xl p-6 md:p-8 mb-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span>📊</span> {zh ? `${player.name} 灵敏度参数详解` : `${player.name} sensitivity in detail`}
          </h2>
          <div className="space-y-10">
            <section id={`${player.slug}-sensitivity-edpi`}>
              <h3 className="text-lg font-semibold text-white mb-2">
                {isDonk
                  ? (zh ? 'donk 当前灵敏度与 eDPI' : 'donk’s current CS2 sensitivity and eDPI')
                  : (zh ? `${player.name} 灵敏度与 eDPI、DPI 实测值` : `${player.name}'s sensitivity, eDPI, and DPI`)}
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {zh
                  ? `${player.name} 使用 ${player.sensitivity} 游戏内灵敏度、${player.dpi} DPI，合计 ${player.edpi} eDPI（约 ${player.cm360.toFixed(1)} cm/360°），开镜灵敏度 ${player.zoomSensitivity}。eDPI = DPI × 灵敏度，是同一游戏内比较鼠标速度最直接的数字。快照核验于 ${player.lastUpdated}${player.settingsSource ? `，来源 ${player.settingsSource.url}（核验日 ${player.settingsSource.checkedAt}）` : ''}；数值来自公开渠道，本站未在游戏内实测复核。`
                  : `${player.name} plays CS2 at ${player.sensitivity} in-game sensitivity on ${player.dpi} DPI, which equals ${player.edpi} eDPI (about ${player.cm360.toFixed(1)} cm/360°), with a zoom sensitivity of ${player.zoomSensitivity}. eDPI = DPI × sensitivity is the most direct number for comparing mouse speed within one game. Snapshot checked ${player.lastUpdated}${player.settingsSource ? ` (source ${player.settingsSource.url}, checked ${player.settingsSource.checkedAt})` : ''}; values come from public channels and were not verified in game by us.`}
              </p>
              <p className="mt-3 text-sm">
                <Link
                  href="/tools/edpi-calculator"
                  onClick={() =>
                    trackEvent('pro_settings_tool_click', {
                      player: player.slug,
                      destination: '/tools/edpi-calculator',
                      tool: 'edpi_calculator',
                    })
                  }
                  className="text-blue-400 hover:underline"
                >
                  {zh ? '用 eDPI 计算器核对自己的数值 →' : 'Check your own numbers in the eDPI calculator →'}
                </Link>
              </p>
            </section>

            {isDonk && (
              <>
                <section id="donk-mouse-dpi-polling-rate">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {zh ? '鼠标 DPI 与回报率' : 'donk DPI and mouse polling rate'}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? `快照记录的鼠标 DPI 为 ${player.dpi}。DPI 表示鼠标每移动一英寸产生多少计数；回报率（Hz）表示鼠标每秒向电脑报告多少次，不参与 eDPI 计算。本站现有快照未记录 donk 的回报率。`
                      : `The DPI donk uses in this snapshot is ${player.dpi}. DPI describes how many counts the mouse registers per inch; polling rate (Hz) describes how often the mouse reports to the computer and is not part of eDPI. Our snapshot does not list donk’s polling rate.`}
                  </p>
                </section>

                <section id="donk-edpi-formula">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {zh ? 'eDPI 怎么算：DPI × 游戏内灵敏度' : 'How to calculate donk eDPI: DPI × in-game sensitivity'}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    <strong className="text-white">{`${player.dpi} × ${player.sensitivity} = ${player.edpi} eDPI`}</strong>
                    {zh
                      ? '。这个乘积适合比较相同偏航系数下的 CS2 未开镜转身速度；跨游戏时，应比较 cm/360°，而不是直接照搬 eDPI。'
                      : '. Use that product to compare unscoped turn speed in CS2 at the same yaw setting. For different games, compare cm/360° instead of copying eDPI directly.'}
                  </p>
                </section>

                <section id="donk-sensitivity-conversion">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {zh ? '换算到自己鼠标：换算工具步骤' : 'Match donk’s eDPI at your own DPI: step by step'}
                  </h3>
                  <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-300 leading-relaxed">
                    <li>
                      <Link href="/tools/sensitivity-converter" className="text-blue-400 hover:underline">
                        {zh ? '打开灵敏度换算工具' : 'Open the sensitivity converter'}
                      </Link>
                      {zh
                        ? `，选择 CS2，输入 ${player.dpi} DPI 和 ${player.sensitivity} 灵敏度，记下约 ${player.cm360.toFixed(1)} cm/360° 的转身距离。`
                        : `, select CS2, and enter ${player.dpi} DPI and ${player.sensitivity} sensitivity. Note the turn distance of about ${player.cm360.toFixed(1)} cm/360°.`}
                    </li>
                    <li>
                      {zh
                        ? `用 ${player.edpi} 除以你鼠标当前的 DPI，得到等效的 CS2 灵敏度。例如，400 DPI 时用 ${player.edpi / 400}，不用改鼠标 DPI。`
                        : `Divide the eDPI donk uses (${player.edpi}) by your active mouse DPI. At 400 DPI, for example, use ${player.edpi / 400} sensitivity without changing your mouse DPI.`}
                    </li>
                    <li>
                      {zh
                        ? '把自己的 DPI 和算出的灵敏度填回工具，确认转身距离一致，再把新灵敏度填入 CS2。开镜灵敏度单独设置。'
                        : 'Enter your DPI and the new sensitivity in the converter to confirm the same turn distance, then apply the new sensitivity in CS2. Set zoom sensitivity separately.'}
                    </li>
                  </ol>
                </section>

                <section id="donk-gear-crosshair-overview">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {zh ? '外设与准星速览' : 'Gear and crosshair at a glance'}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? `快照记录的鼠标是 ${player.mouse}，鼠标垫是 ${player.mousepad}，键盘是 ${player.keyboard}。准星为静态十字；下方准星区的分享码由公开参数重建，并非从 donk 的游戏内设置直接导出。`
                      : `The snapshot lists a ${player.mouse} mouse, ${player.mousepad} mousepad, and ${player.keyboard} keyboard. It shows a static crosshair; the code in the crosshair section below is reconstructed from published settings, not exported from donk’s game.`}
                  </p>
                  <p className="mt-3 text-sm">
                    <Link href="/crosshairs" className="text-blue-400 hover:underline">
                      {zh ? '浏览准星图鉴 →' : 'Browse the crosshair gallery →'}
                    </Link>
                  </p>
                </section>

                <section id="donk-practice-range">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {zh ? '照着练：免登录靶场入口' : 'Try the setup in the no-login practice range'}
                  </h3>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? '打开 Gridshot，在训练设置里选择 CS2，填入自己的 DPI 和换算后的灵敏度。保持目标大小和每轮时长不变，用原设置和新设置各练几轮静态目标，对比命中率和甩过目标的次数，再决定要不要保留新设置。'
                      : 'Open Gridshot, select CS2 in the training settings, and enter your own DPI and converted sensitivity. Keep target size and round length fixed, then run a few rounds with each setup. Compare accuracy and how often you overshoot before deciding which setting to keep.'}
                  </p>
                  <p className="mt-3 text-sm">
                    <Link href="/play/gridshot" className="text-blue-400 hover:underline">
                      {zh ? '进入 Gridshot 靶场（免登录）→' : 'Play Gridshot in your browser (no login) →'}
                    </Link>
                  </p>
                </section>
              </>
            )}

            <section id={`${player.slug}-vs-other-pros`}>
              <h3 className="text-lg font-semibold text-white mb-2">
                {zh
                  ? isDonk ? '与其他职业选手灵敏度对比' : '与 donk 等职业选手灵敏度对比'
                  : isDonk ? 'How it compares with other pro players' : 'How it compares with donk and other pros'}
              </h3>
              <ul className="space-y-2 text-sm">
                {comparisonPlayers.map((p) => (
                  <li key={p.slug}>
                    <Link
                      href={`/pro/${p.slug}`}
                      onClick={() =>
                        trackEvent('pro_similar_player_click', {
                          from_player: player.slug,
                          to_player: p.slug,
                        })
                      }
                      className="text-blue-400 hover:underline"
                    >
                      {p.name} — {p.sensitivity} @ {p.dpi} DPI · {p.edpi} eDPI · {p.cm360.toFixed(1)} cm/360°
                    </Link>
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-sm text-gray-300 leading-relaxed">
                {zh
                  ? isDonk
                    ? `donk 的 ${player.edpi} eDPI 在步枪手里属于中等偏快：慢于纯冲锋位的极限数值，快于 NiKo、ZywOo 这类精确优先的老将。${m0nesyProfile ? `狙击手里 m0NESY 的 ${m0nesyProfile.edpi} eDPI 与 donk 最接近，可点开对比。` : ''}各选手快照核验时间不同，比较时以各自页面标注的日期为准。`
                    : `m0NESY 的 ${player.edpi} eDPI 在狙击手里属于偏快的一档：高于 ZywOo、broky 这类 800 上下的标准狙击设置，仍保留开镜跟枪的精度。${donkProfile ? `步枪手里 donk 的 ${donkProfile.edpi} eDPI 与 m0NESY 最接近，两页互为职业选手参数区，可点开对比。` : ''}各选手快照核验时间不同，比较时以各自页面标注的日期为准。`
                  : isDonk
                    ? `donk's ${player.edpi} eDPI sits in the faster half of the rifle range — below the extreme entry numbers, above precision-first veterans like NiKo and ZywOo.${m0nesyProfile ? ` Among AWPers, m0NESY's ${m0nesyProfile.edpi} eDPI is closest to donk's — open his profile to compare.` : ''} Each player snapshot is checked at a different time, so compare using the dates on each page.`
                    : `m0NESY's ${player.edpi} eDPI sits on the faster end of the AWPer range — above standard sniper setups around 800 eDPI like ZywOo and broky, while keeping scoped tracking precise.${donkProfile ? ` Among riflers, donk's ${donkProfile.edpi} eDPI is closest to m0NESY's — the two pages interlink as a pro-settings hub.` : ''} Each player snapshot is checked at a different time, so compare using the dates on each page.`}
              </p>
            </section>

            <section id={`${player.slug}-crosshair-viewmodel`}>
              <h3 className="text-lg font-semibold text-white mb-2">
                {zh
                  ? isDonk ? '准星与视角模型参数' : '准星参数'
                  : isDonk ? 'Crosshair and viewmodel parameters' : 'Crosshair parameters'}
              </h3>
              <p className="text-sm text-gray-300 leading-relaxed">
                {zh
                  ? `${isDonk
                    ? `准星码 ${player.crosshairCode} 由公开参数（长度 3、粗细 2、间距 1）在当前容器里重建，不是游戏内实捕分享码。`
                    : `准星码 ${player.crosshairCode} 是历史快照的公开参数记录，不是游戏内实捕分享码；准星为青色经典静态准星、无中点，导入后可在游戏内微调。`}视角模型：FOV ${player.viewmodel?.fov ?? '—'}、偏移 ${player.viewmodel ? `${player.viewmodel.offsetX}/${player.viewmodel.offsetY}/${player.viewmodel.offsetZ}` : '—'}${player.viewmodel?.presetPos !== undefined ? `、presetpos ${player.viewmodel.presetPos}` : ''}；分辨率 ${player.resolution}（${player.aspectRatio}，${player.scalingMode.toLowerCase()}）。`
                  : `${isDonk
                    ? `The crosshair code ${player.crosshairCode} is reconstructed in the current container from published parameters (length 3, thickness 2, gap 1) — not a live in-game capture.`
                    : `The crosshair code ${player.crosshairCode} is a historical snapshot from public sources, not a live in-game capture; it is a cyan classic static crosshair with no dot — fine-tune it in game after importing.`} Viewmodel: FOV ${player.viewmodel?.fov ?? '—'}, offsets ${player.viewmodel ? `${player.viewmodel.offsetX}/${player.viewmodel.offsetY}/${player.viewmodel.offsetZ}` : '—'}${player.viewmodel?.presetPos !== undefined ? `, presetpos ${player.viewmodel.presetPos}` : ''}; resolution ${player.resolution} (${player.aspectRatio}, ${player.scalingMode.toLowerCase()}).`}
              </p>
              <p className="mt-3 text-sm">
                <Link
                  href="/tools/viewmodel-generator"
                  onClick={() =>
                    trackEvent('pro_settings_tool_click', {
                      player: player.slug,
                      destination: '/tools/viewmodel-generator',
                      tool: 'viewmodel_generator',
                    })
                  }
                  className="text-blue-400 hover:underline"
                >
                  {zh ? '在 Viewmodel 生成器里预览调整 →' : 'Preview and adjust it in the viewmodel generator →'}
                </Link>
              </p>
            </section>

            <section id={`${player.slug}-setup-steps`}>
              <h3 className="text-lg font-semibold text-white mb-2">
                {zh ? '照参数设置步骤' : 'How to set these parameters up'}
              </h3>
              <ol className="list-decimal space-y-2 pl-5 text-sm text-gray-300 leading-relaxed">
                <li>{zh ? `在鼠标驱动里把 DPI 固定为 ${player.dpi}，系统指针速度保持默认。` : `Set DPI to ${player.dpi} in your mouse software and keep the OS pointer speed at default.`}</li>
                <li>{zh ? `在 CS2 设置里把游戏内灵敏度改为 ${player.sensitivity}，开镜灵敏度保持 ${player.zoomSensitivity}。` : `Set the in-game sensitivity to ${player.sensitivity} in CS2 and keep zoom sensitivity at ${player.zoomSensitivity}.`}</li>
                <li>{zh ? '用上方准星区的复制按钮粘贴准星码，或在生成器里微调。' : 'Paste the crosshair code with the copy button above, or fine-tune it in the generator.'}</li>
                <li>{zh ? `视频设置按 ${player.resolution}（${player.aspectRatio}，${player.scalingMode.toLowerCase()}）对齐，再按需调整视角模型。` : `Match video settings to ${player.resolution} (${player.aspectRatio}, ${player.scalingMode.toLowerCase()}), then adjust the viewmodel as needed.`}</li>
                <li>{zh ? '先在浏览器训练器里用相同数值跑一次步枪突破例程，再决定是否长期沿用。' : 'Run the rifle-entry routine once in the browser trainer with the same numbers before committing to them.'}</li>
              </ol>
              <div className="mt-4 flex flex-wrap gap-4 text-sm">
                <Link
                  href={`/settings?sens=${player.sensitivity}&dpi=${player.dpi}&source=pro_${player.slug}`}
                  onClick={() =>
                    trackEvent('pro_setup_apply', {
                      player: player.slug,
                      sensitivity: player.sensitivity,
                      dpi: player.dpi,
                    })
                  }
                  className="text-blue-400 hover:underline"
                >
                  {zh ? `应用 ${player.name} 的设置 →` : `Apply ${player.name}'s setup →`}
                </Link>
                <Link
                  href={recommendedRoutine.href}
                  onClick={() =>
                    trackEvent('pro_training_click', {
                      player: player.slug,
                      player_role: player.role,
                      routine: recommendedRoutine.href,
                    })
                  }
                  className="text-purple-400 hover:underline"
                >
                  {zh
                    ? isDonk ? '跑一次步枪突破例程 →' : '跑一次对应角色例程 →'
                    : isDonk ? 'Run the rifle-entry routine →' : 'Run the matched role routine →'}
                </Link>
              </div>
            </section>

            <section id={`${player.slug}-sensitivity-faq`}>
              <h3 className="text-lg font-semibold text-white mb-2">
                {zh ? '常见问题' : 'Frequently asked questions'}
              </h3>
              <div className="space-y-4">
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">{zh ? `${player.name} 的灵敏度算高还是低？` : `Is ${player.name}'s sensitivity high or low?`}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? isDonk
                        ? `${player.edpi} eDPI 在职业步枪手里属于中等偏快：比多数 AWPer 快，但低于纯冲锋位的极限区间。`
                        : `${player.edpi} eDPI 在职业狙击手里属于偏快的一档：比 800 eDPI 上下的标准狙击设置快，但仍在开镜精度可控的区间。`
                      : isDonk
                        ? `${player.edpi} eDPI is mid-to-fast for a pro rifler: faster than most AWPers, but below the extreme entry-fragging range.`
                        : `${player.edpi} eDPI is on the fast side for a pro AWPer: quicker than the standard sniper setups around 800 eDPI, but still within a controllable scoped-precision range.`}
                  </p>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">{zh ? `${player.name} 用多少 DPI？` : `What DPI does ${player.name} use?`}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? `公开来源长期显示 ${player.dpi} DPI；eDPI 的变化通常来自游戏内灵敏度的调整，而不是 DPI 档位切换。`
                      : `Public sources have consistently listed ${player.dpi} DPI; changes in his eDPI usually come from in-game sensitivity adjustments, not DPI-stage switches.`}
                  </p>
                </div>
                <div>
                  <h4 className="text-base font-semibold text-white mb-1">{zh ? '复制这套设置能提高爆头率吗？' : 'Will copying these settings improve my aim?'}</h4>
                  <p className="text-sm text-gray-300 leading-relaxed">
                    {zh
                      ? `不能保证。把它当作测试起点：固定 DPI 与灵敏度，在相同条件下多次练习并对比结果，再决定是否保留。`
                      : 'No guarantee. Treat it as a test starting point: fix the DPI and sensitivity, run several sessions under the same conditions, compare results, then decide whether to keep them.'}
                  </p>
                </div>
              </div>
            </section>

            {/* Pro-settings hub: donk and m0NESY interlink so the cluster reads as one area */}
            <nav aria-label={zh ? '职业选手参数区' : 'Pro settings hub'} className="pt-2 border-t border-gray-700">
              <p className="text-xs font-semibold uppercase tracking-wide text-gray-400 mb-2">
                {zh ? '职业选手参数区' : 'Pro settings hub'}
              </p>
              <div className="flex flex-wrap gap-4 text-sm">
                {proPlayers
                  .filter((p) => (p.slug === 'donk' || p.slug === 'm0nesy') && p.slug !== player.slug)
                  .map((p) => (
                    <Link
                      key={p.slug}
                      href={`/pro/${p.slug}`}
                      onClick={() =>
                        trackEvent('pro_similar_player_click', {
                          from_player: player.slug,
                          to_player: p.slug,
                        })
                      }
                      className="text-blue-400 hover:underline"
                    >
                      {p.name} — {p.sensitivity} @ {p.dpi} DPI · {p.edpi} eDPI
                    </Link>
                  ))}
              </div>
            </nav>
          </div>
        </div>
      )}

      {/* Crosshair */}
      {player.settingsSource && <aside className="mb-4 rounded-lg border border-blue-800 bg-blue-950/30 p-4 text-sm text-gray-300">
        <a href={player.settingsSource.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">Settings source</a> · Checked {player.settingsSource.checkedAt}. {player.settingsSource.note}
      </aside>}
      <div className="bg-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🎯</span> {t('pro_crosshair')}
        </h2>
        <CrosshairCodeNotice code={player.crosshairCode} />
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 shrink-0 bg-gray-900 rounded-lg flex items-center justify-center overflow-hidden">
            <CrosshairCodePreview code={player.crosshairCode} size={76} background="transparent" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="bg-gray-900 rounded-lg p-4">
              <div className="flex items-center justify-between gap-2">
                <code className="text-green-400 text-sm break-all">{player.crosshairCode}</code>
                <CopyButton
                  text={player.crosshairCode}
                  trackingEvent="copy_crosshair"
                  trackingParams={{
                    source: 'pro_player_page',
                    player: player.slug,
                  }}
                />
              </div>
            </div>
            <p className="text-gray-400 text-sm mt-2">{crosshairDesc}</p>
          </div>
        </div>
        <Link
          href={`/tools/crosshair-generator?code=${encodeURIComponent(player.crosshairCode)}`}
          onClick={() =>
            trackEvent('pro_crosshair_edit_click', {
              player: player.slug,
              source: 'pro_player_page',
            })
          }
          className="text-blue-400 hover:underline text-sm"
        >
          Edit this crosshair in the generator →
        </Link>
        <div className="mt-3 flex flex-wrap gap-3 text-sm">
          <Link
            href="/crosshairs/pro"
            onClick={() =>
              trackEvent('pro_crosshair_library_click', {
                player: player.slug,
                destination: '/crosshairs/pro',
              })
            }
            className="text-green-400 hover:underline"
          >
            Compare all pro crosshair codes →
          </Link>
          <Link
            href="/crosshairs"
            onClick={() =>
              trackEvent('pro_crosshair_library_click', {
                player: player.slug,
                destination: '/crosshairs',
              })
            }
            className="text-blue-400 hover:underline"
          >
            Browse the full crosshair gallery →
          </Link>
        </div>
        <p className="text-gray-500 text-xs mt-3">
          {t('pro_crosshair_tip')}
        </p>
      </div>

      {/* Config / autoexec — generated from verified settings, serves "{player} config / cfg" searches */}
      <div className="bg-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>⚙️</span> {player.name} {t('pro_config')}
        </h2>
        <div className="bg-gray-900 rounded-lg p-4 mb-3 relative">
          <div className="absolute top-3 right-3">
            <CopyButton
              text={config}
              trackingEvent="copy_config"
              trackingParams={{ source: 'pro_player_page', player: player.slug }}
            />
          </div>
          <pre className="text-green-400 text-xs sm:text-sm whitespace-pre-wrap break-all leading-relaxed pr-12 font-mono">
            {config}
          </pre>
        </div>
        <p className="text-gray-500 text-xs">{t('pro_config_tip')}</p>
      </div>

      {/* Launch Options */}
      {player.launchOptions && (
        <div className="bg-gray-800 rounded-xl p-6 mb-8">
          <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
            <span>🚀</span> {player.name} {t('pro_launch_options')}
          </h2>
          <div className="bg-gray-900 rounded-lg p-4 flex items-center justify-between gap-3">
            <code className="text-green-400 text-sm break-all font-mono">{player.launchOptions}</code>
            <CopyButton
              text={player.launchOptions}
              trackingEvent="copy_launch_options"
              trackingParams={{ source: 'pro_player_page', player: player.slug }}
            />
          </div>
          <p className="text-gray-500 text-xs mt-3">
            Steam → right-click CS2 → Properties → Launch Options → paste.
          </p>
        </div>
      )}

      {/* Gaming Gear */}
      <div className="bg-gray-800 rounded-xl p-6 mb-8">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <span>🎮</span> {t('pro_gaming_gear')}
        </h2>
        <p className="text-sm text-gray-400 mb-4 leading-relaxed">
          Use this as a quick reference for {player.name}&apos;s reported setup. Each link opens Amazon search results for the gear name so you can compare current listings, prices, reviews, and availability before buying.
        </p>
        <div className="grid md:grid-cols-2 gap-4">
          <GearRow label={t('pro_mouse')} value={player.mouse} gearType="mouse" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.mouse} />
          <GearRow label={t('pro_mousepad')} value={player.mousepad} gearType="mousepad" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.mousepad} />
          <GearRow label={t('pro_keyboard')} value={player.keyboard} gearType="keyboard" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.keyboard} />
          <GearRow label={t('pro_monitor')} value={player.monitor} gearType="monitor" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.monitor} />
          <div className="md:col-span-2">
            <GearRow label={t('pro_headset')} value={player.headset} gearType="headset" playerSlug={player.slug} playerName={player.name} note={player.gearNotes?.headset} />
          </div>
        </div>
        <p className="text-xs text-gray-500 mt-4">
          Product links go to Amazon. As an Amazon Associate we may earn from qualifying purchases at no extra cost to you. Gear data can change, so verify the exact model and seller before checkout.
        </p>
      </div>

      {/* Player Analysis */}
      {player.analysis && (
        <div className="bg-gray-800 rounded-xl p-6 md:p-8 mb-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span>📖</span> About {player.name}&apos;s Setup
          </h2>
          <div className="space-y-6">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Playstyle</h3>
              <p className="text-gray-300 leading-relaxed">{player.analysis.playstyle}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Why These Settings</h3>
              <p className="text-gray-300 leading-relaxed">{player.analysis.settingsContext}</p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">Who Should Try This</h3>
              <p className="text-gray-300 leading-relaxed">{player.analysis.suitableFor}</p>
            </div>
            {player.analysis.careerHighlights && (
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Career Highlights</h3>
                <p className="text-gray-300 leading-relaxed">{player.analysis.careerHighlights}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Practice CTA — sensitivity-cluster players convert inside the cluster block instead */}
      {!(isDonk || isM0nesy) && <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 rounded-xl p-6 mb-8 border border-blue-500/30">
        <p className="text-xs font-semibold uppercase tracking-wide text-blue-300">
          Try the setup, then measure it
        </p>
        <h3 className="mt-2 text-xl font-bold">
          {t('pro_practice_with')} {player.name}{t('pro_settings_suffix')}
        </h3>
        <p className="mt-2 text-sm text-gray-300">
          Import {player.sensitivity} sensitivity at {player.dpi} DPI into this browser,
          then test it in a routine matched to {player.name}&apos;s {player.role.toLowerCase()} role.
        </p>
        <div className="mt-5 grid gap-3 md:grid-cols-2">
          <Link
            href={`/settings?sens=${player.sensitivity}&dpi=${player.dpi}&source=pro_${player.slug}`}
            onClick={() =>
              trackEvent('pro_setup_apply', {
                player: player.slug,
                sensitivity: player.sensitivity,
                dpi: player.dpi,
              })
            }
            className="rounded-lg bg-blue-600 px-5 py-3 text-center font-semibold transition-colors hover:bg-blue-500"
          >
            1. Import {player.name}&apos;s sensitivity
          </Link>
          <Link
            href={recommendedRoutine.href}
            onClick={() =>
              trackEvent('pro_training_click', {
                player: player.slug,
                player_role: player.role,
                routine: recommendedRoutine.href,
              })
            }
            className="rounded-lg bg-purple-600 px-5 py-3 text-center font-semibold transition-colors hover:bg-purple-500"
          >
            2. {recommendedRoutine.label}
          </Link>
        </div>
        <p className="mt-3 text-xs text-gray-400">{recommendedRoutine.reason}</p>
        <div className="mt-5 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
          <p className="text-sm font-semibold text-yellow-100">
            Want the plan after testing this setup?
          </p>
          <p className="mt-1 text-xs text-gray-300">
            AI Coach Pro turns your training data into unlimited coaching follow-ups, a focused
            7-day routine, and a weekly progress report.
          </p>
          <UpgradeLink
            href={isPro ? '/play/warmup' : '/upgrade'}
            source="pro_detail"
            trackingParams={{ player: player.slug, player_role: player.role }}
            onClick={() =>
              trackEvent('pro_beta_details_click', {
                source: 'pro_detail',
                player: player.slug,
                player_role: player.role,
              })
            }
            className="mt-3 inline-flex rounded-lg bg-yellow-500 px-4 py-2 text-sm font-bold text-gray-950 transition-colors hover:bg-yellow-400"
          >
            {isPro ? 'Start Pro-guided warm-up' : <CheckoutPausedLabel />}
          </UpgradeLink>
        </div>
      </div>}

      {/* FAQ — visible Q&A; matching FAQPage JSON-LD is emitted in the page route */}
      {faqs.length > 0 && (
        <div className="bg-gray-800 rounded-xl p-6 md:p-8 mb-8">
          <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
            <span>❓</span> {t('pro_faq')}
          </h2>
          <div className="space-y-5">
            {faqs.map((faq, i) => (
              <div key={i}>
                <h3 className="text-base font-semibold text-white mb-1.5">{faq.q}</h3>
                <p className="break-all text-gray-300 leading-relaxed text-sm">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Similar Players */}
      {similarPlayers.length > 0 && (
        <div>
          <h2 className="text-lg font-bold mb-4">{t('pro_similar_players')}</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {similarPlayers.map((p) => (
              <Link
                key={p.slug}
                href={`/pro/${p.slug}`}
                onClick={() =>
                  trackEvent('pro_similar_player_click', {
                    from_player: player.slug,
                    to_player: p.slug,
                  })
                }
                className="bg-gray-800 rounded-xl p-4 hover:bg-gray-700 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span>{countryToFlag(p.country)}</span>
                  <span className="font-bold text-white">{p.name}</span>
                </div>
                <div className="text-sm text-gray-400">{p.team}</div>
                <div className="text-sm text-gray-500 mt-1">eDPI: {p.edpi}</div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
