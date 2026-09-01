import { userSignIn } from "@/api/userDetails";
import React from "react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
const Signin = () => {
  const [showPass, setShowPass] = useState(false);
  const [incorrectCredentials, setIncorrectCredentials] = useState(false);
  const [userDoesNotExist, setUserDoesNotExist] = useState(false);
  const [authError, setAuthError] = useState(null);

  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    const email = formData.get("email");
    const password = formData.get("password");
    const payload = {
      email: email,
      password: password,
    };
    setIncorrectCredentials(false);
    setUserDoesNotExist(false);
    setAuthError(null);

    try {
      const user = await userSignIn(payload);
      localStorage.setItem("accessToken", user.accessToken);
      navigate("/dashboard");
    } catch (error) {
      if (error.detail === "Email or password is incorrect") {
        setIncorrectCredentials(true);
        setAuthError(error.detail);
      } else if (error.detail === "User does not exist") {
        setUserDoesNotExist(true);
        setAuthError(error.detail);
      }
    }
  }
  return (
    <main className="grow flex items-center justify-center py-10 px-5">
      <div className="w-full max-w-88">
        <div className="bg-component-bg border border-component-border p-7.5 rounded-lg mb-5">
          <h2 className="text-primary font-bold text-[20px] leading-normal">Welcome back,</h2>
          <p className="text-secondary text-sm mb-6">Sign in to your Zaeflo account</p>
          <form onSubmit={handleSubmit}>
            <div className="bg-white/5 rounded-lg relative mb-4">
              <label htmlFor="email"></label>
              <input
                type="email"
                id="email"
                name="email"
                required
                placeholder="Email address"
                className={`text-sm! px-8 rounded-lg border ${incorrectCredentials ? "border-theme-red!" : "border-component-border focus:border-violet-bg"} ${userDoesNotExist ? "border-theme-red!" : "border-component-border focus:border-violet-bg"} leading-none placeholder:text-sm! text-primary placeholder:text-secondary py-3 w-full outline-none`}
                onChange={() => {
                  setIncorrectCredentials(false), setUserDoesNotExist(false), setAuthError(null);
                }}
              />
              <span className="material-symbols-outlined absolute top-1/2 text-secondary! left-3 text-sm! -translate-y-1/2">alternate_email</span>
            </div>
            <div className={`bg-white/5 rounded-lg relative mb-4`}>
              <label htmlFor="password"></label>
              <input
                type={showPass ? "text" : "password"}
                required
                id="password"
                name="password"
                placeholder="Password"
                className={`text-sm! px-8 rounded-lg border ${incorrectCredentials ? "border-theme-red!" : "border-component-border focus:border-violet-bg"} leading-none placeholder:text-sm! text-primary placeholder:text-secondary py-3 w-full outline-none`}
                onChange={() => {
                  setIncorrectCredentials(false), setAuthError(null);
                }}
              />
              <span className="material-symbols-outlined absolute top-1/2 text-secondary! mt-px left-3 text-sm! -translate-y-1/2">lock</span>
              <button type="button" onClick={() => setShowPass(!showPass)} className="absolute top-1/2 mt-0.5 right-3 -translate-y-1/2">
                <span className={`material-symbols-outlined text-secondary! text-sm! ${showPass ? "" : "hidden!"}`}>visibility</span>
                <span className={`material-symbols-outlined text-secondary! text-sm! ${showPass ? "hidden!" : ""}`}>visibility_off</span>
              </button>
            </div>
            {authError && <p className="text-theme-red text-[12px] mb-2 px-1">{authError}</p>}
            <Link to="/forgot-password" className="w-full block mb-4">
              <span className="text-sm font-medium text-violet-bg block text-right">Forgot password?</span>
            </Link>
            <button type="submit" className="bg-violet-bg w-full rounded-md text-sm leading-none text-white font-semibold block py-2.5 px-3">
              Sign in
            </button>
          </form>
        </div>
        <p className="text-secondary text-sm text-center">
          Don't have an account?
          <span className="font-bold text-violet-bg">
            <Link to="/sign-up"> Sign up</Link>
          </span>
        </p>
      </div>
    </main>
  );
};

export default Signin;
