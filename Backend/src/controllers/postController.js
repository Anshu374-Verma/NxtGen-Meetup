
const Post = require("../models/Post");
const cloudinary = require("../config/cloudinary");
const { Readable } = require("stream");

// Create a new post
const createPost = async (req, res) => {
  try {
    const { content } = req.body;
    const userId = req.user?.id || req.user?._id;

    if (!content || !content.trim()) {
      return res.status(400).json({
        message: "Post content is required",
      });
    }

    if (!userId) {
      return res.status(401).json({
        message: "User authentication required",
      });
    }

    let imageUrl = "";

    // Upload image to Cloudinary when a file is provided
    if (req.file) {
      const uploadResult = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: "collegehub/posts",
            resource_type: "image",
          },
          (error, result) => {
            if (error) return reject(error);
            resolve(result);
          }
        );

        Readable.from(req.file.buffer).pipe(uploadStream);
      });

      imageUrl = uploadResult.secure_url;
    } else if (typeof req.body.image === "string") {
      // Supports an existing image URL if provided
      imageUrl = req.body.image;
    }

    const post = await Post.create({
      author: userId,
      content: content.trim(),
      image: imageUrl,
    });

    await post.populate("author");

    return res.status(201).json({
      message: "Post created successfully",
      post,
    });
  } catch (error) {
    console.error("Create post error:", error);

    return res.status(500).json({
      message: "Failed to create post",
      error: error.message,
    });
  }
};

// Get all posts
const getPosts = async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author")
      .populate("comments")
      .sort({ createdAt: -1 });

    return res.status(200).json({ posts });
  } catch (error) {
    console.error("Get posts error:", error);

    return res.status(500).json({
      message: "Failed to fetch posts",
    });
  }
};

module.exports = {
  createPost,
  getPosts,
};
