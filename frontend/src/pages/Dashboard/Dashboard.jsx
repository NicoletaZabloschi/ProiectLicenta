// Dashboard
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";

import { getAppointments } from "../../api/appointments";
import { getMechanics } from "../../api/mechanics";
import { getServices } from "../../api/services";

export default function Dashboard() {
  const [appointments, setAppointments] = useState([]);
  const [mechanics, setMechanics] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAll();
  }, []);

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

  // Today filter
  const today = new Date().toISOString().split("T")[0];

  const todaysAppointments = appointments.filter((a) =>
    a.startTime.startsWith(today)
  );

  // KPIs (status removed)
  const kpi = {
    appointmentsToday: todaysAppointments.length,
    activeMechanics: mechanics.length,
    avgDuration:
      todaysAppointments.length > 0
        ? Math.round(
            todaysAppointments.reduce(
              (sum, a) => sum + (a.durationMinutes || 0),
              0
            ) / todaysAppointments.length
          )
        : 0,
    totalServices: services.length,
  };

  // Mechanic workload
  const mechanicWorkload = mechanics.map((m) => {
    const appts = todaysAppointments.filter((a) => a.mechanicId === m.id);
    const totalMinutes = appts.reduce(
      (sum, a) => sum + (a.durationMinutes || 0),
      0
    );

    const utilization =
      totalMinutes === 0 ? 0 : Math.min(100, Math.round((totalMinutes / 480) * 100));

    return {
      mechanic: `${m.firstName} ${m.lastName}`,
      appointments: appts.length,
      totalMinutes,
      utilization,
    };
  });

  // Service mix
  const serviceCounts = services.map((s) => {
    const count = appointments.filter((a) => a.serviceId === s.id).length;
    return { name: s.name, count, duration: s.durationMinutes };
  });

  const topServices = serviceCounts
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Alerts (status removed)
  const alerts = [];

  // Overlapping appointments
  const sorted = [...todaysAppointments].sort(
    (a, b) => new Date(a.startTime) - new Date(b.startTime)
  );

  for (let i = 0; i < sorted.length - 1; i++) {
    const endA =
      new Date(sorted[i].startTime).getTime() +
      (sorted[i].durationMinutes || 0) * 60000;
    const startB = new Date(sorted[i + 1].startTime).getTime();

    if (startB < endA) {
      alerts.push({
        text: "Overlapping appointments detected",
      });
      break;
    }
  }

  // Missing durations
  services.forEach((s) => {
    if (!s.durationMinutes) {
      alerts.push({
        text: `Service "${s.name}" has no duration set`,
      });
    }
  });

  // Table columns (status removed)
  const columns = [
    { key: "time", label: "Time" },
    { key: "client", label: "Client" },
    { key: "vehicle", label: "Vehicle" },
    { key: "mechanic", label: "Mechanic" },
    { key: "service", label: "Service" },
  ];

  const tableData = todaysAppointments.map((a) => ({
    id: a.id,
    time: new Date(a.startTime).toLocaleTimeString("ro-RO", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    client: a.clientName || "—",
    vehicle: a.vehicleName || "—",
    mechanic: a.mechanicName || "—",
    service: a.serviceName || "—",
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
          <div className="text-sm text-[var(--text-muted)]">Avg. Duration</div>
          <div className="text-2xl font-semibold">{kpi.avgDuration} min</div>
        </Card>

        <Card>
          <div className="text-sm text-[var(--text-muted)]">Total Services</div>
          <div className="text-2xl font-semibold">{kpi.totalServices}</div>
        </Card>
      </div>

      {/* Today's appointments + mechanic workload */}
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

      {/* Revenue + service mix */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Revenue Snapshot</div>

          <div className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span>Revenue Today</span>
              <span className="font-semibold">RON {kpi.appointmentsToday * 150}</span>
            </div>

            <div className="flex justify-between">
              <span>Revenue This Week</span>
              <span className="font-semibold">RON {appointments.length * 120}</span>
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
          <div className="text-[var(--text-muted)]">No alerts — all good today.</div>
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