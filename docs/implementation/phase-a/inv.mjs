import fs from 'fs'; import path from 'path';
const root=process.argv[2]; const out=process.argv[3];
const walk=(d,f=[])=>{ if(!fs.existsSync(d))return f; for(const e of fs.readdirSync(d,{withFileTypes:true})){ if(['node_modules','.next','build','.gradle','test','androidTest','tests'].includes(e.name))continue; const p=path.join(d,e.name); e.isDirectory()?walk(p,f):f.push(p);} return f;};
const rel=p=>path.relative(root,p).replace(/\\/g,'/');
const cnt=(c,r)=>(c.match(r)||[]).length;
const res={web:[],api:[],android:[],flags:[]};
const web=path.join(root,'apps/web');
const files=walk(path.join(web,'app'));
const flag=(file,c,kind)=>{ const lines=c.split('\n'); lines.forEach((l,i)=>{
 const push=t=>res.flags.push({t,file:rel(file),line:i+1,src:l.trim().slice(0,160)});
 if(/onClick=\{\(\)\s*=>\s*\{\s*\}\}|onClick=\{\(\)\s*=>\s*(null|undefined)\}|onClick=\{undefined\}|href=["']#["']/.test(l))push('DEAD');
 if(/(Em breve|coming soon|Coming soon|TODO|FIXME|not implemented)/.test(l))push('TODO');
 if(/dangerouslySetInnerHTML/.test(l))push('DANGEROUS_HTML');
 if(/(DEMO_MODE|isDemo|demoMode|NEXT_PUBLIC_DEMO|mockData|MOCK_|fixture)/.test(l))push('DEMO');
 if(/(Math\.random\(\)).*(hrv|sleep|readiness|score|bpm|steps)/i.test(l)||/(hrv|readiness|recovery)\w*\s*[:=]\s*\d{2}\b/i.test(l))push('FAKE_METRIC');
 if(/\b(BR|pt-BR|190)\b/.test(l)&&/sos|emerg/i.test(c))push('SOS_LOCALE');
 if(/(body|json)\.userId|searchParams\.get\(['"]userId/.test(l))push('CLIENT_USERID');
 if(/['"]use client['"]/.test(l)===false && kind!=='api' && />\s*[A-Z][a-z]+( [a-z]+){1,6}\s*</.test(l) && !/\{t\(/.test(l))push('HARDCODED_STRING');
});};
for(const f of files){ const c=fs.readFileSync(f,'utf8'); const r=rel(f);
 if(/\/page\.tsx$/.test(r)||/\/route\.ts$/.test(r)){ const api=/route\.ts$/.test(r);
  const route='/'+path.relative(path.join(web,'app'),path.dirname(f)).replace(/\\/g,'/').split('/').filter(s=>!/^\(.*\)$/.test(s)).join('/');
  const o={route:route.replace(/\/$/,'')||'/',file:r,lines:c.split('\n').length,client:/^\s*['"]use client/m.test(c),
   onClick:cnt(c,/onClick/g),links:cnt(c,/href=/g),forms:cnt(c,/onSubmit|<form/g),imports:cnt(c,/^import/gm),
   auth:/requireAuth|requireUser|verifyIdToken|requireAdmin|withAuth|getAuthUser|authenticate|redirect\(['"]\/login/.test(c),
   methods:api?(c.match(/export (async )?function (GET|POST|PUT|PATCH|DELETE)/g)||[]).map(m=>m.split(' ').pop()).join(','):'',
   loading:fs.existsSync(path.join(path.dirname(f),'loading.tsx')),error:fs.existsSync(path.join(path.dirname(f),'error.tsx')),
   i18n:/useTranslations|getTranslations|\bt\(/.test(c)};
  (api?res.api:res.web).push(o);}
 if(/\.(tsx|ts)$/.test(f)) flag(f,c,/\/api\//.test(r)?'api':'ui');
}
for(const f of walk(path.join(web,'components')).concat(walk(path.join(web,'lib')))) if(/\.(tsx|ts)$/.test(f)) flag(f,fs.readFileSync(f,'utf8'),'ui');
for(const f of walk(path.join(root,'android'))){ if(!/\.kt$/.test(f))continue; const c=fs.readFileSync(f,'utf8'); const r=rel(f);
 const screens=[...c.matchAll(/@Composable\s+(?:internal\s+|private\s+)?fun\s+(\w+(Screen|Route|Page))\s*\(/g)].map(m=>m[1]);
 screens.forEach(s=>res.android.push({module:r.split('/')[1],screen:s,file:r,onClick:cnt(c,/onClick\s*=/g),emptyClick:cnt(c,/onClick\s*=\s*\{\s*\}/g),strRes:cnt(c,/stringResource\(/g),literals:cnt(c,/Text\(\s*(text\s*=\s*)?"[A-Za-z]/g)}));
 c.split('\n').forEach((l,i)=>{ if(/onClick\s*=\s*\{\s*\}/.test(l))res.flags.push({t:'DEAD',file:r,line:i+1,src:l.trim().slice(0,160)}); if(/TODO|FIXME|Em breve|coming soon/i.test(l))res.flags.push({t:'TODO',file:r,line:i+1,src:l.trim().slice(0,160)}); if(/(demo|mock|fake)/i.test(l)&&/(val|fun|object|if)/.test(l))res.flags.push({t:'DEMO',file:r,line:i+1,src:l.trim().slice(0,160)}); });
}
const ios=walk(path.join(root,'ios')).concat(walk(path.join(root,'apps/ios'))).filter(f=>/\.swift$/.test(f));
res.ios=ios.flatMap(f=>{const c=fs.readFileSync(f,'utf8');return [...c.matchAll(/struct\s+(\w+(View|Screen))\s*:\s*View/g)].map(m=>({screen:m[1],file:rel(f)}));});
fs.writeFileSync(out,JSON.stringify(res,null,1));
console.log('web',res.web.length,'api',res.api.length,'android',res.android.length,'ios',res.ios.length,'flags',res.flags.length);
const by={};res.flags.forEach(x=>by[x.t]=(by[x.t]||0)+1);console.log(by);
