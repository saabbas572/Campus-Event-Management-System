import { useContext, useState } from "react";
import { useRouter } from "next/navigation";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "@/pages/context/AuthContext";

function AddRoom() {
  const { user,handleLogout } = useContext(AuthContext);
  const [roomName, setRoomName] = useState("");
  const [address, setAddress] = useState("");
  const [capacity, setCapacity] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!roomName || !address || !capacity) {
      alert("All fields are required!");
      return;
    }

    setLoading(true);
    try {

      if (!user?.token) {
        // toast.error("No token found");
        handleLogout();
        return;
      }

      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/admin/rooms`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user?.token}`,
        },
        body: JSON.stringify({
          name: roomName,
          address,
          capacity: Number(capacity), // Ensure it's a number
        }),
      });

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (!response.ok) {
        toast.error("Failed to add room");
        return;
      }

      toast.success("Room added successfully!");
      setTimeout(() => {
        router.push("/admin/rooms"); // Redirect to rooms list
      }, 1000);
      
    } catch (error) {
      console.error("Error adding room:", error);
      toast.error("Failed to add room. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg mt-10 p-6 bg-gray-100 shadow-md rounded-lg">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl text-center font-bold mb-4">Add Room</h2>
      </div>
      <form onSubmit={handleSubmit}>
        {/* Room Name */}
        <div className="mb-3">
          <label className="block text-gray-700 mb-1">Room Name</label>
          <input
            type="text"
            value={roomName}
            onChange={(e) => setRoomName(e.target.value)}
            className="w-full bg-white px-3 py-2  rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
          <label className="block text-gray-700 mb-1">Capacity</label>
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
          className="w-full bg-[#8A2433] text-white px-4 py-2 rounded hover:bg-[#79434a] disabled:bg-gray-400"
          disabled={loading}
        >
          {loading ? "Adding..." : "Add Room"}
        </button>
      </form>
    </div>
  );
}

export default AddRoom;
