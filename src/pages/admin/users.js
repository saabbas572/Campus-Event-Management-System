import { useEffect, useState } from "react";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true); // To handle loading state

  useEffect(() => {
    fetchUsers();
  }, []);

  // Fetch users from the backend with authentication token
  const fetchUsers = async () => {
    const storedUser = localStorage.getItem("user");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const token = parsedUser?.user?.token;  // Get the token from localStorage

    if (!token) {
      console.error("No token found");
      return;
    }

    try {
      const response = await fetch("http://localhost:3000/api/admin/users", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Add token to headers for authorization
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch users");
      }

      const data = await response.json();
      setUsers(data?.data || []); // Assuming the response contains a 'users' array
      setLoading(false); // Stop loading after fetching data
    } catch (error) {
      console.error("Error fetching users:", error);
      setLoading(false); // Stop loading in case of error
    }
  };

  return (
      <div className="my-8 overflow-auto rounded-box border border-base-content/5 bg-base-100 mx-2 md:mx-6 lg:mx-40">
              <h1 className="text-xl lg:text-2xl text-center font-bold mb-3">User Management</h1>
      <table className="table">
        {/* Table Head */}
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Role</th>
            <th>Action</th>
          </tr>
        </thead>
        {/* Table Body */}
        <tbody>
          {loading ? (
            <tr>
              <td colSpan="4" className="text-center">Loading...</td>
            </tr>
          ) : users.length > 0 ? (
            users.map((user) => (
              <tr key={user.id} className="text-center">
                <td>{user.name}</td>
                <td>{user.email}</td>
                <td>{user.role}</td>
                <td>
                  <button className="px-4 py-1 rounded bg-red-500 text-white">
                    Block
                  </button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="4" className="text-center">No users available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
