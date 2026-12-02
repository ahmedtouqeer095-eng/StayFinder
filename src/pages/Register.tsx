import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  User,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Hotel,
  ArrowRight,
} from "lucide-react";

import Navbar from "../components/Navbar";
import { supabase } from "../lib/supabase";

function Register() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setErrorMessage("");
    setSuccessMessage("");

    if (password !== confirmPassword) {
      setErrorMessage("Passwords do not match!");
      return;
    }

    if (password.length < 6) {
      setErrorMessage("Password must contain at least 6 characters.");
      return;
    }

    try {
      setIsLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: password,
        options: {
          data: {
            full_name: name.trim(),
          },
        },
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      if (data.session) {
        navigate("/");
      } else {
        setSuccessMessage(
          "Account created successfully! Please check your email and verify your account before logging in."
        );
      }
    } catch {
      setErrorMessage("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="login-page register-page">
        <div className="login-background-shape login-shape-one"></div>
        <div className="login-background-shape login-shape-two"></div>

        <section className="login-container register-container">
          <div className="login-card register-card">
            <div className="login-icon">
              <Hotel size={30} />
            </div>

            <span className="login-welcome">JOIN STAYFINDER</span>

            <h1>Create Your Account</h1>

            <p className="login-subtitle">
              Create an account to explore and book comfortable stays.
            </p>

            {errorMessage && (
              <div
                style={{
                  background: "#fee2e2",
                  color: "#b91c1c",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "16px",
                  fontSize: "14px",
                }}
                role="alert"
              >
                {errorMessage}
              </div>
            )}

            {successMessage && (
              <div
                style={{
                  background: "#dcfce7",
                  color: "#166534",
                  padding: "12px",
                  borderRadius: "8px",
                  marginBottom: "16px",
                  fontSize: "14px",
                }}
                role="status"
              >
                {successMessage}
              </div>
            )}

            <form className="login-form" onSubmit={handleSubmit}>
              <div className="login-input-group">
                <label htmlFor="name">Full Name</label>

                <div className="login-input-wrapper">
                  <User size={19} />

                  <input
                    id="name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="register-email">Email Address</label>

                <div className="login-input-wrapper">
                  <Mail size={19} />

                  <input
                    id="register-email"
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="register-password">Password</label>

                <div className="login-input-wrapper">
                  <LockKeyhole size={19} />

                  <input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div className="login-input-group">
                <label htmlFor="confirm-password">Confirm Password</label>

                <div className="login-input-wrapper">
                  <LockKeyhole size={19} />

                  <input
                    id="confirm-password"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label="Toggle confirm password visibility"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="login-submit-btn"
                disabled={isLoading}
              >
                {isLoading ? "Creating Account..." : "Create Account"}
                {!isLoading && <ArrowRight size={19} />}
              </button>
            </form>

            <div className="login-divider">
              <span>OR</span>
            </div>

            <p className="register-prompt">
              Already have an account?
              <Link to="/login"> Login</Link>
            </p>
          </div>

          <p className="login-footer-text">
            Find your perfect place to stay with StayFinder.
          </p>
        </section>
      </main>
    </>
  );
}

export default Register;