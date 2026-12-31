// The maths of the app. Plain functions: numbers go in, an answer comes out.
//
//   attended  classes you were present for
//   held      classes that have taken place so far
//   target    the percentage you need, such as 75
//
// Everything is kept in whole numbers (100 * attended, not attended / held)
// because decimals such as 0.1 + 0.2 are slightly wrong in JavaScript.

// Attendance percentage, or null when no class has been held yet.
function percentage(attended, held) {
  return held === 0 ? null : (attended / held) * 100;
}

// Is the attendance at or above the target?
function isSafe(attended, held, target) {
  return 100 * attended >= target * held;
}

// How many classes in a row can be missed while staying at or above the target?
//
//   Missing m classes adds m to held only:
//   attended / (held + m) >= target / 100
//   m <= (100 * attended - target * held) / target
//
// Round down, because rounding up would cross the limit.
function classesCanMiss(attended, held, target) {
  if (!isSafe(attended, held, target)) return 0;
  return Math.floor((100 * attended - target * held) / target);
}

// How many classes in a row must be attended to get back to the target?
//
//   Attending n classes adds n to both numbers:
//   (attended + n) / (held + n) >= target / 100
//   n >= (target * held - 100 * attended) / (100 - target)
//
// Round up, because part of a class cannot be attended.
function classesToAttend(attended, held, target) {
  if (isSafe(attended, held, target)) return 0;
  if (target === 100) return Infinity; // one missed class can never be undone
  return Math.ceil((target * held - 100 * attended) / (100 - target));
}

// Checks what the user typed. Returns an error message, or "" if all is fine.
function validateSubject(name, attended, held) {
  if (!name) return "Enter a subject name.";
  if (!Number.isInteger(attended) || !Number.isInteger(held) || attended < 0 || held < 0) {
    return "Enter both class counts as whole numbers, 0 or more.";
  }
  if (attended > held) return "Attended cannot be more than held.";
  return "";
}

// Lets the tests (which run in Node.js) load this file too.
if (typeof module !== "undefined") {
  module.exports = { percentage, isSafe, classesCanMiss, classesToAttend, validateSubject };
}
