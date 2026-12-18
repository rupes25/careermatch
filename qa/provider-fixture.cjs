const http = require("node:http");
const files=new Map();
let analytics=0,requests=0;
http.createServer(async (req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1');
 const chunks=[];
 for await(const part of req)chunks.push(part);
 const body=Buffer.concat(chunks);
 function send(data,code=200){res.writeHead(code,{"Content-Type":"application/json"});res.end(JSON.stringify(data))}
 if(url.pathname==='/stats')return send({analytics,requests,files:files.size});
 if(url.pathname.startsWith('/models/')){
   analytics++;
   const content=JSON.parse(body.toString()).contents[0].parts[0].text;
   const lang=content.includes("Python")?"Python":"Java";
   const result={designation:lang+" Developer",programmingLanguages:[lang],databases:["PostgreSQL"],experienceInMonths:36,
      workExperience:[{company:"Demo Company",designation:lang+" Developer",responsibilities:["Built software"],technologies:[lang]}],
      projects:["Project Atlas"],seniority:"Senior",education:[{degree:"BSc",institution:"Test University"}],location:"Pune",
      suitableRoles:[lang+" Developer"],searchKeywords:[lang+" engineer"]};
   await new Promise(r=>setTimeout(r,600));
   if(content.includes("Simulate failure"))return send({},503);
   return send({candidates:[{finishReason:"STOP",content:{parts:[{text:JSON.stringify(result)}]}}]});
 }
 if(url.pathname==='/search-v2'){
   requests++;
   const jobs=Array.from({length:9},(_,i)=>({
     job_id:"test-"+i,job_title:(i%2?"Python":"Java")+" Developer "+i,employer_name:"Test Company "+i,
     job_is_remote:i%2===0,job_city:i===0?"Pune":"Mumbai",job_country:"India",job_employment_type:i%2?"CONTRACT":"FULLTIME",
     job_description:"Required: "+(i%2?"Python":"Java")+" and PostgreSQL. Docker preferred.",job_salary:"INR 600000 yearly",
     job_posted_at_timestamp:Math.floor(Date.now()/1000)-(8-i)*86400,job_apply_link:"https://example.org/apply/"+i
   }));
   return send({status:"OK",data:{jobs:[...jobs,jobs[0]]}});
 }
 if(req.method==='PUT'){files.set(url.pathname,body);res.writeHead(200,{ETag:'"test"'});return res.end();}
 if(req.method==='DELETE'){files.delete(url.pathname);res.writeHead(204);return res.end();}
 if(files.has(url.pathname)){
   const file=files.get(url.pathname);res.writeHead(200,{"Content-Type":"application/pdf","Content-Length":file.length,
   "Content-Disposition":url.searchParams.get('response-content-disposition')||"inline"});return res.end(file);
 }
 send({},404);
}).listen(18990,'127.0.0.1');
