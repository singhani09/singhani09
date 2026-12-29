import fs from 'node:fs';
const {username}=JSON.parse(fs.readFileSync('profile/config.json'));
const token=process.env.GITHUB_TOKEN;
if(!token){console.log('No GITHUB_TOKEN, keeping sample data.');process.exit(0)}
const query=`query($u:String!){user(login:$u){followers{totalCount}pullRequests{totalCount}issues{totalCount}
contributionsCollection{totalCommitContributions contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}
repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){totalCount nodes{stargazerCount languages(first:10){edges{size node{name color}}}}}}}`;
const r=await(await fetch('https://api.github.com/graphql',{method:'POST',headers:{Authorization:`Bearer ${token}`},body:JSON.stringify({query,variables:{u:username}})})).json();
if(!r.data?.user)throw new Error(JSON.stringify(r.errors||r));
const u=r.data.user,c=u.contributionsCollection,langs={};
let stars=0;
for(const n of u.repositories.nodes){stars+=n.stargazerCount;for(const e of n.languages.edges){langs[e.node.name]??={size:0,color:e.node.color};langs[e.node.name].size+=e.size}}
fs.mkdirSync('profile/data',{recursive:true});
fs.writeFileSync('profile/data/github.json',JSON.stringify({commits:c.totalCommitContributions,prs:u.pullRequests.totalCount,issues:u.issues.totalCount,stars,repos:u.repositories.totalCount,total:c.contributionCalendar.totalContributions,days:c.contributionCalendar.weeks.flatMap(w=>w.contributionDays),langs}));
