# Development and deployment

## Astro site

Use the Node.js LTS release and run:

```sh
npm ci
npm run build
npm test
```

The site is configured for `https://terry.is-a.dev`. The sitemap is generated
during the Astro build; `public/robots.txt` points crawlers to it.
The `css-what` dependency override in `package.json` keeps Astro's SVG
optimizer on the patched parser release until its dependency range is updated.

## Firebase likes (no Cloud Functions required)

1. Configure the six `PUBLIC_FIREBASE_*` web-app settings used in
   `src/firebase.ts` in your local `.env` file and hosting environment.
   App Check is not required for this Firestore-only like button.
2. Enable anonymous sign-in in Firebase Authentication.
3. Create the default Firestore database and the document `likes/counter`
   with a numeric `likes` field. Start at `0` only if the document doesn't
   already exist; preserve an existing counter.
4. Publish the rules from `firestore.rules` in Firebase Console under
   **Firestore Database → Rules**.

The button writes a vote record and increments the counter in the same
Firestore batch. The rules only allow this paired write for a signed-in
Firebase identity that has not voted before. No Cloud Function, App Check
provider, Firebase CLI project alias, or billing upgrade is needed. A visitor
can create another anonymous identity by clearing browser data or using
another browser, so this is a simple like counter, not strong abuse prevention.
