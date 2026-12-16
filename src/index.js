export function validateIntent(intent) {
  const errors=[];
  if (!intent || typeof intent !== "object" || Array.isArray(intent)) return ["Intent must be an object"];
  if (typeof intent.id !== "string" || !intent.id.trim()) errors.push("id must be a non-empty string");
  if (typeof intent.agent !== "string" || !intent.agent.trim()) errors.push("agent must be a non-empty string");
  if (!Number.isSafeInteger(intent.amount) || intent.amount < 0) errors.push("amount must be a non-negative safe integer");
  if (intent.priority !== undefined && (!Number.isSafeInteger(intent.priority) || intent.priority < 0)) errors.push("priority must be a non-negative safe integer");
  if (intent.allowPartial !== undefined && typeof intent.allowPartial !== "boolean") errors.push("allowPartial must be boolean");
  return errors;
}

export function checkCapacity(capacity,intents) {
  if (!Number.isSafeInteger(capacity) || capacity < 0) throw new RangeError("capacity must be a non-negative safe integer");
  if (!Array.isArray(intents)) throw new TypeError("intents must be an array");
  const seen=new Set();
  let requested=0;
  for (const intent of intents) {
    const errors=validateIntent(intent);
    if (errors.length) throw new TypeError(errors.join("; "));
    if (seen.has(intent.id)) throw new TypeError("Duplicate intent id: "+intent.id);
    seen.add(intent.id);
    requested+=intent.amount;
    if (!Number.isSafeInteger(requested)) throw new RangeError("Total requested exceeds safe integer range");
  }
  return {capacity,requested,shortfall:Math.max(0,requested-capacity),fits:requested<=capacity};
}

export function planAllocation(capacity,intents) {
  const summary=checkCapacity(capacity,intents);
  const ordered=intents.map((intent,index)=>({intent,index})).sort((a,b)=>(b.intent.priority??0)-(a.intent.priority??0)||a.index-b.index);
  let remaining=capacity;
  const allocations=ordered.map(({intent})=>{
    const allocated=intent.amount<=remaining?intent.amount:intent.allowPartial?remaining:0;
    remaining-=allocated;
    return {id:intent.id,agent:intent.agent,requested:intent.amount,allocated,deferred:intent.amount-allocated,status:allocated===intent.amount?"allocated":allocated>0?"partial":"deferred"};
  });
  return {...summary,allocated:capacity-remaining,deferred:summary.requested-(capacity-remaining),remaining,allocations};
}

export function detectConflicts(capacity,intents) {
  const plan=planAllocation(capacity,intents);
  return {overRequested:plan.shortfall>0,shortfall:plan.shortfall,constrainedIntents:plan.allocations.filter(a=>a.deferred>0).map(a=>({id:a.id,deferred:a.deferred}))};
}
