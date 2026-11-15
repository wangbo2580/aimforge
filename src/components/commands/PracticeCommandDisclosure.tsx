export const PRACTICE_COMMAND_DISCLOSURE_EN =
  'These pages explain official CS2 sv_cheats commands for offline maps and private servers you control. This is not a cheat product and it does not work in Valve matchmaking. CS2 Practice does not sell cheats, accounts, boosting, or in-game items.';

export const PRACTICE_COMMAND_DISCLOSURE_ZH =
  '这些页面说明的是官方 CS2 sv_cheats 指令，只用于离线地图和你自己控制的私人服务器。这不是外挂产品，也不能用于 Valve 匹配。CS2 Practice 不出售外挂、账号、代练或游戏内物品。';

export default function PracticeCommandDisclosure({
  zh = false,
  className = '',
}: {
  zh?: boolean;
  className?: string;
}) {
  return (
    <p className={`rounded-xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm leading-6 text-amber-50 ${className}`}>
      {zh ? PRACTICE_COMMAND_DISCLOSURE_ZH : PRACTICE_COMMAND_DISCLOSURE_EN}
    </p>
  );
}
