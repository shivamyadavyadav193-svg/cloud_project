import {NextResponse} from "next/server";
import {sqlClient} from "@/lib/db";
export async function GET(_:Request,{params}:{params:{id:string}}){
 const sql=sqlClient();if(!sql)return NextResponse.json({error:"Database is not configured"},{status:503});
 try{const rows=await sql`SELECT id,name,workload,result,created_at FROM scenarios WHERE id=${params.id} LIMIT 1`;
 if(!rows.length)return NextResponse.json({error:"Scenario not found"},{status:404});
 const r:any=rows[0];return NextResponse.json({...r,workload:typeof r.workload==="string"?JSON.parse(r.workload):r.workload,result:typeof r.result==="string"?JSON.parse(r.result):r.result});
 }catch(e:any){return NextResponse.json({error:"Could not load scenario"},{status:500});}
}
