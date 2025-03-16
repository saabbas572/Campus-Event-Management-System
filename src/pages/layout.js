import Footer from "@/components/Footer";
import Navbar from "@/components/Navbar";
import { useRouter } from "next/router";
import { useContext, useEffect } from "react";
import { AuthContext } from "./context/AuthContext";

export default function Layout({ children }) {
  const router = useRouter();
  const { user } = useContext(AuthContext);

  // useEffect(() => {
  //   // Check if the user is logged in (you can check localStorage or a cookie)
  //   const storedUser = localStorage.getItem("user");
  //   const parsedUser = storedUser ? JSON.parse(storedUser) : null;

  //   // If the user is not logged in, redirect to the login page
  //   if (!parsedUser?.user?.token) {
  //      // Store the current route in localStorage so we can redirect back after login
  //      localStorage.setItem("redirectAfterLogin", window.location.pathname);
  //     router.push("/auth/login");
  //   }
  // }, [router]);

  useEffect(() => {
    if (!user) {
      localStorage.setItem("redirectAfterLogin", window.location.pathname);
      router.push("/auth/login");
    }
  }, [user]);
    return (
      <div className="min-h-screen flex flex-col">
        <Navbar />
        <main className="flex-grow flex items-center justify-center">{children}</main>
        <Footer />
      </div>
    )
  }