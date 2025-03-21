import Link from "next/link";
import { useRouter } from "next/router";
import { useContext, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "../context/AuthContext";

export default function Login() {
  const { login } = useContext(AuthContext);
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const data = await response.json();
      setLoading(false);
      if (response.ok) {
        toast.success("Login successful!");
        login(data?.data); // Update global auth state
        // localStorage.setItem(
        //   "user",
        //   JSON.stringify({
        //     user: data.data,
        //   })
        // );

        // Get the route to redirect after login
        //       const redirectRoute = localStorage.getItem("redirectAfterLogin");
        // console.log(redirectRoute)
        //       if (redirectRoute) {
        //         // Clear the redirect after login
        //       localStorage.removeItem("redirectAfterLogin");
        //         // If there's a redirectRoute, go to that route
        //         setTimeout(() => {
        //           window.location.href = redirectRoute;
        //         }, 2000);
        //       }
        //       else {
        // If no redirectRoute, redirect based on the user's role
        const role = data?.data?.user?.role;

        let redirectPath = "/"; // Default to homepage if no role or role is undefined

        switch (role) {
          case "admin":
            router.push("/admin/events");
            break;
          case "organizer":
            router.push("/organizer/events");
            break;
          case "student":
            router.push("/");
            break;
          default:
            toast.error("Invalid role. Please contact support.");
            setLoading(false);
            return;
        }

        // Redirect based on role
        // setTimeout(() => {
        //   window.location.href = redirectPath;
        // }, 2000);
        // }
      } else {
        toast.error(data.message || "Login failed!");
      }
    } catch (error) {
      // console.error("Error logging in:", error);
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
            className="px-4 py-2 bg-[#8A2433] text-white rounded cursor-pointer"
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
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
