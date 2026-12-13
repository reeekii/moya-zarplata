const test=require('node:test');
const assert=require('node:assert/strict');
const {calculateEarnings,calculateOrderTotals,calculateReportTotals}=require('../calculation-utils.js');

test('applies completion percentage before earnings rate',()=>assert.equal(calculateEarnings(10000,50,25),1250));
test('treats missing completion percentage as 100% for legacy records',()=>assert.equal(calculateEarnings(10000,null,25),2500));
test('calculates fully completed work consistently',()=>assert.equal(calculateEarnings(10000,100,25),2500));
test('zero completion produces zero earnings',()=>assert.equal(calculateEarnings(10000,0,25),0));
test('missing price produces no earnings',()=>assert.equal(calculateEarnings(null,50,25),0));
test('rejects invalid percentages and negative prices safely',()=>{
 assert.equal(calculateEarnings(10000,101,25),0);
 assert.equal(calculateEarnings(-1,100,25),0);
 assert.equal(calculateEarnings(10000,100,-1),0);
});
test('order totals and monthly report share the same calculation',()=>{
 const orders=[{i:[{p:10000,q:50,r:25},{p:4000,q:100,r:50}]},{i:[{p:2000,q:0,r:25}]}];
 assert.deepEqual(calculateOrderTotals(orders[0].i),{base:9000,gross:3250});
 assert.deepEqual(calculateReportTotals({tax:10,orders}),{base:9000,gross:3250,tax:325,net:2925});
});
