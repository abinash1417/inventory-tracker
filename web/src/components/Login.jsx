import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { auth } from "../firebase";

function Login() {
  const [mode, setMode] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function getMessage(code) {
    if (code === "auth/invalid-credential" || code === "auth/wrong-password") {
      return "Wrong email or password.";
    }
    if (code === "auth/user-not-found") {
      return "No account with this email.";
    }
    if (code === "auth/email-already-in-use") {
      return "This email is already registered.";
    }
    if (code === "auth/weak-password") {
      return "Password is too weak. Use at least 6 characters.";
    }
    if (code === "auth/invalid-email") {
      return "Enter a valid email address.";
    }
    return "Something went wrong. Try again.";
  }

  function handleSubmit() {
    setError("");

    let request;
    if (mode === "login") {
      request = signInWithEmailAndPassword(auth, email, password);
    } else {
      request = createUserWithEmailAndPassword(auth, email, password);
    }

    request.catch((err) => setError(getMessage(err.code)));
  }

  return (
    <div className="login-box">
      <h2>{mode === "login" ? "Login" : "Register"}</h2>

      <input
        type="email"
        placeholder="Email"
        value={email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <input
        type="password"
        placeholder="Password"
        value={password}
        onChange={(event) => setPassword(event.target.value)}
      />

      <button onClick={handleSubmit}>
        {mode === "login" ? "Login" : "Register"}
      </button>

      {error !== "" && <p className="error">{error}</p>}

      {mode === "login" ? (
        <p>
          No account?{" "}
          <button onClick={() => setMode("register")}>Register</button>
        </p>
      ) : (
        <p>
          Already registered?{" "}
          <button onClick={() => setMode("login")}>Login</button>
        </p>
      )}
    </div>
  );
}

export default Login;