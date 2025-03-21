import Link from "next/link";
import { useContext, useEffect, useState } from "react";
import memorialUniversity from "@/assets/memorial-university4.jpg";
import Image from "next/image";
import { AuthContext } from "./context/AuthContext";

export default function Home() {
  const { user } = useContext(AuthContext);

  return (
    <div className="relative h-screen flex flex-col items-center justify-center w-full">
      {/* Background Image */}
      <div className="absolute inset-0">
        <Image
          src={memorialUniversity}
          alt="Memorial University"
          layout="fill"
          // objectFit="cover"
          // className="opacity-60 "
        />
      </div>

      {/* Content with Blur Effect */}
      <div className="relative bg-auto text-white bg-opacity-30 backdrop-blur-sm p-10 rounded-lg text-center shadow-xl border m-2">
        <h1 className="text-xl md:text-2xl lg:text-4xl font-bold">
          Welcome to Campus Event Platform
        </h1>
        {!user && (
          <>
            <p className="mt-4 text-sm lg:text-lg">
              Discover and register for campus events easily!
            </p>
            <div className="mt-6">
              <Link
                href="/auth/register"
                className="px-2 py-2 text-sm lg:text-lg lg:px-4 lg:py-2 font-bold bg-[#8A2433] text-white  rounded hover:bg-white hover:text-[#721b27] border"
              >
                Register
              </Link>
            </div>
          </>
        )}
        {user?.user?.role == "student" && (
          <>
            <p className="mt-4 text-sm lg:text-lg">
              Discover and register for campus events easily! Go To
            </p>
            <div className="mt-6 flex justify-center">
              {/* <p>Browse</p> */}
              <Link
                href="/student/events"
                className="px-2 py-2 text-sm lg:text-lg lg:px-4 lg:py-2 font-bold bg-[#8A2433] text-white  rounded hover:bg-white hover:text-[#721b27] border"
              >
                Events
              </Link>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
