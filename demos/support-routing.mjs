import assert from 'node:assert/strict';
// Inject an async classifier. The offline fixture exercises the integration contract.
export async function route(ticket, classify){
  const review = {queue:'review',autoReply:false};
  if(typeof ticket !== 'string' || !ticket.trim()) return review;
  const clean=ticket.replace(/\S+@\S+/g,'[email]').replace(/\d{5,}/g,'[number]');
  try {
    const {label,score}=await classify(clean);
    if(!['billing','technical'].includes(label) || !Number.isFinite(score) || score<0.85 || score>1) return review;
    return {queue:label,autoReply:false};
  } catch { return review; }
}
const ticket='My order 123456 is pending. demo@example.invalid';
let observed;
const result=await route(ticket,async text=>{observed=text;return {label:'billing',score:0.95}});
assert.equal(observed,'My order [number] is pending. [email]');
assert.deepEqual(result,{queue:'billing',autoReply:false});
for(const output of [null,{label:'technical',score:0.4},{label:'refund-now',score:1}]){
  assert.equal((await route(ticket,async()=>output)).queue,'review');
}
assert.equal((await route(ticket,async()=>{throw Error('offline')})).queue,'review');
console.log('PASS · input filtering, label validation and human review');
