// Public HTTP endpoint. Requires Turnstile verification before service-role RPC.
const origins = new Set(["https://www.mahfino.com", "https://mahfino.com"]);
Deno.serve(async (req: Request) => {
  const origin=req.headers.get("origin")||"";
  if (!origins.has(origin)) return new Response("Forbidden",{status:403});
  const headers={"Access-Control-Allow-Origin":origin,"Vary":"Origin","Access-Control-Allow-Headers":"content-type","Access-Control-Allow-Methods":"POST, OPTIONS","Content-Type":"application/json"};
  const reply=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers});
  if(req.method==="OPTIONS")return new Response(null,{status:204,headers});
  if(req.method!=="POST")return reply({error:"Method not allowed"},405);
  try{
    const raw=await req.text();if(raw.length>16000)return reply({error:"Request too large"},413);
    const {captchaToken,customer,requested}=JSON.parse(raw);
    if(typeof captchaToken!=="string"||captchaToken.length>2048)return reply({error:"Verification required"},400);
    const secret=Deno.env.get("TURNSTILE_SECRET");const url=Deno.env.get("SUPABASE_URL");const role=Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if(!secret||!url||!role)return reply({error:"Ordering unavailable"},503);
    const result=await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify",{method:"POST",body:new URLSearchParams({secret,response:captchaToken})});
    const verification=await result.json();
    if(!verification.success||!["mahfino.com","www.mahfino.com"].includes(verification.hostname))return reply({error:"Verification failed"},403);
    const order=await fetch(url+"/rest/v1/rpc/place_order",{method:"POST",headers:{apikey:role,Authorization:"Bearer "+role,"Content-Type":"application/json"},body:JSON.stringify({customer,requested})});
    if(!order.ok)return reply({error:"Order could not be placed"},400);
    return reply({id:await order.json()},201);
  } catch {return reply({error:"Unable to process your order"},400)}
});
