# Setcurve

A set planner for working DJs. Load a crate, shape the energy of the night, and get the next track with a reason for each pick.

I'm a working DJ. Choosing the next track means weighing its key, its speed and the energy of the room, all while the current one is playing. I built Setcurve to help plan that before the night starts.

**Live app:** https://setcurve-dj.vercel.app

Sign up with any email and a password, then choose **Use the starter crate** to load 46 tracks from my own DJ library.

## What works

- **Accounts:** sign up, sign in, sign out and reset a forgotten password. Each user can reach only their own data.
- **Crate:** import a JSON file, or add, edit and delete tracks. Skipped rows say why.
- **Energy ratings:** Claude estimates each track's energy from 1 to 10. You can change any score.
- **Set builder:** drag the energy curve, then add one of the top three next tracks. A note appears when a song is well off the curve.
- **Fill the rest:** one button fills the empty slots and leaves your own picks alone.
- **Clash warnings:** each mix is marked good, a stretch or a clash, and checked again when you reorder.
- **Light and dark themes:** the choice is remembered in the browser.
- **Error reporting:** browser and server errors go to Sentry without emails or IP addresses.

## How a track is scored

| Part    | Points | Full marks                                                        |
| ------- | ------ | ----------------------------------------------------------------- |
| Key     | 35     | Same Camelot key. One step or a major/minor swap also scores well |
| BPM     | 30     | Within 3%, down to zero at 8%. Half and double time count         |
| Energy  | 25     | On the curve                                                      |
| Variety | 10     | Artist not in the last three tracks                               |

The scoring is plain, tested code in `src/lib/scoring.ts`, so the same crate always gives the same picks and each one can be explained. Claude only estimates energy, because DJ software doesn't usually store it. If Claude can't answer, tracks count as 5, say "Not rated" and can be retried.

"Fill the rest" keeps the best five partial sets at each step, because the best next track can lead to a dead end.

## What's incomplete

- **One set per account.** Saving several sets is what I'd build next.
- **No email verification.** Anyone can sign up without proving they own the email.
- **Energy is an estimate.** Claude reads the song details and doesn't hear the audio.
- **Key clashes are subjective.** Every DJ hears keys differently. Setcurve follows the standard Camelot rules, and you can't change them to match your own ear yet.

## Run it

You need Node 22.12 or newer, a Firebase project with email sign-in and Firestore, and a Claude API key.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in. `FIREBASE_SERVICE_ACCOUNT` is the whole service account JSON file inside single quotes. `NEXT_PUBLIC_SENTRY_DSN` is optional.
3. Publish the privacy rules: `npx firebase-tools deploy --only firestore:rules --project your-project-id`
4. `npm run dev`, then open http://localhost:3000

## Test it

`npm test` covers the scoring, mixes, import, ratings, energy notes and set filling. I tested sign-in, saving and the screens by hand.

## Built with

Next.js, TypeScript, Tailwind CSS, Zustand, Firebase, the Claude API, Sentry and Vitest, hosted on Vercel. I used Claude Code as an AI coding tool.
