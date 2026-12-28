# Receipt Budget

Photograph a receipt. The app reads shop, day and total on your phone, and shows where the month is going.

<img src="docs/screenshots/month.png" width="200" alt="The month with its limits"> <img src="docs/screenshots/check.png" width="200" alt="Checking what was read from the photo"> <img src="docs/screenshots/receipt.png" width="200" alt="One receipt with its lines"> <img src="docs/screenshots/trend.png" width="200" alt="Past months and the forecast">

<img src="docs/screenshots/add.png" width="200" alt="Adding a receipt"> <img src="docs/screenshots/receipts.png" width="200" alt="All receipts"> <img src="docs/screenshots/limits.png" width="200" alt="A limit that is broken"> <img src="docs/screenshots/month-dark.png" width="200" alt="The month in the dark theme">

## How it works

```mermaid
flowchart TD
  photo["Take or choose a photo"] --> read{"Can it be read?"}
  read -->|"Yes"| found["Shop, day, total and lines are filled in"]
  read -->|"No"| type["Type the receipt in"]
  found --> known{"Shop known already?"}
  known -->|"Yes"| last["Name and category of last time"]
  known -->|"No"| guess["Category from the words on the receipt"]
  last --> check["You check and correct it"]
  guess --> check
  type --> check
  check --> store[("Receipt is saved on the phone, without the photo")]
  store --> month["Sums of the month and forecast"]
  month --> limit{"Will a limit be broken?"}
  limit -->|"Yes"| warn["Warning in words and colour"]
  limit -->|"No"| left["What is left for each day"]
```

The photo is read on the device, and nothing is saved before you have seen it.

## What it does

- Read a photo from the camera or the gallery on the device itself.
- Find the shop, the day, the sum to pay and the single lines.
- Always show what was read before saving, next to the photo.
- Suggest a category, and know a shop again.
- Help when a photo cannot be read. Every receipt can also be typed in.
- Compare six categories with their limits, and say what is left for each day.
- Forecast the end of this month and the next month.
- Compare this month with the same days of last month, and show the shops that cost most.
- Search all receipts by shop, by a thing that was bought, or by category.
- Change a receipt, or remove it with Undo.
- Save a backup and restore it. Light and dark theme.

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

React Native and Expo SDK 58, TypeScript, Expo Router, Reanimated, Gesture Handler, and SQLite on the phone. Photos are read with Google ML Kit on phones and Tesseract in browsers.

## Documents

- [Requirements](docs/REQUIREMENTS.md): who it is for, what it must do and how each point is checked
- [Architecture](docs/ARCHITECTURE.md): how the code is built, and why
- [Privacy](docs/PRIVACY.md): what is saved, and where
- [Changes](CHANGELOG.md): what is new in each version

## Limits

- Expo Go does not have the reader. There the receipt is typed in. Reading photos needs an installed build, as described above, or the browser.
- The reader for phones (Google ML Kit) was not tried on a real phone yet. It works on the device and does not send the photo or its text. It does send Google numbers about its own speed and use. The app says so, and a store entry must say so too.
- Thermal paper that has faded, crumpled paper and handwriting are often read wrongly. That is why every receipt is shown first.
- A single big purchase raises the forecast for 90 days.
- The data is only on the phone. Save a backup in the settings now and then.
- It was used in a browser. It has not been tried on a real phone yet.

The names and amounts in the app are invented examples.

## License

MIT. You may use, change and share this code, also in paid products, as long as you keep the copyright notice. See [LICENSE](LICENSE).
