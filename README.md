<p align="center">
  <a id="study-hub" name="study-hub"></a><a href="https://dsa-study-hub-navy.vercel.app/"><picture>
    <source media="(max-width: 600px)" srcset="docs/readme/cover-mobile.svg">
    <img src="docs/readme/cover.svg" width="100%" alt="Study Hub by Chirag Dhunna · Data structures and algorithms · 8 practice sheets, 560 coding guides, 1,399 approaches and 42 theory lessons">
  </picture></a>
</p>

<p align="center">
  <strong>Practice NeetCode and Striver problems in Python 3, C++ and Java.</strong><br>
  Watch the values change at each step, compare approaches and save your progress.
</p>

<p align="center">
  <a href="https://dsa-study-hub-navy.vercel.app/"><img src="docs/readme/open.svg" alt="Open Study Hub" height="44"></a>&nbsp;
  <a href="https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=4"><img src="docs/readme/play.svg" alt="Try the Two Sum walkthrough" height="44"></a>
</p>

<p align="center">
  <a href="#practice-sheets">Sheets</a> ·
  <a href="#study-tools">Tools</a> ·
  <a href="#run-locally">Setup</a> ·
  <a href="#deployment">Deploy</a> ·
  <a href="#credits">Credits</a>
</p>

## Two Sum, step by step

Which two numbers in `[4, 1, 6]` add up to `7`? Open [the one-pass solution](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=4) and press **Play**. At step 13, the current number is `6`. Its partner must be `1`, and the map already knows where to find it.

<p align="center">
  <a href="https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=4"><picture>
    <source media="(max-width: 600px)" srcset="docs/readme/two-sum-mobile.png">
    <img src="docs/readme/two-sum.png" width="100%" alt="Two Sum at step 13. The value 6 is highlighted at index 2. The map shows that 1 was seen at index 1.">
  </picture></a>
</p>

**The answer is `[1, 2]`.** Counting from zero puts the value `1` at index `1` and the value `6` at index `2`. Looking up the partner *before* saving the current number keeps the same position from being used twice.

<details>
<summary><strong>Compare all four approaches to Two Sum</strong></summary>

| Open the approach | What changes | Time | Extra space |
| --- | --- | --- | --- |
| [Try every pair](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=1) | Test each number against every later number. | O(n²) | O(1) |
| [Sort and use two pointers](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=2) | Keep the original indices and move inward from both ends. | O(n log n) | O(n) |
| [Build a map first](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=3) | Store the indices, then look for each partner in a second pass. | O(n) | O(n) |
| [Look up as you go](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=4) | Check earlier numbers while building the map. | O(n) | O(n) |

Here `n` is the number of elements. The map approaches assume average constant-time lookups.

</details>

