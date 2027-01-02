import type { MetadataRoute } from 'next';
import { getAllPlayerSlugs } from '@/data/pro-players';
import { getAllGuideSlugs } from '@/data/guides';
import { getAllCommandSlugs } from '@/data/commands';
import { mapRoutes, MAP_REVIEW_DATE } from '@/data/map-practice';

const BASE_URL = 'https://www.cs2practice.com';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  // 静态路由
  const staticRoutes: MetadataRoute.Sitemap = [
    {url: BASE_URL+'/guides/warmup-duration',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/warmup-readiness',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/incomplete-warmup',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/micro-vs-wide-flicks',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/play/tracking-recovery',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/mouse-lock-fix',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/retest-after-warmup',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/speed-accuracy-tradeoff',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/first-shot-sample-size',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: BASE_URL+'/guides/first-vs-final-hit',lastModified,changeFrequency:'monthly',priority:0.7},
    {url: `${BASE_URL}/play/counter-strafe`,lastModified,changeFrequency:'monthly',priority:0.75},
    {url: `${BASE_URL}/play/spray-control`,lastModified,changeFrequency:'monthly',priority:0.75},
    {url: `${BASE_URL}/maps/utility`,lastModified,changeFrequency:'monthly',priority:0.75},
    {url: `${BASE_URL}/tools/cm360`,lastModified,changeFrequency:'monthly',priority:0.8},
    {url: `${BASE_URL}/tools/pro-settings-compare`,lastModified,changeFrequency:'monthly',priority:0.8},
    { url: `${BASE_URL}/tools/sensitivity-finder`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/play/aim-assessment`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/guides/sensitivity-blind-test`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/guides/measurement-method`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/guides/diagnostic-example`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/`, lastModified, changeFrequency: 'weekly', priority: 1.0 },
    { url: `${BASE_URL}/play`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/play/warmup`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/play/quick-warmup`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/play/routines/rifle-entry`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/play/routines/awp-flick`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/play/routines/spray-transfer`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/play/gridshot`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/play/tracking`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/play/adaptive-aim-training`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/read-flick-path`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/flick-overshoot`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/play/first-shot-accuracy`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/play/flicking`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/pro`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/crosshairs`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${BASE_URL}/crosshairs/dot`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/crosshairs/pro`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/crosshairs/funny`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/commands`, lastModified, changeFrequency: 'weekly', priority: 0.85 },
    { url: `${BASE_URL}/commands/config-troubleshooter`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/tools/aim-trainer-cs2`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/tools/sensitivity-converter`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools/crosshair-generator`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools/keyboard-polling-rate-test`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/tools/edpi-calculator`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/tools/mouse-dpi-test`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${BASE_URL}/tools/viewmodel-generator`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools/mouse-polling-rate-test`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/tools/mouse-double-click-test`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${BASE_URL}/guides`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/cs2-aim-training`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/cs2-retakes`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/bhop-command-cs2`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/guides/cs2-dot-crosshair-code`, lastModified, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${BASE_URL}/upgrade`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${BASE_URL}/about`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/contact`, lastModified, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${BASE_URL}/terms`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/privacy`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/refund`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${BASE_URL}/cookies`, lastModified, changeFrequency: 'yearly', priority: 0.3 },
  ];

  // Pro Player 动态路由
  const proPlayerRoutes: MetadataRoute.Sitemap = getAllPlayerSlugs().map(slug => ({
    url: `${BASE_URL}/pro/${slug}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  // Guides 动态路由
  const guideRoutes: MetadataRoute.Sitemap = getAllGuideSlugs().map(slug => ({
    url: `${BASE_URL}/guides/${slug}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }));

  // Commands 动态路由
  const commandRoutes: MetadataRoute.Sitemap = getAllCommandSlugs().map(slug => ({
    url: `${BASE_URL}/commands/${slug}`,
    lastModified,
    changeFrequency: 'monthly' as const,
    priority: 0.8,
  }));

  const mapPages: MetadataRoute.Sitemap = mapRoutes.map(path => ({url:`${BASE_URL}${path}`,lastModified:new Date(MAP_REVIEW_DATE),changeFrequency:'monthly',priority:0.75}));
  const entries = [...staticRoutes, ...proPlayerRoutes, ...guideRoutes, ...commandRoutes, ...mapPages];
  return Array.from(new Map(entries.map(entry => [entry.url, entry])).values());
}
