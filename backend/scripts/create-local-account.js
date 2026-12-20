require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');
const uri=process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/campus_wall_demo';
const username=process.env.DEMO_USERNAME || '';
const email=(process.env.DEMO_EMAIL || '').trim().toLowerCase();
const password=process.env.DEMO_PASSWORD || '';
const role=process.env.DEMO_ROLE || 'user';
(async()=>{
  if (!/^mongodb:\/\/(?:127\.0\.0\.1|localhost):[1-9]\d{0,4}\/campus_wall_demo$/.test(uri)) throw Error('Use local demo MongoDB.');
  if (!/^[^@\s]+@example\.invalid$/.test(email) || username.length<2 || username.length>20 || password.length<16 || Buffer.byteLength(password)>72 || !['admin','user'].includes(role)) throw Error('Supply a demo name, an example.invalid email, a new 16–72 byte password and user/admin role.');
  await mongoose.connect(uri,{serverSelectionTimeoutMS:5000});
  await User.create({username,email,password,role,active:true});
  console.log('Local demo account created.');
})().catch(()=>{console.error('Local demo account creation failed. Check the inputs and whether the account exists.');process.exitCode=1}).finally(()=>mongoose.disconnect());
