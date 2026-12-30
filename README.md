# Katula Vaishnavi — Case Files

A static portfolio site that presents projects as case files. It uses plain HTML, CSS and JavaScript, with no build step.

## Updating content

All content you'd normally edit is in `js/data.js`:

- `profile.links`: GitHub, LeetCode, LinkedIn and resume URLs. Set a value to `null` to show a placeholder.
- `leetcode.solved` / `leetcode.contestRating`: verified LeetCode values. Set one to `null` to show a placeholder.
- `optionalSkills`: set `confirmed: true` to move a skill into the toolkit.
- `cases`: one object per project (title, summary, problem, approach, implementation steps, result, stack, repo, demo).

To link straight to a case, use `#case-<id>`, for example `#case-fakenews`.

## Running locally

Open `index.html` in a browser.
