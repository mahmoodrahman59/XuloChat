function register() {
  const name = document.getElementById("name").value.trim();
  const gender = document.getElementById("gender").value;

  const ageOk = document.getElementById("ageConfirm").checked;

if (!name || !gender) {
  alert("Fill all fields");
  return;
}

if (!ageOk) {
  alert("You must be 18+ to use this platform");
  return;
}


  localStorage.setItem("chatUser", JSON.stringify({
  name,
  gender,
  ageVerified: true,
  premium: false
}));

  location.href = "chat.html";
}

premium: false // later set true after payment
