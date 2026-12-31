// Run with:  node --test
const test = require("node:test");
const assert = require("node:assert/strict");
const { percentage, isSafe, classesCanMiss, classesToAttend, validateSubject } = require("./planner.js");

test("percentage", () => {
  assert.equal(percentage(30, 40), 75);
  assert.equal(percentage(0, 0), null);
});

test("exactly 75% counts as safe, but nothing can be missed", () => {
  assert.equal(isSafe(30, 40, 75), true);
  assert.equal(classesCanMiss(30, 40, 75), 0);
});

test("34 of 40 leaves room to miss 5 classes", () => {
  assert.equal(classesCanMiss(34, 40, 75), 5); // 34/45 = 75.6%, 34/46 = 73.9%
});

test("20 of 30 needs the next 10 classes", () => {
  assert.equal(classesToAttend(20, 30, 75), 10); // 30/40 = 75%
});

test("a 100% target cannot be recovered after an absence", () => {
  assert.equal(classesToAttend(9, 10, 100), Infinity);
  assert.equal(classesToAttend(10, 10, 100), 0);
});

// Compares the formulas with simple step-by-step counting for many inputs.
test("formulas agree with counting one class at a time", () => {
  for (const target of [1, 33, 60, 75, 80, 99]) {
    for (let held = 1; held <= 40; held++) {
      for (let attended = 0; attended <= held; attended++) {
        let miss = 0;
        while (isSafe(attended, held + miss + 1, target)) miss++;
        let attend = 0;
        while (!isSafe(attended + attend, held + attend, target)) attend++;
        const expectedMiss = isSafe(attended, held, target) ? miss : 0;
        assert.equal(classesCanMiss(attended, held, target), expectedMiss, `miss ${attended}/${held} at ${target}`);
        assert.equal(classesToAttend(attended, held, target), attend, `attend ${attended}/${held} at ${target}`);
      }
    }
  }
});

test("wrong input is rejected", () => {
  assert.notEqual(validateSubject("", 1, 2), "");
  assert.notEqual(validateSubject("Maths", 5, 4), "");
  assert.notEqual(validateSubject("Maths", 1.5, 4), "");
  assert.notEqual(validateSubject("Maths", NaN, 4), "");
  assert.equal(validateSubject("Maths", 4, 4), "");
});
