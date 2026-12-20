const {Schema,model}=require('mongoose');
const object=Schema.Types.ObjectId;
const definition=new Schema({
  recipient:{type:object,ref:'User',required:true,index:true},
  sender:{type:object,ref:'User'},
  post:{type:object,ref:'Post'},
  comment:{type:object,ref:'Comment'},
  type:{type:String,enum:['approved','rejected','like','comment','follow','system'],required:true},
  content:{type:String,default:'',maxlength:500},
  read:{type:Boolean,default:false}
},{timestamps:true});
module.exports=model('Notification',definition);
