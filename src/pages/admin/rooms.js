import { useRouter } from "next/router";
import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function RoomsPage() {
  const { user,handleLogout } = useContext(AuthContext);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false); // Modal visibility state
  const [roomIdToDelete, setRoomIdToDelete] = useState(null); // Store room ID to delete
  const router = useRouter();

  useEffect(() => {
    const fetchRooms = async () => {
      setLoading(true);
      try {

        if (!user?.token) {
          handleLogout();
          // toast.error("No token found");
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/rooms`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user?.token}`,
          },
        });

        if (response.status === 401) {
          handleLogout();
          return;
        }

        if (!response.ok) {
          toast.error("Failed to fetch rooms");
        }

        const result = await response.json();
        setRooms(result.data || []);
      } catch (error) {
        console.error("Error fetching rooms:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRooms();
  }, []);

  // Handle Edit Room
  const handleEdit = (roomId) => {
    router.push(`/admin/rooms/edit?id=${roomId}`); // Redirect to Edit page with Room ID
  };

  // Handle Delete Room - open confirmation modal
  const handleDelete = (roomId) => {
    setRoomIdToDelete(roomId); // Set the room ID to delete
    setIsModalOpen(true); // Open the confirmation modal
  };

  // Confirm Delete
  const confirmDelete = async () => {
    try {

      if (!user?.token) {
        // toast.error("No token found");
        handleLogout();
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/rooms/${roomIdToDelete}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user?.token}`,
          },
        }
      );

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        toast.error("Failed to delete room");
      }

      toast.success("Successfully removed")
      // Remove room from UI after deletion
      setRooms((prevRooms) =>
        prevRooms.filter((room) => room._id !== roomIdToDelete)
      );
      setIsModalOpen(false); // Close the modal after deletion
      setRoomIdToDelete(null); // Reset the room ID
    } catch (error) {
      console.error("Error deleting room:", error);
    }
  };

  // Cancel Delete
  const cancelDelete = () => {
    setIsModalOpen(false); // Close the modal without deleting
    setRoomIdToDelete(null); // Reset the room ID
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-10/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
       <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      {/* Header with Add Room Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Room Management</h2>
        <button
          onClick={() => router.push("/admin/rooms/add")}
          className="px-2 py-1.5 text-sm bg-[#8A2433] text-white rounded hover:bg-[#532d33]"
        >
          + Add Room
        </button>
      </div>

      {/* Rooms Table */}
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table">
          {/* Table Head */}
          <thead>
            <tr>
              <th>Room</th>
              <th>Address</th>
              <th>Capacity</th>
              <th>Action</th>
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
                  <td>
                    {/* Edit Button */}
                    <button
                      onClick={() => handleEdit(room._id)}
                      className="mr-2 px-2 py-1 bg-blue-400 text-white rounded hover:bg-blue-600"
                    >
                      📝
                    </button>
                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(room._id)}
                      className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-700"
                    >
                      ❌
                    </button>
                  </td>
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

      {/* Confirmation Modal */}
      {isModalOpen && (
        <div className="fixed mt-8 inset-0 flex justify-center items-center z-50 ">
          <div className="bg-white p-6 rounded-lg shadow-lg w-1/4 backdrop-blur-md bg-opacity-30 border border-white">
            <h3 className="text-md font-semibold mb-4">
              Are you sure you want to delete this room?
            </h3>
            <div className="flex justify-between">
              <button
                onClick={cancelDelete}
                className="px-3 text-sm py-1.5 bg-gray-400 text-white rounded hover:bg-gray-500"
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                className="text-sm px-3 py-1.5 bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RoomsPage;
