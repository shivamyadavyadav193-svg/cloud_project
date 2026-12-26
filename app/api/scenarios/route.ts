import {NextRequest,NextResponse} from "next/server";
import {sqlClient} from "@/lib/db";
export async function GET(){
 const sql=sqlClient();
 if(!sql)return NextResponse.json({scenarios:[],storage:"database_not_configured",message:"Set DATABASE_URL and run database/schema.sql to enable persistent scenarios."});
 try{const rows=await sql`SELECT id, name, workload, result, created_at FROM scenarios ORDER BY created_at DESC LIMIT 50`;
 return NextResponse.json({scenarios:rows.map((r:any)=>({...r,workload:typeof r.workload==="string"?JSON.parse(r.workload):r.workload,result:typeof r.result==="string"?JSON.parse(r.result):r.result}))});}
 catch(e:any){return NextResponse.json({error:"Database unavailable. Run database/schema.sql.",detail:e.message},{status:503});}
}
export async function POST(req:NextRequest){
 const sql=sqlClient();if(!sql)return NextResponse.json({error:"Database is not configured. Add DATABASE_URL to enable scenario saving."},{status:503});
 try{const {workload,result}=await req.json();const rows=await sql`INSERT INTO scenarios (name,workload,result) VALUES (${workload.name},${JSON.stringify(workload)}::jsonb,${JSON.stringify(result)}::jsonb) RETURNING id,name,created_at`;
 return NextResponse.json({scenario:{...rows[0],result}},{status:201});}
 catch(e:any){return NextResponse.json({error:"Could not save scenario",detail:e.message},{status:500});}
}
