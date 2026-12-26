import { useEffect, useState } from "react";
import { FiSearch, FiUsers } from "react-icons/fi";
import Navbar from "./components/Navbar";
import CreatePost from "./components/CreatePost";
import PostCard from "./components/PostCard";
import { API } from "./services/api";
import "./index.css";

export default function App() {
  const [token, setToken] = useState(
    localStorage.getItem("socialconnect_token"),
  );
  const [me, setMe] = useState(
    JSON.parse(localStorage.getItem("socialconnect_user") || "null"),
  );
  const [posts, setPosts] = useState([]);
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("All Posts");
  const [dark, setDark] = useState(false);
  const [notice, setNotice] = useState("");
  const [profileOpen, setProfileOpen] = useState(false);
  const headers = token ? { Authorization: `Bearer ${token}` } : {};

  const loadPosts = async () => {
    try {
      const response = await fetch(
        `${API}/posts?q=${encodeURIComponent(query)}&sort=${encodeURIComponent(sort)}`,
      );
      const data = await response.json();
      if (response.ok) setPosts(data);
      else setNotice(data.message || "Unable to load posts.");
    } catch {
      setNotice("Start the Express server to connect the live feed.");
    }
  };

  useEffect(() => {
    const timeout = setTimeout(loadPosts, query ? 250 : 0);
    return () => clearTimeout(timeout);
  }, [query, sort]);
  useEffect(() => {
    document.body.classList.toggle("dark", dark);
  }, [dark]);

  const saveSession = (session) => {
    localStorage.setItem("socialconnect_token", session.token);
    localStorage.setItem("socialconnect_user", JSON.stringify(session.user));
    setToken(session.token);
    setMe(session.user);
  };
  const signOut = () => {
    localStorage.removeItem("socialconnect_token");
    localStorage.removeItem("socialconnect_user");
    setToken(null);
    setMe(null);
    setProfileOpen(false);
  };
  const likePost = async (postId) => {
    if (!token) return setNotice("Sign in to like a post.");
    await fetch(`${API}/posts/${postId}/like`, { method: "PATCH", headers });
    loadPosts();
  };
  const followUser = async (userId) => {
    if (!token) return setNotice("Sign in to follow people.");
    await fetch(`${API}/users/${userId}/follow`, { method: "PATCH", headers });
    loadPosts();
  };
  const openProfile = (event) => {
    event?.preventDefault();
    if (!me) return setNotice("Sign in to view your profile.");
    setProfileOpen(true);
  };

  return (
    <div id="top">
      <Navbar
        dark={dark}
        onThemeToggle={() => setDark(!dark)}
        user={me}
        onSession={saveSession}
        onSignOut={signOut}
        onProfile={openProfile}
        profileOpen={profileOpen}
        onCloseProfile={() => setProfileOpen(false)}
      />
      <main>
        <aside className="left-navigation">
          <b>MENU</b>
          <a href="#top">Home</a>
          <a className="active" href="#feed">
            Social
          </a>
          <a href="#profile" onClick={openProfile}>
            Profile
          </a>
        </aside>
        <section className="feed" id="feed">
          <div className="search">
            <FiSearch />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search users and posts..."
            />
            <button aria-label="Search">
              <FiSearch />
            </button>
          </div>
          {notice && (
            <div className="notice">
              {notice}
              <button
                onClick={() => setNotice("")}
                aria-label="Dismiss message"
              >
                &times;
              </button>
            </div>
          )}
          <CreatePost
            token={token}
            headers={headers}
            onCreated={loadPosts}
            onNeedAuth={() => setNotice("Sign in to publish a post.")}
          />
          <div className="tabs">
            {["All Posts", "For You", "Most Liked", "Most Commented"].map(
              (tab) => (
                <button
                  key={tab}
                  onClick={() => setSort(tab)}
                  className={sort === tab ? "selected" : ""}
                >
                  {tab}
                </button>
              ),
            )}
          </div>
          {posts.map((post) => (
            <PostCard
              key={post._id}
              post={post}
              user={me}
              token={token}
              headers={headers}
              onLike={likePost}
              onFollow={followUser}
              onChanged={loadPosts}
            />
          ))}
          {!posts.length && !notice && (
            <div className="empty">
              <FiUsers />
              <h3>No posts yet</h3>
              <p>Be the first to start the conversation.</p>
            </div>
          )}
        </section>
        <aside className="right" id="profile">
          <div>
            <h3>Welcome to SocialConnect</h3>
            <p>Share thoughts, discover people, and join the conversation.</p>
          </div>
          <div>
            <h3>Community guidelines</h3>
            <p>Keep it friendly, respectful, and authentic.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}
