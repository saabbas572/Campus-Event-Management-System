import { createContext, useState, useEffect } from "react";
import { useRouter } from "next/router";

export const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [loading, setLoading] = useState(true); // ✅ Add loading state
    const router = useRouter();
  
    // Load user from localStorage on component mount
    useEffect(() => {
      if (typeof window !== "undefined") {
        const storedUser = localStorage.getItem("user");
        if (storedUser) {
          try {
            const parsedData = JSON.parse(storedUser);
            setUser(parsedData?.user); // ✅ Set user state from localStorage
            setToken(parsedData?.user?.token)
          } catch (error) {
            console.error("Error parsing user from localStorage:", error);
          }
        }
        setLoading(false); // ✅ Mark loading as complete
      }
    }, []);
  
    const login = (userData) => {
      localStorage.setItem("user", JSON.stringify({ user: userData }));
      setUser(userData);
    };
  
    const logout = () => {
      localStorage.removeItem("user");
      setUser(null);
      router.push("/auth/login");
    };
  
  const getToken = () => {
    setToken(user?.token)
  };

  if (loading) {
    return <div className="h-screen flex items-center justify-center">Loading...</div>; // ✅ Prevents flickering
  }

  return (
    <AuthContext.Provider value={{ user, login, logout,token }}>
      {children}
    </AuthContext.Provider>
  );
}
