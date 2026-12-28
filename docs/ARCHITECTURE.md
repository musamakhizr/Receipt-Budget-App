# Receipt Budget: architecture

## Overview

One app on one phone. There is no server.

```
mobile/
  App.tsx            fonts, database and first screen
  src/domain/        reading a receipt, categories and the forecast: plain functions with tests
  src/data/          reads and writes the database
  src/ocr/           reads the words of a photo: one version for phones, one for browsers
  scripts/           copies the files of the browser reader after an install
  src/features/      the screens and their parts
  src/ui/            buttons, fields and cards in the look of the app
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

### A forecast that can be explained

An average day is easy to understand and to check. A cleverer model would need years of data to be better.

### SQLite on the phone, and a queue for writes

The database enforces its own limits with CHECK, UNIQUE and foreign keys, so wrong data cannot get in. `useWriteQueue` runs one write after another and keeps a failure for the screen to show.

### The look is part of the app

The files in `src/ui` are small and belong to this app alone. A shared library would tie projects together that have nothing else in common.

## Changing the database

Add a new entry to `MIGRATIONS` in `src/data/database.ts`. Never edit an entry that people already have on their phones. The app runs the missing ones at the next start, each in one transaction.
