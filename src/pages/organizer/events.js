import { useContext, useEffect, useState } from "react";
import { useRouter } from "next/router"; // Import Next.js router
import { AuthContext } from "../context/AuthContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

function Events() {
  const { user,handleLogout } = useContext(AuthContext);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState(null); // State for selected event
  const [isModalOpen, setIsModalOpen] = useState(false); // State to control modal visibility
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false); // State to control confirmation modal
  const [isFeedbackModalOpen, setIsFeedbackModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState(null);
  const [feedbacks, setFeedbacks] = useState([]);
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState(null);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      setErrorMessage(null);
      try {
        // const storedUser = localStorage.getItem("user");
        // const parsedUser = storedUser ? JSON.parse(storedUser) : null;
        // const token = parsedUser?.user?.token;

        if (!user?.token) {
          // setErrorMessage("No token found.");
          handleLogout();
          return;
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events`,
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
          setErrorMessage(errorResult?.message || "Failed to fetch events.");
          return;
        }

        const result = await response.json();
        setEvents(result.data || []);
      } catch (error) {
        setErrorMessage("An error occurred while fetching events.");
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);

  // const handleEdit = (eventId) => {
  //   router.push(`/organizer/events/edit?id=${eventId}`);
  // };

  const fetchEventDetails = async (eventId) => {
    try {
      setErrorMessage(null);

      if (!user?.token) {
        // setErrorMessage("No token found.");
        handleLogout();
        return null;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events/${eventId}`,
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
        console.log(errorResult);
        setErrorMessage(
          errorResult?.message || "Failed to fetch event details."
        );
        return null;
      }

      const data = await response.json();
      return data.data; // Return event data
    } catch (error) {
      console.error("Error fetching event details:", error);
      return null;
    }
  };

  // Function to handle event view
  const handleView = async (eventId) => {
    const eventData = await fetchEventDetails(eventId);
    
    if (eventData) {
      setSelectedEvent(eventData);
      setFeedbacks(eventData.feedbacks || []);
      setIsModalOpen(true);
    }
  };

  // Function to handle feedback modal
  const handleViewFeedback = async (eventId) => {
    const eventData = await fetchEventDetails(eventId);

    if (eventData) {
      setSelectedEvent(eventData);
      setFeedbacks(eventData.feedbacks || []);
      setIsFeedbackModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false); // Close modal
    setSelectedEvent(null); // Clear selected event
  };

  const handleDelete = async () => {
    setErrorMessage(null);
    try {
      if (!user?.token) {
        // setErrorMessage("No token found. Please login first.");
        handleLogout();
        return;
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/organizer/events/${eventToDelete}`,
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
        const errorResult = await response.json();
        setErrorMessage(errorResult?.message || "Failed to delete event.");
        return;
      }

      // Remove event from the state
      setEvents((prevEvents) =>
        prevEvents.filter((event) => event._id !== eventToDelete)
      );
      setIsConfirmModalOpen(false); // Close the confirmation modal
      toast.success("Event deleted successfully!");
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

  const closeFeedbackModal = () => {
    setIsModalOpen(false);
    setIsFeedbackModalOpen(false);
    setSelectedEvent(null);
    setFeedbacks([]);
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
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
              events.map((event) => {
                const isPastEvent = new Date(event.endDateTime) < new Date();
                const isUpcomingEvent =
                  new Date(event.startDateTime) > new Date();
                const isPending = event.status === "pending";

                return (
                  <tr key={event._id}>
                    <td>{event.title}</td>
                    <td>{event.description}</td>
                    <td>{event.category}</td>
                    <td>{event.maxAttendees}</td>
                    <td>
                      <p
                        className={`p-1.5 rounded-md text-white 
              ${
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
                      {/* View button always available */}
                      <button
                        onClick={() => handleView(event._id)}
                        className="px-2 py-1 bg-blue-400 text-white rounded hover:bg-blue-600 mb-1 "
                      >
                        👁️
                      </button>

                      {isPending || isUpcomingEvent || event?.status==='approved' && !isPastEvent ? (
                        // If event is pending or ongoing, show edit and delete options
                        <>
                          <button
                            onClick={() =>
                              router.push(
                                `/organizer/events/edit?id=${event._id}`
                              )
                            }
                            className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-700  mb-1"
                          >
                            ✏️
                          </button>
                          <button
                            onClick={() => openConfirmModal(event._id)}
                            className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-700"
                          >
                            ❌
                          </button>
                        </>
                      ) : isPastEvent ? (
                        // If event is past, show feedback option
                        <button
                          onClick={() => handleViewFeedback(event._id)}
                          className="px-2 py-1 bg-purple-500 text-sm text-white rounded hover:bg-purple-700"
                        >
                          View Feedback
                        </button>
                      ) : null}
                    </td>
                  </tr>
                );
              })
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
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50">
          <div className="bg-slate-100 p-6 rounded-lg min-w-96 shadow-2xl overflow-y-scroll">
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
              <strong>Total Attendees:</strong> {selectedEvent.attendeesCount}
            </div>
            <div className="mb-2">
              <strong>Status:</strong>{" "}
              {selectedEvent.status.charAt(0).toUpperCase() +
                selectedEvent.status.slice(1)}
            </div>

            <h2 className="font-bold mb-1">Attendees List:</h2>
            {selectedEvent?.attendees?.length > 0 ? (
              <>
                <table className="table w-full border-collapse border border-gray-100 rounded-md">
                  {/* Table Head */}
                  <thead>
                    <tr>
                      <th className="border p-2">Name</th>
                      <th className="border p-2">Email</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedEvent?.attendees?.map((attendee) => (
                      <tr key={attendee._id}>
                        <td className="border p-2">{attendee.name}</td>
                        <td className="border p-2">{attendee.email}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            ) : (
              <p>No student has registered for this event yet.</p>
            )}

            <div className="flex justify-end">
              <button
                onClick={closeModal}
                className="px-3 py-1.5 text-sm bg-gray-500 text-white rounded mt-4 hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {isConfirmModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50 ">
          <div className="bg-white p-6 rounded-lg w-96 shadow-xl">
            <h2 className="text-xl font-bold mb-4">Confirm Deletion</h2>
            <p>Are you sure you want to delete this event?</p>
            <div className="mt-4 space-x-4">
              <button
                onClick={handleDelete}
                className="px-2 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Delete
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

      {/* feedback modal */}
      {isFeedbackModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50 ">
          <div className="bg-white p-6 rounded-lg  shadow-2xl w-96">
            <h2 className="text-xl font-bold mb-4">
              {selectedEvent?.title} user feedbacks
            </h2>
            {feedbacks.length > 0 ? (
              feedbacks.map((feedback) => (
                <div key={feedback._id} className="mb-3">
                  <p>
                    <strong className="mr-2">{feedback.student.name}</strong>{" "}
                    <span>⭐ {feedback.rating}</span>
                  </p>
                  <p>{feedback.comment}</p>
                </div>
              ))
            ) : (
              <p>No feedback available.</p>
            )}
            <div className="flex justify-end">
              <button
                onClick={closeFeedbackModal}
                className="mt-2 px-2 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Events;
