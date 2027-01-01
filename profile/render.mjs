import fs from 'node:fs';import crypto from 'node:crypto';
import sharp from 'sharp';import subset from 'subset-font';import * as icons from 'simple-icons';
const cfg=JSON.parse(fs.readFileSync('profile/config.json'));
const sample=!fs.existsSync('profile/data/github.json');
const data=sample?{commits:120,prs:8,issues:4,stars:6,repos:10,total:0,
 days:Array.from({length:364},(_,i)=>({date:new Date(Date.UTC(2026,0,1)+i*864e5).toISOString().slice(0,10),contributionCount:(i*7+i%11)%5})),
 langs:{Java:{size:60,color:'#b07219'},JavaScript:{size:25,color:'#f1e05a'},HTML:{size:15,color:'#e34c26'}}}:JSON.parse(fs.readFileSync('profile/data/github.json'));
if(sample)data.total=data.days.reduce((a,d)=>a+d.contributionCount,0);
const themes={light:{bg:'#FBF3EC',bd:'#EAD3CC',tx:'#1E0B0C',mu:'#7A5E5A',s:['#F1E2DD','#F7C6BF','#F08A80','#E1141A','#9A0B10']},
 dark:{bg:'#140A0B',bd:'#2E1A1C',tx:'#FBF3EC',mu:'#A98F8B',s:['#24100F','#5A0D12','#9A1218','#E1141A','#FF5A5E']}};
