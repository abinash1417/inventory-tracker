import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../firebase";

// Firebase error code -> message shown to the user
const MESSAGES = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "No account with this email.",
  "auth/email-already-in-use": "This email is already registered.",
  "auth/weak-password": "Password is too weak. Use at least 6 characters.",
  "auth/invalid-email": "Enter a valid email address.",
};

// Login and register form. After success, onAuthStateChanged in App shows the tracker.
function Login() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit() {
    setError("");
    const action = mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;

    action(auth, email, password).catch((err) => {
      console.error("Auth error:", err.code); // code only, never the password
      setError(MESSAGES[err.code] || "Something went wrong. Try again.");
    });
  }

  const title = mode === "login" ? "Login" : "Register";

  return (
    <div className="login-box">
      <h2>{title}</h2>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleSubmit}>{title}</button>

      {error && <p className="error">{error}</p>}

      <p>
        {mode === "login" ? "No account? " : "Already registered? "}
        <button onClick={() => setMode(mode === "login" ? "register" : "login")}>
          {mode === "login" ? "Register" : "Login"}
        </button>
      </p>
    </div>
  );
}

export default Login;