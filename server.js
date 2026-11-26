import express from "express";
import cors from "cors";
import connectDB  from "./config/db.js";
import foodRouter from "./routes/foodRoute.js";
import userRouter from "./routes/userRoute.js";
import 'dotenv/config'
import cartRouter from "./routes/cartRoute.js";
import orderRouter from "./routes/orderRoute.js";
import bcrypt from 'bcrypt'
import userModel from './models/userModel.js'

//app config
const app= express();
const port=4000;

//middleware
app.use(express.json());
app.use(cors());

//db connection
connectDB();

const initAdminUser = async () => {
  const email = process.env.ADMIN_EMAIL
  const password = process.env.ADMIN_PASSWORD

  if (!email) return

  try {
    const adminUser = await userModel.findOne({ email })
    if (adminUser) {
      let shouldSave = false
      if (adminUser.role !== 'admin') {
        adminUser.role = 'admin'
        shouldSave = true
      }
      if (password) {
        const passwordMatches = await bcrypt.compare(password, adminUser.password)
        if (!passwordMatches) {
          adminUser.password = await bcrypt.hash(password, await bcrypt.genSalt(10))
          shouldSave = true
        }
      }
      if (shouldSave) {
        await adminUser.save()
        console.log('Admin user updated:', email)
      } else {
        console.log('Admin user already present:', email)
      }
    } else if (password) {
      const salt = await bcrypt.genSalt(10)
      const hashedPassword = await bcrypt.hash(password, salt)
      await new userModel({
        name: 'Admin',
        email,
        password: hashedPassword,
        role: 'admin'
      }).save()
      console.log('Admin user created:', email)
    } else {
      console.log('ADMIN_EMAIL set but ADMIN_PASSWORD is missing; admin user was not created.')
    }
  } catch (error) {
    console.log('Admin init error:', error)
  }
}

initAdminUser();

//api endpoints
app.use("/api/food",foodRouter);
app.use("/images",express.static('uploads'))
app.use("/api/user",userRouter);
app.use("/api/cart",cartRouter);
app.use("/api/order",orderRouter);

app.get("/",(req,res)=>{
    res.send("Api Working");
})

app.listen(port,()=>{
    console.log(`Server Started on http://localhost:${port} 🚀`);
})

