const test=require('node:test');
const assert=require('node:assert/strict');
const XLSX=require('xlsx');
const {mapWorkPercentages}=require('../import-utils.js');

test('Excel export-import round trip preserves completion and earnings percentages separately',()=>{
 const source=[['Заказ-наряд','Дата','Авто','Работа','Цена','Выполнение, %','Моя доля, %','Заработок'],
  ['ЛЗН-12','2026-12-01','Polo','Полировка',10000,50,25,1250]];
 const wb=XLSX.utils.book_new();
 XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(source),'Работы');
 const bytes=XLSX.write(wb,{type:'buffer',bookType:'xlsx'});
 const restored=XLSX.read(bytes,{type:'buffer'});
 const rows=XLSX.utils.sheet_to_json(restored.Sheets['Работы'],{header:1,raw:true,defval:''});
 const headers=rows[0].map(value=>String(value).toLowerCase().replace(/ё/g,'е').replace(/[^a-zа-я0-9]/g,''));
 const col=name=>headers.indexOf(name);
 const row=rows[1];
 const mapped=mapWorkPercentages(row[col('цена')],row[col('заработок')],row[col('выполнение')],row[col('моядоля')]);
 assert.deepEqual(mapped,{price:10000,completion:50,rate:25});
});
