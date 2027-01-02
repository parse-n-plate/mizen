# Making a release

A release is a named, numbered update on the [changelog](https://www.mizen.recipes/changelog). It tells people who cook with Mizen what changed.

**Gage decides when a release happens.** Start only when Gage asks, for example "make a release" or "draft the next release". Merging a pull request is not a release, even though the change may already be live. Don't change the version or add a changelog entry in any other pull request.

There are two points where you stop and wait for Gage: after the plan (step 2) and before merging (step 5).

## 1. Find what changed

Work from the latest `main`. The last release is the newest entry in `src/app/(public)/changelog/entries.ts`. List everything merged since:

```bash
git fetch origin main
last=$(git log -1 --format=%H -G'^  "version":' origin/main -- package.json)
git log --first-parent --date=short --format='%ad %h %s' "$last"..origin/main
```

Read each pull request's description (`gh pr view <number>`), not only its title. Then sort the changes:

- **Include** what someone using Mizen would notice.
- **Leave out** internal work, such as refactors, tests, dependency updates and design tools.
- **Leave out** anything not available to people yet, such as features that are switched off.

If nothing is worth announcing, tell Gage and stop.

> **For the first release after 0.14.0:** the new homepage (#310) was left out of 0.14.0 because it had no launch date. Ask Gage whether to include it. The command above won't list it if it merged before 0.14.0 did.

## 2. Propose it, then wait

Send Gage a short plan:

- the version number and why
- the title, date, icon and paragraph
- the Fixes, Improvements and MCP lists
- whether it's big enough for a thumbnail, and an idea for what the picture shows
- what you left out, and anything you're unsure about

**Choosing the number**

| What's in it                     | Raise the | Example              |
| -------------------------------- | --------- | -------------------- |
| At least one new feature         | middle    | 0.14.0 → 0.15.0      |
| Only fixes or small improvements | last      | 0.14.0 → 0.14.1      |
| A launch, such as 1.0 or 2.0     | first     | Only if Gage says so |

Don't edit any files until Gage approves the plan.

## 3. Write it

On a new branch from `main`:

1. Set the version. This updates `package.json` and `package-lock.json`, and the number shown in Settings and About Mizen.

   ```bash
   npm version 0.15.0 --no-git-tag-version
   ```

2. Add the entry at the top of `entries.ts` with the same version. Leave out any group that would be empty.

   ```ts
   {
     version: "0.15.0",
     icon: "spatula",
     title: "Undo a deleted recipe",
     date: "2027-01-15",
     description: "Deleted the wrong recipe? You now have five seconds to bring it back.",
     fixes: ["Deleting a recipe from your list no longer opens it first."],
     improvements: ["Small buttons are easier to tap."],
   },
   ```

**Writing the entry**

- **Title:** two to five words about the main change, in sentence case. Don't use the version number.
- **Date:** the day it goes out.
- **Icon:** a drawing that suits the main change, from `src/lib/brand-icons.ts`. Use one that no recent release has. Once it's live, leave it.
- **Paragraph:** one to three sentences. Lead with what people can do now. Announce new features here, because many people won't open the lists.
- **Fixes:** things that were broken and now work.
- **Improvements:** things that worked and are now better.
- **MCP:** changes to using Mizen from AI apps. Add this only once that feature is available.
- Write one short sentence per line, in everyday words. Describe what people will see, not how it was built.
- Say only what's true of the live app. If a change is limited to phones or computers, say so.

**Thumbnail, for bigger releases only**

Bigger releases get a picture for the GitHub release and social posts. Gage decides which ones when approving the plan. A new feature people would want to see is a good candidate; a release with only fixes usually isn't.

For now, make it with the `stageshow` skill. If you don't have that skill, tell Gage instead of making the picture another way.

- Make one still image that shows the main change in Mizen's own look. Use an example recipe, never anyone's real data.
- Use the size of a link preview, 1200 × 630, exported at twice that so it stays sharp. Ask Gage if a post needs another shape.
- Keep words few and large, and check that it still reads at phone size.
- Save it as `mizen-0.15.0.png` outside the repo. The changelog page doesn't show pictures yet.

## 4. Check it

```bash
npm run lint && npm run format:check && npm run typecheck && npm run test:run && npm run build
```

Then open `/changelog` on a desktop and a phone width. Check that:

- the new entry is first and its date is right
- each list opens and closes
- Settings shows the new version

## 5. Open the pull request, then wait

Open a draft pull request titled `Release 0.15.0: Undo a deleted recipe`. Include a screenshot of the new entry, the thumbnail if there is one, and a list of the pull requests it covers.

**Gage reviews and merges it.** Right before that, check two things:

- **The date** is still the day it goes out.
- **Nothing else has merged** to `main` since step 1. If something has, add it or tell Gage it's left out. The next release starts counting from this merge, so anything missed here won't show up in that list.

## 6. Finish after it's live

1. Open <https://www.mizen.recipes/changelog> and confirm the new entry is there. If it isn't, stop and tell Gage.
2. Tag the merged commit and publish the GitHub release. Put the same paragraph and lists in `notes.md`, outside the repo.

   ```bash
   gh release create v0.15.0 --target <merged-commit> --title "Mizen 0.15.0: Undo a deleted recipe" --notes-file notes.md
   ```

   If there's a thumbnail, add `mizen-0.15.0.png` to the end of that command to attach it, and put this at the top of `notes.md`:

   ```md
   ![What the picture shows](https://github.com/parse-n-plate/mizen/releases/download/v0.15.0/mizen-0.15.0.png)
   ```

3. Send Gage the links to the changelog and the GitHub release. For a bigger release, include the thumbnail and a short draft post. Gage posts it; never post to social accounts yourself.

## If something goes wrong

- **A mistake in the wording:** fix the entry in a normal pull request, and edit the GitHub release to match. Keep the same version.
- **A bug in the app:** fix it in a normal pull request. Gage decides whether it gets its own release.
- **Never reuse or lower a version number** once it's live.
