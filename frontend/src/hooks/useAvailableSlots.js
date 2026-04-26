// Load available mechanic slots for a given date + duration
import { useEffect, useState } from "react";
import api from "../api/api";

export function useAvailableSlots(mechanicId, date, durationMinutes) {
  const [slots, setSlots] = useState([]);        // Available time slots
  const [loading, setLoading] = useState(false); // Loading state
  const [error, setError] = useState(null);      // Error message

  useEffect(() => {
    // Missing required params → reset state
    if (!mechanicId || !date || !durationMinutes) {
      setSlots([]);
      return;
    }

    let mounted = true; // Prevent state updates after unmount

    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const res = await api.get("/appointments/available", {
          params: {
            mechanicId,
            date,
            duration: durationMinutes,
          },
        });

        if (mounted) setSlots(res.data);
      } catch {
        if (mounted) {
          setSlots([]);
          setError("Could not load available slots");
        }
      } finally {
        if (mounted) setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, [mechanicId, date, durationMinutes]);

  return { slots, loading, error };
}