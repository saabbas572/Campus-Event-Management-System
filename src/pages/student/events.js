import { useState, useEffect, useCallback, useContext } from "react";
import dynamic from "next/dynamic";
// ✅ Dynamically import FullCalendar to prevent SSR issues
const FullCalendar = dynamic(() => import("@fullcalendar/react"), { ssr: false });
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";
import { useRouter } from "next/router";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { AuthContext } from "../context/AuthContext";
import styles from "./Events.module.css";

function Events() {
  const { user, handleLogout } = useContext(AuthContext);
  const router = useRouter();
  const [events, setEvents] = useState([]);
  const [calendarRange, setCalendarRange] = useState({ start: "", end: "" });
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [registeredAt, setRegisteredAt] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);

  // Function to get the first & last day of the month in YYYY-MM-DD format
  const getMonthRange = (date) => {
    const firstDay = new Date(date.getFullYear(), date.getMonth(), 1)
      .toISOString()
      .split("T")[0];
    const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];
    return { start: firstDay, end: lastDay };
  };

  if (isLoading) {
    return <span>Loading...</span>;
  }

  // Fetch events based on the selected month
  const fetchEvents = useCallback(
    async (start, end) => {
      if (!user?.token) {
        // console.error("No token found! Make sure the user is logged in.");
        handleLogout();
        return;
      }
      setErrorMessage(null);

      try {
        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/student/events?start=${start}&end=${end}`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${user?.token}`, // Attach token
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
            errorResult?.message ||
              "Failed to fetch events. Please try again later."
          );
          return;
        }
        const result = await response.json();

        // Convert API response to FullCalendar format
        const formattedEvents = result?.data?.map((event) => ({
          id: event._id, // Unique identifier
          title: event.title,
          start: event.startDateTime.replace(" ", "T"), // Ensure correct format
          end: event.endDateTime.replace(" ", "T"),
          description: event.description, // Optional: Can be used in tooltips
        }));

        setEvents(formattedEvents);
      } catch (error) {
        setErrorMessage(
          "An error occurred while fetching events. Please try again."
        );
      }
    },
    [user?.token, handleLogout]
  );

  // Load events on initial render
  useEffect(() => {
    const { start, end } = getMonthRange(new Date());
    setCalendarRange({ start, end });
    fetchEvents(start, end);
  }, [fetchEvents]);

  // ✅ Use useEffect to apply highlighting after events are updated
  useEffect(() => {
    if (events.length === 0) return;

    // Function to highlight dates after events load
    const highlightDates = () => {
      document.querySelectorAll(".fc-daygrid-day").forEach((cell) => {
        const dateStr = cell.getAttribute("data-date");
        const hasEvent = events.some(
          (event) => event.start.split("T")[0] === dateStr
        );

        if (hasEvent) {
          cell.style.backgroundColor = "rgba(255, 159, 137, 0.6)"; // Light orange
          cell.style.borderRadius = "6px";
          cell.style.fontWeight = "bold";
        cell.style.textAlign = "center";
        cell.style.transition = "background-color 0.3s ease";
        } else {
          cell.style.backgroundColor = ""; // Reset if no event
        }
      });

       // Prevent overflow of event text inside the calendar cells
    document.querySelectorAll(".fc-daygrid-day-events").forEach((el) => {
      // el.style.overflow = "hidden";
      // el.style.textOverflow = "ellipsis";
      el.style.whiteSpace = "nowrap";
      el.style.textAlign="left"
    });
    };

    highlightDates(); // Call the function after events update
  }, [events]); // Runs every time events change

  // Handle when the user navigates between months
  // const handleDateSet = (dateInfo) => {
  //   const start = dateInfo.startStr;
  //   const end = dateInfo.endStr;
  //   setCalendarRange({ start, end });
  //   fetchEvents(start, end);
  // };

  const handleDateSet = (dateInfo) => {
    const start = dateInfo.startStr;
    const end = dateInfo.endStr;
    setCalendarRange({ start, end });
    fetchEvents(start, end);

    setTimeout(() => {
      document.querySelectorAll(".fc-daygrid-day").forEach((cell) => {
        const dateStr = cell.getAttribute("data-date");
        const hasEvent = events.some(
          (event) => event.start.split("T")[0] === dateStr
        );
        if (hasEvent) {
          cell.style.backgroundColor = "rgba(255, 159, 137, 0.6)"; // Light orange
          cell.style.borderRadius = "6px";
        }
      });
    }, 500); // Small delay to ensure calendar updates
  };

  // Register for an event
  const handleRegister = async () => {
    if (!selectedEvent) return;
    setIsRegistering(true);
    setErrorMessage(null); // Reset error message

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events/${selectedEvent._id}`,
        {
          method: "PUT",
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
        setErrorMessage(
          errorResult?.message ||
            "Failed to register for event. Please try again later."
        );
        return;
      }

      const result = await response.json();
      toast.success("Event registered successfully");
      setTimeout(() => {
        router.push("/student/my/events");
      }, 1000);

      setRegisteredAt(result.data.registeredAt);
    } catch (error) {
      console.error("Error registering for event:", error);
    } finally {
      setIsRegistering(false);
    }
  };

  // Fetch event details when an event is clicked
  const handleEventClick = async (clickInfo) => {
    const eventId = clickInfo.event.id;
    setIsModalOpen(true);
    setErrorMessage(null);

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/student/events/${eventId}`,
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
        setErrorMessage(
          errorResult?.message ||
            "Failed to fetch event details. Please try again later."
        );
        return;
      }

      const result = await response.json();
      setSelectedEvent(result.data);
    } catch (error) {
      console.error("Error fetching event details:", error);
    }
  };

  // ✅ Highlight event dates using FullCalendar's `dayCellDidMount`
  const highlightEventDates = (info) => {
      const dateStr = info.date.toISOString().split("T")[0];
      const hasEvent = events.some(event => event.start.split("T")[0] === dateStr);
    
      if (hasEvent) {
        info.el.classList.add(styles.hasEvent); // ✅ Add CSS Module class dynamically
      }
  
    // const hasEvent = events.some(
    //   (event) => event.start.split("T")[0] === dateStr
    // );

    // if (hasEvent) {
    //   info.el.style.backgroundColor = "rgba(255, 159, 137, 0.6)"; // Light orange
    //   info.el.style.borderRadius = "6px";
    // }
  };

  return (
    <div className="my-8 mx-0 lg:mx-2">
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar />
      <h1 className="text-3xl font-bold text-center mb-6">Event Calendar</h1>
      <div className="bg-white p-4 shadow-md rounded-md cursor-pointer">
        <FullCalendar
          plugins={[dayGridPlugin, interactionPlugin]}
          initialView="dayGridMonth"
          events={events}
          height="auto"
          // datesSet={handleDateSet} 
          datesSet={({ startStr, endStr }) => fetchEvents(startStr, endStr)}
          dayCellDidMount={highlightEventDates} // ✅ Highlight event dates
          eventClick={handleEventClick}
          // eventClick={(clickInfo) => setSelectedEvent(clickInfo.event)}
        />
      </div>

      {/* Error Message */}
      {errorMessage && (
        <div className="text-red-600 text-center mt-4">
          <p>{errorMessage}</p>
        </div>
      )}

      {/* Modal for Event Details */}
      {isModalOpen && selectedEvent && (
        <div className="fixed inset-0 flex items-center justify-center backdrop-blur-xs bg-opacity-50 z-50">
          <div className="bg-slate-100 p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-xl font-bold">{selectedEvent.title}</h2>
            <p className="text-gray-600">{selectedEvent.description}</p>
            <p>
              <strong>Category:</strong> {selectedEvent.category}
            </p>
            <p>
              <strong>Start:</strong> {selectedEvent.startDateTime}
            </p>
            <p>
              <strong>End:</strong> {selectedEvent.endDateTime}
            </p>
            <p>
              <strong>Max Attendees:</strong> {selectedEvent.maxAttendees}
            </p>
            <p>
              <strong>Space Left:</strong> {selectedEvent.spaceLeft}
            </p>
            <p>
              <strong>Organizer:</strong> {selectedEvent.organizer.name} (
              {selectedEvent.organizer.email})
            </p>
            <p>
              <strong>Location:</strong> {selectedEvent.room.name},{" "}
              {selectedEvent.room.address}
            </p>

            <div className="flex w-full justify-between items-center">
              {selectedEvent.registeredAt ? (
                <p className="text-green-600 mt-2">
                ✅ Registered on {selectedEvent.registeredAt ? new Date(selectedEvent.registeredAt).toLocaleString() : "N/A"}
              </p>
              ) : (
                <button
                  onClick={handleRegister}
                  className="mt-4 text-sm bg-[#8A2433] text-white px-2 py-1.5 rounded-md"
                  disabled={isRegistering || selectedEvent.spaceLeft == 0}
                >
                  {isRegistering ? "Registering..." : "Register"}
                </button>
              )}

              <button
                onClick={() => setIsModalOpen(false)}
                className="mt-4 px-2 py-1.5 text-sm bg-gray-500 text-white rounded hover:bg-gray-700"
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
