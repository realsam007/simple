const express=require('express');
const router=express.Router();
//Posts
//Index -
router.get('/posts',(req,res)=>{
    res.send("GET FOR USERS");
})
//SHOWs
router.get("/:id",(req,res)=>{
    res.send("Get for post id")
}) 
//Post
router.post("/",(req,res)=>{
    res.send("Post for post")
}) 
//Delete 
router.delete("/:id",(req,res)=>{
    res.send("Delete for post id")
}) 

module.exports=router;