const samples=[
 ['study','\u665a\u81ea\u4e60\u81ea\u4e60\u642d\u5b50\u62db\u52df','\u60f3\u627e\u4e00\u4e24\u4f4d\u540c\u5b66\u4e00\u8d77\u590d\u4e60\u3002'],
 ['lost','\u56fe\u4e66\u9986\u9644\u8fd1\u62fe\u5230\u4e00\u628a\u96e8\u4f1e','\u96e8\u4f1e\u5df2\u4ea4\u5230\u670d\u52a1\u53f0\u3002'],
 ['buddy','\u5468\u672b\u60f3\u7ea6\u4e00\u6b21\u6821\u56ed\u6563\u6b65','\u6b22\u8fce\u4e00\u8d77\u8ba8\u8bba\u8def\u7ebf\u3002'],
 ['market','\u95f2\u7f6e\u7ed8\u56fe\u5de5\u5177\u8f6c\u8ba9','\u4e00\u5957\u6f14\u793a\u7ed8\u56fe\u5de5\u5177\uff0c\u4e0d\u6d89\u53ca\u771f\u5b9e\u4ea4\u6613\u3002'],
];
const now=Date.now();
const posts=samples.map(([category,title,content],i)=>({_id:'demo-'+(i+1),category,title,content,tags:[],images:[],author:{_id:'sample-'+i,username:'\u6f14\u793a\u540c\u5b66 '+(i+1)},createdAt:new Date(now-i*3600000).toISOString(),likeCount:12-i,viewCount:30-i,commentCount:i===0?1:0,liked:false,saved:false}));
const demoUser={_id:'local-demo-admin',username:'\u6f14\u793a\u7ba1\u7406\u5458',role:'admin',email:'demo@example.invalid'};
const dashboard={totalPosts:4,todayPosts:1,pendingPosts:1,totalUsers:4,todayUsers:0,bannedUsers:0,totalComments:1,reportedPosts:0,onlineCount:0,onlineUsers:[],categoryStats:posts.map(p=>({_id:p.category,count:1})),recentPosts:posts};
export function previewFixtures(){
 return {name:'campus-wall-local-fixtures',configureServer(server){
  server.middlewares.use((req,res,next)=>{
   const u=new URL(req.url,'http://127.0.0.1');
   if(!u.pathname.startsWith('/api/'))return next();
   const send=(v,status=200)=>{res.statusCode=status;res.setHeader('Content-Type','application/json; charset=utf-8');res.setHeader('Cache-Control','no-store');res.end(JSON.stringify(v));};
   if(req.method!=='GET')return send({message:'Read-only preview; start the local API to test writes.'},403);
   const p=u.pathname;
   if(p==='/api/health')return send({status:'ok',preview:true});
   if(p==='/api/posts'){
    const cat=u.searchParams.get('category')||'all',kw=(u.searchParams.get('keyword')||'').toLowerCase();
    const list=posts.filter(x=>(cat==='all'||x.category===cat)&&((x.title+' '+x.content).toLowerCase().includes(kw)));
    if(u.searchParams.get('sort')==='likes')list.sort((a,b)=>b.likeCount-a.likeCount);
    if(u.searchParams.get('sort')==='hot')list.sort((a,b)=>b.viewCount-a.viewCount);
    return send({posts:list,pages:1});
   }
   if(p==='/api/posts/hot')return send({posts});
   const m=p.match(/^\/api\/posts\/(demo-\d+)(\/comments)?$/);
   if(m){
    const post=posts.find(x=>x._id===m[1]);
    if(!post)return send({message:'Not found'},404);
    if(!m[2])return send({post});
    return send({comments:m[1]!=='demo-1'?[]:[{_id:'demo-c1',author:{_id:'demo-a',username:'\u6f14\u793a\u540c\u5b66 A'},content:'\u5468\u4e8c\u53ef\u4ee5\uff0c\u6211\u4eec\u5148\u5bf9\u4e00\u4e0b\u590d\u4e60\u6e05\u5355\u5427\u3002',createdAt:new Date(now).toISOString(),likeCount:2,replies:[]}]});
   }
   if(req.headers.authorization!=='Bearer local-preview-admin')return send({message:'Demo is signed out'},401);
   if(p==='/api/auth/me'||p==='/api/users/me')return send({user:demoUser});
   if(p==='/api/admin/dashboard')return send({dashboard});
   if(p==='/api/admin/posts/pending')return send({posts:[posts[0]]});
   if(p==='/api/admin/posts/reported')return send({posts:[]});
   if(p==='/api/admin/users')return send({users:[],total:0,pages:1});
   if(p==='/api/notifications')return send({notifications:[]});
   return send({message:'Unavailable in local preview'},404);
  });
 }};
}
