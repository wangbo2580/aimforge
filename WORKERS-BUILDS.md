# cs2practice production builds

Use Cloudflare Workers Builds with GitHub `wangbo2580/aimforge` and production branch `main`. Set the root to `/`. Use Node.js 24 and the committed npm lockfile. Only the production branch may update this Worker.

| Setting | Command |
| --- | --- |
| Build | `node workers-builds.mjs build` |
| Deploy | `node workers-builds.mjs deploy` |

Supply CS2_D1_DATABASE_ID, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the Cloudflare production build environment. Only use the existing public browser client key. Never use a service role key. The generated wrangler.ci.jsonc is ignored by Git.

The build performs a Wrangler dry run. Deployment requires the Workers Builds environment on main. Keep private runtime credentials in Cloudflare. A Git push may change production, so test the exact revision and verify the remote parent before pushing.

Confirm the check for `Workers Builds: cs2practice` matches the pushed SHA and the active deployment. Check https://www.cs2practice.com/ and the changed pages, features and sitemap. A queued suite with no check runs does not prove deployment. If the result is delayed, inspect the build and current version before retrying. Do not deploy a second copy from a workstation.
