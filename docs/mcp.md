# Use your recipes with an AI agent

Mizen includes an MCP server. It lets an AI agent such as Claude Code find, read, add, and edit the recipes in your library. The agent works on the same recipes the Mizen app shows, so a change made in one place appears in the other. It runs on your own computer against your own database and does not need the hosted Mizen service. You can also turn on [remote access](#reach-your-library-from-other-devices), so an agent can reach your library through the address of your Mizen.

## What you need

- A working copy of Mizen that you host yourself. See [Host your own copy](../README.md#host-your-own-copy).
- Accounts turned on in that copy (`NEXT_PUBLIC_MIZEN_ACCOUNTS=true` with your Supabase keys). Without accounts, Mizen keeps recipes in the browser, where an agent cannot reach them.
- Node.js 20.12 or later. This is a little newer than the app itself needs.
- `npm install` run once in the Mizen folder.

## Set up

### 1. Update the database

If you set up your database with the current [`supabase/self-host-schema.sql`](../supabase/self-host-schema.sql), you already have everything. Skip to step 2.

If you set up your database before the MCP server existed, open **SQL Editor** in your Supabase project, paste in [`supabase/migrations/20261214101500_add_recipe_revision.sql`](../supabase/migrations/20261214101500_add_recipe_revision.sql), and run it once. It is safe to run on a database that holds recipes.

This adds a revision to every recipe. The revision is a number that goes up by one each time the recipe's content changes, in the app or through an agent. The server uses it to refuse an edit that was based on an out-of-date copy of the recipe.

### 2. Add settings

Add these to the `.env.local` file in the Mizen folder, next to the settings the app already uses:

```bash
MIZEN_DATABASE_URL=postgresql://postgres.your-project:your-password@aws-0-us-east-1.pooler.supabase.com:5432/postgres
```

| Variable                 | Required  | What it's for                                                                                                                                                                                                   |
| ------------------------ | --------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `MIZEN_DATABASE_URL`     | Yes       | The Postgres connection string for your Supabase database. In Supabase, click **Connect** and copy the **Session pooler** string. It contains your database password. Keep it secret.                           |
| `MIZEN_MCP_USER_EMAIL`   | Sometimes | The email of the account whose library the server uses. Needed only when your database has more than one account. With one account, the server uses that account.                                               |
| `MIZEN_APP_URL`          | No        | The address of your Mizen, for example `https://recipes.example.com`. With it set, the server gives the agent a link that opens each recipe in the app.                                                         |
| `MIZEN_DATABASE_CA_CERT` | No        | The path to the database certificate file you download from Supabase (**Project Settings → Database → SSL Configuration**). With it set, the server checks that it is talking to your real database. See below. |

Use the Session pooler string. The direct connection string only works on networks that support IPv6, and many home networks do not.

If your database password contains characters such as `@`, `/`, `#`, or `?`, replace them with their percent codes in the connection string. For example, `@` becomes `%40`.

How the connection is protected:

- With `MIZEN_DATABASE_CA_CERT` set, the connection is encrypted and the server confirms the database's identity with that certificate. If the check fails, it does not connect.
- Without it, the connection to Supabase is still encrypted, but the server does not confirm the database's identity.
- A database on your own computer (`localhost`) is reached without encryption unless you set the certificate.
- `sslmode=disable` in the connection string turns encryption off. Use it only for a database on your own network that does not support encryption.
- `sslmode=verify-ca` or `sslmode=verify-full` without the certificate stops the server from starting, because it cannot do the check you asked for. Set `MIZEN_DATABASE_CA_CERT` or remove `sslmode`.
- Other `ssl` options in the connection string are ignored.

The server reads `.env.local` from the Mizen folder no matter where the agent starts it. If the agent's own configuration sets one of these variables, that value is used instead.

### 3. Connect an agent

Replace `/path/to/mizen` with the full path to your Mizen folder.

For Claude Code, run:

```bash
claude mcp add mizen -- npm --silent --prefix /path/to/mizen run mcp
```

Or add this to a `.mcp.json` file. Other agents that support MCP use the same command and arguments in their own configuration:

```json
{
  "mcpServers": {
    "mizen": {
      "command": "npm",
      "args": ["--silent", "--prefix", "/path/to/mizen", "run", "mcp"]
    }
  }
}
```

Keep `--silent`. The server talks to the agent over standard output, and without `--silent` npm prints extra lines there that break the connection.

To check the tools without an agent, open them in MCP Inspector:

```bash
npx @modelcontextprotocol/inspector npm --silent --prefix /path/to/mizen run mcp
```

## Reach your library from other devices

Remote access lets an agent connect to your library through the address of your hosted Mizen, with no Mizen folder on that device. It is off until you set an access token.

### 1. Add settings where Mizen is hosted

Add these to the environment of your hosted Mizen (for example in Vercel, under **Settings → Environment Variables**), then redeploy:

| Variable               | Required  | What it's for                                                                                    |
| ---------------------- | --------- | ------------------------------------------------------------------------------------------------ |
| `MIZEN_MCP_TOKEN`      | Yes       | The access token agents must send. At least 32 characters. Make one with `openssl rand -hex 32`. |
| `MIZEN_DATABASE_URL`   | Yes       | The same database connection string as above.                                                    |
| `MIZEN_MCP_USER_EMAIL` | Sometimes | The account whose library is used. Needed only when your database has more than one account.     |
| `MIZEN_APP_URL`        | No        | The address of your Mizen, so the agent gets a link to each recipe.                              |

Treat the token like a password. Anyone who has it can read and change the recipes in that library. To take access away, change the token and redeploy.

### 2. Connect an agent

The address is your Mizen address followed by `/api/mcp`. For Claude Code:

```bash
claude mcp add --transport http mizen https://recipes.example.com/api/mcp \
  --header "Authorization: Bearer your-token"
```

For Claude on the web, desktop, or mobile, add a custom connector with that address and enter the token in the connector's API key field. Claude connects from Anthropic's servers, so your Mizen must be reachable on the public internet over `https`.

Other agents that let you set a header for a remote MCP server work the same way: send `Authorization: Bearer your-token`.

Good to know:

- Use an `https` address. Over plain `http` the token travels unprotected.
- A request without the right token gets no recipes and changes nothing.
- The token only works in the `Authorization` header, never in the address.
- Assistants that only connect through a sign-in page and have no place to enter a token, such as ChatGPT, need [sign-in](#3-let-assistants-sign-in) turned on.

### 3. Let assistants sign in

Some assistants, such as ChatGPT, cannot send an access token. They send you to a Mizen page where you sign in and approve the connection. Turning this on also means each person who signs in works on their own library, so you can share the address without sharing a token.

> [!WARNING]
> Sign-in relies on Supabase's OAuth server, which Supabase marks as beta. It has been tested with generated tokens but not yet against a live Supabase project, ChatGPT, or Claude. Treat it as experimental until you have connected an assistant yourself.

In your Supabase project:

1. Open **Authentication → OAuth Server** and turn it on.
2. Set the **Authorization Path** to `/oauth/consent`.
3. Allow dynamic client registration, so assistants can register themselves.
4. Under **Authentication → URL Configuration**, check that **Site URL** is the address of your Mizen.
5. Under **Authentication → Emails → Magic Link**, add the code to the email, for example `Your code is {{ .Token }}`. Mizen asks for this code on the page where you sign in, which works on a phone where an emailed link would open in a different browser.
6. On the URL Configuration page, add `https://recipes.example.com/auth/confirm**` to the redirect URLs (with your own address), so the link in the same email also returns you to the approval page. Keep `{{ .ConfirmationURL }}` or `{{ .RedirectTo }}` in the template's link.
7. Switch the project to asymmetric JWT signing keys (**Project Settings → JWT Keys**). Without this it still works, but Mizen has to ask Supabase about every request.

Where Mizen is hosted, add these and redeploy:

| Variable          | Required | What it's for                                                                |
| ----------------- | -------- | ---------------------------------------------------------------------------- |
| `MIZEN_MCP_OAUTH` | Yes      | Set to `1` to turn sign-in on.                                               |
| `MIZEN_APP_URL`   | Yes      | The public address of your Mizen, for example `https://recipes.example.com`. |
| `MIZEN_MCP_TOKEN` | No       | Keep it if you also want access-token connections. Sign-in works without it. |

`MIZEN_DATABASE_URL` is still required. `MIZEN_MCP_USER_EMAIL` only applies to access-token connections; a person who signs in always gets their own library.

Then, in the assistant, add a connector with the address `https://recipes.example.com/api/mcp`. It sends you to Mizen, where you sign in if needed and choose **Approve**.

Good to know:

- Only people on your user list can sign in, the same as in the app.
- Any assistant can ask to connect. Nothing is shared until a signed-in person approves it on the Mizen page, so read which app is asking before you approve.
- To disconnect an assistant, remove the connector in the assistant. An approval that has been taken away can keep working for up to an hour.

## Move your recipes from another Mizen

You can copy your recipes from another Mizen, such as the hosted one at mizen.recipes, into your own library.

1. Sign in to the old Mizen in a browser.
2. In the same browser, open `<that site>/api/recipes`, for example `https://www.mizen.recipes/api/recipes`. The page shows your recipes as JSON.
3. Save the page to a file named `recipes.json` in your Mizen folder.
4. In your Mizen folder, check what would happen. This changes nothing:

   ```bash
   npm run library -- import recipes.json --dry-run
   ```

5. Run it for real:

   ```bash
   npm run library -- import recipes.json
   ```

The result shows three counts:

- **Added** (or **Would add** in a dry run): recipes copied into your library.
- **Skipped**: recipes that are already there, and any recipe listed twice in the file.
- **Invalid**: entries that cannot be saved, each listed with the reason, such as a recipe with no title.

Each recipe keeps its ID, its favorite mark, and its dates. The one exception is a recipe whose ID already belongs to another account in the same database: your copy gets its own ID. Its share link keeps the same path on your new site, unless another recipe there already uses that path, in which case it gets a new one. Running the import again adds nothing, because every recipe is already there.

## Back up and restore

Run these in the Mizen folder.

Save every recipe in the library to a file:

```bash
npm run library -- backup
npm run library -- backup my-recipes.json
```

Without a file name, the backup is saved as `mizen-backup-` followed by the date, for example `mizen-backup-2026-12-14.json`. If the file already exists, the command stops. Choose another name, or add `--force` to replace the file.

Add the recipes from a backup to the library:

```bash
npm run library -- restore my-recipes.json --dry-run
npm run library -- restore my-recipes.json
```

`--dry-run` shows the counts without changing anything.

Restore adds the recipes that are missing. It never overwrites or removes a recipe that is already in the library, even when the backup holds an older version of it. To roll back to a backup, restore it into an empty library.

A backup contains this account's recipes in full: ingredients, steps, source link, favorite mark, share link path, revision, and dates. It does not contain other accounts' recipes, the accounts themselves, or prep checklist state.

## What the agent can do

| Tool             | What it does                                                                         |
| ---------------- | ------------------------------------------------------------------------------------ |
| `search_recipes` | Finds recipes by title or ingredient. An empty search lists the most recent changes. |
| `get_recipe`     | Reads one recipe in full: ingredients with amounts, ordered steps, and its revision. |
| `create_recipe`  | Saves a new recipe from a title, ingredients, and steps.                             |
| `update_recipe`  | Changes an existing recipe. Only the fields the agent sends are changed.             |

A few things to know:

- **Search** ignores case and accents. Every word you search for must appear in the title or in an ingredient. It returns up to 10 recipes unless the agent asks for more, up to 50.
- **Cooking questions** such as "how much oil?" are answered by reading the recipe. The agent is told not to change a recipe unless you ask.
- **Edits need the current revision.** The agent reads the recipe first and sends its revision with the edit. If the recipe changed in the meantime, the edit is rejected and nothing is saved. The agent then reads the recipe again.
- **When several recipes match**, the agent is told to show you the matches and ask which one you mean before it edits.
- **The server never opens links.** To save a recipe from a web page, the agent reads the page itself and passes the ingredients and steps, or you paste the recipe text. A source link is saved for reference only.
- **Nothing is invented.** A new recipe needs a title, at least one ingredient, and at least one step. The agent is told to ask you for anything missing.

When a request cannot be done, the agent gets one of these error codes:

| Code                | What it means                                                                      |
| ------------------- | ---------------------------------------------------------------------------------- |
| `validation_error`  | The recipe cannot be saved as sent, for example it has no title or no steps.       |
| `not_found`         | No recipe in the library has that ID.                                              |
| `revision_conflict` | The recipe changed since the agent last read it. Nothing was saved. Read it again. |

## Limits of this release

- One library per server. The server works on one account's recipes.
- Sign-in for assistants is experimental and depends on a Supabase beta feature.
- There is no tool that imports a recipe from a URL, adjusts servings, builds a shopping list, or deletes a recipe.

## Troubleshooting

If the agent says the server failed to start, run it yourself in a terminal to see why:

```bash
npm --silent --prefix /path/to/mizen run mcp
```

A working server prints `[mizen-mcp] ready` and waits. Press Ctrl+C to stop it. Otherwise it prints `[mizen-mcp] could not start:` followed by one of these messages. The `library` commands print the same messages.

- **"MIZEN_DATABASE_URL is not set."** Add your database connection string to `.env.local` in the Mizen folder. See [Add settings](#2-add-settings).
- **"The recipes table has no revision column."** Run the revision file in the Supabase SQL Editor, then start again. See [Update the database](#1-update-the-database).
- **"The database has no accounts yet."** In Supabase, open **Authentication → Users → Add user** and add yourself.
- **"The database has more than one account."** Set `MIZEN_MCP_USER_EMAIL` to the email of the account whose library the server should use.
- **"MIZEN_DATABASE_URL is not a valid connection string."** Check the string you copied. If the password has special characters, replace them with their percent codes.
- **"MIZEN_DATABASE_URL asks for sslmode=verify-full"** (or `verify-ca`). Set `MIZEN_DATABASE_CA_CERT` to the certificate file, or remove `sslmode` from the connection string.
- **"No Mizen account uses the email in MIZEN_MCP_USER_EMAIL."** Check the spelling, or add that person in Supabase under **Authentication → Users**.
- **The agent reports "The recipe library could not be reached. Nothing was changed."** The server lost its connection to the database. Check that your Supabase project is running and that `MIZEN_DATABASE_URL` is still correct.

Remote access:

- **The agent gets "Remote access is not turned on for this Mizen."** Neither an access token nor sign-in is set up where Mizen is hosted. Set `MIZEN_MCP_TOKEN` (at least 32 characters) or turn on sign-in, then redeploy.
- **The agent gets "Sign in or send a valid access token."** The token the agent sends does not match `MIZEN_MCP_TOKEN` (check for a missing `Bearer ` before the token), or its sign-in has expired and it needs to connect again.
- **An assistant says it cannot find how to sign in.** Sign-in is off. Check that `MIZEN_MCP_OAUTH` is `1` and that `MIZEN_APP_URL` is the public address of your Mizen, then open `https://your-mizen/.well-known/oauth-protected-resource` in a browser. It should show a short block of settings, not "Not found".
- **The agent gets "The recipe library is not available."** The hosted Mizen could not open the database. Check `MIZEN_DATABASE_URL` there; the reason is in the server's logs.

## Development

Tests live in `src/mcp/__tests__` and run with `npm run test:run`. They use an embedded Postgres (PGlite) loaded with `supabase/self-host-schema.sql`, so they need no Supabase project.

Setting `MIZEN_DATABASE_URL=pglite:/some/folder` points the server at that embedded database, stored in the folder you name. It is for trying things out only. The Mizen app cannot read it, and a new folder holds no account, so the server will not start on it until an account has been added to that database.
