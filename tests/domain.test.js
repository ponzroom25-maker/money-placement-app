const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const context={window:{}};
vm.runInNewContext(fs.readFileSync(new URL('../domain.js',`file://${__filename}`).pathname,'utf8'),context);
const d=context.window.MoneyPlacementDomain;
const accounts=[
  {type:'普通預貯金',role:'protect',balance:15000},
  {type:'定期預金',role:'save',balance:25000},
  {type:'現金',role:'use',balance:5000},
  {type:'投資・運用',role:'grow',balance:40000},
  {type:'その他',role:'unknown',balance:3000},
  {type:'普通預貯金',role:'unknown',balance:2000},
];
assert.deepEqual(JSON.parse(JSON.stringify(d.assetTotals(accounts))),{cash:47000,investment:40000,other:3000,total:90000});
assert.deepEqual(JSON.parse(JSON.stringify(d.roleTotals(accounts))),{use:5000,protect:15000,save:25000,grow:40000});
assert.equal(d.shortfall(12000,5000),7000);
assert.equal(d.shortfall(2000,5000),0);
const state={accounts,monthlyLivingExpense:10000,reserveMonths:6,goals:[
  {target:12000,period:'1年以内'}, {target:9000,period:'1〜3年'}, {target:4000,period:'1年以内'}, {target:500000,period:'3年以上'},
]};
assert.deepEqual(JSON.parse(JSON.stringify(d.cashPlan(state))),{current:47000,useAccounts:5000,plannedGoals:25000,near:30000,monthly:10000,months:6,protect:60000,keep:90000,candidate:0});
assert.equal(d.cashPlan({...state,monthlyLivingExpense:null}).keep,null);
assert.equal(d.cashPlan({...state,monthlyLivingExpense:0,reserveMonths:3,goals:[]}).protect,0);
assert.equal(d.cashPlan({...state,monthlyLivingExpense:0,reserveMonths:3,goals:[]}).candidate,42000);
assert.equal(d.cashPlan({...state,monthlyLivingExpense:10000,reserveMonths:12,goals:[]}).protect,120000);
assert.equal(d.cashPlan({accounts:[],goals:[],monthlyLivingExpense:1000}).months,6);
const zeroTargetFallback=d.cashPlan({...state,goals:[
  {target:0,current:7000,period:'1年以内'}, {target:9000,current:5000,period:'1〜3年'},
]});
assert.equal(zeroTargetFallback.plannedGoals,16000);
assert.equal(zeroTargetFallback.near,21000);
console.log('Calculation checks passed: category totals, unclassified role, shortfall floor, target/current goal fallback, 1-year and 1–3-year planned spending, 3/6/12-month reserve, blank monthly expense and candidate floor.');
