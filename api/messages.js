import jwt from "jsonwebtoken";
import {db,send,method,parseCookie} from "../lib/db.js";
function identity(req){const secret=process.env.JWT_SECRET;if(!secret||secret.length<32)throw new Error("JWT_SECRET missing");const token=parseCookie(req,"cc_session");if(!token)throw new Error("Unauthorized");return jwt.verify(token,secret,{issuer:"campus-cart",audience:"campus-cart"});}
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export default async function handler(req,res){
 if(!method(req,res,["GET","POST"]))return;
 let user;try{user=identity(req)}catch{return send(res,401,{error:"Sign in to access messages"});}
 try{
  if(req.method==="GET"){
   const listingId=typeof req.query?.listing_id==="string"?req.query.listing_id:"";
   if(!uuid.test(listingId))return send(res,400,{error:"A valid listing_id is required"});
   const {rows}=await db().query("SELECT id,sender_id,recipient_id,body,created_at FROM messages WHERE listing_id=$1 AND (sender_id=$2 OR recipient_id=$2) ORDER BY created_at ASC LIMIT 100",[listingId,user.sub]);
   return send(res,200,{messages:rows});
  }
  const {listing_id,body,recipient_id}=req.body||{};
  if(typeof listing_id!=="string"||!uuid.test(listing_id)||typeof body!=="string"||body.trim().length<1||body.trim().length>4000)return send(res,400,{error:"Enter a valid listing and a message of 1–4,000 characters"});
  const listing=await db().query("SELECT seller_id FROM listings WHERE id=$1 AND status='active'",[listing_id]);
  if(!listing.rows[0])return send(res,404,{error:"This listing is no longer available"});
  let recipient=listing.rows[0].seller_id;
  if(recipient===user.sub){if(typeof recipient_id!=="string"||!uuid.test(recipient_id))return send(res,400,{error:"Choose a buyer from an existing conversation"});const thread=await db().query("SELECT 1 FROM messages WHERE listing_id=$1 AND ((sender_id=$2 AND recipient_id=$3) OR (sender_id=$3 AND recipient_id=$2)) LIMIT 1",[listing_id,user.sub,recipient_id]);if(!thread.rows[0])return send(res,403,{error:"You can only reply to an existing conversation"});recipient=recipient_id;}
  const {rows}=await db().query("INSERT INTO messages(sender_id,recipient_id,listing_id,body) VALUES($1,$2,$3,$4) RETURNING id,sender_id,recipient_id,listing_id,body,created_at",[user.sub,recipient,listing_id,body.trim()]);
  return send(res,201,{message:rows[0]});
 }catch(e){console.error("messages API error",e.message);return send(res,500,{error:"Messaging service temporarily unavailable"});}
}
