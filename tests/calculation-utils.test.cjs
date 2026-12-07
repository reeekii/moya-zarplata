const test=require('node:test');
const assert=require('node:assert/strict');
const {calculateEarnings}=require('../calculation-utils.js');

test('applies completion percentage before earnings rate',()=>{
  assert.equal(calculateEarnings(10000,50,25),1250);
});

test('treats missing completion percentage as 100% for legacy records',()=>{
  assert.equal(calculateEarnings(10000,null,25),2500);
});

test('calculates fully completed work consistently',()=>{
  assert.equal(calculateEarnings(10000,100,25),2500);
});

test('zero completion produces zero earnings',()=>{
  assert.equal(calculateEarnings(10000,0,25),0);
});

test('missing price produces no earnings',()=>{
  assert.equal(calculateEarnings(null,50,25),0);
});
