import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [user, setUser] = useState(null);
  
    useEffect(() => {
      const storedUser = localStorage.getItem("user");
      if (storedUser) {
        try {
          const parsedData = JSON.parse(storedUser);
          const userData = parsedData?.user;
          setUser(userData?.user);
        } catch (error) {
          console.error("Error parsing user from localStorage:", error);
        }
      }
    }, []);
  return (
    <div className="flex flex-col items-center justify-center mt-10">
    <h1 className="text-xl md:text-2xl lg:text-4xl font-bold">Welcome to Campus Event Platform</h1>
    {!user && <>
      <p className="mt-4">Discover and register for campus events easily!</p>
    <div className="mt-6 space-x-4">
      <Link href="/auth/register" className="px-4 py-2 bg-[#8A2433] text-white rounded">Register</Link>
    </div>
    </>}
  </div>
  // <div
  //     className="relative w-full h-screen bg-cover bg-center"
  //     style={{
  //       backgroundImage: "url('https://example.com/path-to-mun-image.jpg')", // Replace with the actual image URL
  //     }}
  //   >
  //     <div className="absolute inset-0 bg-black opacity-40 backdrop-blur-sm"></div> {/* Glass Effect */}
  //     <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-4">
  //       <h1 className="text-4xl font-bold">Welcome to Campus Event Platform</h1>
  //       <p className="mt-4 text-lg">Discover and register for campus events easily!</p>
  //       <div className="mt-6 space-x-4">
  //         <Link href="/auth/register" className="px-4 py-2 bg-[#8A2433] text-white rounded hover:bg-[#9A2A40]">
  //           Register
  //         </Link>
  //       </div>
  //     </div>
  //   </div>
  );
}
