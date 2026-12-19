/* MotoExpert vehicle data loader
 * Data: gor3a/vehicle-makes-models, licensed under ODbL 1.0.
 * Source facts compiled from autoevolution.com; see DATA-SOURCES.md.
 * Loads one make at a time to avoid downloading the 90+ MB aggregate file.
 */
(()=> {
 const API='https://api.github.com/repos/gor3a/vehicle-makes-models/contents/data/json?ref=main';
 const RAW='https://raw.githubusercontent.com/gor3a/vehicle-makes-models/main/data/json/';
 const cache=new Map();
 let makes=[];
 async function init(){
  if(makes.length)return makes;
  const response=await fetch(API,{headers:{Accept:'application/vnd.github+json'}});
  if(!response.ok)throw new Error('Nie można pobrać indeksu marek ('+response.status+')');
  const files=await response.json();
  makes=files.filter(f=>f.name.endsWith('.json')&&f.name!=='all.json').map(f=>({slug:f.name.slice(0,-5),name:f.name.slice(0,-5)}));
  const names={'alfa-romeo':'Alfa Romeo','aston-martin':'Aston Martin','mercedes-benz':'Mercedes-Benz','land-rover':'Land Rover','rolls-royce':'Rolls-Royce','great-wall':'Great Wall','maruti-suzuki':'Maruti Suzuki','iran-khodro':'Iran Khodro','gordon-murray-automotive':'Gordon Murray Automotive','li-auto':'Li Auto','lynk-co':'Lynk & Co','el-nasr':'El Nasr','fso':'FSO','gaz':'GAZ','kgm':'KGM','ds':'DS','byd':'BYD','mg':'MG','bmw':'BMW','acura':'Acura','audi':'Audi','citroen':'Citroën','cupra':'Cupra','dacia':'Dacia','daewoo':'Daewoo','daihatsu':'Daihatsu','dodge':'Dodge','fiat':'Fiat','ford':'Ford','ferrari':'Ferrari','honda':'Honda','hyundai':'Hyundai','jeep':'Jeep','kia':'Kia','lada':'Lada','mazda':'Mazda','mercedes-amg':'Mercedes-AMG','mitsubishi':'Mitsubishi','nissan':'Nissan','opel':'Opel','peugeot':'Peugeot','porsche':'Porsche','renault':'Renault','seat':'SEAT','skoda':'Škoda','subaru':'Subaru','suzuki':'Suzuki','tesla':'Tesla','toyota':'Toyota','volkswagen':'Volkswagen','volvo':'Volvo'};
  makes=makes.map(x=>({...x,name:names[x.slug]||x.name.split('-').map(w=>w.charAt(0).toUpperCase()+w.slice(1)).join(' ')})).sort((a,b)=>a.name.localeCompare(b.name,'pl'));
  return makes;
 }
 async function loadMake(name){
  await init();
  const match=makes.find(x=>x.name===name);
  if(!match)return[];
  if(cache.has(match.slug))return cache.get(match.slug);
  const response=await fetch(RAW+match.slug+'.json');
  if(!response.ok)throw new Error('Błąd pobierania danych marki '+name);
  const payload=await response.json(),entries=[];
  (payload.makes||[]).forEach(make=>(make.models||[]).forEach(model=>{
   const generations=model.generations||[];
   if(generations.length)generations.forEach(gen=>entries.push({make:make.name,model:model.name,years:[gen.name||[gen.yearStart,gen.yearEnd].filter(Boolean).join('–')].filter(Boolean),type:gen.bodyType||'pojazd',generation:gen.name,yearStart:gen.yearStart,yearEnd:gen.yearEnd,engines:gen.engines||[]}));
   else entries.push({make:make.name,model:model.name,years:[[model.yearStart,model.yearEnd].filter(Boolean).join('–')],type:'pojazd',engines:[]});
  }));
  cache.set(match.slug,entries);return entries;
 }
 window.VehicleDB={init,loadMake,get makes(){return makes.map(x=>x.name)}};
})();