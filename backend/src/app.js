require('dotenv').config();
const express = require('express');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const { auth } = require('./middleware/auth');

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_wall_demo';
if (!/^mongodb:\/\/(?:127\.0\.0\.1|localhost):[1-9]\d{0,4}\/campus_wall_demo$/.test(uri)) {
  throw new Error('Only a local MongoDB database named campus_wall_demo is supported.');
}
if ((process.env.JWT_SECRET || '').length < 32) throw new Error('Set a unique JWT_SECRET of at least 32 characters.');

const app = express();
app.disable('x-powered-by');
app.use(helmet());
app.use(express.json({ limit:'128kb' }));
app.use('/api', rateLimit({ windowMs:60_000, limit:150, standardHeaders:'draft-7', legacyHeaders:false }));
app.post('/api/auth/login', rateLimit({ windowMs:600_000, limit:10, standardHeaders:'draft-7', legacyHeaders:false }), async (req,res,next)=>{
  try {
    const {email,password}=req.body || {};
    if (typeof email!=='string' || email.length>160 || typeof password!=='string' || Buffer.byteLength(password)>72) return res.sendStatus(400);
    const user=await User.findOne({email:email.trim().toLowerCase(),status:'active'});
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({success:false,message:'Login failed'});
    const token=jwt.sign({id:String(user._id),tokenVersion:user.tokenVersion},process.env.JWT_SECRET,{ algorithm:'HS256',expiresIn:'2h' });
    res.json({success:true,token,user:user.toSafeObject()});
  } catch(err){next(err)}
});
app.get('/api/auth/me',auth,(req,res)=>res.json({success:true,user:req.user.toSafeObject()}));
app.get('/api/health',(_req,res)=>res.json({status:'ok'}));
app.use('/api/posts',require('./routes/posts'));
app.use('/api/posts',require('./routes/comments'));
app.use('/api/comments',require('./routes/comments'));
app.use('/api/users',require('./routes/users'));
app.use('/api/admin',require('./routes/admin'));
app.use('/api/messages',require('./routes/messages'));
app.use('/api/follow',require('./routes/follow'));
app.use('/api',(_req,res)=>res.status(404).json({success:false,message:'Unavailable in the local demo'}));
app.use((_err,_req,res,_next)=>res.status(500).json({success:false,message:'Request failed'}));
mongoose.connect(uri,{serverSelectionTimeoutMS:5000}).then(()=>{
  const server=app.listen(Number(process.env.PORT || 5100),'127.0.0.1',()=>console.log('Campus Wall local API ready'));
  require('./utils/websocket').initializeWebSocket(server);
}).catch(()=>{console.error('Cannot connect to the local campus_wall_demo database.');process.exitCode=1});
