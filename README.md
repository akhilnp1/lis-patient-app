# My Lab Reports — Patient Mobile App

A React Native (Expo) app for **Android and iOS** where a patient enters their
MRN, verifies a one-time code, and views their completed lab reports. It talks
to the new `portal` API added to your Django LIS backend.

## 1. Point it at your backend

Edit `src/config.js`:

```js
export const API_BASE_URL = "https://your-backend-domain.com/api/v1/portal";
```

Your Django backend must be deployed and reachable over the internet (see
`DEPLOYMENT.md` in the Django project) before the app is useful on a real
phone. A `localhost` URL only works from an emulator on the same machine.

## 2. Install dependencies

```bash
npm install
```

## 3. Try it instantly with Expo Go (no build needed)

This is the fastest way to test on your own phone while developing:

```bash
npx expo start
```

Scan the QR code with the **Expo Go** app (App Store / Play Store) on your
phone. Your phone and computer don't even need to be on the same network if
your backend is already deployed — Expo Go just needs internet access.

## 4. Build a real installable APK (Android)

No Android Studio required — Expo builds it in the cloud for free:

```bash
npm install -g eas-cli
eas login              # create a free account at expo.dev if you don't have one
eas build -p android --profile preview
```

This uses the `preview` profile in `eas.json`, which is configured to output
a plain `.apk` (rather than the Play-Store-only `.aab` format) so you can
install it directly on any Android phone or share the file. When the build
finishes, `eas` gives you a download link — open it on the phone (or `adb
install`) to install.

## 5. Build for iOS

```bash
eas build -p ios --profile preview
```

For a real iPhone install you'll need a free or paid Apple Developer account
(free accounts can install to your own registered devices for 7 days at a
time; a $99/year account is needed for TestFlight/App Store distribution).
Without a Mac or Apple account, you can still test everything via Expo Go.

## 6. Publishing to the app stores (optional, later)

```bash
eas build -p android --profile production   # .aab for Play Store
eas submit -p android
eas submit -p ios
```

## How the login works

1. Patient enters their **MRN** → app calls `POST /request-otp/`.
2. Backend emails/texts a 6-digit code (5 min expiry) to the contact on file.
3. Patient enters the code → app calls `POST /verify-otp/`, receives a signed
   access token (valid 24h by default), stored securely on-device via
   `expo-secure-store`.
4. The app uses that token (`Authorization: Patient <token>`) to fetch
   `GET /reports/` and `GET /reports/<id>/`.

No password is ever created or stored for patients — the OTP itself is the
credential each time, which avoids patients needing to manage yet another
password for occasional report checks.
