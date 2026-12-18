import { useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from "firebase/auth";
import { CircleAlertIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { auth } from "../firebase";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { SmokeCanvas } from "@/components/ui/smoke-canvas";
import { Spinner } from "@/components/ui/spinner";
import ThemeToggle from "./ThemeToggle";

// Text that differs between the two modes
const TEXT = {
  login: {
    title: "Welcome back",
    description: "Log in to manage your stock",
    submit: "Login",
    loading: "Logging in...",
    question: "No account?",
    other: "Register",
  },
  register: {
    title: "Create an account",
    description: "Register to manage your stock",
    submit: "Register",
    loading: "Creating account...",
    question: "Already registered?",
    other: "Login",
  },
};

// Firebase error code -> where to show it ("email", "password" or "form") and the message.
// A wrong password and an unknown email share one message, so nobody can test which emails exist.
const WRONG_LOGIN = { form: "Wrong email or password." };
const ERRORS = {
  "auth/invalid-credential": WRONG_LOGIN,
  "auth/wrong-password": WRONG_LOGIN,
  "auth/user-not-found": WRONG_LOGIN,
  "auth/user-disabled": { form: "This account is disabled." },
  "auth/too-many-requests": { form: "Too many attempts. Wait a few minutes and try again." },
  "auth/network-request-failed": { form: "Cannot reach the server. Check your connection." },
  "auth/invalid-email": { email: "Enter a valid email address." },
  "auth/email-already-in-use": { email: "This email is already registered." },
  "auth/weak-password": { password: "Password is too weak. Use at least 6 characters." },
};

// Login and register form. After success, onAuthStateChanged in App shows the tracker.
function Login() {
  const [mode, setMode] = useState("login"); // "login" or "register"
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({}); // { email, password, form }, each optional
  const [loading, setLoading] = useState(false);

  const text = TEXT[mode];

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser from reloading the page

    // Empty fields: show the messages and do not call Firebase
    const empty = {};
    if (!email) empty.email = "Email is required.";
    if (!password) empty.password = "Password is required.";
    setErrors(empty);
    if (empty.email || empty.password) {
      // Move the cursor to the first field that needs fixing
      e.currentTarget.elements[empty.email ? "email" : "password"].focus();
      return;
    }

    // Pick the Firebase function for the current mode
    const action = mode === "login" ? signInWithEmailAndPassword : createUserWithEmailAndPassword;

    setLoading(true);
    try {
      await action(auth, email, password); // success: nothing else to do here
    } catch (err) {
      console.error("Auth error:", err.code); // code only, never the password
      // Known code -> friendly message, otherwise a generic one
      setErrors(ERRORS[err.code] || { form: "Something went wrong. Try again." });
    } finally {
      setLoading(false); // runs on success and on error
    }
  }

  // Update one field and remove its old error
  function handleChange(field, setValue, value) {
    setValue(value);
    setErrors({ ...errors, [field]: undefined, form: undefined });
  }

  function switchMode() {
    setMode(mode === "login" ? "register" : "login");
    setErrors({});
    setShowPassword(false);
  }

  return (
    // Split screen: smoke on the left (a banner on top on small screens), form on the right.
    <main className="grid min-h-svh grid-rows-[auto_1fr] bg-sky-100 dark:bg-background lg:grid-cols-2 lg:grid-rows-1">
      <section className="relative h-32 overflow-hidden bg-sky-200 text-slate-900 dark:bg-slate-950 dark:text-slate-100 sm:h-48 lg:h-auto">
        {/* The smoke is drawn light blue; dimmed in dark mode so the text stays readable */}
        <SmokeCanvas className="dark:opacity-25" />
        {/* pointer-events-none: the pointer still stirs the smoke under the text */}
        <div className="pointer-events-none relative flex h-full flex-col items-center justify-center p-6 text-center">
          <p className="text-3xl font-semibold tracking-tight lg:text-5xl">Inventory Tracker</p>
          <p className="mt-3 hidden max-w-md text-balance sm:block lg:text-lg">
            Products, stock movements and low-stock items in one place.
          </p>
        </div>
      </section>

      <section className="relative flex items-center justify-center p-4 py-8">
        <ThemeToggle className="absolute top-3 right-3" />
        <Card className="w-full max-w-sm shadow-lg [--card-spacing:--spacing(6)]">
          <CardHeader>
            <CardTitle className="text-xl"><h1>{text.title}</h1></CardTitle>
            <CardDescription>{text.description}</CardDescription>
          </CardHeader>

          <CardContent>
            {/* noValidate: show our messages instead of the browser's popups */}
            <form onSubmit={handleSubmit} noValidate>
              <FieldGroup>
                <Field data-invalid={!!errors.email}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  {/* 16px text at every width: iOS zooms in on smaller inputs */}
                  <Input
                    id="email"
                    type="email"
                    className="h-10 md:text-base"
                    placeholder="you@example.com"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => handleChange("email", setEmail, e.target.value)}
                    disabled={loading}
                    aria-invalid={!!errors.email}
                    aria-describedby="email-error"
                  />
                  <FieldError id="email-error">{errors.email}</FieldError>
                </Field>

                <Field data-invalid={!!errors.password}>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <InputGroup className="h-10">
                    <InputGroupInput
                      id="password"
                      type={showPassword ? "text" : "password"}
                      className="md:text-base"
                      autoComplete={mode === "login" ? "current-password" : "new-password"}
                      value={password}
                      onChange={(e) => handleChange("password", setPassword, e.target.value)}
                      disabled={loading}
                      aria-invalid={!!errors.password}
                      aria-describedby="password-error"
                    />
                    <InputGroupAddon align="inline-end">
                      {/* InputGroupButton is type="button" by default, so it never submits the form */}
                      <InputGroupButton
                        size="icon-sm"
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        onClick={() => setShowPassword(!showPassword)}
                        disabled={loading}
                      >
                        {showPassword ? <EyeOffIcon /> : <EyeIcon />}
                      </InputGroupButton>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldError id="password-error">{errors.password}</FieldError>
                </Field>

                {errors.form && (
                  <Alert variant="destructive">
                    <CircleAlertIcon />
                    <AlertDescription>{errors.form}</AlertDescription>
                  </Alert>
                )}

                <Button type="submit" className="h-10 w-full" disabled={loading}>
                  {loading && <Spinner data-icon="inline-start" />}
                  {loading ? text.loading : text.submit}
                </Button>
              </FieldGroup>
            </form>

            {/* Switch between the login and register forms */}
            <p className="mt-4 text-center text-muted-foreground">
              {text.question}{" "}
              <Button variant="link" className="px-1" onClick={switchMode} disabled={loading}>
                {text.other}
              </Button>
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

export default Login;
