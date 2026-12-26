import { useState } from "react";
import { FiBarChart2, FiImage, FiSmile } from "react-icons/fi";
import { API } from "../services/api";

const EMOJIS = ["😀", "😃", "😄", "😁", "😆", "🥳", "😍", "😂", "🔥", "👏", "🎉", "❤️"];

export default function CreatePost({ token, headers, onCreated, onNeedAuth }) {
  const [text, setText] = useState("");
  const [image, setImage] = useState("");
  const [showEmojis, setShowEmojis] = useState(false);
  const [showPoll, setShowPoll] = useState(false);
  const [options, setOptions] = useState(["", ""]);
  const [duration, setDuration] = useState("24h");

  const chooseImage = (event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => setImage(reader.result); reader.readAsDataURL(file); };
  const updateOption = (index, value) => setOptions(options.map((option, optionIndex) => optionIndex === index ? value : option));
  const publish = async () => {
    if (!token) return onNeedAuth();
    const validOptions = options.filter((option) => option.trim());
    if (!text.trim() && !image) return;
    if (showPoll && validOptions.length < 2) return;
    const hours = duration === "24h" ? 24 : duration === "3 Days" ? 72 : 168;
    const poll = showPoll ? { question: text, options: validOptions, endsAt: new Date(Date.now() + hours * 3600000).toISOString() } : undefined;
    const response = await fetch(`${API}/posts`, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify({ text, image, poll }) });
    if (response.ok) { setText(""); setImage(""); setOptions(["", ""]); setShowPoll(false); onCreated(); }
  };

  return <article className="composer"><h2>{showPoll ? "Create Poll" : "Create Post"}</h2><textarea placeholder={showPoll ? "Ask a question..." : "What's on your mind?"} value={text} onChange={(event) => setText(event.target.value)} />
    {showPoll && <div className="poll-composer">{options.map((option, index) => <input key={index} value={option} placeholder={`Option ${index + 1}`} onChange={(event) => updateOption(index, event.target.value)} />)}{options.length < 4 && <button className="add-option" onClick={() => setOptions([...options, ""])}>+ Add option</button>}<div className="duration"><span>Duration:</span>{["24h", "3 Days", "7 Days"].map((value) => <button key={value} className={duration === value ? "selected" : ""} onClick={() => setDuration(value)}>{value}</button>)}</div></div>}
    {image && <div className="preview"><img src={image} alt="Selected post attachment" /><button onClick={() => setImage("")} aria-label="Remove selected image">&times;</button></div>}
    {showEmojis && <div className="emoji-picker">{EMOJIS.map((emoji) => <button key={emoji} onClick={() => { setText(`${text}${emoji}`); setShowEmojis(false); }}>{emoji}</button>)}</div>}
    <div className="compose-bottom"><div className="composer-tools"><label><FiImage /> Image<input type="file" accept="image/*" onChange={chooseImage} /></label><button onClick={() => setShowEmojis(!showEmojis)}><FiSmile /> Emoji</button><button className={showPoll ? "tool-active" : ""} onClick={() => setShowPoll(!showPoll)}><FiBarChart2 /> Poll</button></div><button className="primary" disabled={!text.trim() && !image} onClick={publish}>Publish</button></div>
  </article>;
}
