import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import {db,send,method,parseCookie} from "../lib/db.js";
const cookieName="cc_session";
const tokenKey=()=>{if(!process.env.JWT_SECRET||process.env.JWT_SECRET.length<32)throw new Error("JWT_SECRET must be configured with at least 32 characters");return process.env.JWT_SECRET;};
export default async function handler(req,res){
 if(!method(req,res,["GET","POST"]))return;
 try{
  if(req.method==="GET"){const token=parseCookie(req,cookieName);if(!token)return send(res,200,{user:null});try{const payload=jwt.verify(token,tokenKey(),{issuer:"campus-cart",audience:"campus-cart"});const {rows}=await db().query("SELECT id,full_name,email,role FROM users WHERE id=$1",[payload.sub]);return send(res,200,{user:rows[0]||null});}catch{res.setHeader("Set-Cookie",`${cookieName}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${process.env.NODE_ENV==="production"?"; Secure":""}`);return send(res,200,{user:null});}}
  const {mode,email,password,full_name}=req.body||{};
  if(mode==="logout"){res.setHeader("Set-Cookie",`${cookieName}=; HttpOnly; Path=/; SameSite=Lax; Max-Age=0${process.env.NODE_ENV==="production"?"; Secure":""}`);return send(res,200,{user:null});}
  if(typeof email!=="string"||!/^\S+@\S+\.\S+$/.test(email.trim())||typeof password!=="string"||password.length<8||password.length>128)return send(res,400,{error:"Enter a valid email and a password of 8–128 characters"});
  const normalized=email.trim().toLowerCase();
  let user;
  if(mode==="register"){
   if(typeof full_name!=="string"||full_name.trim().length<2||full_name.trim().length>100)return send(res,400,{error:"Name must be between 2 and 100 characters"});
   const hash=await bcrypt.hash(password,12);
   try{const result=await db().query("INSERT INTO users(email,full_name,password_hash) VALUES($1,$2,$3) RETURNING id,full_name,email,role",[normalized,full_name.trim(),hash]);user=result.rows[0];}
   catch(e){if(e.code==="23505")return send(res,409,{error:"An account with this email already exists"});throw e;}
  }else if(mode==="login"){
   const result=await db().query("SELECT id,full_name,email,role,password_hash FROM users WHERE email=$1",[normalized]);const row=result.rows[0];if(!row||!row.password_hash||!(await bcrypt.compare(password,row.password_hash)))return send(res,401,{error:"Email or password is incorrect"});user={id:row.id,full_name:row.full_name,email:row.email,role:row.role};
  }else return send(res,400,{error:"Choose register or login"});
  const token=jwt.sign({sub:user.id,role:user.role},tokenKey(),{expiresIn:"7d",issuer:"campus-cart",audience:"campus-cart"});
  res.setHeader("Set-Cookie",`${cookieName}=${encodeURIComponent(token)}; HttpOnly; Path=/; SameSite=Lax; Max-Age=604800${process.env.NODE_ENV==="production"?"; Secure":""}`);
  return send(res,200,{user});
 }catch(e){console.error("auth API error",e.message);return send(res,500,{error:"Authentication service temporarily unavailable"});}
}
export {cookieName,tokenKey};
