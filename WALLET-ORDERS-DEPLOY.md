# Wallet & order backend

Cloud Functions and Firestore rules are included here. The static GitHub Pages site cannot deploy Cloud Functions by itself.

1. Install Firebase CLI and authenticate: `npm install -g firebase-tools` then `firebase login`.
2. From the repository root, select the Firebase project: `firebase use itzzytopupstore` (or `firebase use --add`).
3. Deploy backend and rules: `firebase deploy --only functions,firestore:rules`.
4. Confirm Google Authentication and Firestore are enabled in Firebase Console. The admin email is configured in `functions/index.js` and `firestore.rules` as `tharukaashinsa07@gmail.com`.
5. Keep Firestore rules deployed before opening the client. The rules deny all direct client writes to wallet, order, and deposit documents; callable functions perform validated server transactions.

The order catalog and prices are checked on the server in `functions/index.js`; when changing package prices, update that catalog and `product.js` together.
