import Link from "next/link";
import { useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Login successful!");
        localStorage.setItem(
          "user",
          JSON.stringify({
            user: data.data,
          })
        );

        // Determine redirection based on user role
        const role = data?.data?.user?.role;
        let redirectPath = "/";

        switch (role) {
          case "admin":
            redirectPath = "/admin/events";
            break;
          case "organizer":
            redirectPath = "/organizer/events";
            break;
          case "student":
            redirectPath = "/student/events";
            break;
          default:
            toast.error("Invalid role. Please contact support.");
            return;
        }

        setTimeout(() => {
          window.location.href = redirectPath;
        }, 1000);
      } else {
        toast.error(data.message || "Login failed!");
      }
    } catch (error) {
      console.error("Error logging in:", error);
      toast.error("An error occurred. Please try again.");
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="w-fit bg-gray-100 p-8 rounded-md">
        <h1 className="text-center text-3xl font-bold">Login</h1>
        <form className="mt-5 flex flex-col space-y-4" onSubmit={handleSubmit}>
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="px-4 py-2 bg-white rounded"
            onChange={handleChange}
            required
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="px-4 py-2 bg-white rounded"
            onChange={handleChange}
            required
          />
          <button
            type="submit"
            className="px-4 py-2 bg-[#8A2433] text-white rounded"
          >
            Login
          </button>
          <p className="text-center">
            Not a user?{" "}
            <Link href="/auth/register" className="text-[#8A2433] font-bold">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
