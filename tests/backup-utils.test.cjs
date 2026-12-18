const test=require('node:test');
const assert=require('node:assert/strict');
const {validateBackup,validISODate}=require('../backup-utils.js');

const ids=()=>{let n=0;return ()=>String(++n)};

test('accepts a legacy backup and supplies backward-compatible defaults',()=>{
 const data=validateBackup({tax:5,orders:[{d:'2026-12-01',i:[{n:'Полировка',p:10000,r:25}]}]},ids());
 assert.equal(data.orders[0].month,'2026-12');
 assert.equal(data.orders[0].i[0].q,100);
 assert.equal(data.orders[0].id,'1');
 assert.deepEqual(data.pays,[]);
 assert.deepEqual(data.received,[]);
});

test('round-trips orders, payouts and received payments without changing values',()=>{
 const source={tax:10,orders:[{id:'o1',no:'ЛЗН-12',d:'2026-12-02',month:'2026-12',c:'Polo',i:[{n:'Бампер',p:12000,q:50,r:25}]}],pays:[{id:'p1',d:'2026-12-03',a:5000,n:'Аванс'}],received:[{id:'r1',d:'2026-12-04',a:6000,n:'Получено'}]};
 assert.deepEqual(validateBackup(JSON.parse(JSON.stringify(source))),source);
});

test('rejects invalid dates, months, tax, prices and percentages',()=>{
 assert.equal(validISODate('2026-02-29'),false);
 assert.throws(()=>validateBackup({orders:[{d:'2026-02-30',i:[]}]}),/заказ-наряд/);
 assert.throws(()=>validateBackup({tax:101,orders:[]}),/НДС/);
 assert.throws(()=>validateBackup({orders:[{d:'2026-12-01',month:'2026-13',i:[]}]}),/месяц/);
 assert.throws(()=>validateBackup({orders:[{d:'2026-12-01',i:[{p:-1}]}]}),/цена или процент/);
 assert.throws(()=>validateBackup({orders:[{d:'2026-12-01',i:[{p:100,q:101}]}]}),/цена или процент/);
});

test('does not silently accept malformed backup roots or rows',()=>{
 assert.throws(()=>validateBackup([]),/структура/);
 assert.throws(()=>validateBackup({orders:[],pays:[{d:'bad',a:1}]}),/выплата/);
 assert.throws(()=>validateBackup({orders:[],received:[{d:'2026-12-01',a:-1}]}),/сумма/);
});

test('rejects present payment fields unless they are arrays',()=>{
 for(const malformed of [{},{value:5000},'5000',null,42]){
  assert.throws(()=>validateBackup({orders:[],pays:malformed}),/список: выплата/);
  assert.throws(()=>validateBackup({orders:[],received:malformed}),/список: полученная сумма/);
 }
});

test('continues accepting legacy backups when payment fields are absent',()=>{
 const data=validateBackup({orders:[]},ids());
 assert.deepEqual(data.pays,[]);
 assert.deepEqual(data.received,[]);
});
