const test=require('node:test');
const assert=require('node:assert/strict');
const {parseNumber,parsePrice,parseRate}=require('../import-utils.js');

test('reads base price from Excel multiplier expression',()=>{
  assert.equal(parsePrice('10000*0,50=5 000'),10000);
  assert.equal(parsePrice('8000*0,25=2 000'),8000);
});
test('extracts percentage from multiplier expression',()=>{
  assert.equal(parseRate('10000*0,50=5 000'),50);
  assert.equal(parseRate('8000*0,25=2 000'),25);
  assert.equal(parseRate('12000*0.75=9000'),75);
});
test('does not invent percentage for ordinary price cells',()=>{
  assert.equal(parseRate('10000'),null);
  assert.equal(parseRate(10000),null);
});
test('parses ordinary numeric and localized price values',()=>{
  assert.equal(parsePrice(12500),12500);
  assert.equal(parsePrice('12 500,50 ₽'),12500.5);
  assert.equal(parseNumber('1.250,50'),1250.5);
});
