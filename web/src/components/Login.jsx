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
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit() {
    setError("");
    // Pick the Firebase function for the current mode
    const action = mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;

    try {
      await action(auth, email, password); // success: nothing else to do here
    } catch (err) {
      console.error("Auth error:", err.code); // code only, never the password
      // Known code -> friendly message, otherwise a generic one
      setError(MESSAGES[err.code] || "Something went wrong. Try again.");
    }
  }

  const title = mode === "login" ? "Login" : "Register";

  return (
    <div className="login-box">
      <h2>{title}</h2>
      <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button onClick={handleSubmit}>{title}</button>

      {error && <p className="error">{error}</p>}

      {/* Switch between the login and register forms */}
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