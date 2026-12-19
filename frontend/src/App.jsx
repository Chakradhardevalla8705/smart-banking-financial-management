import React, { useEffect, useMemo, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

const API = 'http://localhost:8080/api';
const emptyForm = {description:'',amount:'',type:'EXPENSE',category:'Food',transactionDate:new Date().toISOString().slice(0,10),merchant:''};

export default function App(){
 const [transactions,setTransactions]=useState([]);
 const [budgets,setBudgets]=useState([]);
 const [dashboard,setDashboard]=useState({income:0,expense:0,balance:0,categoryTotals:{},fraudAlerts:[],transactionCount:0});
 const [form,setForm]=useState(emptyForm);
 const [budget,setBudget]=useState({category:'Food',monthlyLimit:'',monthValue:new Date().getMonth()+1,yearValue:new Date().getFullYear()});
 const [error,setError]=useState('');
 const [tab,setTab]=useState('Overview');

 async function load(){
  try{
   const [t,b,d]=await Promise.all([fetch(`${API}/transactions`),fetch(`${API}/budgets`),fetch(`${API}/dashboard`)]);
   if(!t.ok||!b.ok||!d.ok) throw new Error('Backend request failed');
   setTransactions(await t.json());setBudgets(await b.json());setDashboard(await d.json());setError('');
  }catch(e){setError('Cannot connect to backend. Start MySQL, Python ML service, and Spring Boot, then refresh.');}
 }
 useEffect(()=>{load();},[]);
 const chartData=useMemo(()=>Object.entries(dashboard.categoryTotals||{}).map(([category,total])=>({category,total:Number(total)})),[dashboard]);
 async function addTransaction(e){
  e.preventDefault();setError('');
  try{
   const res=await fetch(`${API}/transactions`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...form,amount:Number(form.amount)})});
   if(!res.ok) throw new Error((await res.text())||'Could not save transaction');
   setForm(emptyForm);await load();
  }catch(err){setError(err.message);}
 }
 async function addBudget(e){
  e.preventDefault();
  try{
   const res=await fetch(`${API}/budgets`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...budget,monthlyLimit:Number(budget.monthlyLimit),monthValue:Number(budget.monthValue),yearValue:Number(budget.yearValue)})});
   if(!res.ok) throw new Error('Could not save budget. Check values; category/month/year must be unique.');
   setBudget({...budget,monthlyLimit:''});await load();
  }catch(err){setError(err.message);}
 }
 async function removeTransaction(id){await fetch(`${API}/transactions/${id}`,{method:'DELETE'});load();}
 const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n||0));
 return <div className="app">
  <aside className="sidebar"><div className="brand"><span className="brandIcon">₹</span><span>SmartBank</span></div><p className="muted sideLabel">WORKSPACE</p>
   {['Overview','Transactions','Budgets','Fraud Alerts'].map(x=><button key={x} className={tab===x?'nav active':'nav'} onClick={()=>setTab(x)}>{x==='Overview'?'▦':x==='Transactions'?'↔':x==='Budgets'?'◷':'⚑'} <span>{x}</span></button>)}
   <div className="sideFoot">PERSONAL FINANCE<br/><small>Demo workspace</small></div>
  </aside>
  <main className="main"><header><div><p className="eyebrow">PERSONAL FINANCE</p><h1>{tab}</h1><p className="muted">Track your money with clarity and confidence.</p></div><div className="avatar">CD</div></header>
   {error&&<div className="error">{error}</div>}
   {tab==='Overview'&&<><section className="stats">
    <div className="stat"><p>Total balance</p><h2>{money(dashboard.balance)}</h2><small>Income minus expenses</small></div>
    <div className="stat"><p>Total income</p><h2 className="green">{money(dashboard.income)}</h2><small>Recorded income</small></div>
    <div className="stat"><p>Total expenses</p><h2>{money(dashboard.expense)}</h2><small>Recorded expenses</small></div>
    <div className="stat"><p>Fraud alerts</p><h2 className="orange">{dashboard.fraudAlerts?.length||0}</h2><small>Transactions flagged for review</small></div>
   </section><section className="grid2"><div className="panel"><div className="panelHead"><h3>Spending by category</h3><span className="muted">All recorded expenses</span></div>
    {chartData.length?<div className="chart"><ResponsiveContainer width="100%" height="260"><BarChart data={chartData}><XAxis dataKey="category"/><YAxis/><Tooltip formatter={v=>money(v)}/><Bar dataKey="total" fill="#5268e8" radius={[6,6,0,0]}/></BarChart></ResponsiveContainer></div>:<p className="empty">Add expense transactions to see your chart.</p>}
   </div><div className="panel"><div className="panelHead"><h3>Recent transactions</h3><button className="link" onClick={()=>setTab('Transactions')}>View all</button></div>
    {transactions.slice(-5).reverse().map(t=><div className="transaction" key={t.id}><div className="txIcon">{t.type==='INCOME'?'↙':'↗'}</div><div className="txInfo"><b>{t.description}</b><small>{t.category} · {t.transactionDate}</small></div><strong className={t.type==='INCOME'?'green':''}>{t.type==='INCOME'?'+':'-'}{money(t.amount)}</strong></div>)}
    {!transactions.length&&<p className="empty">No transactions yet.</p>}
   </div></section></>}
   {tab==='Transactions'&&<section className="grid2"><div className="panel"><h3>Add transaction</h3><form onSubmit={addTransaction} className="form">
    <label>Description<input required value={form.description} onChange={e=>setForm({...form,description:e.target.value})} placeholder="e.g. Grocery shopping"/></label>
    <div className="formrow"><label>Amount (₹)<input required type="number" min="1" step="0.01" value={form.amount} onChange={e=>setForm({...form,amount:e.target.value})}/></label><label>Type<select value={form.type} onChange={e=>setForm({...form,type:e.target.value})}><option>EXPENSE</option><option>INCOME</option></select></label></div>
    <div className="formrow"><label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}>{['Food','Travel','Shopping','Bills','Health','Education','Other','Salary'].map(c=><option>{c}</option>)}</select></label><label>Date<input type="date" value={form.transactionDate} onChange={e=>setForm({...form,transactionDate:e.target.value})}/></label></div>
    <label>Merchant<input value={form.merchant} onChange={e=>setForm({...form,merchant:e.target.value})} placeholder="Optional"/></label><button className="primary">Save transaction</button>
   </form></div><div className="panel"><h3>All transactions</h3>{transactions.slice().reverse().map(t=><div className="transaction" key={t.id}><div className="txInfo"><b>{t.description}</b><small>{t.category} · {t.transactionDate}{t.fraudFlag?' · ⚑ Review alert':''}</small></div><strong>{t.type==='INCOME'?'+':'-'}{money(t.amount)}</strong><button className="delete" onClick={()=>removeTransaction(t.id)}>×</button></div>)}</div></section>}
   {tab==='Budgets'&&<section className="grid2"><div className="panel"><h3>Create monthly budget</h3><form className="form" onSubmit={addBudget}><label>Category<select value={budget.category} onChange={e=>setBudget({...budget,category:e.target.value})}>{['Food','Travel','Shopping','Bills','Health','Education','Other'].map(c=><option>{c}</option>)}</select></label><label>Monthly limit (₹)<input type="number" min="1" required value={budget.monthlyLimit} onChange={e=>setBudget({...budget,monthlyLimit:e.target.value})}/></label><div className="formrow"><label>Month<input type="number" min="1" max="12" value={budget.monthValue} onChange={e=>setBudget({...budget,monthValue:e.target.value})}/></label><label>Year<input type="number" min="2020" value={budget.yearValue} onChange={e=>setBudget({...budget,yearValue:e.target.value})}/></label></div><button className="primary">Save budget</button></form></div><div className="panel"><h3>Your budgets</h3>{budgets.map(b=><div className="budgetRow" key={b.id}><b>{b.category}</b><span>{money(b.monthlyLimit)} / month</span><small>{b.monthValue}/{b.yearValue}</small></div>)}{!budgets.length&&<p className="empty">No budgets created yet.</p>}</div></section>}
   {tab==='Fraud Alerts'&&<section className="panel"><h3>Transactions requiring review</h3><p className="muted">Demo ML anomaly score. A flag is not proof of fraud.</p>{(dashboard.fraudAlerts||[]).map(t=><div className="alert" key={t.id}><div><b>{t.description} · {money(t.amount)}</b><small>{t.merchant||'Unknown merchant'} · {t.transactionDate}</small></div><span>Risk score: {Math.round((t.fraudScore||0)*100)}%</span></div>)}{!dashboard.fraudAlerts?.length&&<p className="empty">No transactions are currently flagged.</p>}</section>}
   <footer>SmartBank · Educational portfolio project · Sample/demo data only</footer>
  </main>
 </div>
}
