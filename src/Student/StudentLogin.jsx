import React, { useState, useEffect } from "react";
import { FaLock, FaEyeSlash, FaEye } from "react-icons/fa";
import { MdPerson } from "react-icons/md";
import image from "../Image/Login.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";

/**
 * StudentLogin
 *
 * - Uses Vite env var VITE_API_BASE_URL (falling back to http://localhost:3000).
 * - Adds basic form validation (no empty roll/password).
 * - Adds isSubmitting state to prevent duplicate requests and to disable the button.
 * - Improves error parsing and maps 401 to a clearer message.
 * - Keeps messages accessible (role="alert") and uses stronger colors for contrast.
 */

const API_BASE = import.meta?.env?.VITE_API_BASE_URL || "http://localhost:3000";

const StudentLogin = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [animate, setAnimate] = useState(false);
  const [rollNumber, setRollNumber] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error"); // "error" or "success"
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const togglePassword = () => setShowPassword((s) => !s);

  useEffect(() => {
    setAnimate(true);
  }, []);

  const handleLogin = async (event) => {
    event.preventDefault();
    setMessage("");

    const trimmedRoll = rollNumber.trim();
    const trimmedPassword = password;

    if (!trimmedRoll || !trimmedPassword) {
      setMessageType("error");
      setMessage("Please enter both roll number and password.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await axios.post(`${API_BASE}/api/v1/student/login`, {
        rollNumber: trimmedRoll,
        password: trimmedPassword,
      });

      // If backend uses `success` boolean
      if (response?.data?.success) {
        setMessageType("success");
        setMessage("Login successful — redirecting...");
        // Save token & user data
        if (response.data.token) {
          localStorage.setItem("authToken", response.data.token);
        }
        if (response.data.data) {
          localStorage.setItem("userData", JSON.stringify(response.data.data));
        }
        // small delay so the user sees the message
        setTimeout(() => {
          navigate("/student/studentdashboard");
        }, 600);
      } else {
        setMessageType("error");
        setMessage(response?.data?.message || "Login failed. Please try again.");
      }
    } catch (error) {
      // Helpful console message for devs; avoid logging sensitive data
      // eslint-disable-next-line no-console
      console.error("Student login error:", error?.response?.data || error.message || error);

      setMessageType("error");

      // Map common cases to a friendly message
      const status = error?.response?.status;
      if (status === 401) {
        setMessage("Invalid roll number or password.");
      } else if (status === 403) {
        setMessage("Access denied. Contact administrator if you believe this is an error.");
      } else {
        // Try to extract message from response body
        const errMsg =
          error?.response?.data?.message ||
          error?.response?.data?.error ||
          error?.message ||
          "An error occurred. Please try again.";
        setMessage(errMsg);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.wrapper}>
      <div
        style={{
          ...styles.container,
          transform: animate ? "translateY(0)" : "translateY(50px)",
          opacity: animate ? 1 : 0,
          transition: "all 0.8s ease-in-out",
        }}
      >
        {/* Left Panel */}
        <div style={styles.leftPanel}>
          <h1 style={styles.heading}>Student Login to Attendance System</h1>
          <img
            src={image}
            alt="Student Login Illustration"
            style={styles.image}
            onMouseOver={(e) => (e.currentTarget.style.transform = "scale(1.05)")}
            onMouseOut={(e) => (e.currentTarget.style.transform = "scale(1)")}
          />
        </div>

        {/* Right Panel */}
        <div style={styles.rightPanel}>
          <h2 style={styles.title}>Student Login</h2>

          <form onSubmit={handleLogin}>
            <div style={styles.inputGroup}>
              <MdPerson style={styles.icon} />
              <input
                type="text"
                placeholder="Roll Number"
                value={rollNumber}
                onChange={(e) => setRollNumber(e.target.value)}
                style={styles.input}
                onFocus={(e) => (e.target.style.borderColor = "#1e3c72")}
                onBlur={(e) => (e.target.style.borderColor = "#89bdd3")}
                aria-label="Roll Number"
                autoComplete="username"
              />
            </div>

            <div style={styles.inputGroup}>
              <FaLock style={styles.icon} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={styles.input}
                onFocus={(e) => (e.target.style.borderColor = "#1e3c72")}
                onBlur={(e) => (e.target.style.borderColor = "#89bdd3")}
                aria-label="Password"
                autoComplete="current-password"
              />
              <span onClick={togglePassword} style={styles.eyeIcon} role="button" aria-label="Toggle password visibility">
                {showPassword ? <FaEye /> : <FaEyeSlash />}
              </span>
            </div>

            {message && (
              <div
                role="alert"
                style={{
                  color: messageType === "error" ? "#ffdddd" : "#ddffdd",
                  background: messageType === "error" ? "rgba(255,0,0,0.06)" : "rgba(0,255,0,0.04)",
                  padding: "8px 10px",
                  borderRadius: 6,
                  marginBottom: 10,
                }}
              >
                {message}
              </div>
            )}

            <button
              type="submit"
              style={{
                ...styles.button,
                opacity: isSubmitting ? 0.8 : 1,
                cursor: isSubmitting ? "not-allowed" : "pointer",
              }}
              disabled={isSubmitting}
              onMouseOver={(e) => {
                if (!isSubmitting) {
                  e.currentTarget.style.backgroundColor = "#35548c";
                  e.currentTarget.style.transform = "scale(1.03)";
                }
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.backgroundColor = "#1e3c72";
                e.currentTarget.style.transform = "scale(1)";
              }}
            >
              {isSubmitting ? "Logging in…" : "Login"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const styles = {
  wrapper: {
    minHeight: "100vh",
    width: "100vw",
    background: "linear-gradient(135deg, #4c6698, #233567)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    padding: "20px",
    boxSizing: "border-box",
  },
  container: {
    display: "flex",
    flexWrap: "wrap",
    width: "100%",
    maxWidth: "1400px",
    minHeight: "600px",
    borderRadius: "20px",
    background: "linear-gradient(to right, #ffffff, #1e3c72)",
    boxShadow: `
            0 12px 30px rgba(0, 0, 0, 0.4),
            0 20px 60px rgba(0, 0, 0, 0.3),
            inset 0 0 20px rgba(0, 0, 0, 0.1)
        `,
    overflow: "hidden",
  },
  leftPanel: {
    flex: "1 1 50%",
    backgroundColor: "transparent",
    padding: "50px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    borderTopLeftRadius: "20px",
    borderBottomLeftRadius: "20px",
  },
  heading: {
    fontSize: "32px",
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
    marginBottom: "30px",
    textShadow: "2px 2px 4px rgba(0, 0, 0, 0.4)",
  },
  image: {
    width: "100%",
    maxWidth: "550px",
    height: "auto",
    borderRadius: "12px",
    boxShadow: `
            0 8px 20px rgba(0, 0, 0, 0.4),
            inset 0 0 25px rgba(0, 0, 0, 0.9)
        `,
    transition: "transform 0.3s ease-in-out",
  },
  rightPanel: {
    flex: "1 1 50%",
    padding: "50px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    borderTopRightRadius: "20px",
    borderBottomRightRadius: "20px",
    backgroundColor: "transparent",
    boxShadow: "inset 0 0 15px rgba(0,0,0,0.1)",
    color: "#fff",
  },
  title: {
    fontSize: "28px",
    marginBottom: "30px",
    color: "#fff",
    textAlign: "center",
    textShadow: "1px 1px 2px rgba(0, 0, 0, 0.3)",
  },
  inputGroup: {
    position: "relative",
    marginBottom: "20px",
  },
  icon: {
    position: "absolute",
    top: "12px",
    left: "10px",
    color: "#fff",
  },
  input: {
    width: "100%",
    padding: "12px 10px 12px 35px",
    borderRadius: "6px",
    border: "1px solid #89bdd3",
    fontSize: "16px",
    backgroundColor: "#e0e0e0",
    color: "#333",
    fontWeight: "bold",
    boxShadow: "inset 0 0 8px rgba(0,0,0,0.1)",
    transition: "border-color 0.3s ease",
  },
  eyeIcon: {
    position: "absolute",
    top: "12px",
    right: "10px",
    cursor: "pointer",
    color: "#fff",
  },
  button: {
    width: "100%",
    padding: "14px",
    backgroundColor: "#3f51b5",
    color: "#fff",
    border: "1px solid #89bdd3",
    borderRadius: "6px",
    fontWeight: "bold",
    fontSize: "17px",
    cursor: "pointer",
    marginTop: "10px",
    boxShadow: "0 4px 10px rgba(0, 0, 0, 0.3)",
    transition: "all 0.3s ease",
  },
};

export default StudentLogin;