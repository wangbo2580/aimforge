import Link from 'next/link';
import CopyButton from '@/components/ui/CopyButton';

export default function ConfigValidationGuide({zh}:{zh:boolean}) {
  const text=(en:string,cn:string)=>zh?cn:en;
  return <section className="space-y-4 rounded-xl border border-gray-700 p-5">
    <h2 className="text-xl font-bold text-white">{text('Separate file loading from a broken command','先区分文件未加载，还是某条指令失败')}</h2>
    <p>{text('Work on a new diagnostic file, not your original autoexec. Open CS2’s installed files through Steam and inspect game/csgo/cfg. Show filename extensions; save a plain-text file named cs2practice-check.cfg with only this line:','使用新的排错文件，不修改原 autoexec。通过 Steam 打开 CS2 安装目录并检查 game/csgo/cfg，显示扩展名，用纯文本保存 cs2practice-check.cfg，内容仅为：')}</p>
    <pre className="overflow-x-auto rounded bg-gray-950 p-3"><code>{'echo "CS2P_CONFIG_READ_OK"'}</code></pre>
    <CopyButton text={'echo "CS2P_CONFIG_READ_OK"'} trackingEvent="copy_command" trackingParams={{source:'config_troubleshooter',command:'diagnostic_echo'}}/>
    <p>{text('In your own private practice session, run the following separately. It requests the diagnostic file; it does not load our full practice configuration.','在自己的私人练习中单独执行下面这行。它只请求排错文件，不加载完整训练配置。')}</p>
    <pre className="overflow-x-auto rounded bg-gray-950 p-3"><code>exec cs2practice-check</code></pre>
    <ul className="list-disc space-y-2 pl-5">
      <li>{text('Marker appears: the file was read. This does not prove that every command in another cfg is supported or permitted. Isolate one failing command in a copy and keep its exact error.','标记出现：文件已读取，但不能证明另一份 cfg 中所有指令都支持或有权限。用副本逐条隔离失败指令，保留原始错误。')}</li>
      <li>{text('Unable to read file: recheck the real extension, installed-game folder and exact filename before changing permissions. Do not disable security tools or run unknown scripts.','无法读取文件：先核对真实扩展名、游戏安装目录及文件名，再判断权限问题。不要关闭安全工具或执行未知脚本。')}</li>
      <li>{text('Manual exec works but startup does not: record the startup settings and execution order. Back up before changing a launch option; avoid adding another full autoexec as a blanket fix.','手动 exec 成功但启动时不成功：记录启动设置与加载顺序，修改启动参数前备份，不用再塞入整份 autoexec 作为通用修复。')}</li>
    </ul>
    <p className="text-sm text-gray-400">{text('Source context: an author-published CS2 practice cfg uses echo markers to identify file loading. Our diagnostic text is independently written and changes no key bindings or gameplay settings. Check the marker in your own private session before diagnosing other commands.','来源背景：作者公开的 CS2 训练 cfg 使用 echo 标记确认加载。本排错文本独立编写，不改变按键或游戏设置。先在自己的私人练习环境检查标记，再排查其他指令。')} <a href="https://gist.github.com/boye-s/8330a32b46cedcf26db5befb8860a311" className="text-blue-400 underline">{text('Published cfg reference','公开 cfg 参考')}</a></p>
    <Link href="/commands#complete-practice-config" className="inline-flex text-blue-400 underline">{text('File loading works? Build your private-practice config','确认能加载后，生成私人训练配置')}</Link>
  </section>;
}
