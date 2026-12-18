(function(root){
  function validISODate(value){
    if(typeof value!=='string'||!/^\\d{4}-\\d{2}-\\d{2}$/.test(value))return false;
    const parts=value.split('-').map(Number),date=new Date(parts[0],parts[1]-1,parts[2]);
    return date.getFullYear()===parts[0]&&date.getMonth()===parts[1]-1&&date.getDate()===parts[2];
  }
  function validateBackup(input,createId){
    const makeId=typeof createId==='function'?createId:()=> 'backup-'+Math.random().toString(36).slice(2,10);
    if(!input||typeof input!=='object'||Array.isArray(input)||!Array.isArray(input.orders))throw new Error('Неверная структура файла');
    const tax=input.tax==null?0:Number(input.tax);
    if(!Number.isFinite(tax)||tax<0||tax>100)throw new Error('Некорректное значение НДС');
    const orders=input.orders.map(order=>{
      if(!order||typeof order!=='object'||!validISODate(order.d)||!Array.isArray(order.i))throw new Error('Некорректный заказ-наряд');
      const items=order.i.map(item=>{
        if(!item||typeof item!=='object'||Array.isArray(item))throw new Error('Некорректная работа');
        const price=item.p==null?null:Number(item.p),completion=item.q==null?100:Number(item.q),rate=item.r==null?25:Number(item.r);
        if((price!==null&&(!Number.isFinite(price)||price<0))||!Number.isFinite(completion)||completion<0||completion>100||!Number.isFinite(rate)||rate<0||rate>100)throw new Error('Некорректная цена или процент');
        return {...item,n:String(item.n==null?'':item.n),p:price,q:completion,r:rate};
      });
      const month=order.month==null?order.d.slice(0,7):String(order.month);
      if(!/^\\d{4}-(0[1-9]|1[0-2])$/.test(month))throw new Error('Некорректный месяц заказ-наряда');
      return {...order,id:String(order.id||makeId()),no:String(order.no||''),d:order.d,month,c:String(order.c||''),i:items};
    });
    const rows=(list,type,field)=>{
      if(!Object.prototype.hasOwnProperty.call(input,field))return [];
      if(!Array.isArray(list))throw new Error('Некорректный список: '+type);
      return list.map(row=>{
        if(!row||typeof row!=='object'||Array.isArray(row)||!validISODate(row.d))throw new Error('Некорректная запись: '+type);
        const amount=Number(row.a);
        if(!Number.isFinite(amount)||amount<0)throw new Error('Некорректная сумма: '+type);
        return {...row,id:String(row.id||makeId()),d:row.d,a:amount,n:String(row.n||'')};
      });
    };
    return {...input,tax,orders,pays:rows(input.pays,'выплата','pays'),received:rows(input.received,'полученная сумма','received')};
  }
  const api={validISODate,validateBackup};
  root.NachisloBackup=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
