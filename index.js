const express = require("express");
const app = express();
const cors = require("cors");
const dbConnect = require("./db/dbConnect");
// Import router
const UserRouter = require("./routes/UserRouter");
const PhotoRouter = require("./routes/PhotoRouter");

dbConnect();
app.use(cors());
app.use(express.json());

// --- CẤU HÌNH ĐƯỜNG DẪN ---
// 1. Dòng này tạo ra phần đầu: "/user"
app.use("/user", UserRouter); 

// 2. Dòng này tạo ra phần đầu: "/photosOfUser"
app.use("/photosOfUser", PhotoRouter); 
// ---------------------------

const serverPort = 8081;
app.listen(serverPort, () => {
  console.log("Backend Server đang chạy tại port " + serverPort);
});