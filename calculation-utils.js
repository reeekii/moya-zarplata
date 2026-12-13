(function(root){
  function finite(value,fallback){
    const number=value==null?fallback:Number(value);
    return Number.isFinite(number)?number:null;
  }
  function calculateEarnings(price,completion,rate){
    if(price==null)return 0;
    const p=finite(price,null),q=finite(completion,100),r=finite(rate,0);
    if(p===null||q===null||r===null||p<0||q<0||q>100||r<0||r>100)return 0;
    return p*q/100*r/100;
  }
  function calculateOrderTotals(items){
    let base=0,gross=0;
    (Array.isArray(items)?items:[]).forEach(item=>{
      if(!item||item.p==null)return;
      const p=finite(item.p,null),q=finite(item.q,100),r=finite(item.r,0);
      if(p===null||q===null||r===null||p<0||q<0||q>100||r<0||r>100)return;
      base+=p*q/100;
      gross+=calculateEarnings(p,q,r);
    });
    return {base,gross};
  }
  function calculateReportTotals(data){
    let base=0,gross=0;
    (Array.isArray(data&&data.orders)?data.orders:[]).forEach(order=>{
      const totals=calculateOrderTotals(order&&order.i);
      base+=totals.base;gross+=totals.gross;
    });
    const taxRate=finite(data&&data.tax,0);
    const tax=taxRate===null?0:gross*taxRate/100;
    return {base,gross,tax,net:gross-tax};
  }
  const api={calculateEarnings,calculateOrderTotals,calculateReportTotals};
  root.NachisloCalculations=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
