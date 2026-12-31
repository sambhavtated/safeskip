# SafeSkip

An attendance planner for students. It shows how many classes you can miss and still meet your attendance target, or how many you must attend to get back to it.

**Live demo:** https://YOUR-USERNAME.github.io/safeskip/

![SafeSkip showing three subjects with their attendance and advice](screenshot.png)

## Why

Many colleges require 75% attendance. Working out how many classes you can afford to miss is awkward, because every missed class also raises the total.

## Features

- Tells you, for each subject, how many classes you can miss or must attend
- Present and Absent buttons for daily use, with undo
- "If I miss the next..." preview for planning leave
- Adjustable target, 75% by default
- Remembers your subjects in the browser, with no account needed
- Works on phones and laptops

## Built with

HTML, CSS and JavaScript, with no libraries. Tests use the test runner built into Node.js.

## The formulas

For a target of T%, with A classes attended out of H held:

- **Can miss:** (100A - TH) / T, rounded down
- **Must attend:** (TH - 100A) / (100 - T), rounded up

Example: with 34 attended out of 40 and a 75% target, (3400 - 3000) / 75 = 5.33, so 5 classes can be missed.

## Run it

Download the project and open `index.html` in a browser.

To run the tests, install Node.js 20 or newer, then run:

```
node --test
```

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure |
| `style.css` | Colours and layout |
| `planner.js` | Attendance formulas |
| `app.js` | Buttons, saving and display |
| `planner.test.js` | Automated tests |

## Limitations

- Data stays in one browser and does not sync between devices.
- Exactly meeting the target counts as safe. Check your college's own rule.

## Next steps

- Weekly timetable, to plan by date
- Export and import of data
