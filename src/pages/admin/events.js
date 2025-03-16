import { useEffect, useState } from "react";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(null);

  // useEffect(() => {
  //   const fetchEvents = async () => {
  //     setLoading(true);
  //     try {
  //       const storedUser = localStorage.getItem("user");
  //       const parsedUser = storedUser ? JSON.parse(storedUser) : null;
  //       const token = parsedUser?.user?.token; // Extract token safely

  //       if (!token) {
  //         throw new Error("No token found");
  //       }

  //       const response = await fetch(process.env.NEXT_PUBLIC_API_URL+"/api/admin/events", {
  //         method: "GET",
  //         headers: {
  //           "Content-Type": "application/json",
  //           Authorization: `Bearer ${token}`, // Attach token
  //         },
  //       });

  //       if (!response.ok) {
  //         throw new Error("Failed to fetch events");
  //       }

  //       const result = await response.json();
  //       setEvents(result.data || []); // Extracts events from "data"
  //     } catch (error) {
  //       console.error("Error fetching events:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchEvents();
  // }, []);
  
  useEffect(() => {
    // Run only on the client side
    const storedUser = typeof window !== "undefined" ? localStorage.getItem("user") : null;
    const parsedUser = storedUser ? JSON.parse(storedUser) : null;
    const userToken = parsedUser?.user?.token || null;

    setToken(userToken); // Save token to state
  }, []);

  useEffect(() => {
    if (token) {
      fetchEvents();
    }
  }, [token]);

  const fetchEvents = async () => {
    if (!token) {
      console.error("No token found");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL+"/api/admin/events", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to fetch events");
      }

      const result = await response.json();
      setEvents(result.data || []);
    } catch (error) {
      console.error("Error fetching events:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (eventId, newStatus) => {
    if (!token) {
      console.error("No token found");
      return;
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/admin/events/${eventId}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status: newStatus }),
        }
      );

      if (!response.ok) {
        throw new Error(`Failed to ${newStatus} event`);
      }

      setEvents((prevEvents) =>
        prevEvents.map((event) =>
          event._id === eventId ? { ...event, status: newStatus } : event
        )
      );
    } catch (error) {
      console.error(`Error updating event status:`, error);
    }
  };

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-10/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
      {/* Header with "Add Event" Button */}
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Event Management</h1>
      </div>
      <div className="overflow-x-auto rounded-box border border-base-content/5 bg-base-100">
        <table className="table">
          {/* Table Head */}
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Start Date & Time</th>
              <th>End Date & Time</th>
              <th>Category</th>
              <th>Max Attendees</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan="7" className="text-center">
                  Loading...
                </td>
              </tr>
            ) : events.length > 0 ? (
              events.map((event) => (
                <tr key={event._id}>
                  <td>{event.title}</td>
                  <td>{event.description}</td>
                  <td>{new Date(event.startDateTime).toLocaleString()}</td>
                  <td>{new Date(event.endDateTime).toLocaleString()}</td>
                  <td>{event.category}</td>
                  <td>{event.maxAttendees}</td>
                  <td>
                    <p
                      className={`p-1.5 rounded-md text-white ${
                        event.status === "approved"
                          ? "bg-green-600"
                          : "bg-gray-600"
                      }`}
                    >
                      {event.status.charAt(0).toUpperCase() +
                        event.status.slice(1)}
                    </p>
                  </td>
                  <td>
                    {event.status !== "approved" ? (
                      <>
                        <button
                          onClick={() => handleStatusChange(event._id, "approved")}
                          className="mr-2 px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600"
                        >
                          ✅
                        </button>
                        <button
                          onClick={() => handleStatusChange(event._id, "rejected")}
                          className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-600"
                        >
                          ❌
                        </button>
                      </>
                    ) : (
                      <p>Done</p>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="7" className="text-center">
                  No events available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Events;
