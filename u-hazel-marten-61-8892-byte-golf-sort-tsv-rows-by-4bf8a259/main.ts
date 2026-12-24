import{readFileSync as R,writeFileSync as W,readdirSync as D}from"node:fs";
let e=process.env,i=e.MAKEFUN_INPUT_DIR||"/input",o=e.MAKEFUN_OUTPUT_DIR||"/output",n=D(i)[0];
let c=(a,b)=>{let i=0,j=0;while(i<a.length&&j<b.length){let x=a[i],y=b[j];
if(x>"/"&&x<":"&&y>"/"&&y<":"){let p=i,q=j;while(a[p]=="0")p++;while(b[q]=="0")q++;
let u=p,v=q;while(a[u]>"/"&&a[u]<":")u++;while(b[v]>"/"&&b[v]<":")v++;
if(u-p!=v-q)return u-p-v+q;let s=a.slice(p,u),t=b.slice(q,v);
if(s!=t)return s<t?-1:1;i=u;j=v}else{if(x!=y)return x<y?-1:1;i++;j++}}
return(i<a.length)-(j<b.length)};
let r=R(i+"/"+n,"utf8").split("\n");r.pop();
W(o+"/"+n.slice(0,-3)+".out",r.map(x=>[x.split("\t")[1],x]).sort((a,b)=>c(a[0],b[0])).map(x=>x[1]).join("\n")+"\n");
