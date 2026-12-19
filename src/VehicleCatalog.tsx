import { useEffect, useMemo, useState } from 'react'
import { Search, CarFront, LoaderCircle } from 'lucide-react'

type Engine = { label: string; fuelType?: string; cylinders?: number; displacementCc?: number; powerHp?: number; torqueNm?: number; transmission?: string; drivetrain?: string }
type Generation = { name?: string; yearStart?: number | null; yearEnd?: number | null; bodyType?: string | null; engines?: Engine[] }
type Model = { name: string; yearStart?: number | null; yearEnd?: number | null; generations?: Generation[] }
type MakeData = { makes?: { name: string; models?: Model[] }[] }
type Make = { slug: string; name: string }

type Props = { onUseVehicle?: (make: string, model: string, year: string, engine: string) => void }

const API='https://api.github.com/repos/gor3a/vehicle-makes-models/contents/data/json?ref=main'
const RAW='https://raw.githubusercontent.com/gor3a/vehicle-makes-models/main/data/json/'
const names: Record<string,string> = {'alfa-romeo':'Alfa Romeo','aston-martin':'Aston Martin','mercedes-benz':'Mercedes-Benz','land-rover':'Land Rover','rolls-royce':'Rolls-Royce','great-wall':'Great Wall','maruti-suzuki':'Maruti Suzuki','iran-khodro':'Iran Khodro','gordon-murray-automotive':'Gordon Murray Automotive','li-auto':'Li Auto','lynk-co':'Lynk & Co','fso':'FSO','gaz':'GAZ','kgm':'KGM','ds':'DS','byd':'BYD','mg':'MG','bmw':'BMW','citroen':'Citroën','skoda':'Škoda','volkswagen':'Volkswagen'}

