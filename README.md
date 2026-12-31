# Setcurve

A set planner for working DJs. Load a crate, shape the energy of the night, and get the next track with a reason for each pick.

**Live app:** https://setcurve-dj.vercel.app

## What works

- Sign up, sign in and sign out with an email and password
- Error reporting to Sentry from the browser and the server

## What's incomplete

- The crate, scoring, set builder and energy ratings are being built. See the [board](https://github.com/users/djnewage/projects/3).

## Run it

You need Node 22.12 or newer, a Firebase project with email sign-in and Firestore, and a Claude API key.

1. `npm install`
2. Copy `.env.example` to `.env.local` and fill it in
3. `npm run dev`, then open http://localhost:3000

## Test it

`npm test`
