import {NextResponse} from "next/server";
export async function GET(){
 return NextResponse.json({status:"ok",roll_no:process.env.ROLL_NO||"YOUR_ROLL_NUMBER",problem:2,commit:process.env.GIT_COMMIT||"local"});
}
