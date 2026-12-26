import { useState } from "react";
import { API, avatarUrl } from "../services/api";

export default function CommentSection({ post, token, headers, onChanged }) {
  const [text, setText] = useState("");
  const sendComment = async () => {
    if (!token || !text.trim()) return;
    const response = await fetch(`${API}/posts/${post._id}/comments`, {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    });
    if (response.ok) {
      setText("");
      onChanged();
    }
  };
  return (
    <div className="comments">
      {post.comments?.map((comment) => (
        <div className="comment" key={comment._id}>
          <img
            src={avatarUrl(comment.author)}
            alt={`${comment.author?.name || "Member"} avatar`}
          />
          <p>
            <b>{comment.author?.name || "Member"}</b>
            <span className="comment-username">
              @{comment.author?.username || "member"}
            </span>
            {comment.text}
          </p>
        </div>
      ))}
      <div className="comment-input">
        <input
          placeholder="Write a comment..."
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <button onClick={sendComment}>Send</button>
      </div>
    </div>
  );
}
