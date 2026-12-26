import {sqlClient} from "@/lib/db";
async function getScenario(id:string){
 const sql=sqlClient(); if(!sql || !/^\\d+$/.test(id)) return null;
 try { const rows=await sql`SELECT id,name,workload,result,created_at FROM scenarios WHERE id=${id} LIMIT 1`;
 if(!rows.length)return null; const r:any=rows[0];
 return {...r,workload:typeof r.workload==="string"?JSON.parse(r.workload):r.workload,result:typeof r.result==="string"?JSON.parse(r.result):r.result};
 } catch { return null; }
}
const inr=(n:number)=>"₹"+Math.round(n).toLocaleString("en-IN");
export default async function ScenarioPage({params}:{params:{id:string}}){
 const s=await getScenario(params.id);
 return <main className="shell"><a href="/" style={{color:"#6ce0c3"}}>← CloudWise dashboard</a>
 {!s?<section className="panel" style={{marginTop:20}}><h1>Scenario unavailable</h1><p className="muted">The scenario may not exist or database configuration is missing.</p></section>
 :<section className="panel" style={{marginTop:20}}><div className="eyebrow">SHARED SCENARIO</div><h1>{s.name}</h1>
 <p className="muted">{s.workload.users} users · {s.workload.storageGb} GB storage · {s.workload.dataOutGb} GB transfer</p>
 <h2>{s.result.recommendation.serviceModel} / {s.result.recommendation.deploymentModel}</h2>
 <p>{s.result.recommendation.serviceReason}</p><p>{s.result.recommendation.deploymentReason}</p>
 <h2>Monthly options</h2>{s.result.costs.options.map((o:any)=><p key={o.name}>{o.name}: {inr(o.total)}</p>)}
 <p className="muted">Saved on {new Date(s.created_at).toLocaleString()}</p></section>}</main>;
}
