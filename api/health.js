import {db,send,method} from "../lib/db.js";
export default async function handler(req,res){
 if(!method(req,res,["GET"]))return;
 const authConfigured=Boolean(process.env.NEON_AUTH_BASE_URL&&process.env.NEON_AUTH_JWKS_URL);
 try{await db().query("SELECT 1");if(!authConfigured)return send(res,503,{status:"degraded",service:"campus-cart-api",database:"connected",auth:"misconfigured"});return send(res,200,{status:"ok",service:"campus-cart-api",database:"connected",auth:"neon-managed"});}
 catch(e){console.error("health check failed",e.message);return send(res,503,{status:"degraded",service:"campus-cart-api",database:"unavailable",auth:authConfigured?"configured":"misconfigured"});}
}