export default function VehicleCatalog({onUseVehicle}:Props){
 const [makes,setMakes]=useState<Make[]>([])
 const [data,setData]=useState<MakeData|null>(null)
 const [make,setMake]=useState('')
 const [model,setModel]=useState('')
 const [generation,setGeneration]=useState('')
 const [engine,setEngine]=useState('')
 const [search,setSearch]=useState('')
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState('')
 useEffect(()=>{let active=true;fetch(API,{headers:{Accept:'application/vnd.github+json'}}).then(r=>{if(!r.ok)throw new Error('Nie udało się pobrać indeksu marek.');return r.json()}).then((files: {name:string}[])=>{if(!active)return;setMakes(files.filter(f=>f.name.endsWith('.json')&&f.name!=='all.json').map(f=>{const slug=f.name.slice(0,-5);return{slug,name:names[slug]||slug.split('-').map(x=>x[0]?.toUpperCase()+x.slice(1)).join(' ')}}).sort((a,b)=>a.name.localeCompare(b.name,'pl')))}).catch(e=>active&&setError(e.message));return()=>{active=false}},[])
 useEffect(()=>{if(!make){setData(null);return}let active=true;setBusy(true);setError('');setModel('');setGeneration('');setEngine('');const selected=makes.find(x=>x.name===make);if(!selected){setBusy(false);return}fetch(RAW+selected.slug+'.json').then(r=>{if(!r.ok)throw new Error('Nie udało się pobrać modeli tej marki.');return r.json()}).then((json:MakeData)=>{if(active)setData(json)}).catch(e=>active&&setError(e.message)).finally(()=>active&&setBusy(false));return()=>{active=false}},[make,makes])
 const models=useMemo(()=>data?.makes?.flatMap(x=>x.models||[])||[],[data])
 const selectedModel=models.find(x=>x.name===model)
 const generations=selectedModel?.generations?.length?selectedModel.generations:[{name:'Dane bez podziału na generacje',yearStart:selectedModel?.yearStart,yearEnd:selectedModel?.yearEnd,engines:[]}]
 const selectedGeneration=generations.find(x=>(x.name||'')===generation)
 const engines=selectedGeneration?.engines||[]
 const selectedEngine=engines.find(x=>x.label===engine)
 const filteredMakes=makes.filter(x=>x.name.toLowerCase().includes(search.toLowerCase()))
 const yearLabel=(a?:number|null,b?:number|null)=>a?(b? a+'–'+b : a+'–obecnie'):'Rok niepodany'
 const useSelection=()=>{if(!make||!model)return;const gen=selectedGeneration;const yearValue=gen?.yearStart?String(gen.yearStart):selectedModel?.yearStart?String(selectedModel.yearStart):'';onUseVehicle?.(make,model,yearValue,selectedEngine?.label||'')}
 return <div><div className="page-heading"><div><span className="eyebrow">BAZA POJAZDÓW</span><h1>Katalog samochodów</h1><p>Wybierz markę, model, generację i wariant silnika.</p></div></div>
 <div className="panel catalog-panel"><div className="searchbox"><Search/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Filtruj marki..."/></div>
 <div className="catalog-grid"><label>Marka<select value={make} onChange={e=>setMake(e.target.value)}><option value="">Wybierz markę</option>{filteredMakes.map(x=><option key={x.slug} value={x.name}>{x.name}</option>)}</select></label>
 <label>Model<select value={model} disabled={!make||busy} onChange={e=>{setModel(e.target.value);setGeneration('');setEngine('')}}><option value="">Wybierz model</option>{models.map((x,i)=><option key={x.name+'-'+i} value={x.name}>{x.name}</option>)}</select></label>
 <label>Generacja<select value={generation} disabled={!model} onChange={e=>{setGeneration(e.target.value);setEngine('')}}><option value="">Wybierz generację</option>{generations.map((x,i)=><option key={(x.name||'gen')+'-'+i} value={x.name||''}>{x.name||'Generacja'} · {yearLabel(x.yearStart,x.yearEnd)}</option>)}</select></label>
 <label>Silnik<select value={engine} disabled={!generation||!engines.length} onChange={e=>setEngine(e.target.value)}><option value="">{engines.length?'Wybierz silnik':'Brak danych o silnikach'}</option>{engines.map((x,i)=><option key={x.label+'-'+i} value={x.label}>{x.label}</option>)}</select></label></div>
 {busy&&<p className="catalog-status"><LoaderCircle size={16}/> Pobieranie modeli...</p>}{error&&<p className="catalog-error">{error}</p>}
 {selectedModel&&<div className="catalog-detail"><div className="catalog-detail-head"><CarFront/><div><b>{make} {model}</b><small>{selectedGeneration?.name||'Wybierz generację'} · {yearLabel(selectedGeneration?.yearStart,selectedGeneration?.yearEnd)}</small></div></div>
 {selectedEngine?<div className="spec-grid">{[['Paliwo',selectedEngine.fuelType],['Pojemność',selectedEngine.displacementCc?selectedEngine.displacementCc+' cm³':undefined],['Moc',selectedEngine.powerHp?selectedEngine.powerHp+' KM':undefined],['Moment',selectedEngine.torqueNm?selectedEngine.torqueNm+' Nm':undefined],['Cylindry',selectedEngine.cylinders],['Skrzynia',selectedEngine.transmission],['Napęd',selectedEngine.drivetrain]].filter(x=>x[1]).map(x=><div key={String(x[0])}><small>{x[0]}</small><b>{x[1]}</b></div>)}</div>:<p className="muted">Wybierz wariant silnika, aby wyświetlić dostępne parametry.</p>}
 <button className="primary" disabled={!generation} onClick={useSelection}>Użyj danych w garażu</button></div>}
 </div><p className="catalog-disclaimer">Źródło danych: vehicle-makes-models, licencja ODbL 1.0. Dane katalogowe mogą być niepełne i nie stanowią dokumentacji producenta. Dostępność modeli i parametrów zależy od źródła.</p></div>
}
