import Link from 'next/link';

export default function CrosshairSelectionGuide({zh}:{zh:boolean}) {
  const text=(en:string,cn:string)=>zh?cn:en;
  return <section className="space-y-4 rounded-xl border border-gray-700 p-5">
    <h2 className="text-xl font-bold text-white">{text('Choose the shape, then check the trade-off','先选造型，再核对取舍')}</h2>
    <ul className="list-disc space-y-2 pl-5"><li>{text('Long arms or thick outlines are visually prominent, but cover more of the scene. Check whether they hide the target you need to see.','长线或粗轮廓更醒目，但遮挡也更多，需要检查是否挡住目标。')}</li><li>{text('A tiny plus or open center covers less space; check both bright and dark surfaces before deciding it is readable.','小十字或开放中心遮挡较少，但需要在明暗背景分别检查可见性。')}</li><li>{text('A T shape removes the upper arm. It is a visual preference, not a different hitbox or an aim advantage.','T 形去掉上半线，是视觉偏好，不改变判定区域，也不代表瞄准优势。')}</li></ul>
    <h3 className="font-semibold text-white">{text('Why these codes still start with CSGO','为什么代码仍以 CSGO 开头')}</h3>
    <p>{text('The September 2026 update changed crosshair units and code versions. Historical V1 presets are not current V4 exports. Use the current editor for new codes; keep your original backup when recovering an old setup.', '2026 年 9 月更新改变了准星单位与分享码版本。历史 V1 预设不是当前 V4 导出；新代码请使用新版编辑器，恢复旧设置时保留原始备份。')} <Link href="/tools/crosshair-generator#current-crosshair" className="text-blue-400 underline">{text('Open V4 editor and legacy inspector', '打开 V4 编辑器与旧码检查器')}</Link></p>
    <p>{text('That is the share-code format label; it does not name the player or certify a current game import. Our implementation is checked against an independently published encoder example as well as local round trips.','这是分享码格式标记，不是选手身份，也不保证当前游戏导入成功。本站实现除本地回环测试外，还核对独立公开编码器的样例。')} <a className="text-blue-400 underline" href="https://github.com/akiver/csgo-sharecode#crosshair">{text('Encoder reference','编码参考')}</a></p>
    <p>{text('If a code fails, compare the full string, try your saved backup and record the exact import message. Do not change unrelated launch options or install a plugin to force it.','导入失败时核对完整字符串，测试自己的备份码，并记录原始报错。不要修改无关启动参数或安装插件强行导入。')}</p>
    <p className="text-sm text-gray-400">{text('Our browser trainer uses its own crosshair settings; importing a game code does not automatically apply it to browser drills. Test these presets in CS2. Use the browser trainer separately for repeatable pointer-control practice.','浏览器训练器使用自己的准星设置，导入游戏码不会自动应用到浏览器练习。请在 CS2 中测试这些预设；浏览器训练用于独立、可重复的鼠标控制练习。')}</p>
    <Link href="/play/flicking" className="inline-flex text-blue-400 underline">{text('Separate task: free flick-control baseline','另一个任务：免费甩枪控制基线训练')}</Link>
  </section>;
}
