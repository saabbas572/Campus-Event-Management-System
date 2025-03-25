import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";

function Rooms() {
  const { user,handleLogout } = useContext(AuthContext);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      setErrorMessage("");

      try {
        const storedUser = localStorage.getItem("user");
        const parsedUser = storedUser ? JSON.parse(storedUser) : null;
        const token = parsedUser?.user?.token;

        if (!token) {
          setErrorMessage("No token found. Please login first.");
        return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/rooms/available`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 401) {
          handleLogout();
          return;
        }

        if (!response.ok) {
          const errorResult = await response.json();
          setErrorMessage(errorResult?.message || "Failed to fetch rooms"); // Set error message
          return;
        }

        const result = await response.json();
        setRooms(result.data || []);
      } catch (error) {
        setErrorMessage(error.message); 
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
      {/* Header with Add Room Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Available Rooms</h2>
      </div>

        {/* Error Message */}
        {errorMessage && (
        <div className="mb-4 text-red-500 text-center">{errorMessage}</div>
      )}

      {/* Rooms Table */}
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table">
          {/* Table Head */}
          <thead>
            <tr>
              <th>Room</th>
              <th>Address</th>
              <th>Capacity</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="4" className="text-center">
                  Loading...
                </td>
              </tr>
            ) : rooms.length > 0 ? (
              rooms.map((room) => (
                <tr key={room._id}>
                  <td>{room.name}</td>
                  <td>{room.address}</td>
                  <td>{room.capacity}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center">
                  No rooms available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Rooms;
