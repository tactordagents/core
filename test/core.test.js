import { test } from "node:test";
import assert from "node:assert/strict";
import { validateIntent, checkCapacity, planAllocation, detectConflicts } from "../src/index.js";

const intent = (id, amount, extra = {}) => ({ id, agent: id, amount, ...extra });
const defaults = [intent("treasury",4000),intent("liquidity",3500),intent("payment",2000),intent("rebalance",3000,{allowPartial:true})];

test("default workspace allocation", () => {
  const plan = planAllocation(10000, defaults);
  assert.deepEqual(plan.allocations.map(a=>a.allocated), [4000,3500,2000,500]);
  assert.equal(plan.remaining,0);
  assert.equal(plan.deferred,2500);
});
test("zero capacity and zero requests", () => {
  assert.equal(planAllocation(0,defaults).allocated,0);
  assert.deepEqual(planAllocation(0,[intent("zero",0)]).allocations[0].status,"allocated");
});
test("non-partial requests are skipped if they cannot fit", () => {
  assert.deepEqual(planAllocation(1,[intent("a",2),intent("b",1)]).allocations.map(a=>a.allocated),[0,1]);
});
test("higher priority first, ties preserve input order", () => {
  const p = planAllocation(5,[intent("a",5),intent("b",5,{priority:1}),intent("c",5,{priority:1})]);
  assert.deepEqual(p.allocations.map(a=>a.id),["b","c","a"]);
});
test("rejects invalid, duplicate and overflowing input", () => {
  assert.ok(validateIntent(null).length);
  assert.ok(validateIntent(intent("a",-1)).length);
  assert.ok(validateIntent(intent("a",1.1)).length);
  assert.ok(validateIntent(intent("a",1,{allowPartial:"yes"})).length);
  assert.throws(()=>checkCapacity(-1,defaults),RangeError);
  assert.throws(()=>checkCapacity(5,[intent("a",1),intent("a",2)]),TypeError);
  assert.throws(()=>checkCapacity(5,[intent("a",Number.MAX_SAFE_INTEGER),intent("b",1)]),RangeError);
});
test("capacity and conflict reports", () => {
  assert.deepEqual(checkCapacity(10000,defaults),{capacity:10000,requested:12500,shortfall:2500,fits:false});
  assert.deepEqual(detectConflicts(10000,defaults),{overRequested:true,shortfall:2500,constrainedIntents:[{id:"rebalance",deferred:2500}]});
});
test("conservation, determinism and no mutation across 200 cases", () => {
  for(let cap=0;cap<200;cap++){
    const input=Array.from({length:6},(_,i)=>intent(String(i),(cap*17+i*31)%100,{priority:i%3,allowPartial:i%2===0}));
    const before=JSON.stringify(input);
    const p=planAllocation(cap,input);
    assert.equal(p.allocated+p.remaining,cap);
    assert.equal(p.deferred+p.allocated,p.requested);
    assert.ok(p.allocations.every(a=>a.allocated>=0&&a.allocated<=a.requested));
    assert.deepEqual(p,planAllocation(cap,input));
    assert.equal(JSON.stringify(input),before);
  }
});
