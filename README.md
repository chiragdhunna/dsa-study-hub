# Study Hub

[Open Study Hub](https://dsa-study-hub-navy.vercel.app) · [Example walkthrough](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum)

A DSA practice site by **Chirag Dhunna**. Search by problem, topic or LeetCode number. Pick a language, walk through an example, and check off the problems you solve.

| Collection | Included sheets |
| --- | --- |
| NeetCode | [Blind 75](https://neetcode.io/practice/practice/blind75), [NeetCode 150](https://neetcode.io/practice/practice/neetcode150), [NeetCode 250](https://neetcode.io/practice/practice/neetcode250) |
| Striver | [180](https://takeuforward.org/prep-hub/strivers-180-master-dsa-patterns), [A2Z](https://takeuforward.org/prep-hub/strivers-a2z-dsa-sheet), [150](https://takeuforward.org/prep-hub/strivers-150-master-patterns-in-dsa), [75](https://takeuforward.org/prep-hub/strivers-75-sheet), [79](https://takeuforward.org/prep-hub/strivers-79-sheet) |

The snapshot has 1,442 sheet entries, including repeat appearances and 42 theory lessons. Striver 180 and 79 list 179 and 68 entries respectively in this snapshot. The 560 distinct programming guides include 1,399 approaches with examples in Python 3, C++ and Java. All 1,399 approaches have interactive dry runs. The 42 theory entries use shorter concept examples. Some guides teach one approach, others compare several. Code examples are independent, and may rely on the judge's classes or on a custom function signature. C++ examples assume a GNU-compatible C++17 judge with the standard competitive programming header. They have not all been submitted to online judges.

## Illustrated walkthroughs

Choose a title, select an approach and press **Play**. Use the arrow keys or drag the slider to pause at a particular operation. **Copy link** shares the chosen approach, including on mobile. Try [Two Sum](https://dsa-study-hub-navy.vercel.app/#blind75/two-sum?method=4), [Reverse Linked List](https://dsa-study-hub-navy.vercel.app/#blind75/reverse-linked-list?method=2) and [Maximum Depth](https://dsa-study-hub-navy.vercel.app/#blind75/maximum-depth-of-binary-tree?method=1).

The static examples were built by running the included Python implementations on small inputs and annotating the steps. Long traces use selected checkpoints. Some compact expressions and library operations are broken down by hand. A diagram shows selected data for the active call. Arrays and large collections may be abbreviated. The C++ and Java versions can use different implementation details. The examples illustrate a particular input and do not guarantee correctness on every possible test.

Each problem JSON includes a goal. Each method has its own demo with input, events, output and a concluding note. An event stores the Python line (zero for an illustrated concept), action, heading, explanation, visible values, function and sequence number. When editing a method, update its example and line references together. The browser renders these records locally and never executes submitted code. The diagrams use no AI service, paid animation library or database queries.

## Using the site

- On phones, choose a creator and use the sheet dropdown beside it. Open **Filters** for topic, level, progress and free links.
- Scroll sideways inside a wide diagram to see more values. With the diagram focused, the arrow keys pan it. Select **Wrap** above the code to fit long lines to the screen. This preference is saved on the device.

- Free links is enabled by default. It keeps known LeetCode Premium exercises in the list with access to the local study material. External platforms control access to their own pages.
- A play icon opens YouTube. Related lessons stand in where a dedicated video was unavailable. Some Striver exercises use an article or a related LeetCode variant.
- Guests keep solved and saved entries in this browser. Accounts save them across devices. Repeated questions share a progress key. Mark completion manually. There is no connection to a LeetCode account.
- Choose **Continue with Google** to sign in through Firebase, or register with a username and password. Google, password and guest profiles keep separate progress. Save any password you create in a password manager. There is no email recovery for password accounts.
- Networking, Cloud, AI, ML and SQL are placeholders.

## Development

Use Node.js 22 or newer. Run `npm ci`, then `npm test` and `npm run dev`. Optional checks with Python 3.11 or newer are `python tests/blind75.py` for the Blind 75 examples and `python tests/compare.py` to compare inversion and articulation-point algorithms on small inputs. The local preview binds to loopback, uses memory storage and forgets accounts on restart. To test local admin functionality, set `TEST_SETUP` to a random value of at least 32 characters before starting the preview. Its local-only administrator address is `admin@example.test`.

Run `npm run build` to bundle the Firebase browser client, which loads only when the Google option is available. A local preview with no Firebase configuration uses password login alone. The diagram tests render every checkpoint. The Google tests use a local test signer.

For optional screen-size checks, run `npm install --no-save --package-lock=false playwright-core`, `npx playwright-core install chromium firefox webkit` and `node tests/layout.mjs`. Pass one browser name to check just that engine. These checks run against a temporary local preview without any production credentials.

Static files live in `public/`. Each sheet row in `catalog.json` has a stable `uid` for admin changes and a `key` for progress. A practice row loads `problems/<solution or key>.json`. Keep these identifiers stable when extending the catalog. To update explanations, code, dry runs or sheet membership, edit the corresponding JSON files and run the tests.

## Google sign-in

Restrict the web key in Google Cloud to the Identity Toolkit API and Token Service API. Allow HTTPS website referrers only for the production hostname and the project's Firebase auth domain. The latter hosts the Google sign-in popup. If the production hostname changes, update the website restriction and Firebase Authentication's authorized domains together. Test the account chooser on the live origin and keep preview deployments outside the allowlist.

Use Firebase Authentication on the Spark plan with billing disabled. Enable the Google provider and authorize the production hostname. Configure the public Firebase web client settings in the Vercel environment. The application uses in-memory Firebase persistence and exchanges a freshly signed, verified Google ID token for its own session cookie. The server validates the token signature, issuer, audience, timestamps and provider. The project stores the display name and a keyed account identifier, separate from password sign-in. It does not need a service account private key. Google manages the password for these profiles.

## Production

This project uses Vercel's static hosting and a Node function at `/api/study`. Connect a private Vercel Blob store to production. Configure these server environment variables in the project settings. Never commit their values.

Vercel deploys directly from GitHub. This deployment needs no GitHub Actions secrets. Firebase sends its [web configuration](https://firebase.google.com/docs/projects/api-keys) to the browser for Google sign-in. Only the four public fields listed below belong in that configuration. Keep service account files, passwords, tokens and local environment files outside the public directory.

With [Gitleaks](https://github.com/gitleaks/gitleaks) installed, run `gitleaks git --staged --redact` before committing. The repository rules extend the standard detectors with checks for local credential files, deployment keys and the admin address. If a credential ever reaches GitHub, revoke or rotate it at its provider and check the history for other copies.

| Name | Purpose |
| --- | --- |
| `BLOB_READ_WRITE_TOKEN` | Access to the private account and catalog storage |
| `SESSION_KEY` | Persistent random secret for account lookup and session verification. Changing it makes existing accounts inaccessible. |
| `FIREBASE_WEB_CONFIG` | Firebase web app JSON containing apiKey, projectId, authDomain and appId. Omit to hide Google sign-in. |
| `ADMIN_EMAIL` | Reserved administrator email used for the verified Google sign-in and optional password login |
| `ADMIN_SETUP_CODE` | Optional random code of at least 32 characters for initial password activation |

### Administrator access

Use **Sign in → Continue with Google** and select the account configured in `ADMIN_EMAIL`. No setup code or separate password is required. If you signed in before this feature was released, sign out and sign in again. The server checks the verified email in the signed Firebase token against the configured address. The new session receives admin access and keeps the original Google profile’s progress. Other Google accounts remain students.

**Admin setup** is optional. It creates a separate password login using the reserved address and the private setup code. It is unnecessary for Google sign-in.

Open a question and choose **Edit entry** to change a title, topic, level, practice link, video link or public study note for that sheet. **Restore original entry** removes the override. Other browsers may take a minute to see updates.

The server stores account names, password hashes, session digests and progress in private storage. Student progress is scoped to the signed-in user. Sessions expire after 30 days. Rate limiting is per function instance. Use this personal project within [Hobby limits](https://vercel.com/docs/plans/hobby) and [Blob quotas](https://vercel.com/docs/vercel-blob/usage-and-pricing). If storage is unavailable, guest tracking still works while the static site is accessible.

## Credits

This is an independent study project. LeetCode, NeetCode and takeUforward retain their respective names and materials. Sheet and video links credit the creators. The Blind 75 walkthroughs and additional practice examples were written for this guide.

- Selected code examples and explanations were adapted from [neetcode-gh/leetcode](https://github.com/neetcode-gh/leetcode/tree/458175e3e750e29a405ab1e82bdbb12cc25594d3), copyright 2022 neetcode-gh, under the [MIT license](licenses/neetcode-MIT.txt).
- Entries marked `source: doocs` adapt [Doocs LeetCode solutions](https://github.com/doocs/leetcode/tree/3a58f9be78c0a1513a3396c937e6a1a666548891). These adaptations are shared under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). See the [license text](licenses/doocs-CC-BY-SA-4.0.txt).
- Changes include formatting, shortened explanations, interface adjustments, imports and additional examples. Each adapted guide links to its upstream article. The site includes the notices in [credits.json](public/credits.json).
