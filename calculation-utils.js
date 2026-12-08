(function(root){
  function calculateEarnings(price, completion, rate){
    if(price==null)return 0;
    const p=Number(price);
    const q=completion==null?100:Number(completion);
    const r=Number(rate||0);
    if(!Number.isFinite(p)||!Number.isFinite(q)||!Number.isFinite(r))return 0;
    return p*q/100*r/100;
  }
  const api={calculateEarnings};
  root.NachisloCalculations=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
