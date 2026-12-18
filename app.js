const socket = io();
const $ = (id) => document.getElementById(id);
const messages = $("messages");
let connected = false;

function status(text) { $("status").textContent = text; }
function addMessage(text, mine=false) {
  const node = document.createElement("div");
  node.className = "msg" + (mine ? " mine" : "");
  node.textContent = text;
  messages.appendChild(node);
  messages.scrollTop = messages.scrollHeight;
}
function clearMessages() { messages.innerHTML = ""; }
function setChat(active) {
  connected = active;
  $("message-input").disabled = !active;
  $("send-button").disabled = !active;
  $("skip").disabled = !active;
  $("report").disabled = !active;
  $("start").disabled = active;
}
$("year").textContent = new Date().getFullYear();
$("start").addEventListener("click", () => {
  clearMessages();
  setChat(false);
  status("একজন পার্টনার খোঁজা হচ্ছে...");
  socket.emit("find-partner", $("preference").value);
});
$("skip").addEventListener("click", () => {
  socket.emit("skip");
  clearMessages();
  status("নতুন পার্টনার খোঁজা হচ্ছে...");
  socket.emit("find-partner", $("preference").value);
});
$("send-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const input = $("message-input");
  const value = input.value.trim();
  if (!value || !connected) return;
  addMessage(value, true);
  socket.emit("message", value);
  input.value = "";
});
$("report").addEventListener("click", () => {
  if (confirm("এই ব্যবহারকারীকে রিপোর্ট করবেন?")) {
    socket.emit("report", "user_report");
    setChat(false);
    status("রিপোর্ট পাঠানো হয়েছে। নতুন চ্যাট শুরু করতে পারেন।");
  }
});
socket.on("waiting", () => status("অপেক্ষা করুন—আপনার জন্য কাউকে খোঁজা হচ্ছে..."));
socket.on("matched", () => {
  clearMessages();
  setChat(true);
  status("কানেক্টেড! ভদ্রভাবে কথা বলুন।");
  addMessage("আপনি একজন নতুন মানুষের সঙ্গে যুক্ত হয়েছেন।");
});
socket.on("message", (data) => addMessage(data.text));
socket.on("partner-left", () => {
  setChat(false);
  status("অন্য ব্যক্তি চ্যাট ছেড়ে দিয়েছেন। আবার Start Chat চাপুন।");
  addMessage("আপনার পার্টনার চ্যাট ছেড়ে দিয়েছেন।");
});
socket.on("connect", () => status("সার্ভারের সঙ্গে যুক্ত। Start Chat চাপুন।"));
socket.on("disconnect", () => {
  setChat(false);
  status("সংযোগ বিচ্ছিন্ন হয়েছে। পেজ রিফ্রেশ করে আবার চেষ্টা করুন।");
});
