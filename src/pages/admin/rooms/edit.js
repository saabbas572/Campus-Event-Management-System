
import { useState, useEffect, useContext } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "@/pages/context/AuthContext";

function EditRoom() {
    const { user,handleLogout } = useContext(AuthContext);
  const [roomName, setRoomName] = useState("");
  const [address, setAddress] = useState("");
  const [capacity, setCapacity] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true); // to handle loading state for fetching room data
  const router = useRouter();
  const searchParams = useSearchParams();
  const roomId = searchParams.get("id"); // Get room ID from URL params

  // Fetch the room data when the page loads
  useEffect(() => {
    if (!roomId) return;

    const fetchRoom = async () => {
      try {

        if (!user?.token) {
          // toast.error("No token found");
          handleLogout();
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/rooms/${roomId}`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${user?.token}`,
          },
        });

        if (response.status === 401) {
          handleLogout();
          return;
        }

        if (!response.ok) {
          toast.error("Failed to fetch room data");
          return;
        }

        const data = await response.json();
        setRoomName(data?.data?.name);
        setAddress(data.data?.address);
        setCapacity(data?.data?.capacity);
      } catch (error) {
        console.error("Error fetching room:", error);
        toast.error("Failed to fetch room data.");
      } finally {
        setLoadingData(false);
      }
    };

    fetchRoom();
  }, [roomId]);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomName || !address || !capacity) {
      toast.error("All fields are required!");
      return;
    }

    setLoading(true);
    try {

      if (!user?.token) {
        // toast.error("No token found");
        handleLogout();
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/rooms/${roomId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          name: roomName,
          address,
          capacity: Number(capacity),
        }),
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        toast.error("Failed to update room");
      }

      toast.success("Room updated successfully!");
      setTimeout(() => {
        router.push("/admin/rooms"); // Redirect to rooms list
      }, 1500);
     
    } catch (error) {
      console.error("Error updating room:", error);
      toast.error("Failed to update room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Show loading state while fetching room data
  if (loadingData) {
    return <div className="text-center">Loading room data...</div>;
  }

  return (
    <div className="mx-auto max-w-lg mt-10 p-6 bg-gray-100 shadow-md rounded-lg">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <h2 className="text-2xl text-center font-bold mb-4">Edit Room</h2>
      <form onSubmit={handleSubmit}>
        {/* Room Name */}
        <div className="mb-3">
          <label className="block text-gray-700 mb-1">Room Name</label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full bg-white px-3 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter room name"
            required
          />
        </div>

        {/* Address */}
        <div className="mb-3">
          <label className="block text-gray-700 mb-1">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter address"
            required
          />
        </div>

        {/* Capacity */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Capacity(Students)</label>
          <input
            type="number"
            value={capacity}
            onChange={(e) => setCapacity(e.target.value)}
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Enter capacity"
            required
            min="1"
          />
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full bg-[#8A2433] text-white px-4 py-2 rounded disabled:bg-gray-400"
          disabled={loading}
        >
          {loading ? "Updating..." : "Update Room"}
        </button>
      </form>
    </div>
  );
}

export default EditRoom;
