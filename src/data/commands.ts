// CS2 commands & binds 教程数据
// 注意：每个 command 的完整 SEO 内容写在 src/app/commands/{slug}/page.tsx
// 这里只存元数据：用于 hub 卡片列表 + sitemap + related links

export interface CommandMeta {
  slug: string;
  title: string;
  description: string;
  category: 'bind' | 'console' | 'practice';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  primaryKeyword: string;
  searchVolume: number;
  publishedAt: string;
  updatedAt?: string;
}

export const commands: CommandMeta[] = [
  {
    slug: 'bind-say-message',
    title: 'How to Bind a Chat Message to a Key in CS2',
    description: 'Bind any chat message to any key. Plant calls, smoke reminders, end-of-match GG — one keystroke away. Copy-paste setup with autoexec instructions.',
    category: 'bind',
    difficulty: 'beginner',
    primaryKeyword: 'how to bind a keybind to a message cs2',
    searchVolume: 390,
    publishedAt: '2026-05-15',
  },
  {
    slug: 'jumpthrow-bind',
    title: 'CS2 Jumpthrow Bind: Consistent Smoke and Grenade Throws',
    description: 'Why old multi-action jumpthrow aliases are restricted, how to practice manual throws, and how to remove conflicting binds.',
    category: 'bind',
    difficulty: 'beginner',
    primaryKeyword: 'cs2 jumpthrow bind',
    searchVolume: 320,
    publishedAt: '2026-05-15',
  },
  {
    slug: 'plant-bomb-bind',
    title: 'CS2 Plant Bomb Bind: Copy-Paste Command',
    description: 'Understand the use-key bind, manual planting, conflicting inputs and restoring your own controls without multi-action scripts.',
    category: 'bind',
    difficulty: 'beginner',
    primaryKeyword: 'plant bomb bind on cs2',
    searchVolume: 2400,
    publishedAt: '2026-05-15',
    updatedAt: '2026-06-21',
  },
  {
    slug: 'scroll-wheel-jump-bind',
    title: 'CS2 Scroll Wheel Jump Bind (Bunny Hop Setup)',
    description: 'Bind jump to your mouse scroll wheel for bunny-hop strafe jumps and consistent jumpthrows in CS2. Up, down, or both — works on official matchmaking.',
    category: 'bind',
    difficulty: 'beginner',
    primaryKeyword: 'how to bind jump to scroll wheel cs2',
    searchVolume: 280,
    publishedAt: '2026-05-15',
  },
  {
    slug: 'fps-max-bind',
    title: 'CS2 fps_max Bind and Frame Limit Setup',
    description: 'How to use fps_max in CS2: cap to your monitor refresh, uncap for benchmarks, fps_max_menu for the main menu, and the bind that toggles them on a key.',
    category: 'console',
    difficulty: 'beginner',
    primaryKeyword: 'fps_max bind cs2',
    searchVolume: 390,
    publishedAt: '2026-05-18',
  },
  {
    slug: 'cheats-commands-list',
    title: 'CS2 sv_cheats 1 Commands List (Practice Server Reference)',
    description: 'Every useful sv_cheats 1 command in CS2: noclip, buddha, infinite ammo, show impacts, grenade trajectory, and the ones removed from Source 2 with replacements.',
    category: 'console',
    difficulty: 'intermediate',
    primaryKeyword: 'cs2 sv_cheats practice commands',
    searchVolume: 50,
    publishedAt: '2026-05-18',
  },
  {
    slug: 'noclip-bind',
    title: 'CS2 Noclip Bind: Fly Through Maps for Lineup Practice',
    description: 'Bind noclip to a key in CS2 for free-fly practice. Pair with grenade trajectory and rethrow commands to inspect lineup landing positions. Requires sv_cheats 1.',
    category: 'bind',
    difficulty: 'intermediate',
    primaryKeyword: 'cs2 noclip bind',
    searchVolume: 210,
    publishedAt: '2026-05-18',
  },
  {
    slug: 'bhop-console',
    title: 'CS2 Bhop Console Commands: Full Bunny Hop Setup',
    description: 'Console commands for bunny-hopping in CS2: sv_enablebunnyhopping, sv_staminajumpcost, sv_airaccelerate. Matchmaking-default preset and unrestricted-speed preset.',
    category: 'console',
    difficulty: 'intermediate',
    primaryKeyword: 'cs2 bhop commands',
    searchVolume: 1000,
    publishedAt: '2026-05-18',
  },
  {
    slug: 'esp-command-practice',
    title: 'CS2 sv_cheats Visibility Overlay for Private Servers',
    description: 'Official sv_cheats commands that draw a debug player skeleton on an offline map or private server. ent_skeleton, the r_aoproxy_show toggle, and why r_drawothermodels 2 was removed in Source 2.',
    category: 'console',
    difficulty: 'advanced',
    primaryKeyword: 'cs2 ent_skeleton practice command',
    searchVolume: 720,
    publishedAt: '2026-05-18',
  },
];

export function getCommandBySlug(slug: string): CommandMeta | undefined {
  return commands.find(c => c.slug === slug);
}

export function getAllCommandSlugs(): string[] {
  return commands.map(c => c.slug);
}

export function getRelatedCommands(slug: string, limit = 3): CommandMeta[] {
  return commands.filter(c => c.slug !== slug).slice(0, limit);
}
