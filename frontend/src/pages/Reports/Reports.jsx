// Reports Page
import { useEffect, useState, useMemo } from "react";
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
} from "../../api/reports";

import { getMechanics } from "../../api/mechanics";
import { getClients } from "../../api/clients";

import { exportToCSV } from "../../utils/exportCSV";

export default function Reports() {
  // Active tab
  const [activeTab, setActiveTab] = useState("appointments");

  // Date range
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");

  // Report data
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(false);

  // Filters
  const [mechanicFilter, setMechanicFilter] = useState("");
  const [clientFilter, setClientFilter] = useState("");

  // Filter lists
  const [mechanics, setMechanics] = useState([]);
  const [clients, setClients] = useState([]);

  // Default period = current month
  useEffect(() => {
    const now = new Date();

    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
      .toISOString()
      .split("T")[0];

    const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
      .toISOString()
      .split("T")[0];

    setFrom(firstDay);
    setTo(lastDay);
  }, []);

  // Load filter lists
  useEffect(() => {
    loadFilters();
  }, []);

  // Fetch mechanics & clients
  const loadFilters = async () => {
    const [m, c] = await Promise.all([getMechanics(), getClients()]);
    setMechanics(m);
    setClients(c);
  };

  // Fetch report data
  useEffect(() => {
    if (!from || !to) return;
    loadReport();
  }, [from, to, activeTab]);

  // Load report based on tab
  const loadReport = async () => {
    setLoading(true);
    try {
      let response = [];

      if (activeTab === "appointments")
        response = await getAppointmentReport({ from, to });

      if (activeTab === "revenue")
        response = await getRevenueReport({ from, to });

      setData(Array.isArray(response) ? response : []);
    } finally {
      setLoading(false);
    }
  };

  // Table columns
  const columns = useMemo(() => {
    if (activeTab === "appointments")
      return [
        { key: "date", label: "Date" },
        { key: "time", label: "Time" },
        { key: "client", label: "Client" },
        { key: "vehicle", label: "Vehicle" },
        { key: "mechanic", label: "Mechanic" },
        { key: "service", label: "Service" }, // Added service column
      ];

    return [
      { key: "date", label: "Date" },
      { key: "appointments", label: "Appointments" },
      { key: "revenue", label: "Revenue (RON)" },
    ];
  }, [activeTab]);

  // Transform raw data into table rows
  const tableData = useMemo(() => {
    if (activeTab === "appointments") {
      return data.map((a) => ({
        id: a.id,
        mechanicId: a.mechanicId,
        clientId: a.clientId,
        date: new Date(a.startTime).toLocaleDateString("ro-RO"),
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

        // Display service name
        service: a.serviceName || "-",
      }));
    }

    return data.map((r, idx) => ({
      id: idx,
      date: r.date,
      appointments: r.appointmentsCount,
      revenue: Number(r.totalRevenue || 0).toFixed(2),
    }));
  }, [data, activeTab]);

  // Apply filters
  const filteredData = useMemo(() => {
    let result = tableData;

    if (mechanicFilter !== "")
      result = result.filter((r) => r.mechanic === mechanicFilter);

    if (clientFilter !== "")
      result = result.filter((r) => r.client === clientFilter);

    return result;
  }, [tableData, mechanicFilter, clientFilter]);

  // Revenue summary
  const totalAppointments = useMemo(() => {
    if (activeTab !== "revenue") return 0;
    return filteredData.reduce((acc, r) => acc + (r.appointments || 0), 0);
  }, [filteredData, activeTab]);

  const totalRevenue = useMemo(() => {
    if (activeTab !== "revenue") return 0;
    return filteredData.reduce((acc, r) => acc + Number(r.revenue || 0), 0);
  }, [filteredData, activeTab]);

  // Export CSV
  const handleExport = () => {
    if (!filteredData.length) return;

    const filename = `${activeTab}_${from}_to_${to}.csv`;
    exportToCSV(filename, filteredData);
  };

  return (
    <PageContainer>
      {/* Toolbar */}
      <Toolbar
        left={
          <div className="flex flex-col gap-4">

            {/* Date filters */}
            <div className="flex items-end gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-sm text-[var(--text-muted)]">From</label>
                <Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="w-40" />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-sm text-[var(--text-muted)]">To</label>
                <Input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="w-40" />
              </div>
            </div>

            {/* Advanced filters */}
            {activeTab === "appointments" && (
              <div className="flex flex-wrap gap-4 items-center">

                {/* Mechanic filter */}
                <Select
                  className="w-48"
                  placeholder="Select Mechanic..."
                  value={mechanicFilter}
                  onChange={(e) => setMechanicFilter(e.target.value)}
                  options={[
                    { value: "", label: "All Mechanics" },
                    ...mechanics.map((m) => ({
                      value: `${m.lastName} ${m.firstName}`,
                      label: `${m.lastName} ${m.firstName}`,
                    })),
                  ]}
                />

                {/* Client filter */}
                <Select
                  className="w-48"
                  placeholder="Select Client..."
                  value={clientFilter}
                  onChange={(e) => setClientFilter(e.target.value)}
                  options={[
                    { value: "", label: "All Clients" },
                    ...clients.map((c) => ({
                      value: `${c.lastName} ${c.firstName}`,
                      label: `${c.lastName} ${c.firstName}`,
                    })),
                  ]}
                />

              </div>
            )}
          </div>
        }
        right={
          <div className="flex gap-2">

            {/* Export CSV */}
            <Button
              variant="outline"
              className="!border !border-[var(--border)] !text-[var(--text)] !bg-[#e5e5e5] hover:!bg-[#dcdcdc]"
              onClick={handleExport}
            >
              Export CSV
            </Button>

            {/* Appointments tab */}
            <Button
              variant={activeTab === "appointments" ? "primary" : "secondary"}
              className={activeTab !== "appointments" ? "border border-[var(--border)]" : ""}
              onClick={() => setActiveTab("appointments")}
            >
              Appointments
            </Button>

            {/* Revenue tab */}
            <Button
              variant={activeTab === "revenue" ? "primary" : "secondary"}
              className={activeTab !== "revenue" ? "border border-[var(--border)]" : ""}
              onClick={() => setActiveTab("revenue")}
            >
              Revenue
            </Button>

          </div>
        }
        className="mb-4"
      />

      {/* Revenue summary cards */}
      {activeTab === "revenue" && (
        <div className="grid grid-cols-2 gap-4 mb-4">

          <Card padding="lg">
            <div className="text-sm text-[var(--text-muted)]">Total Appointments</div>
            <div className="text-2xl font-bold">{totalAppointments}</div>
          </Card>

          <Card padding="lg">
            <div className="text-sm text-[var(--text-muted)]">Total Revenue (RON)</div>
            <div className="text-2xl font-bold">{(Number(totalRevenue) || 0).toFixed(2)}</div>
          </Card>

        </div>
      )}

      {/* Report table */}
      <Card padding="lg">
        <div className="text-lg font-semibold mb-4">
          {activeTab === "appointments" && "Appointments Report"}
          {activeTab === "revenue" && "Revenue Report"}
        </div>

        <Table loading={loading} columns={columns} data={filteredData} />
      </Card>
    </PageContainer>
  );
}