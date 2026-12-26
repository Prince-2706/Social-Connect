export const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
export const avatarUrl = (user) =>
  user?.avatar ||
  `https://ui-avatars.com/api/?background=0878f9&color=fff&name=${encodeURIComponent(user?.name || "Social Connect")}`;
