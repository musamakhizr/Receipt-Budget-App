# Receipt Budget: requirements

Version 2.0, 28 December 2026

## 1. Purpose

**Problem.** Typing in every purchase is boring, so budgets are given up after a week. And most budgets only look back.

**Users.** Everyone who wants to know where the money goes, and whether it lasts until the end of the month.

**Goal.** A photo instead of typing, and a forecast early enough to change something.

## 2. User stories

- As a shopper I photograph the receipt and only check what was read.
- As a saver I see on the tenth that groceries will go over the limit.
- As a buyer I look up when I bought something, and what it cost.
- As a careful person I know that my receipts do not leave my phone.

## 3. Functional requirements

| No. | The app must | It is right when | Checked by |
|---|---|---|---|
| FR-1 | Read a photo from the camera or the gallery on the device itself. | No request goes to another server. The browser check watches every request. | Browser check. The reader for phones is not checked yet |
| FR-2 | Find the shop, the day and the sum to pay. | Subtotal, discount, cash and change are not taken for the total. | Unit test and browser check |
| FR-3 | Always show what was read before saving. | Shop, total, day and category can be changed. Other amounts on the receipt can be picked with a tap. | Browser check |
| FR-4 | Suggest a category. | A known shop keeps its name and last category, also when a dot or capital was read wrongly. Otherwise the words on the receipt decide. | Unit test and browser check |
| FR-5 | Help when a photo cannot be read. | A message appears, and the receipt can be typed in. | Browser check |
| FR-6 | Compare six categories with their limits. | A bar shows how much is used. Too much is said in words, otherwise what is left for each day. | Unit test and browser check |
| FR-7 | Forecast the end of this month and the next month. | The average day of the last 90 days goes on. | Unit test and browser check |
| FR-8 | Show the last four months and the forecast as bars. | Spent has the full colour, the forecast a light one. Every bar has its number. | Unit test and browser check |
| FR-9 | Remove a receipt, and undo it for six seconds. | It comes back in the same place, with its lines. | Browser check |
| FR-10 | Keep the lines of a receipt. | The example has four lines. A wrong one can be left out. The page says by how much the lines and the total differ. | Unit test and browser check |
| FR-11 | Search the receipts. | “cooking oil” finds the receipt with that line. Each month has its sum. | Unit test and browser check |
| FR-12 | Change a saved receipt. | Without a total it is not saved. | Browser check |
| FR-13 | Compare this month with the same days of last month. | The difference is shown in words. Without receipts in last month there is no comparison. | Unit test |
| FR-14 | Show the shops with the highest sums of 90 days. | Each has its number of receipts. | Unit test and browser check |
| FR-15 | Welcome a new person, who starts empty or with examples. | “Start” leaves no example behind, and never deletes the receipts of someone who used version 1. | Browser check for a new installation, script with an old database |
| FR-16 | Save, delete and restore all data. | After deleting and restoring, sums, limits and lines are the same. A backup of another app is refused. | Unit test and browser check |

“Unit test” means the tests in this repository. “Browser check” means a script that used the web version like a person. None of the points has been checked on a real phone yet.

## 4. Rules

- The best line for the total is “grand total”, “net payable” and the like, then “total”, then “amount”. The lowest such line on the paper counts.
- Without any such word it is the largest amount, but not the cash that was handed over.
- A day in the future is not taken. Without a day it is today, and the app says so.
- Lines are read from the top until the first sum. They are kept as they were read, and do not change the total.
- The forecast counts from the first receipt, at least 7 and at most 90 days.

## 5. Data

| Table | Content |
|---|---|
| receipts | id, shop, amount, category, day |
| receipt_items | id, receipt_id, name, amount: the lines of a receipt |
| limits | category, amount (zero or no row means no limit) |
| examples | one row after a new installation, while the examples may still be there |

The welcome pages offer 14 invented receipts to look around. “Start” removes them. Whoever comes from version 1 keeps everything.

## 6. Quality requirements

| Topic | Requirement |
|---|---|
| Offline | Everything works without internet. |
| Data | The data stays on the phone. Receipts and photos are never sent. On phones the reader of Google sends numbers about its own speed and use. |
| Safe saving | Changes are saved one after another, in the order they were made. If saving fails, a message says so. |
| Backup | All data can be saved as a file, deleted, and restored. A wrong file changes nothing. |
| Light and dark | Follows the phone, or the choice in the settings. Text has a contrast of at least 4.5 to 1 in both. |
| Motion | Short, and less of it when the phone asks for less motion. |
| Small screens | Works from 360 points wide, without scrolling sideways. |
| Accessibility | Every button and field has a spoken name. State is never shown by colour alone where a mistake would matter. |
| Language | Short, plain English. Amounts in rupees. |
| Platforms | Android 7 or newer, iOS 16.4 or newer, and current browsers. |

## 7. Not part of version 2

- Splitting one receipt into several categories
- Keeping the photos
- Receipts in Urdu script
- Sharing with a family

## 8. Known limits

- Expo Go does not have the reader. There the receipt is typed in. Reading photos needs an installed build (see README) or the browser.
- The reader for phones (Google ML Kit) was not tried on a real phone yet. It works on the device and does not send the photo or its text. It does send Google numbers about its own speed and use. The app says so, and a store entry must say so too.
- Thermal paper that has faded, crumpled paper and handwriting are often read wrongly. That is why every receipt is shown first.
- A single big purchase raises the forecast for 90 days.
- The backup is a file that the person saves. Nothing is copied to a server automatically.
