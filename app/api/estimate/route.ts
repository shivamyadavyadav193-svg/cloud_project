import {NextRequest,NextResponse} from "next/server";
import {estimate,findMixedPlan,type Workload} from "@/lib/engine";
export async function POST(req:NextRequest){
 try{const workload=await req.json() as Workload;const result=estimate(workload);return NextResponse.json({...result,mixedPlan:findMixedPlan(workload.traffic,workload.storageGb,workload.dataOutGb)});}
 catch(e:any){return NextResponse.json({error:e.message||"Invalid workload"}, {status:400});}
}
