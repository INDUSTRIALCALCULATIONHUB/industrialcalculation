(function () {
  'use strict';
  const file = location.pathname.split('/').pop();
  const tool = window.ApcTools.find(entry => entry.file === file);
  const single = !tool.multiple;
  const form = document.getElementById('design');
  const fields = tool.fields.map(field => [
    field.label, field.unit, field.example, field.rule === 'integer' ? (field === tool.fields[1] ? 2 : 1) : 0
  ]);
  const inputs = fields.map(([name,unit,value,min]) => {
    const label = document.createElement('label');
    label.textContent = name+' ('+unit+')';
    const input = document.createElement('input');
    input.type='number';
    input.required=true;
    input.setAttribute('aria-describedby','design-error');
    input.step=min?'1':'any';
    input.min=String(min||0);
    input.defaultValue=name === 'Design ACR · N − 1' ? value.toFixed(1) : String(value);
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
      return;
    }
    let model;
    try {
      model=tool.calculate(...values);
    } catch (failure) {
      error.textContent=failure.message;
      return;
    }
    const {n,p,b,bags,total,area,cases,need,valves}=model;
    const governing=single?null:cases[0].bags===cases[1].bags?'Both conditions':cases[0].bags>cases[1].bags?'N governs':'N − 1 governs';
    const row=(name,fn)=>[name,...cases.map(fn)];
    const head=single?['Operating case','Single']:['Operating case','N','N − 1'];
    minimum.innerHTML=single?callout("Minimum number of filter bags",fmt(need))+table(["Required cloth area","m²"],[["Single chamber",fmt(cases[0].required,2)]]):table(head,[row('Chambers online',c=>fmt(c.active)),row('Required area (m²)',c=>fmt(c.required,2)),row('Bags per chamber',c=>fmt(c.bags))])+
      callout('Minimum bags per chamber · '+governing,fmt(need));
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
        row('Design ACR',c=>fmt(c.limit,4)),row('Actual ACR',c=>fmt(c.actual,4)),
        row('ACR check',c=>c.bags<=bags?'<b class="pass">PASS</b>':'<b class="fail">FAIL</b>')])+
      (single?'<p>ACR in m³/min/m². The check uses unrounded values.</p>':'<p>ACR in m³/min/m². At constant total flow, actual ACR increases by a factor of N ÷ (N − 1) with one chamber offline. Both design limits are checked before rounding.</p>');
  }
  form.addEventListener('input',update);
  form.addEventListener('submit',e=>e.preventDefault());
  form.addEventListener('reset',()=>setTimeout(update,0));
  update();
})();
