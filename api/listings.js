import jwt from "jsonwebtoken";
import {db,send,method,parseCookie} from "../lib/db.js";
const cookieName="cc_session";
function identity(req){const secret=process.env.JWT_SECRET;if(!secret||secret.length<32)throw new Error("JWT_SECRET missing");const token=parseCookie(req,cookieName);if(!token)throw new Error("Unauthorized");return jwt.verify(token,secret,{issuer:"campus-cart",audience:"campus-cart"});}
export default async function handler(req,res){
 if(!method(req,res,["GET","POST"]))return;
 try{
  if(req.method==="GET"){const q=typeof req.query?.q==="string"?req.query.q.trim().slice(0,100):"";const campus=typeof req.query?.campus==="string"?req.query.campus.trim().slice(0,120):"";const {rows}=await db().query("SELECT l.id,l.seller_id,l.title,l.description,l.category,l.price,l.currency,l.campus,l.condition,l.image_urls,l.created_at,u.full_name AS seller_name FROM listings l JOIN users u ON u.id=l.seller_id WHERE l.status='active' AND ($1='' OR l.campus=$1) AND ($2='' OR l.title ILIKE $2 OR l.description ILIKE $2 OR l.category ILIKE $2) ORDER BY l.created_at DESC LIMIT 100",[campus,q?"%"+q+"%":""]);return send(res,200,{listings:rows});}
  let who;try{who=identity(req)}catch{return send(res,401,{error:"Sign in to publish a listing"});}
  const {title,description,category,price,campus,condition}=req.body||{};
  if(typeof title!=="string"||title.trim().length<3||title.trim().length>160||typeof description!=="string"||description.trim().length>5000||!description.trim()||typeof category!=="string"||category.trim().length>60||typeof campus!=="string"||campus.trim().length<2||campus.trim().length>120||!["new","used","refurbished","service"].includes(condition)||price===undefined||!Number.isFinite(Number(price))||Number(price)<0||Number(price)>100000000)return send(res,400,{error:"Please check title, description, category, campus, condition and price"});
  const {rows}=await db().query("INSERT INTO listings(seller_id,title,description,category,price,campus,condition) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id,title,description,category,price,currency,campus,condition,image_urls,created_at",[who.sub,title.trim(),description.trim(),category.trim(),Number(price),campus.trim(),condition]);
  return send(res,201,{listing:{...rows[0],seller_name:"You"}});
 }catch(e){console.error("listings API error",e.message);return send(res,500,{error:"Marketplace service temporarily unavailable"});}
}
