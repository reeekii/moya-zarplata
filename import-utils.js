(function(root){
  function parseNumber(value){
    if(typeof value==='number')return Number.isFinite(value)?value:null;
    if(typeof value!=='string')return null;
    let text=value.trim();
    if(!text)return null;
    const negative=text.startsWith('(')&&text.endsWith(')');
    if(negative)text=text.slice(1,-1).trim();
    text=text.replace(/\s*(?:₽|руб\.?|р\.?|%)$/i,'').trim();
    if(negative&&/^[+-]/.test(text))return null;
    const sign=/^[+-]/.test(text)?text[0]:'';
    if(sign)text=text.slice(1);
    if(/^\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d+)?$/.test(text))text=text.replace(/[ \u00a0\u202f]/g,'');
    else if(/^\d{1,3}(?:\.\d{3})+,\d+$/.test(text))text=text.replace(/\./g,'');
    else if(/^\d{1,3}(?:,\d{3})+\.\d+$/.test(text))text=text.replace(/,/g,'');
    if(!/^(?:\d+(?:[.,]\d*)?|[.,]\d+)$/.test(text))return null;
    text=sign+text.replace(',','.');
    const number=Number(text)*(negative?-1:1);
    return Number.isFinite(number)?number:null;
  }
  function parsePrice(value){
    if(typeof value==='string'&&value.includes('*'))value=value.split('*')[0];
    return parseNumber(value);
  }
  function parseRate(value){
    if(typeof value!=='string')return null;
    const match=value.match(/^\s*[-+]?\s*[\d\s\u00a0\u202f.,]+\s*\*\s*([\d]+(?:[.,][\d]+)?)\s*(?:=|$)/);
    if(!match)return null;
    const coefficient=parseNumber(match[1]);
    return coefficient!==null&&coefficient>0&&coefficient<=1?coefficient*100:null;
  }
  function mapWorkPercentages(priceCell,earnedCell,completionCell,rateCell){
    const price=parsePrice(priceCell);
    let completion=parseNumber(completionCell);
    if(completion==null)completion=parseRate(priceCell);
    if(completion==null||completion<0||completion>100)completion=100;
    let rate=parseNumber(rateCell);
    const earned=parseNumber(earnedCell),completedPrice=price==null?0:price*completion/100;
    if(rate==null&&earned!=null&&completedPrice>0)rate=earned/completedPrice*100;
    if(rate==null||rate<0||rate>100)rate=25;
    return {price,completion,rate};
  }
  const api={parseNumber,parsePrice,parseRate,mapWorkPercentages};
  root.NachisloImport=api;
  if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(typeof globalThis!=='undefined'?globalThis:this);
