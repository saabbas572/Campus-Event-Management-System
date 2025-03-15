import button from "daisyui/components/button";
import { useRouter } from "next/router";
import { useState, useEffect, useRef } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function AddEvent() {
  const router = useRouter();
  const [startDateTime, setStartDateTime] = useState("");
  const [endDateTime, setEndDateTime] = useState("");
  const [rooms, setRooms] = useState([]);
  const [fetchingRooms, setFetchingRooms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    category: "",
    maxAttendees: "",
    roomId: "",
  });
  const [errorMessage, setErrorMessage] = useState("");
  const tokenRef = useRef(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    tokenRef.current = parsedUser?.user?.token;
  }, []);

  useEffect(() => {
    const fetchRooms = async () => {
      if (!startDateTime || !endDateTime || rooms.length > 0) return;

      setFetchingRooms(true);
      setRooms([]); // Reset rooms while fetching
      try {
        if (!tokenRef.current) {
          throw new Error("No token found");
        }

        // Format the start and end date-times manually
        const formatDateTime = (dateTime) => {
          const date = new Date(dateTime);
          return date.toISOString().slice(0, 19).replace("T", " "); // Convert to YYYY-MM-DD HH:mm:ss
        };

        const formattedStartDateTime = formatDateTime(startDateTime);
        const formattedEndDateTime = formatDateTime(endDateTime);

        const url = `http://localhost:3000/api/organizer/rooms/available?start=${formattedStartDateTime}&end=${formattedEndDateTime}`;
        console.log("Fetching rooms with URL:", url);

        const response = await fetch(url, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenRef.current}`,
          },
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Failed to fetch rooms:", errorText);
          throw new Error(`Failed to fetch rooms: ${response.statusText}`);
        }

        const data = await response.json();
        if (data.success) {
          setRooms(data.data || []);
        } else {
          setErrorMessage("No available rooms at the selected time.");
        }
      } catch (error) {
        setErrorMessage(error.message);
      } finally {
        setFetchingRooms(false);
      }
    };

    if (startDateTime && endDateTime) {
      fetchRooms();
    }
  }, [startDateTime, endDateTime, rooms.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(""); // Reset error message before submitting

    try {
      if (!tokenRef.current) {
        throw new Error("No token found");
      }

      // Convert maxAttendees to an integer
      const maxAttendees = Number(eventData.maxAttendees); // Alternative to parseInt()

      // Log to confirm type
      console.log("maxAttendees type:", typeof maxAttendees); // Should log 'number'

      // Format DateTime to 'YYYY-MM-DD HH:mm:ss'
      const formatDateTime = (dateTimeString) => {
        if (!dateTimeString) {
          console.error("Error: dateTimeString is undefined");
          return null;
        }

        const date = new Date(dateTimeString);
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        const hours = String(date.getHours()).padStart(2, "0");
        const minutes = String(date.getMinutes()).padStart(2, "0");
        const seconds = String(date.getSeconds()).padStart(2, "0");

        return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
      };

      const formattedEventData = {
        title: eventData.title,
        description: eventData.description,
        startDateTime: formatDateTime(startDateTime),
        endDateTime: formatDateTime(endDateTime),
        category: eventData.category,
        maxAttendees: maxAttendees,
        roomId: eventData.roomId,
      };

      console.log("Formatted Event Data:", formattedEventData);

      const response = await fetch(
        "http://localhost:3000/api/organizer/events",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${tokenRef.current}`,
          },
          body: JSON.stringify(formattedEventData),
        }
      );

      const data = await response.json(); // Extract backend response
      if (!response.ok) {
        console.error("Error:", data);
        setErrorMessage(data.error || "Failed to create event");
        throw new Error(data.error || "Failed to create event");
      }

      console.log("Event created successfully:", data);
      toast.success("Event added successfully!");
      router.push("/organizer/events");
    } catch (error) {
      setErrorMessage(error.message); // Set the error message from the catch block
      toast.error("Error adding event. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 bg-gray-100 shadow-md rounded-lg">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl text-center font-bold mb-3">Add Event</h2>
      </div>
      <form onSubmit={handleSubmit}>
        {/* Title */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Title</label>
          <input
            type="text"
            value={eventData.title}
            onChange={(e) =>
              setEventData({ ...eventData, title: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            placeholder="Enter event title"
          />
        </div>

        {/* Description */}
        <div className="mb-2">
          <label className="block text-gray-700 mb-1">Description</label>
          <textarea
            value={eventData.description}
            onChange={(e) =>
              setEventData({ ...eventData, description: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            placeholder="Enter event description"
          />
        </div>

        {/* Category */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Category</label>
          <select
            value={eventData.category}
            onChange={(e) =>
              setEventData({ ...eventData, category: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          >
            <option value="">-- Select Category --</option>
            <option value="Cultural">Cultural</option>
            <option value="Educational">Educational</option>
            <option value="Sports">Sports</option>
            <option value="Entertainment">Entertainment</option>
          </select>
        </div>

        {/* Start Date and Time */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">
            Start Date and Time
          </label>
          <input
            type="datetime-local"
            value={startDateTime}
            onChange={(e) => setStartDateTime(e.target.value)}
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-1">End Date and Time</label>
          <input
            type="datetime-local"
            value={endDateTime}
            onChange={(e) => setEndDateTime(e.target.value)}
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Available Rooms */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Select Room</label>
          <select
            value={eventData.roomId}
            onChange={(e) =>
              setEventData({ ...eventData, roomId: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            disabled={fetchingRooms || rooms.length === 0}
            required
          >
            <option value="">Select a room</option>
            {rooms.length > 0 ? (
              rooms.map((room) => (
                <option key={room._id} value={room._id}>
                  {room.name} - {room.capacity} people
                </option>
              ))
            ) : (
              <option value="" disabled>
                No available rooms
              </option>
            )}
          </select>
        </div>

        {/* Max Attendees */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">Max Attendees</label>
          <input
            type="number"
            value={eventData.maxAttendees}
            onChange={(e) =>
              setEventData({ ...eventData, maxAttendees: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            min="1"
          />
        </div>

        {errorMessage && (
          <div className="mb-4 text-red-500 text-center">{errorMessage}</div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full px-4 py-2 bg-[#8A2433] text-white rounded hover:bg-[#532d33]"
          disabled={loading}
        >
          {loading ? "Adding Event..." : "Add Event"}
        </button>
      </form>
    </div>
  );
}

export default AddEvent;
