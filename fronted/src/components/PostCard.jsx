import { useState } from "react";
import {
  FiHeart,
  FiMessageCircle,
  FiMoreHorizontal,
  FiSend,
} from "react-icons/fi";
import CommentSection from "./CommentSection";
import { API, avatarUrl } from "../services/api";

export default function PostCard({
  post,
  user,
  token,
  headers,
  onLike,
  onFollow,
  onChanged,
}) {
  const [commentsOpen, setCommentsOpen] = useState(false);
  const author = post.author || {};
  const liked = post.likes?.some((like) => (like._id || like) === user?._id);
  const following = user?.following?.some(
    (follow) => (follow._id || follow) === author._id,
  );
  const vote = async (optionId) => {
    if (!token) return;
    const response = await fetch(`${API}/posts/${post._id}/poll/${optionId}`, {
      method: "PATCH",
      headers,
    });
    if (response.ok) onChanged();
  };
  return (
    <article className="post">
      <div className="post-head">
        <img
          className="avatar"
          src={avatarUrl(author)}
          alt={`${author.name || "Member"} avatar`}
        />
        <div>
          <strong>{author.name || "Community member"}</strong>
          <span>@{author.username || "member"}</span>
          <time>
            {new Date(post.createdAt).toLocaleString([], {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </time>
        </div>
        {user?._id !== author._id && (
          <button className="follow" onClick={() => onFollow(author._id)}>
            {following ? "Following" : "Follow"}
          </button>
        )}
        <FiMoreHorizontal />
      </div>
      {post.text && <p>{post.text}</p>}
      {post.image && (
        <img className="post-image" src={post.image} alt="Post attachment" />
      )}
      {post.poll?.question && (
        <div className="post-poll">
          <strong>{post.poll.question}</strong>
          {post.poll.options.map((option) => {
            const total = post.poll.options.reduce((count, item) => count + item.votes.length, 0);
            const percent = total ? Math.round((option.votes.length / total) * 100) : 0;
            return <button key={option._id} onClick={() => vote(option._id)}><span className="poll-bar" style={{ width: `${percent}%` }} /><span>{option.text}</span><b>{percent}%</b></button>;
          })}
          <small>{post.poll.options.reduce((count, option) => count + option.votes.length, 0)} votes</small>
        </div>
      )}
      <div className="actions">
        <button
          className={liked ? "liked" : ""}
          onClick={() => onLike(post._id)}
        >
          <FiHeart /> {post.likes?.length || 0}
        </button>
        <button onClick={() => setCommentsOpen(!commentsOpen)}>
          <FiMessageCircle /> {post.comments?.length || 0}
        </button>
        <button aria-label="Share post">
          <FiSend />
        </button>
      </div>
      {commentsOpen && (
        <CommentSection
          post={post}
          token={token}
          headers={headers}
          onChanged={onChanged}
        />
      )}
    </article>
  );
}
