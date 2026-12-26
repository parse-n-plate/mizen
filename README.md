# Mizen

One place for every recipe you find online. Clean ingredients, clear steps.

Mizen is a free recipe app from [Negi Studio](https://negi.studio/). Use it at [mizen.recipes](https://www.mizen.recipes/) with no account: recipes are saved in your browser. The code is public, so you can also run your own copy for personal, noncommercial use. See [License](#license).

## Host your own copy

You need:

- Node.js 20.9 or later
- A [Groq](https://console.groq.com) API key
- Optional: a [Supabase](https://supabase.com) project (the free plan works) for sign-in and recipes that sync across devices

By default, Mizen runs without accounts. Anyone who opens your copy can use it, and recipes, favorites, and prep progress are saved in their browser. Recipe imports have a daily limit per browser and per network (see the table below). That's all you need for a Groq-only setup: skip to [step 2](#2-add-environment-variables) and leave out the Supabase variables.

### 1. Set up the database (optional)

Do this if you want sign-in with Supabase, or if you want import limits shared across servers.

In your Supabase project, open **SQL Editor**, paste in [`supabase/self-host-schema.sql`](supabase/self-host-schema.sql), and run it.

Then open **Authentication → URL Configuration**. Set **Site URL** to where you'll host Mizen (for example `https://recipes.example.com`) and add these redirect URLs:

```
https://recipes.example.com/auth/callback
https://recipes.example.com/auth/confirm
```

Add `http://localhost:3000/auth/callback` and `http://localhost:3000/auth/confirm` too if you'll run it on your computer.

### 2. Add environment variables

Create a `.env.local` file in the project folder:

```bash
GROQ_API_KEY=your-groq-key

# Optional: sign-in and syncing across devices
NEXT_PUBLIC_MIZEN_ACCOUNTS=true
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
```

| Variable                                           | Required | What it's for                                                                                                              |
| -------------------------------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------- |
| `GROQ_API_KEY`                                     | Yes      | Reads recipes from pages that don't include recipe data, and groups ingredients and titles steps                           |
| `GROQ_TEXT_MODEL`                                  | No       | Groq model for reading recipe text. Defaults to `openai/gpt-oss-120b`                                                      |
| `MIZEN_IMPORTS_PER_BROWSER_PER_DAY`                | No       | Recipe imports each browser can make per day. Defaults to 10 without accounts and no limit with accounts. `0` turns it off |
| `MIZEN_IMPORTS_PER_NETWORK_PER_DAY`                | No       | Recipe imports per network address per day. Defaults to 30 without accounts and no limit with accounts. `0` turns it off   |
| `NEXT_PUBLIC_MIZEN_ACCOUNTS`                       | No       | Set to `true` to require sign-in and save recipes to Supabase instead of the browser. Needs the two Supabase keys below    |
| `NEXT_PUBLIC_SUPABASE_URL`                         | No       | Your Supabase project URL (**Project Settings → API**)                                                                     |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY`                    | No       | Your Supabase anon key (same page)                                                                                         |
| `SUPABASE_SERVICE_ROLE_KEY`                        | No       | Shares import limits across servers. With accounts, also checks sign-in emails against your user list. Keep it secret.     |
| `ALLOWED_HOSTS`                                    | No       | Comma-separated hostnames to trust in `x-forwarded-host` when Mizen runs behind a proxy                                    |
| `NOTION_FEEDBACK_API_KEY`, `NOTION_FEEDBACK_DB_ID` | No       | Sends in-app feedback to a Notion database                                                                                 |

### 3. Run it

```bash
npm install
npm run build
npm start
```

Or deploy to [Vercel](https://vercel.com/new) and add the same environment variables there.

### 4. Add people (accounts only)

With accounts turned on, Mizen doesn't accept new signups, so only people you add can sign in. In Supabase, open **Authentication → Users → Add user** and add their email. They can then sign in from the homepage with an email code.

To let people sign in with Google too, turn on the Google provider under **Authentication → Sign In / Providers**. They still need to be added as a user first.

## Use your recipes with an AI agent

Mizen includes an MCP server that lets an AI agent such as Claude Code find, read, add, and edit your recipes. It works on the same library the app shows. It runs on your own computer, or agents can reach it through the address of your hosted Mizen with an access token. See [docs/mcp.md](docs/mcp.md) to set it up, move recipes from another Mizen, and back up your library.

## Development

```bash
npm run dev        # http://localhost:3000
npm run test:run
npm run lint
npm run typecheck
```

## License

Mizen is licensed under the [PolyForm Noncommercial License 1.0.0](LICENSE.md). You can use, change, and share it for personal or other noncommercial purposes. You can't use it to make money, including charging for a hosted copy, running ads on it, or using it in a business.