const font=fs.readFileSync('node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2');
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
const txt=(x,y,s,size,fill,extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" ${extra}>${esc(s)}</text>`;
const box=(x,y,w,fill,delay,h=w,cls='p')=>`<rect class="${cls}" style="animation-delay:${delay.toFixed(2)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(w,h)*.2}" fill="${fill}"/>`;
const wrap=(body,delay,cls='p')=>`<g class="${cls}" style="animation-delay:${delay.toFixed(2)}s">${body}</g>`;
async function card(name,w,h,t,body,used=false){
 const chars=[...new Set((body.match(/>[^<]*</g)||[]).join('').replace(/&(amp|lt|quot);/g,'&<"'))].join('')+'Sample data';
 const b64=(await subset(font,chars,{targetFormat:'woff2'})).toString('base64');
 // 12s loop. The delay is negative-safe: resting state is the finished card.
 const css=`@font-face{font-family:m;src:url(data:font/woff2;base64,${b64})}text{font-family:m,monospace}
.p,.d{animation:p 12s ease-out infinite backwards;transform-box:fill-box;transform-origin:center}.d{animation-name:d}
@keyframes p{0%{opacity:0;transform:scale(.2)}5%,92%{opacity:1;transform:none}97%,100%{opacity:0}}
@keyframes d{0%{opacity:0;transform:translateY(-60px)}6%,92%{opacity:1;transform:none}97%,100%{opacity:0}}
@media(prefers-reduced-motion:reduce){*{animation:none!important}}`;
 fs.writeFileSync(`profile/cards/${name}-${t.n}.svg`,`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"><style>${css}</style><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" fill="${t.bg}" stroke="${t.bd}" stroke-width="2"/>${body}${used&&sample?txt(w-20,h-14,'Sample data',14,t.mu,'text-anchor="end"'):''}</svg>`);
}
const F={A:'01110100011000111111100011000110001',N:'10001110011010110011100011000110001',I:'11111001000010000100001000010011111',M:'10001110111010110101100011000110001',E:'11111100001000011110100001000011111',S:'01111100001000001110000010000111110',H:'10001100011000111111100011000110001'};
const {crop}=cfg;
const px=await sharp('profile/photo.jpeg').rotate().extract({left:crop.left,top:crop.top,width:crop.size,height:crop.size}).resize(40,40).removeAlpha().raw().toBuffer();
const icon=(label,x,y,s,fill)=>{const slug={Java:'openjdk',CSS:'css',HTML:'html5','Spring Boot':'springboot',Kafka:'apachekafka',Maven:'apachemaven'}[label]||label.toLowerCase().replace(/\W/g,'');
 const i=Object.values(icons).find(i=>i.slug===slug);
 return i?`<path transform="translate(${x} ${y}) scale(${s/24})" d="${i.path}" fill="${fill}"/>`:`<rect x="${x}" y="${y}" width="${s}" height="${s}" rx="4" fill="none" stroke="${fill}" stroke-width="2"/>`};
const fmt=d=>d?new Date(d).toLocaleDateString('en-GB',{day:'numeric',month:'short',timeZone:'UTC'}):'';
fs.mkdirSync('profile/cards',{recursive:true});
for(const [n,c] of Object.entries(themes)){const t={...c,n},s=t.s;let b='';
 for(let i=0;i<1600;i++){const [r,g,bl]=px.subarray(i*3,i*3+3);const L=.3*r+.59*g+.11*bl,sat=Math.max(r,g,bl)-Math.min(r,g,bl);
  const bgPix=L>150&&sat<30;let k=bgPix?0:Math.min(4,1+Math.floor((n==='light'?255-L:L)/64));
  b+=box(30+(i%40)*9,30+Math.floor(i/40)*9,8,s[k],(i%40+Math.floor(i/40))*.015)}
 const cell=17,ox=450,cols=cfg.name.length*6-1;
 for(let x=0;x<cols;x++)for(let y=0;y<7;y++){const on=F[cfg.name[Math.floor(x/6)]]?.[y*5+x%6]==='1'&&x%6<5;
  b+=box(ox+x*cell,110+y*cell,15,on?s[3]:s[(x*3+y*5)%7===0?1:0],x*.04)}
 b+=txt(ox,285,cfg.role,30,t.tx)+txt(ox,325,cfg.location,22,t.mu);
 await card('header',1280,420,t,b);
 b=`<rect class="d" x="44" y="50" width="4" height="210" fill="${s[2]}"/>`;
 cfg.about.forEach(([m,d],i)=>{const y=60+i*66,hash=crypto.createHash('sha1').update(m).digest('hex').slice(0,7);
  b+=wrap(box(34,y-12,24,s[3],0,24,'')+txt(84,y+7,hash,20,s[3])+txt(190,y+7,(i?'':'(HEAD -> main) ')+m,20,t.tx)+txt(1240,y+7,d,18,t.mu,'text-anchor="end"'),i*.5)});
 await card('about',1280,310,t,b);
 b='';cfg.stack.forEach((l,i)=>{const x=24+(i%8)*155,y=24+Math.floor(i/8)*130;b+=wrap(`<rect x="${x}" y="${y}" width="145" height="116" rx="12" fill="${s[0]}"/>`+icon(l,x+50,y+20,44,s[3])+txt(x+72,y+95,l,16,t.tx,'text-anchor="middle"'),i*.12)});
 await card('stack',1280,40+Math.ceil(cfg.stack.length/8)*130,t,b);
 b='';['commits','prs','issues','stars','repos'].forEach((k,i)=>{const v=data[k],hgt=v?Math.max(1,Math.round(Math.log2(v+1))):0,x=40+i*118;
  for(let j=0;j<Math.min(hgt,10);j++)b+=box(x,260-j*22,70,s[2+(j%2)],i*.2+j*.08,18,'d');
  b+=txt(x+35,270-Math.min(hgt,10)*22,v,24,t.tx,'text-anchor="middle"')+txt(x+35,306,k,16,t.mu,'text-anchor="middle"')});
 await card('stats',630,350,t,b,true);
 const langs=Object.entries(data.langs).sort((a,z)=>z[1].size-a[1].size).slice(0,5),sum=langs.reduce((a,l)=>a+l[1].size,0)||1;
 b='';let k=0,acc=0;langs.forEach(([name,l],i)=>{acc+=l.size;const end=Math.round(acc/sum*100),count=end-k;
  for(;k<end;k++)b+=box(30+(k%10)*28,30+Math.floor(k/10)*28,24,l.color||s[3],k*.02);
  b+=box(340,52+i*48,20,l.color||s[3],i*.2)+txt(372,69+i*48,`${name} ${count}%`,20,t.tx)});
 await card('languages',630,350,t,b,true);
 let run=[],best=[];for(const d of data.days){run=d.contributionCount?[...run,d]:[];if(run.length>best.length)best=run}
 let cur=0;for(let i=data.days.length-1;i>=0;i--){if(data.days[i].contributionCount)cur++;else if(i<data.days.length-1)break}
 const first=new Date(data.days[0].date).getUTCDay();b='';
 data.days.forEach((d,i)=>{const p=i+first,x=Math.floor(p/7),j=best.indexOf(d);
  b+=box(24+x*17,40+(p%7)*17,14,s[Math.min(4,d.contributionCount)],j>=0?3+j*.2:x*.02)});
 [['Total',data.total,'last year'],['Current streak',cur,'days'],['Longest streak',best.length,best.length?`${fmt(best[0].date)} to ${fmt(best.at(-1).date)}`:'']].forEach(([l,v,sub],i)=>{const x=960+i%2*160,y=i<2?55:135;
  b+=txt(x,y,l,14,t.mu)+txt(x,y+32,v,30,s[3])+txt(x,y+52,sub,13,t.mu)});
 await card('streak',1280,215,t,b,true);
 await card('projects-title',1280,80,t,box(30,28,24,s[3],0)+txt(70,49,'Projects',28,t.tx));
 for(const [i,p] of cfg.projects.entries())await card(`project${i}`,630,210,t,box(28,30,22,s[3],0)+txt(64,49,p.name,26,t.tx)+txt(28,100,p.text,19,t.mu)+(p.lang?box(28,160,16,'#b07219',.3)+txt(52,174,p.lang,17,t.tx):'')+p.tags.map((g,j)=>txt(160+j*170,174,g,17,s[3])).join(''));
 for(const l of Object.keys(cfg.links))await card(`link-${l}`,305,90,t,icon({Email:'gmail'}[l]||l,70,29,32,s[3])+txt(120,53,l,22,t.tx));
 b=txt(40,50,'$ git push origin main',22,t.tx);for(let i=0;i<60;i++)b+=box(40+i*20,70,16,s[1+Math.floor(i/15)],.5+i*.05);
 await card('footer',1280,150,t,b+wrap(txt(40,125,'Everything up-to-date',20,t.mu),3.8));
}
const pic=(n,alt,w)=>`<picture><source media="(prefers-color-scheme: dark)" srcset="profile/cards/${n}-dark.svg"><img src="profile/cards/${n}-light.svg" alt="${esc(alt)}" width="${w}"></picture>`;
const a=(url,x)=>`<a href="${url}">${x}</a>`,u=`https://github.com/${cfg.username}`;
const leetcode=`<a href="https://leetcode.com/u/singhanimesh/"><picture><source media="(prefers-color-scheme: dark)" srcset="https://leetcard.jacoblin.cool/singhanimesh?theme=dark"><img src="https://leetcard.jacoblin.cool/singhanimesh?theme=light" alt="LeetCode progress for singhanimesh" width="32%"></picture></a>`;
const md=['<p align="center">',pic('header',`${cfg.name}, ${cfg.role}`,'100%'),pic('about','About: '+cfg.about.map(x=>x[0]).join('; '),'100%'),pic('stack','Stack: '+cfg.stack.join(', '),'100%'),
 pic('stats','GitHub stats','32%')+'\n'+pic('languages','Languages used','32%')+'\n'+leetcode,pic('streak','Contribution streak','100%'),pic('projects-title','Projects','100%'),
 cfg.projects.map((p,i)=>a(p.repo?`${u}/${p.repo}`:u+'?tab=repositories',pic(`project${i}`,`${p.name}: ${p.text}`,'49%'))).join('\n'),
 Object.entries(cfg.links).map(([l,h])=>a(h,pic(`link-${l}`,l,'23%'))).join('\n'),pic('footer','Everything up-to-date','100%'),'</p>',''].join('\n');
fs.writeFileSync('README.md',md);
