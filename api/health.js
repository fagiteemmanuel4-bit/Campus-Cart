import {db,send,method} from "../lib/db.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 try{await db().query("SELECT 1");return send(res,200,{status:"ok",service:"campus-cart-api",database:"connected"});}
 catch(e){console.error("health check failed",e.message);return send(res,503,{status:"degraded",service:"campus-cart-api",database:"unavailable"});}
}
