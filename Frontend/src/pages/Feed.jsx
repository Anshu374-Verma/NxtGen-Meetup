import React, { useEffect, useRef, useState } from "react";

import axios from "axios";

import { useNavigate } from "react-router-dom";

const api = axios.create({

  baseURL: "/api",

});

/* ================= ICON ================= */

function Icon({ name, size = 20 }) {

  const paths = {

    search: (

      <>

        <circle cx="11" cy="11" r="7" />

        <path d="m16.5 16.5 4 4" />

      </>

    ),

    bell: (

      <>

        <path d="M18 9a6 6 0 0 0-12 0c0 6-3 7-3 9h18c0-2-3-3-3-9" />

        <path d="M10 21h4" />

      </>

    ),

    image: (

      <>

        <rect x="3" y="4" width="18" height="16" rx="2" />

        <circle cx="8.5" cy="9" r="1.5" />

        <path d="m4.5 17 5-5 4 4 2.5-2.5 4.5 4" />

      </>

    ),

    video: (

      <>

        <rect x="3" y="5" width="13" height="14" rx="2" />

        <path d="m16 9 5-3v12l-5-3" />

      </>

    ),

    document: (

      <>

        <path d="M6 3h8l4 4v14H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />

        <path d="M14 3v5h5M8 13h8M8 17h6" />

      </>

    ),

    like: (

      <path d="M7 10v10H4a1 1 0 0 1-1-1v-8a1 1 0 0 1 1-1h3Zm0 0 5-7c.7 0 1.2.6 1.1 1.3L12.5 8H19a2 2 0 0 1 1.9 2.6l-2.1 7A2 2 0 0 1 16.9 19H7" />

    ),

    comment: (

      <path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 8.8 8.8 0 0 1-3.3-.7L4 20l1.5-4.2A7.3 7.3 0 0 1 4 11.5 7.5 7.5 0 0 1 12 4a7.5 7.5 0 0 1 8 7.5Z" />

    ),

    share: (

      <>

        <path d="m14 5 5 5-5 5" />

        <path d="M19 10h-7c-5 0-7 3-8 7 2-5 5-7 8-7" />

      </>

    ),

    more: (

      <>

        <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />

        <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />

        <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />

      </>

    ),

    send: (

      <>

        <path d="m22 2-7 20-4-9-9-4Z" />

        <path d="M22 2 11 13" />

      </>

    ),

    close: (

      <>

        <path d="M6 6l12 12" />

        <path d="M18 6 6 18" />

      </>

    ),

  };

  return (

    <svg

      width={size}

      height={size}

      viewBox="0 0 24 24"

      fill="none"

      stroke="currentColor"

      strokeWidth="1.8"

      strokeLinecap="round"

      strokeLinejoin="round"

    >

      {paths[name]}

    </svg>

  );

}

/* ================= HELPERS ================= */

function getValue(object, keys, fallback = "") {

  for (const key of keys) {

    const value = key.split(".").reduce((obj, part) => obj?.[part], object);

    if (value !== undefined && value !== null && value !== "") {

      return value;

    }

  }

  return fallback;

}

function getInitials(name = "User") {

  return (

    String(name)

      .split(" ")

      .filter(Boolean)

      .slice(0, 2)

      .map((x) => x[0])

      .join("")

      .toUpperCase() || "U"

  );

}

/* ================= AVATAR ================= */

function Avatar({ src, name, size = 44 }) {

  if (src) {

    return (

      <img

        src={src}

        alt={name || "User"}

        style={{

          width: size,

          height: size,

        }}

        className="shrink-0 rounded-full object-cover ring-1 ring-slate-200"

      />

    );

  }

  return (

    <div

      style={{

        width: size,

        height: size,

      }}

      className="flex shrink-0 items-center justify-center rounded-full bg-[#e6f0fa] font-bold text-[#0a66c2]"

    >

      {getInitials(name)}

    </div>

  );

}

/* ================= FEED ================= */

