import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";
import {
  FaShieldAlt,
  FaChartPie,
  FaBuilding,
  FaUsers,
  FaHandsHelping,
  FaLayerGroup,
  FaBriefcase,
  FaCheck,
  FaTimes,
  FaBars,
  FaSignOutAlt,
  FaTrash,
  FaPlus,
  FaSyncAlt,
} from "react-icons/fa";
import { logout } from "../../redux/slices/authSlice";

const REQUEST_STATUSES = ["Pending", "In Progress", "Approved", "Rejected", "Completed"];

const AdminDashboard = () => {
  const { user, accessToken } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    users: 0,
    companies: 0,
    jobs: 0,
    pendingCompanies: 0,
    applications: 0,
    supportRequests: 0,
  });
  const [companies, setCompanies] = useState([]);
  const [users, setUsers] = useState([]);
  const [supportRequests, setSupportRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [organizations, setOrganizations] = useState([]);

  const [companyFilter, setCompanyFilter] = useState("all");
  const [newCategory, setNewCategory] = useState({ name: "", description: "", icon: "🤝" });
  const [newOrg, setNewOrg] = useState({
    name: "",
    description: "",
    location: "",
    contactPhone: "",
    contactEmail: "",
  });

  const authHeaders = useCallback(
    () => ({
      headers: { Authorization: `Bearer ${accessToken}` },
      withCredentials: true,
    }),
    [accessToken]
  );

  const fetchAllAdminData = useCallback(async () => {
    if (!accessToken) return;
    setLoading(true);
    try {
      const cfg = authHeaders();
      const [statsRes, compRes, userRes, reqRes, catRes, orgRes] = await Promise.all([
        axios.get("/api/v1/admin/stats", cfg),
        axios.get("/api/v1/admin/companies", cfg),
        axios.get("/api/v1/admin/users", cfg),
        axios.get("/api/v1/admin/support/requests", cfg),
        axios.get("/api/v1/admin/support/categories", cfg),
        axios.get("/api/v1/admin/support/organizations", cfg),
      ]);

      setStats(statsRes.data?.data || {});
      setCompanies(compRes.data?.data?.companies || []);
      setUsers(userRes.data?.data?.users || []);
      setSupportRequests(reqRes.data?.data || reqRes.data?.requests || []);
      setCategories(catRes.data?.data || catRes.data?.categories || []);
      setOrganizations(orgRes.data?.data || orgRes.data?.organizations || []);
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to load admin data");
    } finally {
      setLoading(false);
    }
  }, [accessToken, authHeaders]);

  useEffect(() => {
    fetchAllAdminData();
  }, [fetchAllAdminData]);

  const handleCompanyAction = async (id, action) => {
    try {
      await axios.patch(`/api/v1/admin/companies/${id}/${action}`, {}, authHeaders());
      toast.success(`Company ${action === "approve" ? "approved" : "rejected"}`);
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || `Failed to ${action} company`);
    }
  };

  const handleToggleUserVerify = async (id) => {
    try {
      await axios.patch(`/api/v1/admin/users/${id}/verify`, {}, authHeaders());
      toast.success("User verification status updated");
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update user");
    }
  };

  const handleRequestStatus = async (id, status) => {
    try {
      await axios.patch(`/api/v1/admin/support/requests/${id}/status`, { status }, authHeaders());
      toast.success(`Request marked as ${status}`);
      setSupportRequests((prev) =>
        prev.map((r) => (r._id === id ? { ...r, status } : r))
      );
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update request status");
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    try {
      await axios.post("/api/v1/admin/support/category", newCategory, authHeaders());
      toast.success("Support category created");
      setNewCategory({ name: "", description: "", icon: "🤝" });
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create category");
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await axios.delete(`/api/v1/admin/support/categories/${id}`, authHeaders());
      toast.success("Category deleted");
      setCategories((prev) => prev.filter((c) => c._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete category");
    }
  };

  const handleCreateOrg = async (e) => {
    e.preventDefault();
    if (!newOrg.name.trim()) return;
    try {
      await axios.post("/api/v1/admin/support/organization", newOrg, authHeaders());
      toast.success("Organization added");
      setNewOrg({ name: "", description: "", location: "", contactPhone: "", contactEmail: "" });
      fetchAllAdminData();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to add organization");
    }
  };

  const handleDeleteOrg = async (id) => {
    try {
      await axios.delete(`/api/v1/admin/support/organizations/${id}`, authHeaders());
      toast.success("Organization deleted");
      setOrganizations((prev) => prev.filter((o) => o._id !== id));
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to delete organization");
    }
  };

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/admin/login", { replace: true });
  };

  const filteredCompanies = companies.filter((c) => {
    if (companyFilter === "pending") return !c.isVerified;
    if (companyFilter === "approved") return c.isVerified;
    return true;
  });

  const navItems = [
    { id: "overview", label: "Overview", icon: FaChartPie },
    { id: "companies", label: "Companies", icon: FaBuilding, badge: stats.pendingCompanies },
    { id: "users", label: "Users", icon: FaUsers },
    { id: "requests", label: "Help Requests", icon: FaHandsHelping },
    { id: "support", label: "Categories & NGOs", icon: FaLayerGroup },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-slate-900 text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="p-6 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center">
                <FaShieldAlt className="text-lg" />
              </div>
              <div>
                <h2 className="font-black text-base leading-tight">Admin Panel</h2>
                <p className="text-[11px] text-slate-400">{user?.role || "Admin"}</p>
              </div>
            </div>
            <button
              className="lg:hidden text-slate-400 hover:text-white"
              onClick={() => setSidebarOpen(false)}
            >
              <FaTimes />
            </button>
          </div>

          <nav className="p-4 space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition cursor-pointer ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-600/25"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon />
                    {item.label}
                  </span>
                  {item.badge > 0 && (
                    <span className="px-2 py-0.5 text-xs rounded-full bg-amber-500 text-slate-950 font-bold">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <div className="px-3 py-2 rounded-xl bg-slate-800/60">
            <p className="text-xs font-bold text-white truncate">{user?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-600/20 hover:bg-red-600 text-red-400 hover:text-white text-sm font-semibold transition cursor-pointer"
          >
            <FaSignOutAlt />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-8 py-4 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
              aria-label="Open menu"
            >
              <FaBars />
            </button>
            <h1 className="text-lg sm:text-xl font-black capitalize">
              {navItems.find((n) => n.id === activeTab)?.label || "Dashboard"}
            </h1>
          </div>
          <button
            onClick={fetchAllAdminData}
            disabled={loading}
            className="flex items-center gap-2 px-3 sm:px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs sm:text-sm font-bold transition cursor-pointer"
          >
            <FaSyncAlt className={loading ? "animate-spin" : ""} />
            <span className="hidden sm:inline">Refresh</span>
          </button>
        </header>

        <main className="p-4 sm:p-8 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-24">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600" />
            </div>
          ) : (
            <>
              {/* OVERVIEW TAB */}
              {activeTab === "overview" && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                    {[
                      { label: "Total Users", value: stats.users, icon: FaUsers, color: "blue" },
                      { label: "Total Companies", value: stats.companies, icon: FaBuilding, color: "indigo" },
                      { label: "Pending Verification", value: stats.pendingCompanies, icon: FaShieldAlt, color: "amber" },
                      { label: "Active Jobs", value: stats.jobs, icon: FaBriefcase, color: "emerald" },
                      { label: "Job Applications", value: stats.applications || 0, icon: FaChartPie, color: "purple" },
                      { label: "Help Requests", value: stats.supportRequests || 0, icon: FaHandsHelping, color: "rose" },
                    ].map((card) => {
                      const Icon = card.icon;
                      return (
                        <div
                          key={card.label}
                          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                              {card.label}
                            </span>
                            <Icon className="text-blue-600 dark:text-blue-400 text-lg" />
                          </div>
                          <p className="text-3xl font-black">{card.value ?? 0}</p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Quick Pending Companies */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
                    <div className="flex items-center justify-between mb-4">
                      <h2 className="font-bold text-lg">Pending Company Approvals</h2>
                      <button
                        onClick={() => setActiveTab("companies")}
                        className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                      >
                        View all →
                      </button>
                    </div>
                    {companies.filter((c) => !c.isVerified).length === 0 ? (
                      <p className="text-sm text-slate-500">All companies are verified.</p>
                    ) : (
                      <div className="space-y-3">
                        {companies
                          .filter((c) => !c.isVerified)
                          .slice(0, 5)
                          .map((company) => (
                            <div
                              key={company._id}
                              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                            >
                              <div>
                                <p className="font-bold">{company.name}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {company.industry} • {company.location}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={() => handleCompanyAction(company._id, "approve")}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <FaCheck /> Approve
                                </button>
                                <button
                                  onClick={() => handleCompanyAction(company._id, "reject")}
                                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                                >
                                  <FaTimes /> Reject
                                </button>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* COMPANIES TAB */}
              {activeTab === "companies" && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2">
                    {[
                      { id: "all", label: "All" },
                      { id: "pending", label: "Pending" },
                      { id: "approved", label: "Verified" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        onClick={() => setCompanyFilter(f.id)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold cursor-pointer transition ${
                          companyFilter === f.id
                            ? "bg-blue-600 text-white"
                            : "bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>

                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                        <tr>
                          <th className="p-4">Company</th>
                          <th className="p-4">Industry</th>
                          <th className="p-4">Location</th>
                          <th className="p-4">Owner</th>
                          <th className="p-4">Status</th>
                          <th className="p-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                        {filteredCompanies.length === 0 ? (
                          <tr>
                            <td colSpan="6" className="p-8 text-center text-slate-500">
                              No companies found.
                            </td>
                          </tr>
                        ) : (
                          filteredCompanies.map((c) => (
                            <tr key={c._id}>
                              <td className="p-4 font-bold">{c.name}</td>
                              <td className="p-4">{c.industry}</td>
                              <td className="p-4">{c.location}</td>
                              <td className="p-4 text-xs text-slate-500">
                                {c.owner?.name || "—"}
                              </td>
                              <td className="p-4">
                                <span
                                  className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                    c.isVerified
                                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                      : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                  }`}
                                >
                                  {c.isVerified ? "Verified" : "Pending"}
                                </span>
                              </td>
                              <td className="p-4 text-right space-x-2 whitespace-nowrap">
                                <button
                                  onClick={() => handleCompanyAction(c._id, "approve")}
                                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => handleCompanyAction(c._id, "reject")}
                                  className="px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-bold cursor-pointer"
                                >
                                  Reject
                                </button>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* USERS TAB */}
              {activeTab === "users" && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-4">Name</th>
                        <th className="p-4">Email / Phone</th>
                        <th className="p-4">Role</th>
                        <th className="p-4">Type</th>
                        <th className="p-4">Verified</th>
                        <th className="p-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {users.map((u) => (
                        <tr key={u._id}>
                          <td className="p-4 font-bold">{u.name}</td>
                          <td className="p-4 text-xs">{u.email || u.phone || "—"}</td>
                          <td className="p-4">
                            <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
                              {u.role}
                            </span>
                          </td>
                          <td className="p-4 text-xs">{u.userType || "—"}</td>
                          <td className="p-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                                u.isVerified
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300"
                                  : "bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                              }`}
                            >
                              {u.isVerified ? "Yes" : "No"}
                            </span>
                          </td>
                          <td className="p-4 text-right">
                            <button
                              onClick={() => handleToggleUserVerify(u._id)}
                              className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer"
                            >
                              {u.isVerified ? "Unverify" : "Verify"}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* HELP REQUESTS TAB */}
              {activeTab === "requests" && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800 text-xs uppercase text-slate-500">
                      <tr>
                        <th className="p-4">Applicant</th>
                        <th className="p-4">Contact</th>
                        <th className="p-4">Location</th>
                        <th className="p-4">Description</th>
                        <th className="p-4">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                      {supportRequests.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="p-8 text-center text-slate-500">
                            No support requests yet.
                          </td>
                        </tr>
                      ) : (
                        supportRequests.map((req) => (
                          <tr key={req._id}>
                            <td className="p-4 font-bold">
                              {req.name} <span className="text-xs text-slate-400">({req.age}y)</span>
                            </td>
                            <td className="p-4 text-xs">{req.contactNumber}</td>
                            <td className="p-4 text-xs">{req.location}</td>
                            <td className="p-4 text-xs max-w-xs truncate">{req.description}</td>
                            <td className="p-4">
                              <select
                                value={req.status}
                                onChange={(e) => handleRequestStatus(req._id, e.target.value)}
                                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 text-xs font-bold"
                              >
                                {REQUEST_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              )}

              {/* CATEGORIES & NGOs TAB */}
              {activeTab === "support" && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Categories */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                    <h2 className="font-bold text-lg">Support Categories</h2>
                    <form onSubmit={handleCreateCategory} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Category Name"
                        value={newCategory.name}
                        onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Short Description"
                        value={newCategory.description}
                        onChange={(e) =>
                          setNewCategory({ ...newCategory, description: e.target.value })
                        }
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                      />
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <FaPlus /> Add Category
                      </button>
                    </form>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {categories.map((cat) => (
                        <div
                          key={cat._id}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                        >
                          <div>
                            <p className="font-bold text-sm">{cat.name}</p>
                            <p className="text-xs text-slate-500">{cat.description}</p>
                          </div>
                          <button
                            onClick={() => handleDeleteCategory(cat._id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg cursor-pointer"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Organizations / NGOs */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-5">
                    <h2 className="font-bold text-lg">Partner Organizations (NGOs)</h2>
                    <form onSubmit={handleCreateOrg} className="space-y-3">
                      <input
                        type="text"
                        placeholder="Organization Name"
                        value={newOrg.name}
                        onChange={(e) => setNewOrg({ ...newOrg, name: e.target.value })}
                        className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                        required
                      />
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Location"
                          value={newOrg.location}
                          onChange={(e) => setNewOrg({ ...newOrg, location: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Contact Phone"
                          value={newOrg.contactPhone}
                          onChange={(e) => setNewOrg({ ...newOrg, contactPhone: e.target.value })}
                          className="w-full px-3 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm"
                        />
                      </div>
                      <button
                        type="submit"
                        className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
                      >
                        <FaPlus /> Add Organization
                      </button>
                    </form>
                    <div className="space-y-2 max-h-72 overflow-y-auto">
                      {organizations.map((org) => (
                        <div
                          key={org._id}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60"
                        >
                          <div>
                            <p className="font-bold text-sm">{org.name}</p>
                            <p className="text-xs text-slate-500">
                              {org.location} {org.contactPhone ? `• ${org.contactPhone}` : ""}
                            </p>
                          </div>
                          <button
                            onClick={() => handleDeleteOrg(org._id)}
                            className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg cursor-pointer"
                          >
                            <FaTrash />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
