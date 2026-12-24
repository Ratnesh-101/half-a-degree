const assert = require('assert');
const { ink } = require('../js/picture.js');

// Just inside and just outside each of the four box edges.
assert.strictEqual(ink(6, 10), true, 'left edge: just inside is inked');
assert.strictEqual(ink(5, 10), false, 'left edge: just outside is blank');
assert.strictEqual(ink(21, 6), true, 'right edge: just inside is inked');
assert.strictEqual(ink(22, 6), false, 'right edge: just outside is blank');
assert.strictEqual(ink(15, 4), true, 'top edge: just inside is inked');
assert.strictEqual(ink(15, 3), false, 'top edge: just outside is blank');
assert.strictEqual(ink(15, 23), true, 'bottom edge: just inside is inked');
assert.strictEqual(ink(15, 24), false, 'bottom edge: just outside is blank');

// Spine: x < 10 inside the box.
assert.strictEqual(ink(8, 10), true, 'spine present');
assert.strictEqual(ink(10, 10), false, 'spine boundary at x = 10');

// Top bar: y < 8.
assert.strictEqual(ink(15, 6), true, 'top bar present');
assert.strictEqual(ink(15, 8), false, 'top bar boundary at y = 8');

// Middle bar: 12 <= y < 16.
assert.strictEqual(ink(15, 14), true, 'middle bar present');
assert.strictEqual(ink(15, 11), false, 'middle bar lower boundary at y = 11');
assert.strictEqual(ink(15, 16), false, 'middle bar upper boundary at y = 16');

// Bottom bar: y >= 20.
assert.strictEqual(ink(15, 21), true, 'bottom bar present');
assert.strictEqual(ink(15, 19), false, 'bottom bar boundary at y = 19');

// Gaps between the bars (with and without the spine).
assert.strictEqual(ink(15, 10), false, 'gap between top and middle bar, no spine');
assert.strictEqual(ink(8, 10), true, 'gap between top and middle bar, spine inks it');
assert.strictEqual(ink(15, 18), false, 'gap between middle and bottom bar, no spine');
assert.strictEqual(ink(8, 18), true, 'gap between middle and bottom bar, spine inks it');

// Total inked squares across the full 28 by 28 grid.
let count = 0;
for (let x = 0; x < 28; x++) {
  for (let y = 0; y < 28; y++) {
    if (ink(x, y)) count++;
  }
}
assert.strictEqual(count, 224, 'total inked squares is 224');

console.log('ink tests passed');
