require('dotenv').config();
const express = require('express');
const app = express();
const mongoose = require('mongoose')
const PORT = process.env.PORT;
const authRouter = require("./routes/authRoutes.routes.js");
const cors = require('cors');

mongoose.connect(process.env.DB_URL)
    .then(() =>{
        console.log("MngoDB is connected...");
    }).catch((err) =>{
        console.log('error while mongodb connection : ', err)
    })

app.use(cors());
app.get("/", (req, res)=>{
    res.send("your server is running!")
})

app.use("/auth", authRouter);

app.listen(PORT, ()=>{
    console.log(`server is running on ${PORT}`);
})