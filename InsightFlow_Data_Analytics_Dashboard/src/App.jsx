import React, { useMemo, useRef, useState } from 'react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
 Chart as ChartJS, CategoryScale, LinearScale, BarElement, PointElement, LineElement,
 ArcElement, Tooltip, Legend, Filler
} from 'chart.js';
ChartJS.register(CategoryScale, LinearScale, BarElement, PointElement, LineElement, ArcElement, Tooltip, Legend, Filler);

const sample = [
 {Date:'2026-01-04',Region:'West',Category:'Electronics',Product:'Headphones',Sales:12500,Profit:3200,Quantity:5},
 {Date:'2026-01-08',Region:'North',Category:'Furniture',Product:'Desk',Sales:18200,Profit:4100,Quantity:2},
 {Date:'2026-01-13',Region:'South',Category:'Electronics',Product:'Keyboard',Sales:8600,Profit:2100,Quantity:8},
 {Date:'2026-01-19',Region:'East',Category:'Office Supplies',Product:'Notebook',Sales:3400,Profit:900,Quantity:20},
 {Date:'2026-02-02',Region:'West',Category:'Furniture',Product:'Chair',Sales:22400,Profit:5600,Quantity:4},
 {Date:'2026-02-09',Region:'North',Category:'Electronics',Product:'Monitor',Sales:31500,Profit:7800,Quantity:3},
 {Date:'2026-02-14',Region:'South',Category:'Office Supplies',Product:'Pen set',Sales:2800,Profit:650,Quantity:14},
 {Date:'2026-02-23',Region:'East',Category:'Electronics',Product:'Mouse',Sales:6400,Profit:1700,Quantity:9},
 {Date:'2026-03-03',Region:'West',Category:'Electronics',Product:'Speaker',Sales:15800,Profit:3900,Quantity:6},
 {Date:'2026-03-11',Region:'North',Category:'Furniture',Product:'Bookshelf',Sales:19600,Profit:4300,Quantity:2},
 {Date:'2026-03-17',Region:'South',Category:'Electronics',Product:'Webcam',Sales:11200,Profit:2800,Quantity:5},
 {Date:'2026-03-26',Region:'East',Category:'Office Supplies',Product:'Paper',Sales:4200,Profit:1100,Quantity:18}
];
const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(n||0);
const numeric = v => Number(String(v??'').replace(/[,₹$% ]/g,'')) || 0;
const colors = ['#6c7cff','#27c6a5','#ffb454','#ed7295','#9b83ed','#55a9db'];
function App(){
 const [rows,setRows]=useState(sample), [fileName,setFileName]=useState('Sample sales data'), [search,setSearch]=useState(''), [region,setRegion]=useState('All'), [category,setCategory]=useState('All'), [notice,setNotice]=useState('');
 const inputRef=useRef(null);
 const regions=[...new Set(rows.map(r=>String(r.Region??'Unknown')))];
 const categories=[...new Set(rows.map(r=>String(r.Category??'Unknown')))];
 const filtered=useMemo(()=>rows.filter(r=>(region==='All'||String(r.Region??'Unknown')===region)&&(category==='All'||String(r.Category??'Unknown')===category)&&Object.values(r).join(' ').toLowerCase().includes(search.toLowerCase())),[rows,region,category,search]);
 const totalSales=filtered.reduce((a,r)=>a+numeric(r.Sales),0), totalProfit=filtered.reduce((a,r)=>a+numeric(r.Profit),0), units=filtered.reduce((a,r)=>a+numeric(r.Quantity),0);
 const avg=filtered.length?totalSales/filtered.length:0;
 const byCategory=Object.entries(filtered.reduce((a,r)=>{let k=r.Category||'Other';a[k]=(a[k]||0)+numeric(r.Sales);return a;},{}));
 const byRegion=Object.entries(filtered.reduce((a,r)=>{let k=r.Region||'Other';a[k]=(a[k]||0)+numeric(r.Sales);return a;},{}));
 const byMonth=Object.entries(filtered.reduce((a,r)=>{let d=new Date(r.Date);let k=isNaN(d)?String(r.Date||'Unknown'):d.toLocaleString('en-US',{month:'short',year:'2-digit'});a[k]=(a[k]||0)+numeric(r.Sales);return a;},{}));
 const chartOpts={responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#aeb9cc',usePointStyle:true,boxWidth:8}},tooltip:{backgroundColor:'#111b2d',padding:12}},scales:{x:{ticks:{color:'#8290a7'},grid:{display:false}},y:{ticks:{color:'#8290a7'},grid:{color:'rgba(150,165,190,.10)'}}}};
 function importFile(file){
  if(!file)return; setNotice('');
  const ext=file.name.split('.').pop().toLowerCase();
  const done=data=>{const clean=data.filter(x=>x&&Object.keys(x).length);if(!clean.length){setNotice('No rows found in this file.');return;}setRows(clean);setFileName(file.name);setRegion('All');setCategory('All');setSearch('');setNotice(`Imported ${clean.length} rows successfully.`);};
  if(ext==='csv') Papa.parse(file,{header:true,skipEmptyLines:true,dynamicTyping:true,complete:r=>done(r.data),error:()=>setNotice('Could not read this CSV file.')});
  else if(['xlsx','xls'].includes(ext)){const reader=new FileReader();reader.onload=e=>{try{const wb=XLSX.read(e.target.result,{type:'array'});done(XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]],{defval:''}));}catch{setNotice('Could not read this spreadsheet.');}};reader.readAsArrayBuffer(file);}
  else setNotice('Please choose a CSV, XLS or XLSX file.');
 }
 function downloadCSV(){const csv=Papa.unparse(filtered);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='insightflow-report.csv';a.click();URL.revokeObjectURL(a.href);}
 function downloadSummary(){const content=[['InsightFlow Analytics Report'],['Dataset',fileName],['Rows',filtered.length],['Total sales',totalSales],['Total profit',totalProfit],['Units sold',units],[],['Category','Sales'],...byCategory];const csv=Papa.unparse(content);const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='analytics-summary.csv';a.click();URL.revokeObjectURL(a.href);}
 const best=byCategory.sort((a,b)=>b[1]-a[1])[0];
 return <div className="app-shell">
  <aside className="sidebar"><div className="brand"><span className="brand-mark">i</span><span>insight<span className="brand-light">flow</span></span></div>
   <div className="workspace-label">WORKSPACE</div><button className="nav active">▦ <span>Overview</span></button><button className="nav" onClick={()=>document.getElementById('charts').scrollIntoView({behavior:'smooth'})}>◫ <span>Analytics</span></button><button className="nav" onClick={()=>document.getElementById('data-table').scrollIntoView({behavior:'smooth'})}>▤ <span>Data table</span></button>
   <div className="sidebar-bottom"><div className="avatar">A</div><div><b>Analytics workspace</b><small>Personal account</small></div></div>
  </aside>
  <main className="main"><header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <b>Overview</b></div><div className="top-actions"><span className="live-dot"></span><span>All changes saved</span><button className="profile">A</button></div></header>
   <section className="page-heading"><div><div className="eyebrow">YOUR DATA, MADE CLEAR</div><h1>Analytics overview</h1><p>Turn raw data into clear, actionable insights.</p></div><div className="heading-actions"><input ref={inputRef} type="file" accept=".csv,.xlsx,.xls" hidden onChange={e=>importFile(e.target.files[0])}/><button className="button secondary" onClick={()=>{setRows(sample);setFileName('Sample sales data');setNotice('Sample dataset restored.')}}>↻ Reset data</button><button className="button primary" onClick={()=>inputRef.current.click()}>＋ Upload dataset</button></div></section>
   {notice&&<div className="notice">{notice}</div>}
   <section className="dataset-bar"><div className="file-icon">▤</div><div className="dataset-info"><b>{fileName}</b><small>{filtered.length} rows shown · {Object.keys(rows[0]||{}).length} columns · CSV / Excel</small></div><span className="dataset-status"><i></i> Ready</span><button className="text-button" onClick={()=>inputRef.current.click()}>Change file</button></section>
   <section className="filters"><div className="filter-title">⌁ Filters</div><select value={region} onChange={e=>setRegion(e.target.value)}><option>All</option>{regions.map(x=><option key={x}>{x}</option>)}</select><select value={category} onChange={e=>setCategory(e.target.value)}><option>All</option>{categories.map(x=><option key={x}>{x}</option>)}</select><div className="search-box">⌕ <input placeholder="Search records..." value={search} onChange={e=>setSearch(e.target.value)}/></div><button className="clear-button" onClick={()=>{setRegion('All');setCategory('All');setSearch('')}}>Clear filters</button></section>
   <section className="kpi-grid"><KPI label="Total sales" value={money(totalSales)} icon="↗" tint="blue" foot="Revenue across filtered data"/><KPI label="Total profit" value={money(totalProfit)} icon="◈" tint="green" foot="Profit across filtered data"/><KPI label="Units sold" value={units.toLocaleString('en-IN')} icon="▣" tint="orange" foot="Total quantity sold"/><KPI label="Average sale" value={money(avg)} icon="⌁" tint="purple" foot="Average revenue per record"/></section>
   <section id="charts" className="charts-grid"><div className="panel wide"><div className="panel-head"><div><h3>Sales performance</h3><p>Revenue trend across your dataset</p></div><span className="mini-tag">BY DATE</span></div><div className="chart-area"><Line data={{labels:byMonth.map(x=>x[0]),datasets:[{label:'Sales',data:byMonth.map(x=>x[1]),borderColor:'#7183ff',backgroundColor:'rgba(113,131,255,.12)',fill:true,tension:.38,pointRadius:4,pointBackgroundColor:'#7183ff'}]}} options={chartOpts}/></div></div>
    <div className="panel"><div className="panel-head"><div><h3>Sales by category</h3><p>Category contribution</p></div></div><div className="doughnut-area"><Doughnut data={{labels:byCategory.map(x=>x[0]),datasets:[{data:byCategory.map(x=>x[1]),backgroundColor:colors,borderWidth:0,hoverOffset:5}]}} options={{...chartOpts,cutout:'70%',scales:{}}}/></div><div className="legend-list">{byCategory.map((x,i)=><div key={x[0]}><span><i style={{background:colors[i%colors.length]}}></i>{x[0]}</span><b>{money(x[1])}</b></div>)}</div></div>
    <div className="panel"><div className="panel-head"><div><h3>Sales by region</h3><p>Compare regional performance</p></div></div><div className="chart-area region-chart"><Bar data={{labels:byRegion.map(x=>x[0]),datasets:[{label:'Sales',data:byRegion.map(x=>x[1]),backgroundColor:'#27c6a5',borderRadius:6,barThickness:24}]}} options={{...chartOpts,indexAxis:'y',plugins:{...chartOpts.plugins,legend:{display:false}}}}/></div></div>
   </section>
   <section className="insights panel"><div className="insight-symbol">✦</div><div className="insight-copy"><h3>Quick insights</h3><p>{best?`“${best[0]}” is your top sales category with ${money(best[1])} in revenue.`:'Upload a dataset to discover category insights.'} {filtered.length?`Your current view contains ${filtered.length} records and ${money(totalSales)} in total sales.`:''}</p></div><span className="insight-label">AUTO-GENERATED</span></section>
   <section id="data-table" className="panel table-panel"><div className="panel-head table-heading"><div><h3>Data preview</h3><p>Explore the records in your dataset</p></div><div className="table-actions"><button className="button secondary small" onClick={downloadCSV}>↓ Export filtered CSV</button><button className="button primary small" onClick={downloadSummary}>↓ Export summary</button></div></div><div className="table-wrap"><table><thead><tr>{Object.keys(rows[0]||{}).map(k=><th key={k}>{k}</th>)}</tr></thead><tbody>{filtered.slice(0,12).map((r,i)=><tr key={i}>{Object.keys(rows[0]||{}).map(k=><td key={k}>{typeof r[k]==='number'&&['Sales','Profit'].includes(k)?money(r[k]):String(r[k]??'—')}</td>)}</tr>)}</tbody></table>{!filtered.length&&<div className="empty">No matching records. Try clearing your filters.</div>}</div><div className="table-footer">Showing {Math.min(filtered.length,12)} of {filtered.length} filtered records <span>Preview limited to 12 rows</span></div></section>
   <footer>© 2026 InsightFlow <span>Built for smarter decisions.</span></footer>
  </main>
 </div>
}
function KPI({label,value,icon,tint,foot}){return <div className="kpi panel"><div className="kpi-top"><span>{label}</span><i className={tint}>{icon}</i></div><strong>{value}</strong><small>{foot}</small></div>}
export default App;