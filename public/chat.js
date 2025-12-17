const socket = io();
const user = JSON.parse(localStorage.getItem("chatUser"));

const reportBtn = document.getElementById("reportBtn");


socket.emit("join", user);

const messages = document.getElementById("messages");
const statusText = document.getElementById("statusText");
const typingEl = document.getElementById("typing");
const input = document.getElementById("msg");
const sound = document.getElementById("msgSound");

let typingTimeout;

// MATCHED
socket.on("matched", (partner) => {
  const badge = partner.premium ? " ⭐" : "";
  statusText.innerText = `Connected with ${partner.name}${badge}`;
  document.getElementById("onlineDot").classList.add("online");
});

// MESSAGE RECEIVE
socket.on("message", (data) => {
  addMsg(data.text, "them", data.time);
  sound.play();
});

// TYPING
input.addEventListener("input", () => {
  socket.emit("typing");
  clearTimeout(typingTimeout);
  typingTimeout = setTimeout(() => {
    socket.emit("stop_typing");
  }, 800);
});

socket.on("typing", () => {
  typingEl.style.display = "block";
});

socket.on("stop_typing", () => {
  typingEl.style.display = "none";
});

// SEND MESSAGE
function send() {
  if (!input.value.trim()) return;

  const msg = {
    text: input.value,
    time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };

  addMsg(msg.text, "me", msg.time);
  socket.emit("message", msg);
  input.value = "";
  socket.emit("stop_typing");
}

// PARTNER LEFT
socket.on("partner_left", () => {
  statusText.innerText = "Partner disconnected";
  document.getElementById("onlineDot").classList.remove("online");
});

// ADD MESSAGE
function addMsg(text, who, time) {
  const div = document.createElement("div");
  div.className = who;
  div.innerHTML = `
    <span>${text}</span>
    <small>${time}</small>
  `;
  messages.appendChild(div);
  messages.scrollTop = messages.scrollHeight;
}

// ENTER KEY
input.addEventListener("keydown", e => {
  if (e.key === "Enter") send();
});

// EMOJI PICKER (simple)
document.getElementById("emojiBtn").onclick = () => {
  input.value += "😊";
  input.focus();
};

reportBtn.onclick = () => {
  const reason = prompt("Report reason (abuse / spam / inappropriate):");

  if (!reason) return;

  socket.emit("report", reason);
  alert("User reported. Chat ended.");

  socket.disconnect();
  location.reload();
};
