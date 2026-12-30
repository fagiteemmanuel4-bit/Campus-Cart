import {describe,it,expect} from "vitest";
import auth from "../api/auth.js";
import listings from "../api/listings.js";
import messages from "../api/messages.js";

function response(){
 const out={statusCode:200,headers:{},body:null};
 return {out,status(code){out.statusCode=code;return this;},setHeader(key,value){out.headers[key]=value;return this;},json(body){out.body=body;return this;}};
}

describe("Campus-Cart API handlers",()=>{
 it("requires a Neon Auth bearer token for the profile endpoint",async()=>{const res=response();await auth({method:"GET",headers:{}},res);expect(res.out.statusCode).toBe(401);expect(res.out.body.user).toBeNull();});
 it("rejects legacy password-post authentication",async()=>{const res=response();await auth({method:"POST",headers:{},body:{mode:"register"}},res);expect(res.out.statusCode).toBe(405);});
 it("requires a verified Neon Auth session before publishing",async()=>{const res=response();await listings({method:"POST",headers:{},body:{title:"A listing"}},res);expect(res.out.statusCode).toBe(401);});
 it("rejects unsupported listing methods",async()=>{const res=response();await listings({method:"DELETE",headers:{}},res);expect(res.out.statusCode).toBe(405);expect(res.out.headers.Allow).toBe("GET, POST");});
 it("requires a verified Neon Auth session to access messages",async()=>{const res=response();await messages({method:"GET",headers:{}},res);expect(res.out.statusCode).toBe(401);});
});