export default function Feed() {

  const navigate = useNavigate();

  const [user, setUser] = useState({});

  const [posts, setPosts] = useState([]);

  const [content, setContent] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const imageInputRef = useRef(null);

  const [loading, setLoading] = useState(true);

  const [posting, setPosting] = useState(false);

  const [error, setError] = useState("");

  const [success, setSuccess] = useState("");

  const [likedPosts, setLikedPosts] = useState({});

  const [openComments, setOpenComments] = useState({});

  const [commentText, setCommentText] = useState("");

  const [localComments, setLocalComments] = useState({});

  // Profile dropdown

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const token = localStorage.getItem("token");

  const authConfig = {

    headers: {

      Authorization: `Bearer ${token}`,

    },

  };

  /* ================= FETCH USER ================= */

  const fetchUser = async () => {

    try {

      const response = await api.get("/auth/me", authConfig);

      const currentUser =

        response.data?.user ||

        response.data?.data?.user ||

        response.data?.data ||

        response.data ||

        {};

      setUser(currentUser);

    } catch (err) {

      console.log("User error:", err);

    }

  };

  /* ================= FETCH POSTS ================= */

  const fetchPosts = async () => {

    try {

      setLoading(true);

      setError("");

      const response = await api.get("/posts", authConfig);

      setPosts(response.data?.posts || []);

    } catch (err) {

      console.error(err);

      setError(

        err.response?.data?.message ||

          "Feed load nahi ho pa rahi hai."

      );

    } finally {

      setLoading(false);

    }

  };

  useEffect(() => {

    fetchUser();

    fetchPosts();

  }, []);

  /* ================= CREATE POST ================= */

  const handleCreatePost = async (e) => {
    e.preventDefault();

    if (!content.trim()) {
      setError("Please write something before posting.");
      return;
    }

    if (selectedImage) {
      const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ];

      if (!allowedTypes.includes(selectedImage.type)) {
        setError("Please select a JPG, PNG, WEBP, or GIF image.");
        return;
      }

      if (selectedImage.size > 5 * 1024 * 1024) {
        setError("Image size must be 5 MB or less.");
        return;
      }
    }

    try {
      setPosting(true);
      setError("");
      setSuccess("");

      // The backend receives multipart/form-data and uploads the image to Cloudinary.
      const formData = new FormData();
      formData.append("content", content.trim());

      if (selectedImage) {
        formData.append("image", selectedImage);
      }

      const config = {
        ...authConfig,
        headers: { ...(authConfig.headers || {}) },
      };

      // Let Axios/browser set the multipart boundary automatically.
      delete config.headers["Content-Type"];
      delete config.headers["content-type"];

      const response = await api.post("/posts", formData, config);
      const newPost = response.data?.post;

      if (newPost) {
        setPosts((prev) => [newPost, ...prev]);
      } else {
        await fetchPosts();
      }

      setContent("");
      setSelectedImage(null);
      setImagePreview("");

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      setSuccess("Post published successfully.");

      setTimeout(() => {
        setSuccess("");
      }, 2500);
    } catch (err) {
      console.error("Create post error:", err);
      setError(
        err.response?.data?.message || "Post create nahi ho paayi."
      );
    } finally {
      setPosting(false);
    }
  };

  /* ================= LIKE ================= */

  const handleLike = (postId) => {

    const alreadyLiked = Boolean(likedPosts[postId]);

    setLikedPosts((prev) => ({

      ...prev,

      [postId]: !alreadyLiked,

    }));

    setPosts((prev) =>

      prev.map((post) => {

        if (post._id !== postId) return post;

        const likes = Array.isArray(post.likes)

          ? post.likes

          : [];

        return {

          ...post,

          likes: alreadyLiked

            ? likes.slice(0, Math.max(likes.length - 1, 0))

            : [...likes, "current-user"],

        };

      })

    );

  };

  /* ================= COMMENTS ================= */

  const toggleComments = (postId) => {

    setOpenComments((prev) => ({

      ...prev,

      [postId]: !prev[postId],

    }));

    setCommentText("");

  };

  const submitComment = (postId) => {

    if (!commentText.trim()) return;

    const newComment = {

      _id: Date.now(),

      user: {

        name: displayName,

        profileImage,

      },

      text: commentText.trim(),

    };

    setLocalComments((prev) => ({

      ...prev,

      [postId]: [...(prev[postId] || []), newComment],

    }));

    setCommentText("");

  };

  /* ================= SHARE ================= */

  const handleShare = async (post) => {

    const text = `${

      post.author?.name || "CollegeHub member"

    }: ${post.content}`;

    try {

      if (navigator.share) {

        await navigator.share({

          title: "CollegeHub",

          text,

        });

      } else if (navigator.clipboard) {

        await navigator.clipboard.writeText(text);

        setSuccess("Post copied to clipboard.");

        setTimeout(() => {

          setSuccess("");

        }, 2000);

      }

    } catch (err) {

      console.log("Share cancelled");

    }

  };

  /* ================= USER DATA ================= */

  const displayName = getValue(

    user,

    ["name", "fullName", "username", "profile.name"],

    "Anshu Verma"

  );

  const role = getValue(

    user,

    ["role", "profile.role"],

    "Student"

  );

  const profileImage = getValue(

    user,

    [

      "profileImage",

      "avatar",

      "photo",

      "profile.photo",

    ],

    ""

  );

  return (

    <>

      {/* =====================================================

          GLOBAL CSS

      ====================================================== */}

      <style>{`

        * {

          box-sizing: border-box;

        }

        body {

          margin: 0;

          background: #f3f6f8;

          font-family: Arial, Helvetica, sans-serif;

        }

        .feed-page {

          min-height: 100vh;

          width: 100%;

          background: #f3f6f8;

        }

        .feed-header {

          height: 66px;

          width: 100%;

          background: #ffffff;

          border-bottom: 1px solid #dfe3e6;

          position: sticky;

          top: 0;

          z-index: 100;

        }

        .feed-header-inner {

          width: 100%;

          max-width: 1180px;

          height: 100%;

          margin: 0 auto;

          padding: 0 22px;

          display: flex;

          align-items: center;

        }

        .collegehub-logo {

          border: none;

          background: transparent;

          padding: 0;

          font-size: 27px;

          font-weight: 700;

          letter-spacing: -1px;

          cursor: pointer;

          white-space: nowrap;

        }

        .college-word {

          color: #172b4d;

        }

        .hub-word {

          color: #0a66c2;

        }

        .header-spacer {

          flex: 1;

        }

        .header-search {

          width: 330px;

          height: 40px;

          display: flex;

          align-items: center;

          gap: 9px;

          background: #eef3f8;

          border-radius: 7px;

          padding: 0 13px;

        }

        .header-search-icon {

          width: 18px;

          height: 18px;

          color: #64748b;

        }

        .header-search input {

          width: 100%;

          border: none;

          outline: none;

          background: transparent;

          font-size: 13px;

          color: #172b4d;

        }

        .header-search input::placeholder {

          color: #64748b;

        }

        .header-right {

          margin-left: 22px;

          display: flex;

          align-items: center;

          gap: 9px;

        }

        .notification-btn {

          position: relative;

          width: 40px;

          height: 40px;

          border: none;

          background: transparent;

          border-radius: 50%;

          color: #64748b;

          display: flex;

          align-items: center;

          justify-content: center;

          cursor: pointer;

        }

        .notification-btn:hover {

          background: #f3f6f8;

          color: #0a66c2;

        }

        .notification-dot {

          position: absolute;

          top: 7px;

          right: 7px;

          width: 8px;

          height: 8px;

          background: #cc1016;

          border-radius: 50%;

        }

        .user-button {

          border: none;

          background: transparent;

          display: flex;

          align-items: center;

          gap: 9px;

          padding: 4px 6px;

          border-radius: 8px;

          cursor: pointer;

        }

        .user-button:hover {

          background: #f5f7f9;

        }

        .user-info {

          text-align: left;

        }

        .profile-wrapper {

          position: relative;

        }

        .profile-dropdown {

          position: absolute;

          top: calc(100% + 8px);

          right: 0;

          width: 190px;

          background: #ffffff;

          border: 1px solid #dfe3e6;

          border-radius: 10px;

          box-shadow: 0 10px 28px rgba(0, 0, 0, 0.14);

          overflow: hidden;

          z-index: 300;

        }

        .profile-dropdown button {

          width: 100%;

          border: 0;

          background: #ffffff;

          padding: 11px 14px;

          text-align: left;

          font-size: 13px;

          font-weight: 600;

          color: #172b4d;

          cursor: pointer;

        }

        .profile-dropdown button:hover {

          background: #f4f7fa;

          color: #0a66c2;

        }

        .profile-dropdown .logout-item {

          border-top: 1px solid #edf0f2;

          color: #dc2626;

        }

        .profile-dropdown .logout-item:hover {

          background: #fef2f2;

          color: #b91c1c;

        }

        .user-name {

          margin: 0;

          font-size: 13px;

          font-weight: 700;

          color: #172b4d;

        }

        .user-role {

          margin: 2px 0 0;

          font-size: 10px;

          color: #64748b;

        }

        .feed-main {

          width: 100%;

          max-width: 760px;

          margin-left: auto;

          margin-right: auto;

          padding: 30px 18px 50px;

        }

        .feed-heading {

          margin-bottom: 18px;

        }

        .feed-heading h1 {

          margin: 0;

          font-size: 28px;

          line-height: 1.2;

          font-weight: 700;

          color: #172b4d;

        }

        .feed-heading p {

          margin: 7px 0 0;

          font-size: 13px;

          color: #64748b;

        }

        .alert {

          margin-bottom: 15px;

          padding: 12px 15px;

          border-radius: 10px;

          font-size: 13px;

        }

        .alert-error {

          color: #b42318;

          background: #fff3f2;

          border: 1px solid #fecdca;

        }

        .alert-success {

          color: #067647;

          background: #ecfdf3;

          border: 1px solid #abefc6;

        }

        .create-card,

        .post-card {

          background: #ffffff;

          border: 1px solid #dfe3e6;

          border-radius: 13px;

          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.045);

        }

        .create-card {

          padding: 17px;

        }

        .create-row {

          display: flex;

          gap: 12px;

        }

        .create-content {

          flex: 1;

          min-width: 0;

        }

        .post-textarea {

          width: 100%;

          min-height: 90px;

          resize: none;

          padding: 13px 15px;

          border: 1px solid #dfe3e6;

          border-radius: 11px;

          font-size: 14px;

          line-height: 1.6;

          outline: none;

          color: #172b4d;

          background: #ffffff;

        }

        .post-textarea:focus {

          border-color: #0a66c2;

          box-shadow: 0 0 0 3px rgba(10, 102, 194, 0.08);

        }

        .post-textarea::placeholder {

          color: #8a94a6;

        }

        .create-footer {

          margin-top: 12px;

          display: flex;

          align-items: center;

          justify-content: space-between;

        }

        .media-buttons {

          display: flex;

          align-items: center;

          gap: 2px;

        }

        .media-btn {

          border: none;

          background: transparent;

          display: flex;

          align-items: center;

          gap: 7px;

          padding: 8px 10px;

          border-radius: 7px;

          font-size: 12px;

          font-weight: 600;

          color: #526173;

          cursor: pointer;

        }

        .media-btn:hover {

          background: #f5f7f9;

          color: #0a66c2;

        }

        .post-button {

          min-width: 94px;

          border: none;

          background: #0a66c2;

          color: white;

          border-radius: 7px;

          padding: 10px 20px;

          font-size: 13px;

          font-weight: 700;

          cursor: pointer;

        }

        .post-button:hover {

          background: #004182;

        }

        .post-button:disabled {

          opacity: 0.5;

          cursor: not-allowed;

        }

        .posts-container {

          margin-top: 15px;

        }

        .post-card {

          margin-bottom: 15px;

          overflow: hidden;

        }

        .post-header {

          padding: 17px 18px 0;

          display: flex;

          gap: 11px;

        }

        .post-user-info {

          flex: 1;

          min-width: 0;

        }

        .post-top {

          display: flex;

          align-items: flex-start;

          justify-content: space-between;

        }

        .post-author {

          margin: 0;

          font-size: 14px;

          font-weight: 700;

          color: #172b4d;

        }

        .post-role {

          margin: 3px 0 0;

          font-size: 11px;

          color: #64748b;

        }

        .post-time {

          margin: 3px 0 0;

          font-size: 10px;

          color: #98a2b3;

        }

        .more-button {

          width: 32px;

          height: 32px;

          border: none;

          background: transparent;

          border-radius: 50%;

          color: #64748b;

          display: flex;

          align-items: center;

          justify-content: center;

          cursor: pointer;

        }

        .more-button:hover {

          background: #f3f6f8;

        }

        .post-body {

          padding: 14px 18px 15px;

        }

        .post-content {

          margin: 0;

          font-size: 14px;

          line-height: 1.65;

          color: #1d2939;

          white-space: pre-wrap;

          word-break: break-word;

        }

        .post-image {

          width: 100%;

          margin-top: 13px;

          max-height: 520px;

          object-fit: cover;

          border-radius: 9px;

          display: block;

        }

        .post-counts {

          padding: 0 18px;

          border-bottom: 1px solid #edf0f2;

        }

        .post-count-inner {

          padding: 10px 0;

          display: flex;

          justify-content: space-between;

          font-size: 11px;

          color: #667085;

        }

        .post-actions {

          display: grid;

          grid-template-columns: repeat(3, 1fr);

          padding: 5px 9px;

        }

        .action-button {

          border: none;

          background: transparent;

          padding: 10px 8px;

          border-radius: 7px;

          display: flex;

          align-items: center;

          justify-content: center;

          gap: 7px;

          font-size: 12px;

          font-weight: 600;

          color: #667085;

          cursor: pointer;

        }

        .action-button:hover {

          background: #f5f7f9;

          color: #0a66c2;

        }

        .action-button.liked {

          color: #0a66c2;

          background: #e8f3ff;

        }

        .comments-area {

          border-top: 1px solid #edf0f2;

          background: #fafbfc;

          padding: 14px 18px;

        }

        .comment-item {

          display: flex;

          gap: 8px;

          margin-bottom: 10px;

        }

        .comment-bubble {

          background: #ffffff;

          border: 1px solid #edf0f2;

          border-radius: 12px;

          padding: 8px 11px;

          flex: 1;

        }

        .comment-name {

          margin: 0;

          font-size: 11px;

          font-weight: 700;

        }

        .comment-text {

          margin: 3px 0 0;

          font-size: 12px;

          line-height: 1.5;

          color: #475467;

        }

        .comment-input-row {

          display: flex;

          align-items: center;

          gap: 8px;

          margin-top: 12px;

        }

        .comment-input-wrapper {

          flex: 1;

          display: flex;

          align-items: center;

          background: #ffffff;

          border: 1px solid #dfe3e6;

          border-radius: 25px;

          padding: 3px 5px 3px 10px;

        }

        .comment-input {

          flex: 1;

          border: none;

          outline: none;

          background: transparent;

          font-size: 12px;

          min-width: 0;

        }

        .comment-send {

          width: 31px;

          height: 31px;

          border: none;

          border-radius: 50%;

          background: #0a66c2;

          color: white;

          display: flex;

          align-items: center;

          justify-content: center;

          cursor: pointer;

        }

        .empty-card {

          background: white;

          border: 1px solid #dfe3e6;

          border-radius: 13px;

          text-align: center;

          padding: 55px 25px;

          box-shadow: 0 2px 6px rgba(0,0,0,0.04);

        }

        .empty-icon {

          width: 56px;

          height: 56px;

          margin: 0 auto;

          display: flex;

          align-items: center;

          justify-content: center;

          border-radius: 50%;

          background: #e8f3ff;

          color: #0a66c2;

        }

        .empty-card h2 {

          margin: 15px 0 0;

          font-size: 18px;

          color: #172b4d;

        }

        .empty-card p {

          margin: 7px auto 0;

          max-width: 450px;

          font-size: 13px;

          line-height: 1.6;

          color: #667085;

        }

        .footer-text {

          padding: 25px 0;

          text-align: center;

          font-size: 10px;

          color: #98a2b3;

        }

        .skeleton {

          height: 220px;

          border-radius: 13px;

          background:

            linear-gradient(

              90deg,

              #ffffff 25%,

              #f2f4f7 50%,

              #ffffff 75%

            );

          background-size: 200% 100%;

          animation: loading 1.3s infinite;

        }

        @keyframes loading {

          from {

            background-position: 200% 0;

          }

          to {

            background-position: -200% 0;

          }

        }

        @media (max-width: 700px) {

          .feed-header-inner {

            padding: 0 12px;

          }

          .header-search {

            display: none;

          }

          .header-right {

            margin-left: auto;

          }

          .feed-main {

            max-width: 100%;

            padding: 20px 10px 40px;

          }

          .feed-heading h1 {

            font-size: 24px;

          }

          .user-info {

            display: none;

          }

          .create-card,

          .post-card {

            border-radius: 10px;

          }

        }

      `}</style>

      <div className="feed-page">

        {/* =================================================

            HEADER

        ================================================== */}

        <header className="feed-header">

          <div className="feed-header-inner">

            {/* COLLEGEHUB */}

            <button

              type="button"

              onClick={() => navigate("/dashboard")}

              className="collegehub-logo"

            >

              <span className="college-word">

                College

              </span>

              <span className="hub-word">

                Hub

              </span>

            </button>

            {/* SPACE */}

            <div className="header-spacer" />

            {/* SEARCH */}

            <div className="header-search">

              <span className="header-search-icon">

                <Icon name="search" size={18} />

              </span>

              <input

                type="text"

                placeholder="Search students, alumni, jobs..."

              />

            </div>

            {/* LAST END */}

            <div className="header-right">

              {/* NOTIFICATION */}

              <button

                type="button"

                className="notification-btn"

                title="Notifications"

              >

                <Icon name="bell" size={20} />

                <span className="notification-dot" />

              </button>

              {/* ANSHU VERMA + DROPDOWN */}

              <div className="profile-wrapper">

                <button

                  type="button"

                  onClick={() =>

                    setProfileMenuOpen((prev) => !prev)

                  }

                  className="user-button"

                  title="Open profile menu"

                >

                  <Avatar

                    src={profileImage}

                    name={displayName}

                    size={38}

                  />

                  <div className="user-info">

                    <p className="user-name">

                      {displayName}

                    </p>

                    <p className="user-role">

                      {role}

                    </p>

                  </div>

                </button>

                {profileMenuOpen && (

                  <div className="profile-dropdown">

                    <button

                      type="button"

                      onClick={() => {

                        setProfileMenuOpen(false);

                        navigate("/dashboard");

                      }}

                    >

                      Dashboard

                    </button>

                    <button

                      type="button"

                      className="logout-item"

                      onClick={() => {

                        localStorage.removeItem("token");

                        localStorage.removeItem("userId");

                        setProfileMenuOpen(false);

                        navigate("/login");

                      }}

                    >

                      Logout

                    </button>

                  </div>

                )}

              </div>

            </div>

          </div>

        </header>

        {/* =================================================

            CENTER MAIN CONTENT

        ================================================== */}

        <main className="feed-main">

          {/* HEADING */}

          <div className="feed-heading">

            <h1>Feed</h1>

            <p>

              Connect, share and grow with your college community.

            </p>

          </div>

          {/* ERROR */}

          {error && (

            <div className="alert alert-error">

              {error}

              <button

                type="button"

                onClick={() => setError("")}

                style={{

                  float: "right",

                  border: "none",

                  background: "transparent",

                  color: "inherit",

                  cursor: "pointer",

                }}

              >

                <Icon name="close" size={15} />

              </button>

            </div>

          )}

          {/* SUCCESS */}

          {success && (

            <div className="alert alert-success">

              {success}

            </div>

          )}

          {/* =================================================

              CREATE POST

          ================================================== */}

          <section className="create-card">

            <form onSubmit={handleCreatePost}>

              <div className="create-row">

                <Avatar

                  src={profileImage}

                  name={displayName}

                  size={46}

                />

                <div className="create-content">

                  <textarea

                    value={content}

                    onChange={(e) =>

                      setContent(e.target.value)

                    }

                    maxLength={1000}

                    placeholder={`What's on your mind, ${displayName}?`}

                    className="post-textarea"

                  />

                  {selectedImage && (
                    <div
                      style={{
                        marginTop: "12px",
                        padding: "10px",
                        border: "1px solid #dfe3e6",
                        borderRadius: "10px",
                        background: "#f8fafc",
                      }}
                    >
                      {imagePreview && (
                        <img
                          src={imagePreview}
                          alt="Selected post preview"
                          style={{
                            display: "block",
                            width: "100%",
                            maxHeight: "280px",
                            objectFit: "contain",
                            borderRadius: "7px",
                            marginBottom: "8px",
                          }}
                        />
                      )}
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "10px",
                          justifyContent: "space-between",
                        }}
                      >
                        <span
                          style={{
                            minWidth: 0,
                            overflowWrap: "anywhere",
                            fontSize: "12px",
                            color: "#475467",
                          }}
                        >
                          {selectedImage.name}
                        </span>
                        <button
                          type="button"
                          className="media-btn"
                          disabled={posting}
                          onClick={() => {
                            setSelectedImage(null);
                            setImagePreview("");
                            if (imageInputRef.current) {
                              imageInputRef.current.value = "";
                            }
                          }}
                        >
                          <Icon name="close" size={16} />
                          Remove
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="create-footer">

                    <div className="media-buttons">

                      <button
                        type="button"
                        className="media-btn"
                        onClick={() => {
                          setError("");
                          imageInputRef.current?.click();
                        }}
                        disabled={posting}
                      >
                        <span
                          style={{
                            color: "#0a66c2",
                            display: "flex",
                          }}
                        >
                          <Icon name="image" size={18} />
                        </span>
                        Photo
                      </button>

                      <input
                        ref={imageInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        hidden
                        onChange={(event) => {
                          const file = event.target.files?.[0];
                          if (!file) return;

                          const allowedTypes = [
                            "image/jpeg",
                            "image/png",
                            "image/webp",
                            "image/gif",
                          ];

                          if (!allowedTypes.includes(file.type)) {
                            setSelectedImage(null);
                            setImagePreview("");
                            setError("Please select a JPG, PNG, WEBP, or GIF image.");
                            event.target.value = "";
                            return;
                          }

                          if (file.size > 5 * 1024 * 1024) {
                            setSelectedImage(null);
                            setImagePreview("");
                            setError("Image size must be 5 MB or less.");
                            event.target.value = "";
                            return;
                          }

                          setError("");
                          setSuccess("");
                          setSelectedImage(file);

                          const reader = new FileReader();
                          reader.onload = () => {
                            setImagePreview(
                              typeof reader.result === "string" ? reader.result : ""
                            );
                          };
                          reader.readAsDataURL(file);
                        }}
                      />

                      <button

                        type="button"

                        className="media-btn"

                        onClick={() =>

                          setSuccess(

                            "Video upload next step mein connect hoga."

                          )

                        }

                      >

                        <span

                          style={{

                            color: "#0a66c2",

                            display: "flex",

                          }}

                        >

                          <Icon name="video" size={18} />

                        </span>

                        Video

                      </button>

                      <button

                        type="button"

                        className="media-btn"

                        onClick={() =>

                          setSuccess(

                            "Document upload next step mein connect hoga."

                          )

                        }

                      >

                        <span

                          style={{

                            color: "#0a66c2",

                            display: "flex",

                          }}

                        >

                          <Icon name="document" size={18} />

                        </span>

                        Document

                      </button>

                    </div>

                    <button

                      type="submit"

                      disabled={

                        posting || !content.trim()

                      }

                      className="post-button"

                    >

                      {posting ? "Posting..." : "Post"}

                    </button>

                  </div>

                </div>

              </div>

            </form>

          </section>

          {/* =================================================

              POSTS

          ================================================== */}

          <div className="posts-container">

            {loading ? (

              <>

                <div className="skeleton" />

                <div

                  className="skeleton"

                  style={{

                    marginTop: 15,

                  }}

                />

              </>

            ) : posts.length === 0 ? (

              <section className="empty-card">

                <div className="empty-icon">

                  <Icon name="image" size={25} />

                </div>

                <h2>

                  Start your first post

                </h2>

                <p>

                  Share an achievement, project,

                  internship, college update or

                  something useful with your community.

                </p>

              </section>

            ) : (

              posts.map((post) => {

                const authorName =

                  post.author?.name ||

                  "College Member";

                const authorRole =

                  post.author?.role ||

                  "Student";

                const authorImage =

                  post.author?.profileImage ||

                  "";

                const isLiked =

                  Boolean(likedPosts[post._id]);

                const backendComments =

                  Array.isArray(post.comments)

                    ? post.comments

                    : [];

                const extraComments =

                  localComments[post._id] || [];

                const totalLikes =

                  post.likes?.length || 0;

                const totalComments =

                  backendComments.length +

                  extraComments.length;

                return (

                  <article

                    key={post._id}

                    className="post-card"

                  >

                    {/* POST HEADER */}

                    <div className="post-header">

                      <Avatar

                        src={authorImage}

                        name={authorName}

                        size={46}

                      />

                      <div className="post-user-info">

                        <div className="post-top">

                          <div>

                            <h2 className="post-author">

                              {authorName}

                            </h2>

                            <p className="post-role">

                              {authorRole}

                            </p>

                            <p className="post-time">

                              Recently

                            </p>

                          </div>

                          <button

                            type="button"

                            className="more-button"

                          >

                            <Icon

                              name="more"

                              size={18}

                            />

                          </button>

                        </div>

                      </div>

                    </div>

                    {/* CONTENT */}

                    <div className="post-body">

                      <p className="post-content">

                        {post.content}

                      </p>

                      {post.image && (

                        <img

                          src={post.image}

                          alt="Post"

                          className="post-image"

                        />

                      )}

                    </div>

                    {/* COUNTS */}

                    <div className="post-counts">

                      <div className="post-count-inner">

                        <span>

                          {totalLikes}{" "}

                          {totalLikes === 1

                            ? "Like"

                            : "Likes"}

                        </span>

                        <span>

                          {totalComments}{" "}

                          {totalComments === 1

                            ? "Comment"

                            : "Comments"}

                        </span>

                      </div>

                    </div>

                    {/* ACTIONS */}

                    <div className="post-actions">

                      <button

                        type="button"

                        onClick={() =>

                          handleLike(post._id)

                        }

                        className={`action-button ${

                          isLiked ? "liked" : ""

                        }`}

                      >

                        <Icon

                          name="like"

                          size={18}

                        />

                        Like

                      </button>

                      <button

                        type="button"

                        onClick={() =>

                          toggleComments(post._id)

                        }

                        className="action-button"

                      >

                        <Icon

                          name="comment"

                          size={18}

                        />

                        Comment

                      </button>

                      <button

                        type="button"

                        onClick={() =>

                          handleShare(post)

                        }

                        className="action-button"

                      >

                        <Icon

                          name="share"

                          size={18}

                        />

                        Share

                      </button>

                    </div>

                    {/* COMMENTS */}

                    {openComments[post._id] && (

                      <div className="comments-area">

                        {backendComments.map(

                          (comment, index) => (

                            <div

                              key={

                                comment._id ||

                                index

                              }

                              className="comment-item"

                            >

                              <Avatar

                                src={

                                  comment.user

                                    ?.profileImage

                                }

                                name={

                                  comment.user?.name ||

                                  "User"

                                }

                                size={32}

                              />

                              <div className="comment-bubble">

                                <p className="comment-name">

                                  {comment.user?.name ||

                                    "User"}

                                </p>

                                <p className="comment-text">

                                  {comment.text}

                                </p>

                              </div>

                            </div>

                          )

                        )}

                        {extraComments.map(

                          (comment) => (

                            <div

                              key={comment._id}

                              className="comment-item"

                            >

                              <Avatar

                                src={

                                  comment.user

                                    ?.profileImage

                                }

                                name={

                                  comment.user?.name

                                }

                                size={32}

                              />

                              <div className="comment-bubble">

                                <p className="comment-name">

                                  {

                                    comment.user

                                      ?.name

                                  }

                                </p>

                                <p className="comment-text">

                                  {comment.text}

                                </p>

                              </div>

                            </div>

                          )

                        )}

                        {/* COMMENT INPUT */}

                        <div className="comment-input-row">

                          <Avatar

                            src={profileImage}

                            name={displayName}

                            size={32}

                          />

                          <div className="comment-input-wrapper">

                            <input

                              value={commentText}

                              onChange={(e) =>

                                setCommentText(

                                  e.target.value

                                )

                              }

                              onKeyDown={(e) => {

                                if (

                                  e.key ===

                                  "Enter"

                                ) {

                                  submitComment(

                                    post._id

                                  );

                                }

                              }}

                              placeholder="Write a comment..."

                              className="comment-input"

                            />

                            <button

                              type="button"

                              onClick={() =>

                                submitComment(

                                  post._id

                                )

                              }

                              className="comment-send"

                              title="Send comment"

                            >

                              <Icon

                                name="send"

                                size={15}

                              />

                            </button>

                          </div>

                        </div>

                      </div>

                    )}

                  </article>

                );

              })

            )}

          </div>

          {/* FOOTER */}

          <div className="footer-text">

            CollegeHub · Connect. Learn. Grow. Together.

          </div>

        </main>

      </div>

    </>

  );

}
