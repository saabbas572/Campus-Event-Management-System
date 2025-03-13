import Link from "next/link";
import { useRouter } from "next/router";

import { useEffect, useState } from "react";

export default function Navbar() {
  const [user, setUser] = useState(null);
  const router = useRouter();

   useEffect(() => {
  
      const storedUser = localStorage.getItem("user");
      // console.log("Stored user from localStorage:", storedUser);

      if (storedUser) {
        try {
          const parsedData = JSON.parse(storedUser); // Parse the stored string
          const userData = parsedData.user; // Access the nested `user` object
          setUser(userData); // Set the nested `user` object
        } catch (error) {
          console.error("Error parsing user from localStorage:", error);
        }
      } else {
        console.log("No user found in localStorage");
      }
    
  }, []); 
 
  const handleLogout = () => {
   
      localStorage.removeItem('user');
    
    setUser(null);
    router.push('/');  
  };

  return (
    <nav className="flex items-center justify-between p-4 bg-gray-200 shadow-md">
      {/* <div className="w-10 h-10 bg-white rounded-full"></div> */}
      <div className="">
        <Link
          href={"/"}
          className="text-[#8A2433] font-bold text-2xl mr-[60px]"
        >
          CampusEvent
        </Link>
        <Link href={"/admin/events"} className="text-[#8A2433]  mr-8">
          Events
        </Link>
        <Link href={"/admin/rooms"} className="text-[#8A2433]  ">
          Rooms
        </Link>
      </div>

      {user ? (
        <button onClick={handleLogout} className="px-4 py-2 bg-red-500 text-white rounded">Logout</button>
      ) : (
        <Link href="/auth/login" className="px-4 py-2 bg-[#8A2433] text-white rounded">Login</Link>
      )}
    </nav>
  );
}
