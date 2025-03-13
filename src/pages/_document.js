import Footer from "@/components/Footer";
import Navbar from "@/components/navbar";
import { Html, Head, Main, NextScript } from "next/document";
import { ToastContainer } from 'react-toastify';


export default function Document() {
  return (
    <Html lang="en">
      <Head />
      {/* <body className="antialiased min-h-screen flex flex-col"> */}
      <body className="antialiased">
        {/* <Navbar /> */}
   
        {/* <main className="flex-grow flex items-center justify-center"> */}
        <main className="">
          <Main />
        </main>
        {/* <Footer /> */}
        <NextScript />
        <ToastContainer autoClose={1500} />
      </body>
    </Html>
  );
}
