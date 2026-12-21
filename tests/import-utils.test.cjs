const test=require('node:test');
const assert=require('node:assert/strict');
const {parseNumber,parsePrice,parseRate,mapWorkPercentages}=require('../import-utils.js');

test('reads base price from Excel multiplier expression',()=>{
 assert.equal(parsePrice('10000*0,50=5 000'),10000);
 assert.equal(parsePrice('8000*0,25=2 000'),8000);
});
test('extracts completion percentage from multiplier expression',()=>{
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
test('rejects text and malformed numeric cells instead of converting them to zero',()=>{
 for(const value of ['нет данных','—','руб.','abc','1,2,3','12 рублей неизвестно'])assert.equal(parseNumber(value),null);
 assert.equal(parsePrice('нет данных'),null);
});
test('parses percentages, negative values and accounting-style negatives',()=>{
 assert.equal(parseNumber('50%'),50);
 assert.equal(parseNumber('-125,50'),-125.5);
 assert.equal(parseNumber('(1 250,50 ₽)'),-1250.5);
});
test('maps multiplier completion to work completion, not earnings rate',()=>{
 assert.deepEqual(mapWorkPercentages('10000*0,50=5 000',null,null,null),{price:10000,completion:50,rate:25});
});
test('preserves explicit completion and earnings-rate columns from app export',()=>{
 assert.deepEqual(mapWorkPercentages(10000,1250,'50%','25%'),{price:10000,completion:50,rate:25});
});
test('derives earnings rate from earned amount after completion is applied',()=>{
 assert.deepEqual(mapWorkPercentages('10000*0,50=5 000',1250,null,null),{price:10000,completion:50,rate:25});
});
test('defaults missing completion and rate without creating NaN values',()=>{
 assert.deepEqual(mapWorkPercentages('10000',null,null,null),{price:10000,completion:100,rate:25});
});

test('validates grouping and affix placement',()=>{
 for(const value of ['1 2','1%2','1(2)','(-12)','12,34.56','1.2.3,4','12 ₽ ₽',true,[]])assert.equal(parseNumber(value),null);
 for(const [value,expected] of [['1,250.50',1250.5],['1 250,50',1250.5],['0',0],['+12',12]])assert.equal(parseNumber(value),expected);
});
