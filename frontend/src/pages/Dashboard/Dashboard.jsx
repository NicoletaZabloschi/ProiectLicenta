// Dashboard
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";

import { getAppointments } from "../../api/appointments";
import { getMechanics } from "../../api/mechanics";
import { getServices } from "../../api/services";

export default function Dashboard() {
  // Base data
  const [appointments, setAppointments] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  // Load all data
  useEffect(() => {
    loadAll();
  }, []);

  // Fetch appointments, mechanics, services
  const loadAll = async () => {
    try {
      const [a, m, s] = await Promise.all([
        getAppointments(),
        getMechanics(),
        getServices(),
      ]);

      setAppointments(Array.isArray(a) ? a : []);
      setMechanics(Array.isArray(m) ? m : []);
      setServices(Array.isArray(s) ? s : []);
    } catch {
      setAppointments([]);
      setMechanics([]);
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  // Today date
  const today = new Date().toISOString().split("T")[0];

  // Today appointments sorted by time
  const todaysAppointments = appointments
    .filter((a) => a.startTime.startsWith(today))
    .sort((a, b) => new Date(a.startTime) - new Date(b.startTime));

  // Revenue Today
  const revenueToday = todaysAppointments.reduce((sum, a) => {
    const service = services.find((s) => s.id === a.serviceId);
    return sum + (service?.price || 0);
  }, 0);

  // Revenue This Week
  const now = new Date();

  // Monday start
  const weekStart = new Date(now);
  const day = now.getDay() === 0 ? 7 : now.getDay();
  weekStart.setDate(now.getDate() - (day - 1));
  weekStart.setHours(0, 0, 0, 0);

  // End of today
  const weekEnd = new Date(now);
  weekEnd.setHours(23, 59, 59, 999);

  // Appointments this week
  const weekAppointments = appointments.filter((a) => {
    const date = new Date(a.startTime);
    return date >= weekStart && date <= weekEnd;
  });

  // Revenue This Week
  const revenueThisWeek = weekAppointments.reduce((sum, a) => {
    const service = services.find((s) => s.id === a.serviceId);
    return sum + (service?.price || 0);
  }, 0);

  // KPI values
  const kpi = {
    appointmentsToday: todaysAppointments.length,
    activeMechanics: mechanics.length,
    totalServices: services.length,
  };

  // Mechanic workload
  const mechanicWorkload = mechanics
    .map((m) => {
      const appts = todaysAppointments.filter((a) => a.mechanicId === m.id);
      const totalMinutes = appts.reduce(
        (sum, a) => sum + (a.durationMinutes || 0),
        0
      );

      const utilization =
        totalMinutes === 0
          ? 0
          : Math.min(100, Math.round((totalMinutes / 480) * 100));

      return {
        // Display mechanic name as LastName FirstName
        mechanic: `${m.lastName} ${m.firstName}`,
        appointments: appts.length,
        totalMinutes,
        utilization,
      };
    })
    .sort((a, b) => a.mechanic.localeCompare(b.mechanic));

  // Service usage count
  const serviceCounts = services.map((s) => {
    const count = appointments.filter((a) => a.serviceId === s.id).length;
    return { name: s.name, count, duration: s.durationMinutes };
  });

  // Top 5 services
  const topServices = serviceCounts
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Alerts list
  const alerts = [];

  // Detect overlapping appointments
  const sortedByMechanic = [...todaysAppointments].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime)
  );

  for (let i = 0; i < sortedByMechanic.length - 1; i++) {
    const current = sortedByMechanic[i];
    const next = sortedByMechanic[i + 1];

    if (current.mechanicId !== next.mechanicId) continue;

    const endCurrent =
      new Date(current.startTime).getTime() +
      (current.durationMinutes || 0) * 60000;

    const startNext = new Date(next.startTime).getTime();

    if (startNext < endCurrent) {
      alerts.push({
        // Display mechanic name as LastName FirstName
        text: `Mechanic ${current.mechanicName
          ?.split(" ")
          .reverse()
          .join(" ")} has overlapping appointments at ${new Date(
          current.startTime
        ).toLocaleTimeString("ro-RO", {
          hour: "2-digit",
          minute: "2-digit",
        })} and ${new Date(next.startTime).toLocaleTimeString("ro-RO", {
          hour: "2-digit",
          minute: "2-digit",
        })}`,
      });
    }
  }

  // Table columns
  const columns = [
    { key: "time", label: "Time" },
    { key: "client", label: "Client" },
    { key: "vehicle", label: "Vehicle" },
    { key: "mechanic", label: "Mechanic" },
    { key: "service", label: "Service" },
  ];

  // Table rows
  const tableData = todaysAppointments.map((a) => ({
    id: a.id,
    time: new Date(a.startTime).toLocaleTimeString("ro-RO", {
      hour: "2-digit",
      minute: "2-digit",
    }),

    // Display client name as LastName FirstName
    client: a.clientName
      ? a.clientName.split(" ").reverse().join(" ")
      : "-",

    vehicle: a.vehicleName || "-",

    // Display mechanic name as LastName FirstName
    mechanic: a.mechanicName
      ? a.mechanicName.split(" ").reverse().join(" ")
      : "-",

    service: a.serviceName || "-",
  }));

  return (
    <PageContainer>
      {/* KPI row */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <div className="text-sm text-[var(--text-muted)]">Appointments Today</div>
          <div className="text-2xl font-semibold">{kpi.appointmentsToday}</div>
        </Card>

        <Card>
          <div className="text-sm text-[var(--text-muted)]">Active Mechanics</div>
          <div className="text-2xl font-semibold">{kpi.activeMechanics}</div>
        </Card>

        <Card>
          <div className="text-sm text-[var(--text-muted)]">Revenue Today</div>
          <div className="text-2xl font-semibold">RON {revenueToday}</div>
        </Card>

        <Card>
          <div className="text-sm text-[var(--text-muted)]">Revenue This Week</div>
          <div className="text-2xl font-semibold">RON {revenueThisWeek}</div>
        </Card>
      </div>

      {/* Todays appointments + mechanic workload */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Today's Appointments</div>
          <Table loading={loading} columns={columns} data={tableData} />
        </Card>

        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Mechanic Workload</div>

          <div className="flex flex-col gap-3">
            {mechanicWorkload.map((mw, i) => (
              <div
                key={i}
                className="flex justify-between items-center border-b border-[var(--border)] pb-2"
              >
                <div>
                  <div className="font-medium">{mw.mechanic}</div>
                  <div className="text-sm text-[var(--text-muted)]">
                    {mw.appointments} appts • {mw.totalMinutes} min
                  </div>
                </div>

                <div className="font-semibold">{mw.utilization}%</div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Revenue + services */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Revenue Snapshot</div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Revenue Today</span>
              <span className="font-semibold">RON {revenueToday}</span>
            </div>

            <div className="flex justify-between">
              <span>Revenue This Week</span>
              <span className="font-semibold">RON {revenueThisWeek}</span>
            </div>

            <div className="flex justify-between">
              <span>Revenue This Month</span>
              <span className="font-semibold">RON {appointments.length * 450}</span>
            </div>
          </div>
        </Card>

        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Top Services</div>

          <div className="flex flex-col gap-3">
            {topServices.map((s, i) => (
              <div
                key={i}
                className="flex justify-between border-b border-[var(--border)] pb-2"
              >
                <span>{s.name}</span>
                <span className="font-semibold">{s.count}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Alerts */}
      <Card padding="lg">
        <div className="text-lg font-semibold mb-4">Alerts & Notifications</div>

        {alerts.length === 0 ? (
          <div className="text-[var(--text-muted)]">No alerts! All good today.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {alerts.map((a, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="font-semibold text-[var(--text-muted)]">•</span>
                <span>{a.text}</span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </PageContainer>
  );
}