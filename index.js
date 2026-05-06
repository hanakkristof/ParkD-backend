import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import cloudinary from "./cloudinaryConfig.js";
import { url } from "node:inspector";
dotenv.config()

const app = express()

app.use(cors())
app.use(express.json({limit:"5mb"}))

//kép feltöltése
app.post("/api/uploadImage", async (req,resp)=>{
    try {
        const {image} = req.body
        const uploadResponse = await cloudinary.uploader.upload(image,{folder:"parkd"})
        return resp.json({
            serverMsg:"Sikeres képfeltöltés",
            url:uploadResponse.secure_url,
            public_id:uploadResponse.public_id
        })
    } catch (error) {
        console.log(error);
        resp.status(500).json({serverMsg:"A kép feltöltése sikertelen!"})
        
    }
})

//kép törlése
app.post("/api/deleteImage", async (req, resp) =>{
    try {
        const {public_id} = req.body
        console.log("a megadott kép id-je: ", public_id);
        const deleteResult = await cloudinary.uploader.destroy(public_id)
        if(deleteResult.result == "ok"){
            return resp.status(200).json({serverMsg:"Sikeresen töröltük a képet!"}) 
        }
            else {
                return resp.status(404).json({serverMsg:"Nem találtuk a képet."})
            }
        
    } catch (error) {
        console.log(error);
        resp.status(500).json({serverMsg:"A képet nem tudtuk törölni"})
    }
})

const port = process.env.PORT || 8000

if (process.env.NODE_ENV !== "test") {
  app.listen(port, () =>
    console.log("Az app a következő porton fut: ", port)
  )
}

export default app;
