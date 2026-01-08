import { auth, db } from "./firebase-config.js";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-auth.js";

import {
  doc,
  setDoc,
  getDoc
} from "https://www.gstatic.com/firebasejs/9.23.0/firebase-firestore.js";

// REGISTER
window.registerUser = async function () {
  const email = document.getElementById("email").value;
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  const role = document.getElementById("role").value;

  try {
    const userCred = await createUserWithEmailAndPassword(auth, email, password);

    await setDoc(doc(db, "users", userCred.user.uid), {
      email,
      username,
      role
    });

    alert("Registration Successful");
    window.location.href = "login.html";

  } catch (error) {
    alert(error.message);
  }
};

// LOGIN
window.loginUser = async function () {
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;

  try {
    // Login using email mapped to username (simplified)
    const email = username + "@college.edu";

    const userCred = await signInWithEmailAndPassword(auth, email, password);
    const snap = await getDoc(doc(db, "users", userCred.user.uid));

    const role = snap.data().role;

    if (role === "student") window.location.href = "student/dashboard.html";
    else if (role === "faculty") window.location.href = "faculty/dashboard.html";
    else window.location.href = "hod/dashboard.html";

  } catch (error) {
    alert("Login Failed");
  }
};