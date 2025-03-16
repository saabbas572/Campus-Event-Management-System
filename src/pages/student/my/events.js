import { AuthContext } from "@/pages/context/AuthContext";
import { useEffect, useState, useContext } from "react";

export default function StudentEvents() {
  const { user } = useContext(AuthContext); // Get user from AuthContext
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

  const fetchEvents = async () => {
    if (!user) {
      setError("User not authenticated");
      return;
    }

    setLoading(true);
    setError(""); // Reset error
console.log(`${process.env.NEXT_PUBLIC_API_URL}/api/student/events?start=${startDate}&end=${endDate}&events=my`)
    try {
      const token = user.token;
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
      console.log(data)

      if (response.ok && data.success) {
        setEvents(data.data);
      } else {
        setError(data.message || "Failed to fetch events"); // Set error message in state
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

  return (
    <div className="mx-auto my-6 lg:my-10 min-w-11/12 md:min-w-6/12 lg:min-w-4/12 p-4 lg:p-6 shadow-md rounded-lg bg-gray-100">
      {/* Header with "Add Event" Button */}
      <div className="flex justify-between items-center mb-2">
        {/* <h1 className="text-xl font-bold">Event Management</h1> */}
        <h1 className="text-xl font-bold mb-4">Student Events</h1>
      </div>
      <div className="bg-white p-4 rounded-md">
        {/* Date Pickers */}
        <div className="flex items-center space-x-4 mb-4">
          <div>
            <label className="block font-semibold">Start Date:</label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="border px-2 py-1 rounded"
            />
          </div>
          <div>
            <label className="block font-semibold">End Date:</label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="border px-2 py-1 rounded"
            />
          </div>
          <button
            onClick={fetchEvents}
            className="bg-blue-600 text-white px-4 py-1.5 h-10 rounded hover:bg-blue-700"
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
          <table className="w-full border-collapse border border-gray-300">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">Title</th>
                <th className="border p-2">Description</th>
                <th className="border p-2">Start Date</th>
                <th className="border p-2">End Date</th>
                <th className="border p-2">Category</th>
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
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <p className="text-gray-500">No events found for the selected dates.</p>
        )}
      </div>
    </div>
  );
}
