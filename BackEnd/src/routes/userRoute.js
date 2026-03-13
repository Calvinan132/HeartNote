import express from "express";
import {
  userRegister,
  userLogin,
  loadUserData,
  getAllUser,
  getMemories,
  updateMemory,
  addMemory,
  getMessage,
  getUserById,
  editProfile,
  getLocation,
  getProfileById,
} from "../controllers/userController.js";

import { getNotification } from "../controllers/notificationController.js";
import authUser from "../middleWares/authUser.js";
import upload from "../middleWares/multer.js";
let userRouter = express.Router();

userRouter.post("/register", userRegister);
userRouter.post("/login", userLogin);

//memories
userRouter.get("/memories", authUser, getMemories);
userRouter.put("/memory/:id", authUser, updateMemory);
userRouter.post("/memory", authUser, addMemory);

//profile
userRouter.get("/profile", authUser, loadUserData);
userRouter.get("/profile/:id", authUser, getProfileById);
userRouter.put("/profile", upload.single("image"), authUser, editProfile);
userRouter.get("/alluser", authUser, getAllUser);

//message
userRouter.get("/formess/:id", authUser, getUserById);
userRouter.get("/:userId/:partnerId", getMessage);

//location
userRouter.get("/location/:id", getLocation);

//notification
userRouter.get("/notification", authUser, getNotification);

export default userRouter;
