# Receipt Budget

Photograph a receipt. The app reads shop, day and total on your phone, and shows where the month is going.

<img src="docs/screenshots/budget.png" width="240" alt="The month"> <img src="docs/screenshots/check.png" width="240" alt="Check what was read"> <img src="docs/screenshots/limits.png" width="240" alt="Limits and forecast">

## What it does

- Read a photo from the camera or the gallery on the device itself.
- Find the shop, the day and the sum to pay.
- Always show what was read before saving.
- Suggest a category.
- Help when a photo cannot be read.
- Compare six categories with their limits.
- Forecast the end of this month and the next month.
- Show the last four months and the forecast as bars.
- Remove a receipt, and undo it for six seconds.

**Server:** none, because receipts show how people live. The photo is read on the device and never sent anywhere.

## Run it

You need [Node.js](https://nodejs.org) 22.13 or newer.

```
cd mobile
npm install
npm start
```

Then press `w` for the browser, or scan the QR code with Expo Go on your phone. The phone and the computer must be in the same Wi-Fi.

### Read photos on a phone

Expo Go cannot read photos, because the reader is native code. Build the app once and install it:

```
cd mobile
npx expo run:android
```

This needs Android Studio, or `npx expo run:ios` on a Mac. The iPhone simulator is not supported by the reader.

## Check it

```
cd mobile
npm run check
```

This runs the type check and the unit tests.

## Built with

React Native and Expo SDK 58, TypeScript, and SQLite on the phone. Photos are read with Google ML Kit on phones and Tesseract in browsers.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why

## Limits

- Expo Go does not have the reader. There the receipt is typed in. Reading photos needs an installed build (see below) or the browser.
- The reader for phones (Google ML Kit) was not tried on a real phone yet. It works on the device and does not send the photo or its text. It does send Google numbers about its own speed and use. The app says so, and a store entry must say so too.
- Thermal paper that has faded, crumpled paper and handwriting are often read wrongly. That is why every receipt is shown first.
- A single big purchase raises the forecast for 90 days.
- If the phone is lost, the data is lost too. There is no backup yet.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
