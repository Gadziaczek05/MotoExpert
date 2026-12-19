import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { Plus, Trash2, Wrench, ClipboardList, AlertTriangle } from 'lucide-react'
import { supabase } from './lib/supabase'

type Vehicle = { id: string; make: string; model: string; year: number | null }
type ServiceRecord = { id: string; vehicle_id: string; service_date: string; mileage: number | null; title: string; description: string | null; parts_cost: number; labor_cost: number }
type DiagnosticRecord = { id: string; vehicle_id: string | null; code: string; title: string | null; notes: string | null; status: 'open' | 'verified' | 'resolved'; created_at: string }

export default function ServiceModule({ vehicles }: { vehicles: Vehicle[] }) {
 const [tab,setTab]=useState<'service'|'diagnostics'>('service')
 const [records,setRecords]=useState<ServiceRecord[]>([])
 const [diagnostics,setDiagnostics]=useState<DiagnosticRecord[]>([])
 const [showForm,setShowForm]=useState(false)
 const [vehicleId,setVehicleId]=useState('')
 const [title,setTitle]=useState('')
 const [date,setDate]=useState(new Date().toISOString().slice(0,10))
 const [mileage,setMileage]=useState('')
 const [description,setDescription]=useState('')
 const [parts,setParts]=useState('0')
 const [labor,setLabor]=useState('0')
 const [error,setError]=useState('')
 const [busy,setBusy]=useState(false)

 async function refresh(){
  if(!supabase)return
  const [s,d]=await Promise.all([
   supabase.from('service_records').select('*').order('service_date',{ascending:false}),
   supabase.from('diagnostic_records').select('*').order('created_at',{ascending:false})
  ])
  if(s.error)setError(s.error.message);else setRecords((s.data||[]) as ServiceRecord[])
  if(d.error)setError(d.error.message);else setDiagnostics((d.data||[]) as DiagnosticRecord[])
 }
 useEffect(()=>{void refresh()},[])
 async function addRecord(e:FormEvent){
  e.preventDefault();if(!supabase||!vehicleId||!title.trim())return
  setBusy(true);setError('')
  const {error:e1}=await supabase.from('service_records').insert({vehicle_id:vehicleId,title,service_date:date,mileage:mileage?Number(mileage):null,description:description||null,parts_cost:Number(parts)||0,labor_cost:Number(labor)||0})
  if(e1)setError(e1.message);else{setTitle('');setMileage('');setDescription('');setParts('0');setLabor('0');setShowForm(false);await refresh()}
  setBusy(false)
 }
 async function deleteRecord(id:string){
  if(!supabase||!window.confirm('Usunąć ten wpis serwisowy?'))return
  const {error:e}=await supabase.from('service_records').delete().eq('id',id)
  if(e)setError(e.message);else await refresh()
 }
 async function updateStatus(id:string,status:DiagnosticRecord['status']){
  if(!supabase)return
  const {error:e}=await supabase.from('diagnostic_records').update({status}).eq('id',id)
  if(e)setError(e.message);else await refresh()
 }
 const vehicleName=(id:string|null)=>{const v=vehicles.find(x=>x.id===id);return v? v.make+' '+v.model:'Pojazd nieprzypisany'}
 const total=records.reduce((sum,r)=>sum+Number(r.parts_cost||0)+Number(r.labor_cost||0),0)
 if(!supabase)return <div className="panel empty">Skonfiguruj backend, aby korzystać z historii serwisowej i zapisów diagnostycznych.</div>
 return <><div className="page-heading"><div><span className="eyebrow">OBSŁUGA POJAZDÓW</span><h1>Serwis i diagnostyka</h1><p>Historia napraw, koszty oraz zapisane przypadki diagnostyczne.</p></div>{tab==='service'&&<button className="primary" onClick={()=>setShowForm(!showForm)}><Plus size={17}/> Dodaj wpis</button>}</div>
 <div className="tabs"><button className={tab==='service'?'tab active':'tab'} onClick={()=>setTab('service')}><Wrench size={16}/> Historia serwisowa</button><button className={tab==='diagnostics'?'tab active':'tab'} onClick={()=>setTab('diagnostics')}><AlertTriangle size={16}/> Rejestr diagnostyki</button></div>
 {error&&<div className="notice" role="alert">{error}<button onClick={()=>setError('')}>×</button></div>}
 {tab==='service'&&<><div className="stats"><div className="stat"><span>WPISY SERWISOWE</span><b>{records.length}</b><ClipboardList/></div><div className="stat"><span>ŁĄCZNE KOSZTY</span><b>{total.toLocaleString('pl-PL',{style:'currency',currency:'PLN'})}</b><Wrench/></div><div className="stat"><span>POJAZDY</span><b>{vehicles.length}</b><CarIcon/></div></div>
 {showForm&&<form className="panel form-grid" onSubmit={addRecord}><label>Pojazd<select required value={vehicleId} onChange={e=>setVehicleId(e.target.value)}><option value="">Wybierz pojazd</option>{vehicles.map(v=><option key={v.id} value={v.id}>{v.make} {v.model} {v.year||''}</option>)}</select></label><label>Rodzaj usługi<input required value={title} onChange={e=>setTitle(e.target.value)} placeholder="np. Wymiana oleju"/></label><label>Data<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label><label>Przebieg, km<input type="number" min="0" value={mileage} onChange={e=>setMileage(e.target.value)}/></label><label>Koszt części, zł<input type="number" min="0" step="0.01" value={parts} onChange={e=>setParts(e.target.value)}/></label><label>Koszt robocizny, zł<input type="number" min="0" step="0.01" value={labor} onChange={e=>setLabor(e.target.value)}/></label><label className="full-field">Opis<input value={description} onChange={e=>setDescription(e.target.value)} placeholder="Zakres wykonanych prac, użyte części..."/></label><div className="form-actions"><button className="primary" disabled={busy||!vehicles.length}>Zapisz wpis</button><button type="button" className="ghost" onClick={()=>setShowForm(false)}>Anuluj</button></div></form>}
 {records.length?records.map(r=><div className="panel record-row" key={r.id}><div className="record-icon"><Wrench/></div><div className="record-main"><b>{r.title}</b><small>{vehicleName(r.vehicle_id)} · {new Date(r.service_date+'T12:00:00').toLocaleDateString('pl-PL')} · {r.mileage? r.mileage.toLocaleString('pl-PL')+' km':'Brak przebiegu'}</small>{r.description&&<p>{r.description}</p>}</div><div className="record-cost"><b>{(Number(r.parts_cost)+Number(r.labor_cost)).toLocaleString('pl-PL',{style:'currency',currency:'PLN'})}</b><small>Części {Number(r.parts_cost).toFixed(2)} zł · Robocizna {Number(r.labor_cost).toFixed(2)} zł</small></div><button className="icon-btn" title="Usuń wpis" onClick={()=>void deleteRecord(r.id)}><Trash2 size={16}/></button></div>):<div className="panel empty">Brak wpisów. Dodaj pierwszą naprawę lub przegląd.</div>}</>}
 {tab==='diagnostics'&&(diagnostics.length?diagnostics.map(d=><div className="panel record-row" key={d.id}><div className="record-icon warning-icon"><AlertTriangle/></div><div className="record-main"><b>{d.code} · {d.title||'Zapis diagnostyczny'}</b><small>{vehicleName(d.vehicle_id)} · {new Date(d.created_at).toLocaleString('pl-PL')}</small>{d.notes&&<p>{d.notes}</p>}</div><select className="status-select" value={d.status} onChange={e=>void updateStatus(d.id,e.target.value as DiagnosticRecord['status'])}><option value="open">Otwarty</option><option value="verified">Zweryfikowany</option><option value="resolved">Rozwiązany</option></select></div>):<div className="panel empty">Brak zapisanych przypadków diagnostycznych. Rejestr będzie zasilany po dodaniu funkcji zapisywania diagnoz.</div>)}
 </>
}
function CarIcon(){return <ClipboardList/>}
