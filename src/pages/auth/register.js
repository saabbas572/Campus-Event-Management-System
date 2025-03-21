import Link from "next/link";
import { useContext, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "../context/AuthContext";
import { useRouter } from "next/router";

export default function Register() {
  const { login } = useContext(AuthContext);
  const router = useRouter();
  const [role, setRole] = useState("student");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    studentId: "",
    department: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role,
      ...(role === "student" && {
        studentId: formData.studentId,
        department: formData.department,
      }),
    };

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const data = await response.json();
      const role = data?.data?.user?.role;

      if (response.ok) {
        toast.success("Registration successful!");
        login(data?.data);
        // localStorage.setItem(
        //   "user",
        //   JSON.stringify({
        //     user: data?.data,
        //   })
        // );

        const role = data?.data?.user?.role;

        switch (role) {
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
        // setTimeout(() => {
        //   window.location.href = "/";
        // }, 1000);
      } else {
        toast.error(data.message || "Registration failed!");
      }
    } catch (error) {
      console.error("Error registering:", error);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center my-5">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="w-fit bg-gray-100 p-8 rounded-md">
        <h1 className="text-center text-3xl font-bold">Register</h1>
        <form className="mt-5 flex flex-col space-y-4" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="Name"
            className="px-4 py-2 rounded bg-white"
            onChange={handleChange}
            required
          />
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

          {/* Role Selection */}
          <select
            className="px-4 py-2 bg-white rounded"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="student">Student</option>
            <option value="organizer">Organizer</option>
          </select>

          {/* Show Student ID and Department if Student is selected */}
          {role === "student" && (
            <>
              <input
                type="text"
                name="studentId"
                placeholder="Student ID"
                className="px-4 py-2 bg-white rounded"
                onChange={handleChange}
                required
              />
              <select
                name="department"
                className="px-4 py-2 bg-white rounded"
                onChange={handleChange}
                required
              >
                <option value="">Select Department</option>
                <option value="Engineering">Engineering</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Business">Business Administration</option>
              </select>
            </>
          )}

          <button
            type="submit"
            className="px-4 py-2 bg-[#8A2433] text-white rounded cursor-pointer"
          >
            Register
          </button>
          <p className="text-center">
            Already a user?{" "}
            <Link href="/auth/login" className="text-[#8A2433] font-bold">
              Login
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}
