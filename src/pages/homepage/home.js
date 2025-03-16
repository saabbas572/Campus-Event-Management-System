import { useState, useEffect } from "react";
import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

function Homepage() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    // Fetch events from API (Replace with actual API endpoint)
    fetch(process.env.NEXT_PUBLIC_API_URL+"/api/student/events")
      .then((res) => res.json())
      .then((data) => setEvents(data))
      .catch((error) => console.error("Error fetching events:", error));
  }, []);
  return (
    <div>
      <h1 className="text-3xl font-bold text-center mb-6">Event Calendar</h1>
        <div className="bg-white p-4 shadow-md rounded-md">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            events={events}
            height="auto"
          />
        </div>
    </div>
  )
}

export default Homepage