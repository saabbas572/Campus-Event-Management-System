
import { useEffect, useState } from "react";

function Events() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const storedUser = localStorage.getItem("user");
        const parsedUser = storedUser ? JSON.parse(storedUser) : null;
        const token = parsedUser?.user?.token; // Extract token safely

        if (!token) {
          throw new Error("No token found");
        }

        const response = await fetch("http://localhost:3000/api/admin/events", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // Attach token
          },
        });

        if (!response.ok) {
          throw new Error("Failed to fetch events");
        }

        const result = await response.json();
        setEvents(result.data || []); // Extracts events from "data"
      } catch (error) {
        console.error("Error fetching events:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchEvents();
  }, []);
  console.log(events)

  return (
    <div className="my-8 overflow-x-auto rounded-box border border-base-content/5 bg-base-100 mx-2 md:mx-6 lg:mx-40">
       <h1 className="text-xl lg:text-2xl text-center font-bold mb-3">Event Management</h1>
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
              <td colSpan="7" className="text-center">Loading...</td>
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
                <td><p className="bg-green-600 p-1.5 rounded-md text-white">{event.status}</p></td>
                <td>
                  {/* If status is NOT approved, show Approve + Delete buttons */}
                  {event.status !== "approved" && (
                    <>
                    <button
                      onClick={() => handleApprove(event._id)}
                      className="mr-2 px-2 py-1 bg-green-500 text-white rounded hover:bg-green-700"
                    >
                      ✅
                    </button>
                 
              
                  <button
                    onClick={() => handleDelete(event._id)}
                    className="px-2 py-1 bg-red-500 text-white rounded hover:bg-red-700"
                  >
                    ❌
                  </button></>
                   )}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="7" className="text-center">No events available</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Events;
