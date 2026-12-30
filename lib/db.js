import pg from "pg";
const {Pool}=pg;
let pool;
export function db(){
 if(!process.env.DATABASE_URL)throw new Error("DATABASE_URL is not configured");
 if(!pool)pool=new Pool({connectionString:process.env.DATABASE_URL,ssl:process.env.NODE_ENV==="production"?{rejectUnauthorized:false}:undefined,max:5,idleTimeoutMillis:10000,connectionTimeoutMillis:5000});
 return pool;
}
export function send(res,status,body){res.status(status).setHeader("Content-Type","application/json; charset=utf-8").setHeader("Cache-Control","no-store").json(body);}
export function method(req,res,allowed){if(!allowed.includes(req.method)){res.setHeader("Allow",allowed.join(", "));send(res,405,{error:"Method not allowed"});return false;}return true;}
export function parseCookie(req,name){const raw=req.headers.cookie||"";const hit=raw.split(";").map(v=>v.trim()).find(v=>v.startsWith(name+"="));return hit?decodeURIComponent(hit.slice(name.length+1)):null;}