**Try another pattern** &nbsp; [Reverse a linked list](https://dsa-study-hub-navy.vercel.app/#blind75/reverse-linked-list?method=2) · [Measure tree depth](https://dsa-study-hub-navy.vercel.app/#blind75/maximum-depth-of-binary-tree?method=1) · [Count islands](https://dsa-study-hub-navy.vercel.app/#blind75/number-of-islands?method=2)

## Practice sheets

Choose a sheet to open it in Study Hub. **Blind 75** is a compact starting point. **A2Z** includes theory lessons alongside coding practice.

| Sheet | Entries | Topics | Original |
| --- | ---: | ---: | --- |
| [**Blind 75**](https://dsa-study-hub-navy.vercel.app/#blind75) | 75 | 18 | [NeetCode ↗](https://neetcode.io/practice/practice/blind75) |
| [**NeetCode 150**](https://dsa-study-hub-navy.vercel.app/#neetcode150) | 150 | 18 | [NeetCode ↗](https://neetcode.io/practice/practice/neetcode150) |
| [**NeetCode 250**](https://dsa-study-hub-navy.vercel.app/#neetcode250) | 250 | 18 | [NeetCode ↗](https://neetcode.io/practice/practice/neetcode250) |
| [**Striver 180**](https://dsa-study-hub-navy.vercel.app/#s180) | 179 | 17 | [takeUforward ↗](https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns) |
| [**Striver A2Z**](https://dsa-study-hub-navy.vercel.app/#a2z) | 495 | 20 | [takeUforward ↗](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet) |
| [**Striver 150**](https://dsa-study-hub-navy.vercel.app/#s150) | 150 | 17 | [takeUforward ↗](https://takeuforward.org/prep-hub/strivers-150-master-patterns-in-dsa) |
| [**Striver 75**](https://dsa-study-hub-navy.vercel.app/#s75) | 75 | 12 | [takeUforward ↗](https://takeuforward.org/prep-hub/strivers-75-sheet) |
| [**Striver 79**](https://dsa-study-hub-navy.vercel.app/#s79) | 68 | 11 | [takeUforward ↗](https://takeuforward.org/prep-hub/strivers-79-sheet) |

The [catalog](public/catalog.json) counts **1,442 entries** across sheets, including repeats and 42 theory lessons. There are **560 distinct coding guides** and **1,399 approaches**. Striver 180 and Striver 79 keep their original names even though this snapshot contains 179 and 68 entries.

<details>
<summary><strong>Preview the practice dashboard</strong></summary>

<p align="center">
  <a href="https://dsa-study-hub-navy.vercel.app/#blind75"><picture>
    <source media="(max-width: 600px)" srcset="docs/readme/sheets-mobile.png">
    <img src="docs/readme/sheets.png" width="100%" alt="Blind 75 dashboard showing progress, topic filters, bookmarks, videos, LeetCode links and solutions">
  </picture></a>
</p>

</details>

## Study tools

| Goal | How to do it |
| --- | --- |
| Find a problem | Search by title, topic or LeetCode number. On a phone, choose a creator, pick a sheet from the dropdown and open **Filters**. |
| Follow a dry run | Select an approach. Press **Play**, drag the slider or use <kbd>←</kbd> and <kbd>→</kbd>. Blue marks a position, gold marks a change and `∅` means empty. |
| Read a wide example | Swipe sideways inside the diagram. When it has keyboard focus, the arrow keys pan across its values. |
| Compare code | Switch between **Python 3**, **C++** and **Java**. **Wrap** fits long lines to the screen. Your browser remembers the language and wrapping preference. |
| Practice and review | Open the exercise or YouTube lesson. **Copy link** shares the selected approach. Bookmark a question to find it in **Saved**. |
| Record a solve | Use the checkbox or **Mark solved**. Matching problems share progress across sheets. LeetCode submissions do not sync automatically. |

> [!TIP]
> **Free links** is on by default. Known Premium questions stay in the sheet with their included guides. Some entries use a related exercise, article or video. External sites set their own access rules.

### Where progress lives

**Guests** can start immediately. Progress stays in the current browser. **Continue with Google** or register with a username and password to sync across devices. Guest, Google and password profiles keep separate progress, so use the same sign-in method when you return.

Password accounts have no email recovery. Save your password in a password manager.

<details>
<summary><strong>How the examples work and what they cover</strong></summary>

Every coding approach includes a dry run. Some questions teach one method, while others compare several. The 42 theory lessons use shorter concept examples.

The examples use small inputs and annotated Python execution steps. The player highlights the current Python line. A long run may skip intermediate steps, show only part of a collection or break a single library call into several illustrations. C++ and Java can use different operations or variable names.

The examples illustrate specific inputs. Some solutions depend on judge-provided classes or custom signatures. The C++ examples assume GNU-compatible C++17 with the competitive programming header. Online judge submissions have not been verified for every implementation.

</details>

## Interview prep

Open **Interview prep** in the header or visit `#interview`. The ten theory sections cover Python, Java, Spring Boot, DBMS, system design, computer networks, operating systems, AWS, Azure and AI/ML. Each starts with six core questions and a one-minute review. Use quiz mode to hide answers and **Review again** to collect missed questions. The suggested paths are study recommendations. Each subject links to its sources.

Open **SQL** at `#sql` for the 30-day study plan. Days 1-12 cover LeetCode SQL 50, days 13-20 cover 30 DataLemur problems, and days 21-25 cover five advanced exercises from StrataScratch, HackerRank and LeetCode. Days 26-30 link to nine DBMS lessons. Open a question title for a three-step example, table names, edge cases and solution code. The platform button opens the original exercise. One advanced LeetCode link requires Premium. The first five questions include an in-browser editor. Start at `#sql/lc-1757`.

The **SQLite lab** at `#sql/lab` keeps 24 exercises in six sessions, with their original `#sql/1` through `#sql/24` links. It runs SQLite in an isolated browser worker using [sql.js](https://github.com/sql-js/sql.js) ([MIT](licenses/sql.js-MIT.txt)). Write a single SELECT or WITH query and compare the result against two datasets. The checker ignores aliases and compares row order only when the prompt requests it. Exercises and queries stay in the browser. Quiz settings, interview progress and SQL drafts use this browser’s local storage, separate from DSA account sync.

---

## Run locally

Use **Node.js 22 or newer** and npm. The local preview needs no production credentials.

```sh
git clone https://github.com/chiragdhunna/dsa-study-hub.git
cd dsa-study-hub
npm ci
npm test
npm run dev
```

Open [127.0.0.1:3000](http://127.0.0.1:3000). The preview binds to this computer and stores accounts in memory. Restarting it clears local accounts. Guest progress stays in the browser. The preview prepares SQLite and skips the Firebase bundle because Google sign-in is hidden locally.

<details>
<summary><strong>Build and test the project</strong></summary>

| Command | What it checks |
| --- | --- |
| `npm run build` | Bundles the Firebase browser client and prepares the self-hosted SQLite engine for the SQL lab. |
| `npm test` | Checks interview content, SQL exercises, catalog coverage, dry-run rendering, progress isolation, Google sign-in with a local signer and admin access. |
| `python tests/blind75.py` | Runs the Blind 75 examples with Python 3.11 or newer. |
| `python tests/compare.py` | Compares the inversion and articulation-point algorithms on small inputs. |

The optional [layout tests](tests/layout.mjs) use a temporary local preview. They cover all eight sheets across 13 screen sizes in Chromium, Firefox and WebKit.

```sh
npm install --no-save --package-lock=false playwright-core
npx playwright-core install chromium firefox webkit
node tests/layout.mjs
```

Pass one browser name to run a single engine, for example `node tests/layout.mjs webkit`.

For local admin testing, set `TEST_SETUP` to a random value of at least 32 characters before starting the preview. Use `admin@example.test` in **Admin setup**. Keep production credentials out of local tests.

</details>

<details>
<summary><strong>Project structure and editing a walkthrough</strong></summary>

| File | Responsibility |
| --- | --- |
| [public/catalog.json](public/catalog.json) | Sheet membership, ordering, links and progress identifiers |
| [public/problems/](public/problems/) | Problem goals, approaches, code and worked examples |
| [public/lessons.js](public/lessons.js) | Short theory lessons |
| [public/visuals.js](public/visuals.js) | Diagram rendering and playback |
| [public/app.js](public/app.js) | Navigation, filters, progress and the reader |
| [api/study.js](api/study.js) · [lib/](lib/) | Account operations, server permissions and private storage |
| [tests/](tests/) | Content, account, browser and algorithm checks |

Keep `uid` stable for edits to one sheet entry. Keep `key` stable for shared progress. A coding entry loads `public/problems/<solution or key>.json`.

Use [Two Sum](public/problems/two-sum.json) as a reference. Each method has a demo with input, events, output and a closing explanation. Each event records a Python line, action, heading, explanation, visible values, function and sequence number. Line zero denotes an illustrated concept.

Update the code, example and line references together, then run `npm test`. The browser draws the stored steps locally. It never executes submitted code or calls a paid service to render diagrams.

</details>

## Deployment

Vercel deploys the [static site](public/) and [Node function](api/study.js) directly from GitHub. The production setup uses **Vercel Hobby**, private **Vercel Blob** storage and **Firebase Spark** with billing disabled. It requires no GitHub Actions secrets.

Stay within the [Hobby limits](https://vercel.com/docs/plans/hobby), [Blob quotas](https://vercel.com/docs/vercel-blob/usage-and-pricing) and [Firebase Authentication limits](https://firebase.google.com/docs/auth/limits). If account storage is unavailable, guest tracking still works while the static site is accessible.

<details>
<summary><strong>Configure Vercel and private storage</strong></summary>

Connect a private Blob store to the production project. Configure these variables in Vercel.

| Variable | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Access to private account records and catalog overrides |
| `SESSION_KEY` | Persistent, random secret of at least 32 characters for account lookup and session verification |
| `ADMIN_EMAIL` | Reserved address for the owner’s verified Google login and optional password account |
| `FIREBASE_WEB_CONFIG` | Optional web configuration with `apiKey`, `projectId`, `authDomain` and `appId`. Omit it to hide Google sign-in. |
| `ADMIN_SETUP_CODE` | Optional random code of at least 32 characters for the first admin password activation |

> **Keep the session key stable.** Changing `SESSION_KEY` makes existing accounts inaccessible. Plan a migration before replacing it. Never commit production values, service account files or private keys.

Account names, password hashes, session digests and progress live in private storage. Users can access only their own progress. Sessions expire after 30 days. Rate limits apply per function instance.

</details>

<details>
<summary><strong>Configure Google sign-in and protect credentials</strong></summary>

1. Enable the Google provider in Firebase Authentication and authorize your production hostname.
2. Restrict the [Firebase web key](https://firebase.google.com/docs/projects/api-keys) to the Identity Toolkit API and Token Service API. Allow HTTPS referrers from your production website and the Firebase auth domain that hosts the sign-in popup.
3. Set `FIREBASE_WEB_CONFIG` in Vercel and test the Google account chooser on the live site. When a domain changes, update both the key restrictions and Firebase’s authorized domains. Keep preview deployments outside this allowlist.

The Firebase web configuration is visible to browsers. The client keeps Firebase sign-in state in memory and exchanges a fresh ID token for a session cookie. The [server verifier](lib/firebase.js) checks the signature, issuer, audience, timestamps, provider and verified email. This flow requires no service account private key.

With [Gitleaks](https://github.com/gitleaks/gitleaks) installed, run `gitleaks git --staged --redact` before committing. The [repository rules](.gitleaks.toml) also check deployment credentials, local key files and the admin address. If a secret reaches GitHub, revoke or rotate it at its provider and check the history for other copies.

</details>

<details>
<summary><strong>Sign in as the administrator and edit a question</strong></summary>

1. Choose **Sign in → Continue with Google** and select the verified account configured in `ADMIN_EMAIL`. A fresh sign-in grants admin access and keeps that Google profile’s progress. No separate password or setup code is required.
2. Open a question and select **Edit entry**. Update the title, topic, level, practice link, video or public study note for that sheet.
3. Save the change or select **Restore original entry** to remove an override. Other browsers may take up to a minute to show updates.

Other Google accounts remain students. **Admin setup** creates an optional, separate password login using the reserved address and the private setup code.

</details>

## Credits

**[Chirag Dhunna](https://github.com/chiragdhunna)** built Study Hub as an independent study project. LeetCode, NeetCode and takeUforward retain their respective names and materials. Sheet and video links credit the creators. The Blind 75 walkthroughs and additional practice examples were written for this guide.

- Selected code examples and explanations were adapted from [neetcode-gh/leetcode](https://github.com/neetcode-gh/leetcode/tree/458175e3e750e29a405ab1e82bdbb12cc25594d3), copyright 2022 neetcode-gh, under the [MIT license](licenses/neetcode-MIT.txt).
- Entries marked `source: doocs` adapt [Doocs LeetCode solutions](https://github.com/doocs/leetcode/tree/3a58f9be78c0a1513a3396c937e6a1a666548891). These adaptations are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [license text](licenses/doocs-CC-BY-SA-4.0.txt).
- Changes include formatting, shortened explanations, interface adjustments, imports and additional examples. Each adapted guide links to its upstream article. The site includes the notices in [credits.json](public/credits.json).

<p align="center">
  <a href="https://dsa-study-hub-navy.vercel.app/"><strong>Open Study Hub ↗</strong></a> &nbsp;·&nbsp; <a href="#study-hub">Back to top ↑</a>
</p>
