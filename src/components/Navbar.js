import { AuthContext } from "@/pages/context/AuthContext";
import Link from "next/link";
import { useRouter } from "next/router";
import { useContext, useEffect, useState } from "react";

export default function Navbar() {
  // const [user, setUser] = useState(null);
  const { user, logout } = useContext(AuthContext);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const router = useRouter();

  // useEffect(() => {
  //   const storedUser = localStorage.getItem("user");
  //   if (storedUser) {
  //     try {
  //       const parsedData = JSON.parse(storedUser);
  //       const userData = parsedData?.user;
  //       setUser(userData?.user);
  //     } catch (error) {
  //       console.error("Error parsing user from localStorage:", error);
  //     }
  //   }
  // }, [user]);
  console.log(user);

  const handleLogout = () => {
    localStorage.removeItem("user");
    // setUser(null);
    logout();
    router.push("/");
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-gray-200 shadow-md">
      {/* Mobile Menu Button - Before Logo */}
      <div className="md:hidden flex items-center">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="text-[#8A2433] text-lg md:text-xl mr-3"
        >
          ☰
        </button>
        <Link
          href="/"
          className="text-[#8A2433] font-bold text-[16px] md:text-xl lg:text-2xl"
        >
          CampusEvent
        </Link>
      </div>

      {/* Desktop Logo & Navigation */}
      <div className="hidden md:flex items-center">
        <Link
          href="/"
          className="text-[#8A2433] font-bold text-xl lg:text-2xl mr-6"
        >
          CampusEvent
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex space-x-6">
          {user?.user?.role === "admin" && (
            <>
              <Link href="/admin/events" className="text-[#8A2433]">
                Events
              </Link>
              <Link href="/admin/rooms" className="text-[#8A2433]">
                Rooms
              </Link>
              <Link href="/admin/users" className="text-[#8A2433]">
                Users
              </Link>
            </>
          )}

          {user?.user?.role === "organizer" && (
            <>
              <Link href="/organizer/events" className="text-[#8A2433]">
                Events
              </Link>
              <Link href="/organizer/rooms" className="text-[#8A2433]">
                Rooms
              </Link>
            </>
          )}

          {user?.user?.role === "student" && (
            <>
              <Link href="/student/events" className="text-[#8A2433]">
                All Events
              </Link>
              <Link href="/student/my/events" className="text-[#8A2433]">
                My Events
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Always Visible Login/Logout Button */}
      <div className="flex items-center">
        {user ? (
          <button
            onClick={handleLogout}
            className="px-2 lg:px-4 py-1 lg:py-2 text-sm bg-red-500 text-white rounded"
          >
            Logout
          </button>
        ) : (
          <Link
            href="/auth/login"
            className="px-2 lg:px-4 py-1 lg:py-2 text-sm bg-[#8A2433] text-white rounded"
          >
            Login
          </Link>
        )}
      </div>

      {/* Mobile Menu Dropdown */}
      {isMobileMenuOpen && (
        <div className="absolute top-16 left-4 w-40 bg-white shadow-lg rounded-lg md:hidden z-10">
          <ul className="flex flex-col text-center py-2">
            {user?.user?.role === "admin" && (
              <>
                <Link href="/admin/events" className="py-2 ">
                  Events
                </Link>
                <hr className="opacity-30"></hr>
                <Link href="/admin/rooms" className="py-2">
                  Rooms
                </Link>
                <hr className="opacity-30"></hr>
                <Link href="/admin/users" className="py-2">
                  Users
                </Link>
              </>
            )}

            {user?.user?.role === "organizer" && (
              <>
                <Link href="/organizer/events" className="py-2">
                  Events
                </Link>
                <hr className="opacity-30"></hr>
                <Link href="/organizer/rooms" className="py-2">
                  Rooms
                </Link>
              </>
            )}

            {user?.user?.role === "student" && (
              <>
                <Link href="/student/events" className="py-2 border-b">
                  All Events
                </Link>
                <Link href="/student/my/events" className="py-2 border-b">
                  My Events
                </Link>
              </>
            )}
          </ul>
        </div>
      )}
    </nav>
  );
}
