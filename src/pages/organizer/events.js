import { useEffect, useState } from "react";
import { useRouter } from "next/router"; // Import Next.js router

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null); // State for selected event
  const [isModalOpen, setIsModalOpen] = useState(false); // State to control modal visibility
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false); // State to control confirmation modal
  const [eventToDelete, setEventToDelete] = useState(null); // Event to delete
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const storedUser = localStorage.getItem("user");
        const parsedUser = storedUser ? JSON.parse(storedUser) : null;
        const token = parsedUser?.user?.token;

        if (!token) {
          setErrorMessage("No token found. Please login first.");
          return;
        }

        const response = await fetch(
          process.env.NEXT_PUBLIC_API_URL+"/api/organizer/events",
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!response.ok) {
          const errorResult = await response.json();
          setErrorMessage(errorResult?.message || "Failed to fetch events.");
          return;
        }

        const result = await response.json();
        setEvents(result.data || []);
      } catch (error) {
        setErrorMessage("An error occurred while fetching events.");
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  console.log(events);

  const handleEdit = (eventId) => {
    router.push(`/organizer/events/edit?id=${eventId}`);
  };

  const handleView = (event) => {
    setSelectedEvent(event); // Set selected event for modal
    setIsModalOpen(true); // Open modal
  };

  console.log(selectedEvent);

  const closeModal = () => {
    setIsModalOpen(false); // Close modal
    setSelectedEvent(null); // Clear selected event
  };

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      const storedUser = localStorage.getItem("user");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;
      const token = parsedUser?.user?.token;

      if (!token) {
        setErrorMessage("No token found. Please login first.");
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events/${eventToDelete}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!response.ok) {
        const errorResult = await response.json();
        setErrorMessage(errorResult?.message || "Failed to delete event.");
        return;
      }

      // Remove event from the state
      setEvents((prevEvents) =>
        prevEvents.filter((event) => event._id !== eventToDelete)
      );
      setIsConfirmModalOpen(false); // Close the confirmation modal
      console.log("Event deleted successfully!");
    } catch (error) {
      console.error("Error deleting event:", error);
    }
  };

  const openConfirmModal = (eventId) => {
    setEventToDelete(eventId); // Store eventId to be deleted
    setIsConfirmModalOpen(true); // Open confirmation modal
  };

  const closeConfirmModal = () => {
    setIsConfirmModalOpen(false); // Close confirmation modal
    setEventToDelete(null); // Clear the event to delete
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
      {/* Header with "Add Event" Button */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Event Management</h1>
        <button
          onClick={() => router.push("/organizer/events/add")} // Navigate to add event page
          className="px-2 py-1.5 text-sm bg-[#8A2433] text-white rounded hover:bg-[#532d33]"
        >
          + Add Event
        </button>
      </div>

        {/* Error Message */}
        {errorMessage && (
        <div className="text-red-600 text-center mb-4">
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Table */}
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table w-full">
          {/* Table Head */}
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Category</th>
              <th>Max Attendees</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="6" className="text-center">
                  Loading...
                </td>
              </tr>
            ) : events.length > 0 ? (
              events.map((event) => (
                <tr key={event._id}>
                  <td>{event.title}</td>
                  <td>{event.description}</td>
                  <td>{event.category}</td>
                  <td>{event.maxAttendees}</td>
                  <td>
                    <p
                      className={`p-1.5 rounded-md text-white ${
                        event.status === "approved"
                          ? "bg-green-600"
                          : event.status === "rejected"
                          ? "bg-red-700"
                          : "bg-gray-600"
                      }`}
                    >
                      {event.status.charAt(0).toUpperCase() +
                        event.status.slice(1)}
                    </p>
                  </td>
                  <td className="space-x-2">
                    {/* View Button */}
                    <button
                      onClick={() => handleView(event)}
                      className="px-2 py-1 bg-blue-500 text-white rounded hover:bg-blue-700 mb-1"
                    >
                      👁️
                    </button>

                    {/* Edit Button */}
                    <button
                      onClick={() => handleEdit(event._id)}
                      className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-700 mb-1"
                    >
                      ✏️
                    </button>

                    {/* Delete Button */}
                    <button
                      onClick={() => openConfirmModal(event._id)}
                      className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-700"
                    >
                      ❌
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="text-center">
                  No events available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal to view event details */}
      {isModalOpen && selectedEvent && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50 ">
          <div className="bg-slate-100 p-6 rounded-lg w-11/12 md:w-1/3 shadow-2xl">
            <h2 className="text-2xl font-bold mb-4">{selectedEvent.title}</h2>
            <div className="mb-2">
              <strong>Category:</strong> {selectedEvent.category}
            </div>
            <div className="mb-2">
              <strong>Description:</strong> {selectedEvent.description}
            </div>
            <div className="mb-2">
              <strong>Start Date/Time:</strong>{" "}
              {new Date(selectedEvent.startDateTime).toLocaleString()}
            </div>
            <div className="mb-2">
              <strong>End Date/Time:</strong>{" "}
              {new Date(selectedEvent.endDateTime).toLocaleString()}
            </div>
            <div className="mb-2">
              <strong>Max Attendees:</strong> {selectedEvent.maxAttendees}
            </div>
            <div className="mb-2">
              <strong>Status:</strong>{" "}
              {selectedEvent.status.charAt(0).toUpperCase() +
                selectedEvent.status.slice(1)}
            </div>

            <button
              onClick={closeModal}
              className="px-4 py-2 bg-gray-500 text-white rounded mt-4 hover:bg-gray-700"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50 ">
          <div className="bg-white p-6 rounded-lg w-11/12 md:w-1/3 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Confirm Deletion</h2>
            <p>Are you sure you want to delete this event?</p>
            <div className="mt-4 space-x-4">
              <button
                onClick={handleDelete}
                className="px-2 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Yes, Delete
              </button>
              <button
                onClick={closeConfirmModal}
                className="px-2 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
