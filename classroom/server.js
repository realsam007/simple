const express=require('express');
const app=express();
const user=require('./routes/user');
const post=require('./routes/post');
app.get('/',(req,res)=>{
    res.send('Hi I am Root !');
})

app.use('/users',user);
app.use('/posts',post);




app.listen(3000,()=>{
    console.log("Server is listening on port 3000");
})