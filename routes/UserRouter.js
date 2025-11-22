const express = require("express");
const User = require("../db/userModel");
const Photo = require("../db/photoModel");
const router = express.Router();

// --- CẤU HÌNH ĐƯỜNG DẪN CON ---
// Dòng này tạo ra phần đuôi: "/list"
// KẾT QUẢ GHÉP LẠI: /user + /list = /user/list (ĐÚNG YÊU CẦU)
router.get("/list", async (request, response) => {
  try {
    // Lấy list user
    const users = await User.find({}, "_id first_name last_name");
    
    // Tính toán điểm thưởng
    const usersWithCounts = await Promise.all(
      users.map(async (user) => {
        const userObj = JSON.parse(JSON.stringify(user));
        const photoCount = await Photo.countDocuments({ user_id: user._id });
        const photosWithComments = await Photo.find({ "comments.user_id": user._id });
        
        let commentCount = 0;
        photosWithComments.forEach((p) => {
            if(p.comments) p.comments.forEach(c => {
                if(c.user_id.toString() === user._id.toString()) commentCount++;
            })
        });
        userObj.photo_count = photoCount;
        userObj.comment_count = commentCount;
        return userObj;
      })
    );
    response.status(200).json(usersWithCounts);
  } catch (err) {
    response.status(500).send(err);
  }
});

// Phần đuôi: "/:id" -> Ghép lại thành: /user/:id
router.get("/:id", async (request, response) => {
  try {
    const user = await User.findById(request.params.id, "_id first_name last_name location description occupation");
    if (!user) return response.status(400).send("User not found");
    response.status(200).json(user);
  } catch (err) {
    response.status(400).send(err);
  }
});

module.exports = router;