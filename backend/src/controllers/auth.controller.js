const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const fs = require("fs");

const AUTH_COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;
const authCookieOptions = {
     httpOnly: true,
     secure: process.env.NODE_ENV === "production",
     sameSite: "lax",
     path: "/",
     maxAge: AUTH_COOKIE_MAX_AGE
};
const clearAuthCookieOptions = {
     httpOnly: authCookieOptions.httpOnly,
     secure: authCookieOptions.secure,
     sameSite: authCookieOptions.sameSite,
     path: authCookieOptions.path
};

async function handleUserRegistration(req, res) {
     try {
          const { name, email, password } = req.body || {};
          if (
               typeof name !== "string" ||
               typeof email !== "string" ||
               typeof password !== "string" ||
               !name.trim() ||
               !email.trim() ||
               !password
          ) {
               return res.status(400).json({
                    message: "Some required fields are missing"
               });
          }
          const normalizedEmail = email.trim().toLowerCase();
          const existinguser = await User.findOne({
               email: normalizedEmail,
          });

          if (existinguser) {
               return res.status(409).json({
                    message: "User Already exists"
               });
          }

          const hashedPassword = await bcrypt.hash(password, 10);

          const user = await User.create({
               name: name.trim(),
               email: normalizedEmail,
               password: hashedPassword
          })

          return res.status(201).json({
               message: "User Registered Successfully",
               user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
               }
          });
     } catch (err) {
          console.log(err);

          return res.status(500).json({
               message: "Internal Server Error"
          });
     }
}

async function handleUserLogin(req, res) {
     try {
          const body = req.body
          if (typeof body?.email !== "string" || typeof body.password !== "string") {
               return res.status(400).json({
                    message: "Email and password are required"
               });
          }
          const email = body.email.trim().toLowerCase();
          const password = body.password;
          const user = await User.findOne({
               email
          });

          if (!user) {
               return res.status(400).json({
                    message: "User not found! Enter valid email"
               });
          }

          const isMatch = await bcrypt.compare(
               password,
               user.password
          );

          if (!isMatch) {
               return res.status(401).json({
                    message: "Password Incorrect! Enter correct password"
               })
          }

          const token = jwt.sign(
               {
                id: user._id,
                email: user.email
               },
               process.env.JWT_SECRET,
               {
                    expiresIn: "7d"
               }
          )
          
          res.cookie("token", token, authCookieOptions);

          return res.status(200).json({
               message: "Login successful",
               user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
               }
          })

     } catch(err){
          return res.status(500).json({
               message: "Error while Logging in! Please try again"         
          });
     }
}

async function handleLogout(req, res){
     try{
          res.clearCookie("token", clearAuthCookieOptions);
          return res.status(200).json({
               message: "Logout Successful"
          });
     }
     catch(err){
          return res.status(500).json({
               message: "Error while logging out",
               error: err.message
          });
     }
}

async function handleProfilePicture(req, res) {
     try{
          if(!req.file){
               return res.status(400).json({
                    message: "Profile picture is required"
               });
          }

          const file = await fs.promises.open(req.file.path, "r");
          let header;
          try {
               header = Buffer.alloc(12);
               await file.read(header, 0, header.length, 0);
          } finally {
               await file.close();
          }

          const validSignature =
               (req.file.mimetype === "image/jpeg" &&
                    header[0] === 0xff &&
                    header[1] === 0xd8 &&
                    header[2] === 0xff) ||
               (req.file.mimetype === "image/png" &&
                    header.subarray(0, 8).equals(
                         Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
                    )) ||
               (req.file.mimetype === "image/webp" &&
                    header.toString("ascii", 0, 4) === "RIFF" &&
                    header.toString("ascii", 8, 12) === "WEBP");

          if (!validSignature) {
               await fs.promises.unlink(req.file.path);
               return res.status(400).json({
                    message: "The uploaded file is not a valid JPEG, PNG or WEBP image"
               });
          }

          const profilePicture = `uploads/profilePictures/${req.file.filename}`;
          const user = await User.findByIdAndUpdate(
               req.user.id,
               {
                    profilePicture: profilePicture
               },
               {
                    returnDocument: "after"
               }
          ).select("-password");

          if(!user){
               return res.status(404).json({
                    message: "User not found"
               });
          }

          return res.status(200).json({
               message: "Profile picture updated successfully",

               user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    profilePicture: user.profilePicture
               }
          });

     } catch(error){
          console.error("Profile Picture Error: ", error);
          return res.status(500).json({
               message: "Error while updating profile picture"
          });
     }
}

async function handleIssueSocketToken(req, res) {
     try {
          const token = jwt.sign(
               { id: req.user.id, tokenUse: "socket" },
               process.env.JWT_SECRET,
               { expiresIn: "60s", audience: "chat-socket" }
          );

          return res.status(200).json({ token });
     } catch (error) {
          console.error("Socket token error:", error);
          return res.status(500).json({
               message: "Unable to authorize the messaging connection"
          });
     }
}

async function handleGetCurrentUser(req, res) {
     try{
          const user = await User.findById(req.user.id).select("-password");
          if(!user){
               return res.status(404).json({
                    message: "User not found"
               });
          }

          return res.status(200).json({
               message: "Current user fetched successfully",
               user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    profilePicture: user.profilePicture,
                    isOnline: user.isOnline,
                    lastSeen: user.lastSeen,
               }
          });
     } catch(error){
          return res.status(500).json({
               message: "Unable to fetch current user"
          });
     }
}

async function handleGetAllUsers(req, res){
     try{
          const users = await User.find({
               _id: {$ne : req.user.id},
          }).select("name email profilePicture isOnline lastSeen");

          return res.status(200).json({
               message: "Users fetched successfully",
               users,
          });
     } catch(error){
          return res.status(500).json({
               message: "Unable to fetch users",
          });
     }
}

module.exports = {
     handleUserRegistration,
     handleUserLogin,
     handleLogout,
     handleProfilePicture,
     handleGetCurrentUser,
     handleGetAllUsers,
     handleIssueSocketToken
}