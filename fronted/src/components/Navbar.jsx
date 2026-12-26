import { useState } from "react";
import { FiHome, FiMoon, FiSun, FiUser, FiUsers } from "react-icons/fi";
import { API, avatarUrl } from "../services/api";

export default function Navbar({
  dark,
  onThemeToggle,
  user,
  onSession,
  onSignOut,
  onProfile,
  profileOpen,
  onCloseProfile,
}) {
  return (
    <>
      <header>
        <a className="brand" href="#top">
          3WSocial<span>Connect</span>
        </a>
        <nav>
          <a href="#top">Home</a>
          <a className="active" href="#feed">
            Social
          </a>
          <a href="#profile" onClick={onProfile}>
            Profile
          </a>
        </nav>
        <div className="header-actions">
          <button
            className="circle"
            onClick={onThemeToggle}
            aria-label="Toggle theme"
          >
            {dark ? <FiSun /> : <FiMoon />}
          </button>
          {user ? (
            <>
              <img className="avatar" src={avatarUrl(user)} alt="Your avatar" />
              <button className="logout" onClick={onSignOut}>
                Sign out
              </button>
            </>
          ) : (
            <AuthDialog onSession={onSession} />
          )}
        </div>
      </header>
      <footer>
        {[
          [FiHome, "Home"],
          [FiUsers, "Social"],
          [FiUser, "Profile"],
        ].map(([Icon, label]) => (
          <a
            key={label}
            className={label === "Social" ? "active" : ""}
            href={
              label === "Home"
                ? "#top"
                : label === "Social"
                  ? "#feed"
                  : "#profile"
            }
            onClick={label === "Profile" ? onProfile : undefined}
          >
            <Icon />
            <small>{label}</small>
          </a>
        ))}
      </footer>
      {profileOpen && <ProfileDialog user={user} onClose={onCloseProfile} />}
    </>
  );
}

function AuthDialog({ onSession }) {
  const [open, setOpen] = useState(false);
  const [signup, setSignup] = useState(false);
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    const response = await fetch(
      `${API}/auth/${signup ? "register" : "login"}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      },
    );
    const data = await response.json();
    if (response.ok) {
      onSession(data);
      setOpen(false);
    } else setError(data.message || "Unable to sign in.");
  };
  return (
    <>
      <button className="signin" onClick={() => setOpen(true)}>
        Sign in
      </button>
      {open && (
        <div className="modal">
          <form onSubmit={submit}>
            <button
              type="button"
              className="close"
              onClick={() => setOpen(false)}
            >
              &times;
            </button>
            <h2>{signup ? "Join SocialConnect" : "Welcome back"}</h2>
            {signup && (
              <input
                required
                placeholder="Full name"
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
              />
            )}
            <input
              required
              placeholder={signup ? "Username" : "Email or username"}
              onChange={(event) =>
                setForm({
                  ...form,
                  [signup ? "username" : "email"]: event.target.value,
                })
              }
            />
            {signup && (
              <input
                required
                type="email"
                placeholder="Email"
                onChange={(event) =>
                  setForm({ ...form, email: event.target.value })
                }
              />
            )}
            <input
              required
              type="password"
              minLength="6"
              placeholder="Password"
              onChange={(event) =>
                setForm({ ...form, password: event.target.value })
              }
            />
            {error && <small>{error}</small>}
            <button className="primary">
              {signup ? "Create account" : "Sign in"}
            </button>
            <button
              type="button"
              className="link"
              onClick={() => {
                setSignup(!signup);
                setError("");
              }}
            >
              {signup
                ? "Already have an account? Sign in"
                : "New here? Create an account"}
            </button>
          </form>
        </div>
      )}
    </>
  );
}

function ProfileDialog({ user, onClose }) {
  return (
    <div
      className="modal"
      role="dialog"
      aria-modal="true"
      aria-label="Your profile"
    >
      <section className="profile-modal">
        <button className="close" onClick={onClose}>
          &times;
        </button>
        <img
          className="profile-avatar"
          src={avatarUrl(user)}
          alt={`${user.name} avatar`}
        />
        <h2>{user.name}</h2>
        <p className="profile-handle">@{user.username}</p>
        <div className="profile-details">
          <div>
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
          <div>
            <span>Following</span>
            <strong>{user.following?.length || 0}</strong>
          </div>
        </div>
      </section>
    </div>
  );
}
