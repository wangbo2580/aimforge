'use client';
import { useCallback, useState, useMemo } from 'react';
import { useI18n } from '@/lib/i18n';
import { useEntitlements } from '@/lib/entitlements/context';
import { validSettings, type Task } from '@/lib/aim-check';
import {
  pairs,
  dayIndex,
  nextStage,
  phase,
  readCycle,
  priority,
  sufficient,
  verdict,
  type Cycle,
  type Run,
  type Role,
} from '@/lib/adaptive-practice';
import AimCheckField from './AimCheckField';
import { trackEvent } from '@/lib/analytics';

const key = 'cs2:role-practice:1';
const primary =
  'rounded-lg bg-blue-600 px-5 py-3 font-bold hover:bg-blue-500 disabled:opacity-50';
const subtle = 'text-sm text-sky-200 underline underline-offset-4';
const field =
  'mt-1 w-full rounded-lg border border-slate-600 bg-slate-950 px-3 py-2 text-white';
const screenId = () => [innerWidth, innerHeight, devicePixelRatio].join('/');
const today = () => Math.floor(Date.now() / 86400000);
export default function AdaptiveAim() {
  const zh = useI18n().locale === 'zh';
  const t = useCallback((a: string, b: string) => (zh ? b : a), [zh]);
  const { isPro, loaded, signedIn } = useEntitlements();
  const pro = loaded && isPro && signedIn;
  const [role, setRole] = useState<Role>('rifle');
  const [dpi, setDpi] = useState('800'),
    [sens, setSens] = useState('1.2');
  const [c, setCycle] = useState<Cycle | null>(null);
  const [now, setNow] = useState(0);
  const [notice, setNotice] = useState('');
  const [saved, setSaved] = useState(false);
  const [small, setSmall] = useState<Run | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [erase, setErase] = useState(false);
  const steps = {
    base: t('Baseline', '原始测量'),
    practice: t('Focus', '专项'),
    retest: t('Original retest', '原条件复测'),
    done: t('Cycle review', '周期复盘'),
  };
  const tasks: Record<Task, string> = {
    micro: t('Small correction', '短距微调'),
    precision: t('First click', '首击定位'),
    wide: t('Wide stop', '远甩停点'),
    timing: t('Wait and click', '等待出靶'),
    switch: t('Target switch', '连续切靶'),
    tracking: t('Tracking recovery', '跟枪恢复'),
  };
  const names = {
    rifle: t('Rifle entry', '步枪入点'),
    awp: t('AWP flick', 'AWP 甩枪'),
    transfer: t('Transfer', '转移跟枪'),
  };
  const cues = {
    micro: t(
      'Use a short movement. Stop inside the small circle before clicking.',
      '短移到小圆靶内，停稳再点。',
    ),
    precision: t(
      'Click once per circle. Your cross resets after every shot.',
      '每靶单击一次。每枪后准星回中。',
    ),
    wide: t(
      'Brake before the far circle. Click only after settling.',
      '远甩接近圆靶前减速，停稳再点。',
    ),
    timing: t(
      'Wait for the circle to appear. Click once after it appears.',
      '等圆靶出现后再点击一次。',
    ),
    switch: t(
      'Move from the last endpoint to the next circle. Click once.',
      '从上一枪落点移到下一靶，单击一次。',
    ),
    tracking: t(
      'Follow the circle without clicking. After a loss, rejoin the path.',
      '无需点击。跟住圆靶，跟丢后重新贴回。',
    ),
  };
  const step = c ? phase(c, now) : 'base';
  const next = useMemo(
    () => (c && step !== 'done' ? nextStage(c, now) : null),
    [c, step, now],
  );
  const storageError = t(
    'Storage unavailable. Continue in this tab. No new save confirmed.',
    '存储不可用，可在本页继续，未确认新的保存。',
  );
  function open(cycle: Cycle, resume = false) {
    setNow(Date.now());
    setCycle(cycle);
    setRole(cycle.role);
    setSens(String(cycle.sens));
    setDpi(String(cycle.dpi));
    setSmall(null);
    setNotice('');
    setConfirm(false);
    setSaved(resume);
    setErase(false);
  }
  function begin() {
    if (!validSettings(+dpi, +sens)) return;
    open({
      version: 1,
      role,
      dpi: +dpi,
      sens: +sens,
      screen: screenId(),
      start: Date.now(),
      base: [],
      practice: [],
      retest: [],
    });
  }
  function save() {
    if (!c || !pro || c.base.length !== 2) return;
    try {
      if (!confirm && localStorage.getItem(key)) {
        setConfirm(true);
        return;
      }
      localStorage.setItem(key, JSON.stringify(c));
      setConfirm(false);
      setSaved(true);
      setNotice('');
    } catch {
      setNotice(storageError);
    }
  }
  function resume() {
    if (!pro) return;
    try {
      const cycle = readCycle(localStorage.getItem(key) || '', Date.now());
      if (!cycle) {
        setNotice(
          t(
            'No usable save on this browser. Start a new baseline.',
            '此浏览器没有可用存档，请新建基线。',
          ),
        );
        return;
      }
      open(cycle, true);
    } catch {
      setNotice(storageError);
    }
  }
  function clear() {
    try {
      localStorage.removeItem(key);
      setSaved(false);
      setConfirm(false);
      setErase(false);
      setNotice(t('Local save deleted.', '已删除本机存档。'));
    } catch {
      setNotice(storageError);
    }
  }
  function ready() {
    if (!c) return false;
    if (today() !== Math.floor(now / 86400000)) {
      setNow(Date.now());
      setNotice(
        t(
          'Date changed. Check the new round and start again.',
          '日期已变化，请核对当前任务再开始。',
        ),
      );
      return false;
    }
    if (c.screen !== screenId()) {
      setNotice(
        t('Restore viewport and pixel ratio: ', '请恢复窗口宽高和像素比 ') +
          c.screen,
      );
      return false;
    }
    setNotice('');
    trackEvent('adaptive_round_start', { mode: step, task: next?.task });
    return true;
  }
  const complete = useCallback(
    (r: Run) => {
      if (!c || step === 'done') return;
      if (!sufficient(r)) {
        setSmall(r);
        return;
      }
      const updated = { ...c, [step]: [...c[step], r] };
      if (step === 'base' && updated.base.length === 2)
        updated.start = Date.now();
      setSmall(null);
      setNotice('');
      setNow(Date.now());
      setCycle(updated);
      setSaved(false);
      setConfirm(false);
      trackEvent('adaptive_round_complete', { mode: step, task: r.task });
    },
    [c, step],
  );
  function line(r: Run) {
    const m = r.recovery;
    return (
      <div className="rounded-lg bg-slate-950 p-3 text-sm text-slate-300">
        <strong className="text-white">
          {tasks[r.task]} · {r.accuracy.toFixed(1)}%
        </strong>
        {m ? (
          <p>
            {t('Losses', '跟丢')} {m.losses} · {t('Returns', '重捕')}{' '}
            {m.returns} ·{' '}
            {m.meanMs === null
              ? t('No measured return', '无有效恢复时间')
              : t('Mean recovery ', '平均恢复 ') + m.meanMs + ' ms'}
          </p>
        ) : (
          <p>
            {r.hits}/{r.attempts} · {r.time} ms · {r.pace.toFixed(0)}{' '}
            {t('hits/min', '命中/分钟')}
          </p>
        )}
      </div>
    );
  }
  const summary = {
    higher: t('Higher this time', '本次较高'),
    lower: t('Lower this time', '本次较低'),
    mixed: t('Speed and accuracy conflict', '速度与精度冲突'),
    close: t('No clear change', '无明显变化'),
    insufficient: t('Not comparable', '不可比'),
  };
  return (
    <section className="my-6 space-y-4 rounded-2xl border border-slate-700 bg-slate-900 p-4 sm:p-6">
      {!c ? (
        <>
          <h2 className="text-xl font-bold">
            {t('Choose a role · 2 × 20 seconds', '选择角色 · 两段各 20 秒')}
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {(Object.keys(pairs) as Role[]).map((r) => (
              <button
                key={r}
                aria-pressed={r === role}
                onClick={() => setRole(r)}
                className={
                  'rounded-xl border p-4 text-left ' +
                  (r === role
                    ? 'border-sky-400 bg-sky-950'
                    : 'border-slate-600 hover:border-sky-300')
                }
              >
                <b>{names[r]}</b>
                <span className="mt-1 block text-sm text-slate-300">
                  {pairs[r].map((x) => tasks[x]).join(' + ')}
                </span>
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <label>
              Mouse DPI
              <input
                className={field}
                type="number"
                value={dpi}
                onChange={(e) => setDpi(e.target.value)}
              />
            </label>
            <label>
              {t('CS2 sensitivity', 'CS2 灵敏度')}
              <input
                className={field}
                step="any"
                type="number"
                value={sens}
                onChange={(e) => setSens(e.target.value)}
              />
            </label>
          </div>
          <p className="text-sm text-slate-300">
            {validSettings(+dpi, +sens)
              ? t(
                  'Desktop mouse required. Match your physical DPI. Your settings stay unchanged.',
                  '需要桌面鼠标，请核对实际 DPI。不会修改你的设置。',
                )
              : t(
                  'Use 100–32000 whole DPI and sensitivity 0.05–20.',
                  'DPI 需为 100–32000 的整数，灵敏度为 0.05–20。',
                )}
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <button
              className={primary}
              onClick={begin}
              disabled={!validSettings(+dpi, +sens)}
            >
              {t('Set up free baseline', '准备免费测量')}
            </button>
            {pro && (
              <button className={subtle} onClick={resume}>
                {t('Resume saved cycle', '继续本机周期')}
              </button>
            )}
          </div>
        </>
      ) : (
        <>
          <div className="flex flex-wrap justify-between gap-2 text-sm text-blue-200">
            <b>
              {names[c.role]} · {t('Day', '天')} {dayIndex(c, now)} UTC ·{' '}
              {steps[step]}
            </b>
            <span>
              {c.dpi} DPI × {c.sens} · {c.screen}
            </span>
          </div>
          {c.base.length === 2 && (
            <>
              <div className="grid gap-2 sm:grid-cols-2">
                {c.base.map((r, i) => (
                  <div key={r.task} className="space-y-2">
                    <p className="text-xs text-slate-400">{steps.base}</p>
                    {line(r)}
                    {c.retest[i] && (
                      <>
                        <p>
                          {steps.retest} · {summary[verdict(r, c.retest[i])]}
                        </p>
                        {line(c.retest[i])}
                      </>
                    )}
                  </div>
                ))}
              </div>
              {step === 'practice' && (
                <p className="text-sm text-sky-200">
                  {t(
                    'Priority by latest margin against practice goals (75% clicks, 55% tracking): ',
                    '按最近一次相对练习目标的差值排序（点击 75%，跟枪 55%）：',
                  )}
                  {tasks[priority(c).task]} · {t('Practice runs', '已练')}{' '}
                  {c.practice.length}
                </p>
              )}
            </>
          )}
          {c.base.length === 1 && line(c.base[0])}
          {c.practice.length > 0 && (
            <div>
              <p className="text-xs text-slate-400">
                {t('Last practice', '上次专项')}
              </p>
              {line(c.practice[c.practice.length - 1])}
            </div>
          )}
          {small && (
            <p role="alert" className="text-orange-200">
              {t(
                'Too few samples. Retry with at least ten clicks or 19 seconds tracked.',
                '样本不足。至少点击十次或采集 19 秒跟枪时间，请重做。',
              )}
            </p>
          )}
          {next ? (
            <>
              <h2 className="text-lg font-bold">
                {tasks[next.task]} ·{' '}
                {c[step === 'done' ? 'retest' : step].length + 1}
              </h2>
              <p>{cues[next.task]}</p>
              <AimCheckField
                adaptive
                key={
                  step +
                  c.base.length +
                  '-' +
                  c.practice.length +
                  '-' +
                  c.retest.length
                }
                stage={next}
                zh={zh}
                done={complete}
                canStart={ready}
                label={
                  step === 'practice'
                    ? t('Train focus', '复练弱项')
                    : step === 'retest'
                      ? t('Retest', '原难度复测')
                      : undefined
                }
              />
            </>
          ) : (
            <>
              <p>
                {t(
                  'Review both skills separately. A single pair cannot prove improvement. Choose the next role or repeat this one.',
                  '请分项复盘，一次对照不能证明进步。下一轮可换角色或保持原角色。',
                )}
              </p>
              <button className={primary} onClick={begin}>
                {t('Start next cycle', '开始下个周期')}
              </button>
            </>
          )}
          {pro && c.base.length === 2 && (
            <div className="space-y-2 border-t border-slate-700 pt-3">
              <p className="text-sm">
                {t(
                  'Save settings and results on this browser only. Shared devices can expose them. Save again after each session.',
                  '仅在此浏览器保存参数和结果，共用设备可能暴露记录。每次训练后请重新保存。',
                )}
              </p>
              <button className={primary} onClick={save} disabled={saved}>
                {saved
                  ? t('Saved here', '已保存')
                  : confirm
                    ? t(
                        'Confirm replacing one local save',
                        '确认替换本机唯一存档',
                      )
                    : t('Save this cycle', '保存本周期')}
              </button>
            </div>
          )}
          <button
            className={subtle}
            onClick={() => {
              setCycle(null);
              setNotice('');
              setErase(false);
            }}
          >
            {t('Exit and clear this session', '退出并清空本轮')}
          </button>
        </>
      )}
      <p className="text-xs text-slate-400">
        {t(
          'Free in this tab. Pro can save locally and resume on day two, then retest on day seven or later.',
          '当前页面内免费练习。Pro 可保存到本机，次日续练，第七天起复测。',
        )}
      </p>
      <button
        className={subtle}
        onClick={() => (erase ? clear() : setErase(true))}
      >
        {erase
          ? t('Confirm deletion', '确认删除')
          : t('Delete browser save', '删除本机存档')}
      </button>
      {notice && (
        <p role="status" className="text-amber-200">
          {notice}
        </p>
      )}
    </section>
  );
}
