# Receipt Budget: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  src/app/           the pages and tabs (Expo Router), one short file for each address
  src/brand.ts       name and colours of the app
  src/store.ts       the data for all screens, and one queue for changes
  src/domain/        reading a receipt, categories and the forecast: plain functions with tests
  src/data/          reads and writes the database
  src/ocr/           reads the words of a photo: one version for phones, one for browsers
  scripts/           copies the files of the browser reader after an install
  src/features/      the screens and their parts
  src/kit/           colours, motion and components, the same in all my apps
```

The parts depend on each other in one direction:

```
features  ->  data  ->  domain
```

`domain` knows nothing about screens, storage or React. So the sums can be tested in milliseconds, and the look can change without touching a rule.

## Decisions

### Two readers behind one function

`readPhoto` returns words with their places. On a phone it uses ML Kit, in a browser Tesseract. The rules after it are the same and know neither.

### The place of a word decides its line

Text readers often return all names first and then all prices. `buildLines` puts them back into the lines of the paper by their height, and follows paper that is a little crooked.

### The browser version serves the reader itself

Tesseract normally loads its files from a public server. `scripts/copy-ocr-files.js` copies them out of `node_modules` after each install, so nothing is fetched from elsewhere. The language file has no “.gz” in its name, because download managers catch such files and the reader would get nothing.

### A person has the last word

Reading a photo is a guess. So it fills in a form and never saves by itself.

### The lines are a help, the total is the truth

The lines of a receipt are kept so that a person can find things again. Budgets and forecasts use only the total, because a line can be missing or read wrongly. The page shows the difference and does not hide it.

### “Start” deletes examples, never a receipt

The database remembers whether it was new. Someone who comes from version 1 sees the welcome pages too, and keeps everything.

### A forecast that can be explained

An average day is easy to understand and to check. A cleverer model would need years of data to be better.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. The store runs one change after another. If one fails, a message says so and the screen shows what is really saved.

### One kit for all screens

`src/kit` has the colours, motion, buttons, sheets, charts, the welcome pages and the settings. It is developed in a project of its own and copied into the app, so this repository works alone. Nothing in the kit knows this app: colours come from `src/brand.ts`. Every pair of text and background colour is tested for a contrast of 4.5 to 1, in the light and the dark theme.

### Motion explains, it does not decorate

A sheet follows the finger, a new row fades in, a bar grows to its value. Movement runs on the UI thread with Reanimated and takes about a quarter of a second. When the phone asks for less motion, there is less motion.

### A backup is a plain file

The settings can save all tables as one JSON file and bring them back. The file names the app and the version of the database. A file of another app or of a newer version is refused before anything is changed, and restoring is one transaction: everything or nothing.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
