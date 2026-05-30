# Assignment 2: CometChat one-to-one demo

This Vite React project contains a one-to-one chat demo for two CometChat
development users: `user1` and `user2`.

## Required CometChat setup

1. Create or open an app in the [CometChat dashboard](https://app.cometchat.com/).
2. Copy `.env.example` to `.env`.
3. Add the app's App ID, region, and development Auth Key to `.env`.
4. In the CometChat dashboard, open the app's Users section.
5. Create users with UIDs `user1` and `user2`. The UID values must match exactly.
6. Restart the Vite development server after changing `.env`.

Use an Auth Key only for local development. A production app should generate
authentication tokens on a backend and call `loginWithAuthToken`.

## Run the demo

```bash
npm install
npm run dev
```

## Verify message sync

1. Open the Vite URL in a normal browser window and choose `user1`.
2. Open the same URL in an incognito window and choose `user2`.
3. Send a message from either window.
4. Confirm that the message appears in the other window without a refresh.

## Build checks

```bash
npm run lint
npm run build
```
