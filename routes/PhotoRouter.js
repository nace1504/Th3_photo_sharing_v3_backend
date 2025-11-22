const express = require("express");
const Photo = require("../db/photoModel");
const router = express.Router();
const mongoose = require("mongoose");

// API: /photosOfUser/:id
router.get("/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) return response.status(400).send("Invalid ID");

  try {
    const photos = await Photo.find({ user_id: id })
      .populate({
        path: "comments.user_id",
        select: "_id first_name last_name",
      });

    if (!photos) return response.status(404).send("Photos not found");

    // Chuyển đổi dữ liệu để khớp với Frontend
    const photosData = JSON.parse(JSON.stringify(photos));
    photosData.forEach((photo) => {
      if (photo.comments) {
        photo.comments.forEach((comment) => {
          comment.user = comment.user_id; // Gán user_id vào field user
          delete comment.user_id;
        });
      }
    });
    response.status(200).json(photosData);
  } catch (err) {
    response.status(500).send(err);
  }
});

// API: /photosOfUser/commentsOfUser/:id (Điểm thưởng)
router.get("/commentsOfUser/:id", async (request, response) => {
  const id = request.params.id;
  if (!mongoose.Types.ObjectId.isValid(id)) return response.status(400).send("Invalid ID");

  try {
    const photos = await Photo.find({ "comments.user_id": id });
    let userComments = [];
    
    photos.forEach((photo) => {
      photo.comments.forEach((comment) => {
        if (comment.user_id.toString() === id) {
          userComments.push({
            _id: comment._id,
            comment: comment.comment,
            date_time: comment.date_time,
            photo_id: photo._id,
            file_name: photo.file_name,
          });
        }
      });
    });
    response.status(200).json(userComments);
  } catch (err) {
    response.status(500).send(err);
  }
});

module.exports = router;