import {describe,it,expect} from "vitest";
import auth from "../api/auth.js";
import listings from "../api/listings.js";
import messages from "../api/messages.js";
function response(){
 const out={statusCode:200,headers:{},body:null};
 return {out,status(code){out.statusCode=code;return this;},setHeader(key,value){out.headers[key]=value;return this;},json(body){out.body=body;return this;}};
}
describe("Campus-Cart API handlers",()=>{
 it("returns an anonymous session without a cookie",async()=>{const res=response();await auth({method:"GET",headers:{}},res);expect(res.out.statusCode).toBe(200);expect(res.out.body).toEqual({user:null});});
 it("rejects malformed registration before database access",async()=>{const res=response();await auth({method:"POST",headers:{},body:{mode:"register",email:"bad",password:"123"}},res);expect(res.out.statusCode).toBe(400);});
 it("clears the session cookie on logout",async()=>{const res=response();await auth({method:"POST",headers:{},body:{mode:"logout"}},res);expect(res.out.statusCode).toBe(200);expect(res.out.headers["Set-Cookie"]).toContain("Max-Age=0");});
 it("requires a session before publishing",async()=>{const res=response();await listings({method:"POST",headers:{},body:{title:"A listing"}},res);expect(res.out.statusCode).toBe(401);});
 it("rejects unsupported API methods",async()=>{const res=response();await listings({method:"DELETE",headers:{}},res);expect(res.out.statusCode).toBe(405);expect(res.out.headers.Allow).toBe("GET, POST");});
 it("requires a session to access messages",async()=>{const res=response();await messages({method:"GET",headers:{}},res);expect(res.out.statusCode).toBe(401);});
});
