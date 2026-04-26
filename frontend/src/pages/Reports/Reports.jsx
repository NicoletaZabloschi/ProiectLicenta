// src/pages/Reports/Reports.jsx
import { useEffect, useState } from "react";
import PageContainer from "../../components/PageContainer";
import Card from "../../components/Card";
import Table from "../../components/Table";
import Toolbar from "../../components/Toolbar";
import Select from "../../components/Select";
import Input from "../../components/Input";
import Button from "../../components/Button";

import {
  getAppointmentReport,
  getRevenueReport,
  getMechanicReport,
} from "../../api/reports";

export default function Reports() {
  const [activeTab, setActiveTab] = useState("appointments");

  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  const [appointmentsData, setAppointmentsData] = useState([]);
  const [revenueData, setRevenueData] = useState([]);
  const [mechanicData, setMechanicData] = useState([]);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const today = new Date().toISOString().split("T")[0];
    setFrom(today);
    setTo(today);
  }, []);

  useEffect(() => {
    if (!from || !to) return;
    loadReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, activeTab]);

  const loadReports = async () => {
    setLoading(true);
    try {
      if (activeTab === "appointments") {
        const data = await getAppointmentReport({ from, to });
        setAppointmentsData(Array.isArray(data) ? data : []);
      }

      if (activeTab === "revenue") {
        const data = await getRevenueReport({ from, to });
        setRevenueData(Array.isArray(data) ? data : []);
      }

      if (activeTab === "mechanics") {
        const data = await getMechanicReport({ from, to });
        setMechanicData(Array.isArray(data) ? data : []);
      }
    } finally {
      setLoading(false);
    }
  };

  const renderToolbar = () => (
    <Toolbar
      left={
        <div className="flex items-end gap-4">
          <div className="flex flex-col gap-1">
            <label className="text-sm text-[var(--text-muted)]">From</label>
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="w-40"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-sm text-[var(--text-muted)]">To</label>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="w-40"
            />
          </div>
        </div>
      }
      right={
        <div className="flex gap-2">
          <Button
            variant={activeTab === "appointments" ? "primary" : "secondary"}
            onClick={() => setActiveTab("appointments")}
          >
            Appointments
          </Button>
          <Button
            variant={activeTab === "revenue" ? "primary" : "secondary"}
            onClick={() => setActiveTab("revenue")}
          >
            Revenue
          </Button>
          <Button
            variant={activeTab === "mechanics" ? "primary" : "secondary"}
            onClick={() => setActiveTab("mechanics")}
          >
            Mechanics
          </Button>
        </div>
      }
      className="mb-4"
    />
  );

  const appointmentColumns = [
    { key: "date", label: "Date" },
    { key: "time", label: "Time" },
    { key: "client", label: "Client" },
    { key: "vehicle", label: "Vehicle" },
    { key: "mechanic", label: "Mechanic" },
    { key: "service", label: "Service" },
    { key: "price", label: "Price (RON)" },
  ];

  const appointmentTableData = appointmentsData.map((a) => ({
    id: a.id,
    date: new Date(a.startTime).toLocaleDateString("ro-RO"),
    time: new Date(a.startTime).toLocaleTimeString("ro-RO", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    client: a.clientName || "—",
    vehicle: a.vehicleName || "—",
    mechanic: a.mechanicName || "—",
    service: a.serviceName || "—",
    price: a.price != null ? a.price.toFixed(2) : "—",
  }));

  const revenueColumns = [
    { key: "date", label: "Date" },
    { key: "appointments", label: "Appointments" },
    { key: "revenue", label: "Revenue (RON)" },
  ];

  const revenueTableData = revenueData.map((r, idx) => ({
    id: idx,
    date: r.date,
    appointments: r.appointmentsCount,
    revenue: r.totalRevenue.toFixed(2),
  }));

  const mechanicColumns = [
    { key: "mechanic", label: "Mechanic" },
    { key: "appointments", label: "Appointments" },
    { key: "minutes", label: "Minutes" },
    { key: "revenue", label: "Revenue (RON)" },
  ];

  const mechanicTableData = mechanicData.map((m, idx) => ({
    id: idx,
    mechanic: m.mechanicName,
    appointments: m.appointmentsCount,
    minutes: m.totalMinutes,
    revenue: m.totalRevenue.toFixed(2),
  }));

  const renderContent = () => {
    if (activeTab === "appointments") {
      return (
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">
            Appointments Report
          </div>
          <Table
            loading={loading}
            columns={appointmentColumns}
            data={appointmentTableData}
          />
        </Card>
      );
    }

    if (activeTab === "revenue") {
      return (
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">Revenue Report</div>
          <Table
            loading={loading}
            columns={revenueColumns}
            data={revenueTableData}
          />
        </Card>
      );
    }

    if (activeTab === "mechanics") {
      return (
        <Card padding="lg">
          <div className="text-lg font-semibold mb-4">
            Mechanic Performance
          </div>
          <Table
            loading={loading}
            columns={mechanicColumns}
            data={mechanicTableData}
          />
        </Card>
      );
    }

    return null;
  };

  return (
    <PageContainer>
      {renderToolbar()}
      {renderContent()}
    </PageContainer>
  );
}