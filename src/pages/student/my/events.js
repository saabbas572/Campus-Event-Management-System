import { AuthContext } from "@/pages/context/AuthContext";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useEffect, useState, useContext } from "react";

export default function StudentEvents() {
  const { user, handleLogout } = useContext(AuthContext); // Get user from AuthContext
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Default to current month
  const currentYear = new Date().getFullYear();
  const currentMonth = (new Date().getMonth() + 1).toString().padStart(2, "0"); // Ensure 2-digit month
  const defaultStartDate = `${currentYear}-${currentMonth}-01`;
  const defaultEndDate = `${currentYear}-${currentMonth}-30`;

  const [startDate, setStartDate] = useState(defaultStartDate);
  const [endDate, setEndDate] = useState(defaultEndDate);

  const [feedbackEvent, setFeedbackEvent] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [feedbackSuccess, setFeedbackSuccess] = useState("");

  const [viewFeedbackEvent, setViewFeedbackEvent] = useState(null);
  const [feedbackData, setFeedbackData] = useState([]);
  const [feedbackLoading, setFeedbackLoading] = useState(false);
  const [feedback, setFeedback] = useState(false);

  const [eventToCancel, setEventToCancel] = useState(null);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const fetchEvents = async () => {
    if (!user) {
      // setError("User not authenticated");
      handleLogout();
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = user?.token;
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events?start=${startDate}&end=${endDate}&events=my`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Send token for authentication
          },
        }
      );

      const data = await response.json();
      // console.log(data);

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (response.ok && data.success) {
        setEvents(data.data);
      } else {
        setError(data?.message || "Failed to fetch events"); // Set error message in state
      }
    } catch (error) {
      setError("An error occurred while fetching events. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Fetch events on component mount and when dates change
  useEffect(() => {
    fetchEvents();
  }, [startDate, endDate]);

  // Function to check if an event has ended
  const hasEventEnded = (endDateTime) => {
    return new Date(endDateTime) < new Date();
  };

  const openViewFeedbackModal = async (event) => {
    setFeedback(false);
    setViewFeedbackEvent(event);
    setFeedbackLoading(true);
    setFeedbackData([]);

    try {
      const token = user?.token;
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events/${event._id}`,
        {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (response.ok) {
        setFeedbackData(data?.data?.feedbacks || []); // Ensure we store the feedbacks array
        setFeedbackEvent(data?.data);
      } else {
        setFeedbackData([]);
      }
    } catch (error) {
      console.error("Error fetching feedback:", error);
    } finally {
      setFeedbackLoading(false);
    }
  };

  const openFeedbackModal = (event) => {
    setFeedbackEvent(event);
    setRating(5);
    setComment("");
    setFeedbackSuccess("");
  };

  const submitFeedback = async () => {
    if (!rating || !comment) {
      setFeedbackSuccess("Please provide both rating and comment.");
      return;
    }

    try {
      const token = user?.token;
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events/feedback`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            eventId: feedbackEvent._id,
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (response.ok) {
        setFeedbackSuccess("Feedback submitted successfully!");
        setRating(5);
        setComment("");

        // Refetch feedback immediately after submission
        openViewFeedbackModal(feedbackEvent);

      } else {
        setFeedbackSuccess(data.message || "Failed to submit feedback.");
      }
    } catch (error) {
      setFeedbackSuccess("An error occurred while submitting feedback.");
    }
  };

  // Event cancellation
  const cancelEvent = async () => {
    if (!user || !eventToCancel) {
      setError("User not authenticated or invalid event.");
      return;
    }

    try {
      const token = user.token;
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events/${eventToCancel._id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        handleLogout();
        return;
      }

      if (response.ok) {
        setEvents(events.filter((event) => event._id !== eventToCancel._id));
        toast.success("Event canceled successfully!");
      } else {
        toast.error(data.message || "Failed to cancel the event.");
      }
    } catch (error) {
      toast.error("An error occurred while canceling the event.");
    } finally {
      setShowConfirmModal(false);
      setEventToCancel(null);
    }
  };

  const confirmCancelEvent = (event) => {
    setError(null)
    setEventToCancel(event);
    setShowConfirmModal(true);
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-md bg-gray-100">
        <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      {/* Header with "Add Event" Button */}
      <div className="flex justify-between items-center mb-2">
        {/* <h1 className="text-xl font-bold">Event Management</h1> */}
        <h1 className="text-xl font-bold mb-4">Registered Events</h1>
      </div>
      <div className="bg-white p-4 rounded-md">
        {/* Date Pickers */}
        <div className="block md:flex lg:flex items-center space-x-4 mb-4">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block font-semibold">From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border px-2 py-1 rounded"
              />
            </div>
            <div>
              <label className="block font-semibold">To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border px-2 py-1 rounded"
              />
            </div>
          </div>
          <button
            onClick={fetchEvents}
            className="mt-2 md:mt-5 lg:mt-5 bg-[#8A2433] text-white text-sm px-2 py-1 lg:px-4 lg:py-1.5 rounded hover:bg-[#4e2c32]"
          >
            Search
          </button>
        </div>

        {/* Error Message */}
        {error && <p className="text-red-500">{error}</p>}

        {/* Events Table */}
        {loading ? (
          <p>Loading events...</p>
        ) : events.length > 0 ? (
          <div className="overflow-x-auto ">
            <table className="table w-full border-collapse border border-gray-100 rounded-md">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">Title</th>
                  <th className="border p-2">Description</th>
                  <th className="border p-2">Start Date</th>
                  <th className="border p-2">End Date</th>
                  <th className="border p-2">Category</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr key={event._id} className="hover:bg-gray-50">
                    <td className="border p-2">{event.title}</td>
                    <td className="border p-2">{event.description}</td>
                    <td className="border p-2">{event.startDateTime}</td>
                    <td className="border p-2">{event.endDateTime}</td>
                    <td className="border p-2">{event.category}</td>
                    <td className="border p-2">
                      {hasEventEnded(event.endDateTime) ? (
                        <>
                          {/* <button
                          onClick={() => openFeedbackModal(event)}
                          className="px-2 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-700"
                        >
                          Give Feedback
                        </button> */}
                          <button
                            onClick={() => openViewFeedbackModal(event)}
                            className=" px-2 py-1 text-xs md:text-sm lg:text-sm bg-purple-500 text-white rounded hover:bg-purple-700"
                          >
                            View Feedback
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => confirmCancelEvent(event)}
                          className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-700"
                        >
                          Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-gray-500">
            No events found for the selected dates.
          </p>
        )}
      </div>

      {/* view feedback modal */}
      {viewFeedbackEvent && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-96 max-h-screen overflow-auto">
            <h2 className="text-lg font-bold mb-4">
              Feedback for {viewFeedbackEvent.title}
            </h2>
            <div className="flex justify-end">
              <button
                className="px-2 py-1 text-sm bg-yellow-500 text-white rounded hover:bg-yellow-700"
                onClick={() => {
                  setFeedback(!feedback), setFeedbackSuccess(null);
                }}
              >
                Add Feedback
              </button>
            </div>
            {feedback == true && (
              <div className="mb-4 ">
                <label className="block font-semibold">Rating (1-5):</label>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="border px-2 py-1 w-full rounded"
                />

                <label className="block font-semibold mt-2">Comment:</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="border px-2 py-1 w-full rounded"
                ></textarea>

                <div className="mt-2">
                  <button
                    onClick={submitFeedback}
                    className="bg-[#8A2433] text-white text-sm px-2 py-1 rounded hover:bg-[#4e2c32]"
                  >
                    Submit
                  </button>
                  <button
                    onClick={() => {
                      setFeedback(false), setFeedbackSuccess(null);
                    }}
                    className="ml-2 px-2 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
                  >
                    Cancel
                  </button>
                  {/* <button
                 onClick={() => setFeedbackEvent(null)}
                 className="ml-2 px-2 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
               >
                 Cancel
               </button> */}
                </div>

                {feedbackSuccess && (
                  <p className="mt-2 text-blue-500">{feedbackSuccess}</p>
                )}
              </div>
            )}
            {feedbackLoading ? (
              <p>Loading feedback...</p>
            ) : feedbackData.length > 0 ? (
              feedbackData.map((fb, index) => (
                <div key={index} className="mb-3">
                  <p>
                    <strong className="mr-2">
                      {fb?.student?.name || "Anonymous"}
                    </strong>
                    <span>⭐ {fb?.rating}</span>
                  </p>
                  <p>{fb?.comment}</p>
                </div>
              ))
            ) : (
              <p>No feedback available.</p>
            )}
            <div className="mt-2 flex justify-end">
              <button
                onClick={() => setViewFeedbackEvent(null)}
                className="px-2 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showConfirmModal && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-96">
            <h2 className="text-lg font-bold mb-4 text-red-600">
              Confirm Cancellation
            </h2>
            <p>
              Are you sure you want to cancel the event{" "}
              <strong>{eventToCancel?.title}</strong>?
            </p>

            <div className="mt-4 flex justify-end space-x-2">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
              >
                No
              </button>
              <button
                onClick={cancelEvent}
                className="px-4 py-1 text-sm bg-red-600 text-white rounded hover:bg-red-800"
              >
                Yes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Feedback Modal */}
      {/* {feedbackEvent && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50">
          <div className="bg-white p-6 rounded-md shadow-lg w-96">
            <h2 className="text-lg font-bold mb-4">
              Give Feedback for {feedbackEvent.title}
            </h2>

            <label className="block font-semibold">Rating (1-5):</label>
            <input
              type="number"
              min="1"
              max="5"
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="border px-2 py-1 w-full rounded"
            />

            <label className="block font-semibold mt-2">Comment:</label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="border px-2 py-1 w-full rounded"
            ></textarea>

            <div className="mt-2">
              <button
                onClick={submitFeedback}
                className="bg-[#8A2433] text-white text-sm px-2 py-1 rounded hover:bg-[#4e2c32]"
              >
                Submit Feedback
              </button>
              <button
                onClick={() => setFeedbackEvent(null)}
                className="ml-2 px-2 py-1 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
              >
                Cancel
              </button>
            </div>

            {feedbackSuccess && (
              <p className="mt-2 text-blue-500">{feedbackSuccess}</p>
            )}
          </div>
        </div>
      )} */}
    </div>
  );
}
