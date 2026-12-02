/* Pure workbook-aligned calculations. This module reads no browser storage and performs no network access. */
(() => {
  'use strict';
  const ROLE_KEYS=['use','protect','save','grow'];
  const amount=value=>Number(value)||0;
  const shortfall=(target,current)=>Math.max(amount(target)-amount(current),0);
  function assetTotals(accounts=[]){const totals={cash:0,investment:0,other:0,total:0};for(const a of accounts){const b=amount(a.balance);if(['普通預貯金','定期預金','現金'].includes(a.type))totals.cash+=b;else if(a.type==='投資・運用')totals.investment+=b;else totals.other+=b}totals.total=totals.cash+totals.investment+totals.other;return totals}
  function roleTotals(accounts=[]){const totals=Object.fromEntries(ROLE_KEYS.map(k=>[k,0]));for(const a of accounts)if(Object.hasOwn(totals,a.role))totals[a.role]+=amount(a.balance);return totals}
  function cashPlan(state){const accounts=state.accounts||[],goals=state.goals||[],assets=assetTotals(accounts),useAccounts=accounts.filter(a=>a.role==='use').reduce((sum,a)=>sum+amount(a.balance),0),plannedGoals=goals.filter(g=>['1年以内','1〜3年'].includes(g.period)).reduce((sum,g)=>sum+(amount(g.target)===0?amount(g.current):amount(g.target)),0),near=useAccounts+plannedGoals,monthly=state.monthlyLivingExpense===null||state.monthlyLivingExpense===undefined?null:amount(state.monthlyLivingExpense),months=[3,6,12].includes(Number(state.reserveMonths))?Number(state.reserveMonths):6,protect=monthly===null?null:monthly*months,keep=protect===null?null:near+protect;return {current:assets.cash,useAccounts,plannedGoals,near,monthly,months,protect,keep,candidate:keep===null?null:Math.max(assets.cash-keep,0)}}
  window.MoneyPlacementDomain={shortfall,assetTotals,roleTotals,cashPlan};
})();
