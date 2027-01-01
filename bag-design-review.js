(function () {
  'use strict';
  const file = location.pathname.split('/').pop();
  const single = file.includes('single');
  const original = window.ApcTools.find(t => t.id === '07.02.02');
  window.ApcTools.push({...original, file, title: document.querySelector('h1').textContent});


  const form = document.getElementById('design');
  const fields = [
    ['Maximum actual gas flow', 'm³/hr', 36000],
    ...(single ? [['Design ACR', 'm³/min/m²', 1]] : [
      ['Quantity of chambers', 'Nos.', 4, 2],
      ['Design ACR · N', 'm³/min/m²', 1],
      ['Design ACR · N − 1', 'm³/min/m²', 0.9]
    ]),
    ['Filter bag outside diameter', 'mm', 160],
    ['Effective filter bag height', 'mm', 6000],
    [single?'Pulse valve quantity':'Pulse valves per chamber', 'Nos.', single?25:10, 1],
    ['Filter bags per PSV', 'Nos.', 8, 1]
  ];
  const inputs = fields.map(([name,unit,value,min]) => {
    const label = document.createElement('label');
    label.textContent = name+' ('+unit+')';
    const input = document.createElement('input');
    input.type='number';
    input.required=true;
    input.step=min?'1':'any';
    input.min=String(min||0);
    input.defaultValue=String(value);
    label.append(input);
    document.getElementById('conditions').append(label);
    return input;
  });
  const count=document.getElementById('bag-count');
  const minimum=document.getElementById('minimum');
  const selected=document.getElementById('selected');
  const error=document.getElementById('design-error');
  const fmt=(v,k=0)=>k && (v>=1e9 || (v>0 && v<10**(-k))) ? v.toExponential(5) :
    v.toLocaleString('en-US',{minimumFractionDigits:k,maximumFractionDigits:k});
  function table(headers, rows) {
    return '<table><thead><tr>'+headers.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+
      rows.map(([label,...values])=>'<tr><th scope="row">'+label+'</th>'+values.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
  }
  function callout(title,value,pass=true){
    return '<div class="bag-ratio'+(pass?'':' shortage')+'">'+title+'<strong>'+value+'</strong></div>';
  }
  function update(){
    count.textContent=minimum.textContent=selected.textContent=error.textContent='';
    const values=inputs.map(i=>i.valueAsNumber);
    const invalid=values.map((v,i)=>!Number.isFinite(v)||v<=0||!!fields[i][3] && (!Number.isSafeInteger(v)||v<fields[i][3]));
    inputs.forEach((el,i)=>el.setAttribute('aria-invalid',String(invalid[i])));
    const bad=invalid.indexOf(true);
    if(bad>=0){
      error.textContent=fields[bad][0]+(fields[bad][3]===2?' must be a whole number of at least 2.':fields[bad][3]?' must be a positive whole number.':' must be greater than zero.');
      if(bad<fields.length-2)return;
    }
    const [q,n,r,s,d,h,p,b]=single?[values[0],1,values[1],null,...values.slice(2)]:values;
    const area=Math.PI*(d/1000)*(h/1000);
    const cases=(single?[1]:[n,n-1]).map((active,i)=>{
      const limit=i?s:r;
      const required=q/60/limit;
      const bags=Math.ceil(required/(active*area));
      return {active,limit,required,bags};
    });
    const need=Math.max(...cases.map(c=>c.bags));
    if(cases.some(c=>!Number.isSafeInteger(c.bags)||c.bags<1||!Number.isFinite(c.required))||!(area>0)){
      error.textContent='Design inputs are outside the supported range.';return;
    }
    const governing=single?null:cases[0].bags===cases[1].bags?'Both conditions':cases[0].bags>cases[1].bags?'N governs':'N − 1 governs';
    const row=(name,fn)=>[name,...cases.map(fn)];
    const head=single?['Operating case','Single']:['Operating case','N','N − 1'];
    minimum.innerHTML=single?callout("Minimum number of filter bags",fmt(need))+table(["Required cloth area","m²"],[["Single chamber",fmt(cases[0].required,2)]]):table(head,[row('Chambers online',c=>fmt(c.active)),row('Required area (m²)',c=>fmt(c.required,2)),row('Bags per chamber',c=>fmt(c.bags))])+
      callout('Minimum bags per chamber · '+governing,fmt(need));
    if(bad>=0)return;
    const bags=p*b, total=bags*n, valves=Math.ceil(need/b);
    if(!Number.isSafeInteger(total)||!Number.isFinite(total*area)||!(q/60/(total*area)>0)||!Number.isFinite(q/60/(cases[cases.length-1].active*bags*area))){
      error.textContent='Selected arrangement is outside the supported range.';return;
    }
    count.innerHTML=callout('Selected bags per chamber',fmt(p)+' × '+fmt(b)+' = '+fmt(bags)+' bags');
    const ok=bags>=need;
    const status=ok?(single?'ACR limit satisfied':'Both ACR limits satisfied'):'ACR limit exceeded';
    selected.innerHTML=callout(status,ok?fmt(total)+' bags · '+fmt(n*p)+' pulse valves':'Add at least '+fmt(valves-p)+' pulse valve(s) per chamber',ok)+
      table(['Selected arrangement','Value'],[
        ['Minimum valves per chamber',fmt(valves)],
        [ok?'Extra bags per chamber':'Bag shortage per chamber',fmt(Math.abs(bags-need))],
        ['Total pulse valves',fmt(n*p)],['Total installed bags',fmt(total)],['Area per bag (m²)',fmt(area,4)],
        ...(single?[]:[['Area per chamber (m²)',fmt(bags*area,2)]]),['Installed area (m²)',fmt(total*area,2)]])+
      '<h3>Performance verification</h3>'+table(head,[
        row('Operating bags',c=>fmt(c.active*bags)),row('Active area (m²)',c=>fmt(c.active*bags*area,2)),
        row('Design ACR',c=>fmt(c.limit,4)),row('Actual ACR',c=>fmt(q/60/(c.active*bags*area),4)),
        row('ACR check',c=>c.bags<=bags?'<b class="pass">PASS</b>':'<b class="fail">FAIL</b>')])+
      (single?'<p>ACR in m³/min/m². The check uses unrounded values.</p>':'<p>ACR in m³/min/m². At constant total flow, actual ACR increases by a factor of N ÷ (N − 1) with one chamber offline. Both design limits are checked before rounding.</p>');
  }
  form.addEventListener('input',update);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('reset',()=>setTimeout(update,0));
  update();
})();
