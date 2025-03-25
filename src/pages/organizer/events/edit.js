import { AuthContext } from "@/pages/context/AuthContext";
import { useRouter } from "next/router";
import { useState, useEffect, useContext } from "react";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function EditEvent() {
  const { user,handleLogout } = useContext(AuthContext);
  const router = useRouter();
  const { id } = router.query; // Get event ID from URL
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true); // State to track data loading
  const [errorMessage, setErrorMessage] = useState("");

  const [eventData, setEventData] = useState({
    title: "",
    description: "",
    category: "",
    startDateTime: "",
    endDateTime: "",
    maxAttendees: "",
    roomId: "",
  });
  const [originalEventData, setOriginalEventData] = useState({});

  useEffect(() => {
    if (!id) return; // Only fetch if event ID exists

    const fetchEventDetails = async () => {
      setFetching(true);
      try {
        if (!user?.token) {
          // setErrorMessage("No token found.");
          handleLogout();
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events/${id}`,
          {
            method: "GET",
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
          const errorResult = await response.json();
          setErrorMessage(errorResult?.message || "Failed to fetch event data");
          return;
        }

        const data = await response.json();

        // Ensure fields are updated only after fetch is complete
        const event = data?.data; // Adjust for nested structure

        setEventData((prev) => ({
          ...prev,
          title: event?.title || "",
          description: event?.description || "",
          category: event?.category || "",
          startDateTime: event?.startDateTime || "",
          endDateTime: event?.endDateTime || "",
          maxAttendees: event?.maxAttendees || "",
          roomId: event?.room?._id || "",
        }));
        setOriginalEventData((prev) => ({
          ...prev,
          title: event?.title || "",
          description: event?.description || "",
          category: event?.category || "",
          startDateTime: event?.startDateTime || "",
          endDateTime: event?.endDateTime || "",
          maxAttendees: event?.maxAttendees || "",
          roomId: event?.room?._id || "",
        }));
      } catch (error) {
        // console.error("Error fetching event:", error);
        toast.error("Failed to load event details.");
      } finally {
        setFetching(false);
      }
    };

    fetchEventDetails();
  }, [id]);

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

  // Handle Update - Send Only Modified Fields
  const handleUpdate = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage(""); // Clear previous error message

    try {
      if (!user?.token) {
        // throw new Error("No token found");
        handleLogout();
        return;
      }

      // Prepare updated fields (only fields that changed)
      const updatedFields = {};

      // Compare each field with the original event data
      Object.keys(eventData).forEach((key) => {
        if (eventData[key] !== originalEventData[key]) {
          updatedFields[key] = eventData[key];
        }
      });

      if (Object.keys(updatedFields).length === 0) {
        toast.info("No changes were made.");
        setLoading(false);
        return;
      }

      // Send the updated fields in the PUT request
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events/${id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user?.token}`,
          },
          body: JSON.stringify(updatedFields),
        }
      );

      if (response.status === 401) {
        handleLogout();
        return;
      }
      
      if (!response.ok) {
        const errorData = await response.json(); // Get error details from response
        setErrorMessage(errorData.error || "Failed to update event");
        // throw new Error(errorData.message || "Failed to update event");
        return;
      }

      toast.success("Event updated successfully!");

      setTimeout(() => {
        router.push("/organizer/events");
      }, 1000);
    } catch (error) {
      toast.error(error.message || "Failed to update event.");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return (
      <p className="text-center text-[#8A2433]">
        <span className="loading loading-dots loading-xl"></span>
      </p>
    );
  }

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 bg-gray-100 shadow-md rounded-lg">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold text-center mb-3">Edit Event</h2>
      </div>
      <form onSubmit={handleUpdate}>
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
            <option value="Cultural">Cultural</option>
            <option value="Educational">Educational</option>
            <option value="Sports">Sports</option>
            <option value="Entertainment">Entertainment</option>
          </select>
        </div>

        {/* Start and End Date/Time */}
        <div className="mb-4">
          <label className="block text-gray-700 mb-1">
            Start Date and Time
          </label>
          <input
            type="datetime-local"
            value={eventData.startDateTime}
            onChange={(e) =>
              setEventData({
                ...eventData,
                startDateTime: formatDateTime(e.target.value),
              })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-700 mb-1">End Date and Time</label>
          <input
            type="datetime-local"
            value={eventData.endDateTime}
            onChange={(e) =>
              setEventData({
                ...eventData,
                endDateTime: formatDateTime(e.target.value),
              })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        {/* Max Attendees */}
        {/* <div className="mb-4">
          <label className="block text-gray-700 mb-1">Max Attendees</label>
          <input
            type="number"
            value={eventData.maxAttendees}
            onChange={(e) =>
              setEventData({ ...eventData, maxAttendees: e.target.value })
            }
            className="w-full px-3 py-2 bg-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div> */}

        {/* Display error message if it exists */}
        {errorMessage && (
          <div className="bg-red-200 text-red-700 p-2 rounded-md mb-4">
            <strong>Error:</strong> {errorMessage}
          </div>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full px-4 py-2 bg-[#8A2433] text-white rounded hover:bg-[#532d33]"
          disabled={loading}
        >
          {loading ? "Updating Event..." : "Update Event"}
        </button>
      </form>
    </div>
  );
}

export default EditEvent;
