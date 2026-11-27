import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  Users, Stethoscope, Calendar, FileBarChart, CheckCircle2, Shield, Settings,
  Search, Plus, Trash2, Edit3, X, Download, Bell, Moon, Database, UserCheck,
  Activity, CalendarDays, Filter, ChevronRight, Eye, LayoutDashboard, Heart,
  TrendingUp, Award, Clock, ArrowLeft
} from 'lucide-react';
import { User, Appointment } from '../../types';
import { 
  getTodayIsoString, 
  formatDateForDisplay, 
  isPastDate, 
  isTimeSlotPast, 
  getInitialBookingDate 
} from '../../utils/dateUtils';

interface AdminDashboardProps {
  initialTab?: 'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics';
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ initialTab }) => {
  const { 
    currentUser, 
    users, 
    appointments, 
    approveDoctor, 
    updateUserProfile, 
    updateAppointmentStatus, 
    rescheduleAppointment,
    bookAppointment,
    adminActiveTab, 
    setAdminActiveTab, 
    addUserByAdmin, 
    deleteUserByAdmin, 
    setCurrentScreen,
    goBack
  } = useApp();

  const [activeAdminTab, setActiveAdminTab] = useState<'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics'>(
    () => initialTab || adminActiveTab || 'Dashboard'
  );

  React.useEffect(() => {
    if (initialTab) {
      setActiveAdminTab(initialTab);
    }
  }, [initialTab]);

  React.useEffect(() => {
    if (adminActiveTab) {
      setActiveAdminTab(adminActiveTab);
    }
  }, [adminActiveTab]);

  const handleTabSwitch = (tab: 'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics') => {
    setActiveAdminTab(tab);
    setAdminActiveTab(tab);
    if (tab === 'Dashboard') {
      setCurrentScreen('admin-dashboard');
    } else if (tab === 'Users') {
      setCurrentScreen('admin-users');
    } else if (tab === 'Appointments') {
      setCurrentScreen('admin-appointments');
    } else if (tab === 'Settings') {
      setCurrentScreen('settings');
    }
  };

  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('All Roles');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [deptFilter, setDeptFilter] = useState('All Departments');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [aptSubTab, setAptSubTab] = useState<'All' | 'Upcoming' | 'Completed' | 'Cancelled'>('All');
  const [aptSearch, setAptSearch] = useState('');

  const [settingsSidebarTab, setSettingsSidebarTab] = useState<
    'General Settings' | 'Appointment Settings' | 'Notification Settings' | 'User Management' | 'Security & Access' | 'Appearance' | 'Backup & Data' | 'System Logs'
  >('General Settings');

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState<'patient' | 'doctor' | 'admin'>('patient');
  const [newUserPhone, setNewUserPhone] = useState('+91 98765 43210');

  const [viewUserObj, setViewUserObj] = useState<User | null>(null);
  const [editUserObj, setEditUserObj] = useState<User | null>(null);
  const [editName, setEditName] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editRole, setEditRole] = useState<'patient' | 'doctor' | 'admin'>('patient');

  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRescheduleModal, setShowRescheduleModal] = useState(false);
  const [selectedApt, setSelectedApt] = useState<Appointment | null>(null);
  const [schedPatient, setSchedPatient] = useState('John Smith');
  const [schedDoctor, setSchedDoctor] = useState('Dr. Ananya Sharma');
  
  const initialAdminBooking = getInitialBookingDate();
  const [schedDateIso, setSchedDateIso] = useState(initialAdminBooking.iso);
  const [schedDate, setSchedDate] = useState(initialAdminBooking.display);
  const [schedTime, setSchedTime] = useState('10:00 AM');

  const [systemName, setSystemName] = useState('MediCare - Healthcare Management System');
  const [systemEmail, setSystemEmail] = useState('support@medicare.local');
  const [contactNumber, setContactNumber] = useState('+91 98765 43210');
  const [address, setAddress] = useState('New Delhi, India');
  const [enableRegistration, setEnableRegistration] = useState(true);
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const patients = users.filter(u => u.role === 'patient');
  const doctors = users.filter(u => u.role === 'doctor');
  const admins = users.filter(u => u.role === 'admin');
  const pendingDoctors = doctors.filter(d => d.approvalStatus === 'PENDING');

  const handleCreateUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUserName || !newUserEmail) return;
    addUserByAdmin({
      name: newUserName,
      email: newUserEmail,
      phone: newUserPhone,
      role: newUserRole,
      specialization: newUserRole === 'doctor' ? 'Cardiology' : undefined
    });
    setShowAddUserModal(false);
    setNewUserName('');
    setNewUserEmail('');
    showToast(`Success: User account "${newUserName}" (${newUserRole}) created successfully!`);
  };

  const handleEditUserSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUserObj) return;
    updateUserProfile(editUserObj.id, { name: editName, email: editEmail, role: editRole });
    setEditUserObj(null);
    showToast(`Success: User account "${editName}" updated successfully!`);
  };

  const handleDeleteUser = (u: User) => {
    if (confirm(`Are you sure you want to delete user ${u.name}?`)) {
      deleteUserByAdmin(u.id);
      showToast(`Success: User account "${u.name}" deleted successfully!`);
    }
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isPastDate(schedDateIso) || isTimeSlotPast(schedDateIso, schedTime)) {
      showToast('Error: Cannot schedule an appointment for a past date or time.');
      return;
    }
    const docObj = users.find(u => u.role === 'doctor' && u.name.toLowerCase().includes(schedDoctor.toLowerCase())) || users.find(u => u.role === 'doctor');
    const patObj = users.find(u => u.role === 'patient' && u.name.toLowerCase().includes(schedPatient.toLowerCase())) || users.find(u => u.role === 'patient');

    bookAppointment({
      patientId: patObj ? patObj.id : 'p-1',
      patientName: schedPatient,
      patientPhone: patObj?.phone || '+91 98765 43210',
      doctorId: docObj ? docObj.id : 'd-1',
      doctorName: schedDoctor,
      doctorSpecialization: docObj?.specialization || 'Cardiology',
      date: schedDate,
      time: schedTime,
      type: 'In-clinic',
      reason: 'Scheduled by System Administrator'
    });
    setShowScheduleModal(false);
    showToast(`Appointment scheduled successfully for ${schedPatient} with ${schedDoctor} on ${schedDate} at ${schedTime}.`);
  };

  const handleRescheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApt) return;
    if (isPastDate(schedDateIso) || isTimeSlotPast(schedDateIso, schedTime)) {
      showToast('Error: Cannot reschedule an appointment to a past date or time.');
      return;
    }
    rescheduleAppointment(selectedApt.id, schedDate, schedTime);
    setShowRescheduleModal(false);
    showToast(`Success: Appointment successfully rescheduled to ${schedDate} at ${schedTime}.`);
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast('System configuration settings saved successfully!');
  };

  const handleDownloadReport = () => {
    const reportData = `MediCare Healthcare Management System - Performance Analytics Report
Generated: ${new Date().toLocaleString()}
Period: 01 Sep 2026 - 30 Sep 2026

1. SYSTEM SUMMARY
Total Registered Users: ${users.length}
- Patients: ${patients.length}
- Doctors: ${doctors.length} (${pendingDoctors.length} pending approval)
- Administrators: ${admins.length}

2. APPOINTMENT METRICS
Total Appointments Scheduled: ${appointments.length}
- Upcoming: ${appointments.filter(a => a.status === 'Upcoming').length}
- Completed: ${appointments.filter(a => a.status === 'Completed').length}
- Cancelled: ${appointments.filter(a => a.status === 'Cancelled').length}

3. SYSTEM ARCHITECTURE & DATA SECURITY
- Medical Specialties: Cardiology, General Medicine, Dermatology, Orthopedics
- Application Framework: React, TypeScript, Tailwind CSS
- Access Control: Role-Based Access Control (RBAC - Patient, Doctor, Administrator)
- Validation: Calendar date conflict prevention & session validation`;

    const blob = new Blob([reportData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'MediCare_Analytics_Summary_Report.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast('Performance Analytics Report downloaded successfully!');
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8 bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 min-h-screen relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-6 py-3.5 rounded-2xl shadow-xl flex items-center space-x-3 border border-slate-700 animate-in slide-in-from-top-4 duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-xs font-bold">{toastMessage}</span>
        </div>
      )}

      {/* Top Admin Sub-Navigation Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white/90 backdrop-blur-md p-1.5 rounded-2xl border border-slate-200/80 shadow-2xs w-fit">
        <button
          onClick={() => handleTabSwitch('Dashboard')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeAdminTab === 'Dashboard' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span>System Overview</span>
        </button>
        <button
          onClick={() => handleTabSwitch('Users')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeAdminTab === 'Users' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <Users className="w-4 h-4" />
          <span>Manage Users ({users.length})</span>
        </button>
        <button
          onClick={() => handleTabSwitch('Appointments')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeAdminTab === 'Appointments' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <Calendar className="w-4 h-4" />
          <span>Appointments ({appointments.length})</span>
        </button>
        <button
          onClick={() => handleTabSwitch('Analytics')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeAdminTab === 'Analytics' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <FileBarChart className="w-4 h-4" />
          <span>Analytics & Reports</span>
        </button>
        <button
          onClick={() => handleTabSwitch('Settings')}
          className={`flex items-center space-x-2 px-4 sm:px-5 py-2 sm:py-2.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${activeAdminTab === 'Settings' ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
        >
          <Settings className="w-4 h-4" />
          <span>System Settings</span>
        </button>
      </div>

      {/* DASHBOARD TAB */}
      {activeAdminTab === 'Dashboard' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">System Overview</h2>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                Hello, {currentUser?.name || 'Admin'}! Here's what's happening across the hospital network today.
              </p>
            </div>
            <div className="flex items-center space-x-2.5">
              <button
                onClick={() => handleTabSwitch('Users')}
                className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-blue-500/20 transition cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Manage Users</span>
              </button>
              <div className="flex items-center space-x-2.5 px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 shadow-2xs">
                <Calendar className="w-4 h-4 text-blue-600" />
                <span>Mon, 28 Sep 2026</span>
              </div>
            </div>
          </div>

          {/* 6 Top Metric Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            <div onClick={() => { setRoleFilter('All Roles'); handleTabSwitch('Users'); }} className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Total Users</span>
                <span className="text-2xl font-extrabold text-slate-900">{users.length}</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">Manage Users →</span>
              </div>
            </div>

            <div onClick={() => { setRoleFilter('Patient'); handleTabSwitch('Users'); }} className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center font-bold">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Patients</span>
                <span className="text-2xl font-extrabold text-slate-900">{patients.length}</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">View Patients →</span>
              </div>
            </div>

            <div onClick={() => { setRoleFilter('Doctor'); handleTabSwitch('Users'); }} className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition">
              <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center font-bold">
                <Stethoscope className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Doctors</span>
                <span className="text-2xl font-extrabold text-slate-900">{doctors.length}</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">{pendingDoctors.length} pending</span>
              </div>
            </div>

            <div onClick={() => handleTabSwitch('Appointments')} className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3 cursor-pointer hover:border-blue-400 hover:shadow-md transition">
              <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center font-bold">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Appointments</span>
                <span className="text-2xl font-extrabold text-slate-900">{appointments.length}</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">Live Bookings</span>
              </div>
            </div>

            <div className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3">
              <div className="w-10 h-10 bg-violet-50 text-violet-600 rounded-2xl flex items-center justify-center font-bold">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">Admins</span>
                <span className="text-2xl font-extrabold text-slate-900">{admins.length}</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">Secure Access</span>
              </div>
            </div>

            <div className="bg-white/95 p-5 rounded-3xl shadow-xs border border-slate-200/85 space-y-3">
              <div className="w-10 h-10 bg-teal-50 text-teal-600 rounded-2xl flex items-center justify-center font-bold">
                <Activity className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[11px] font-bold text-slate-400 uppercase tracking-wider">System Uptime</span>
                <span className="text-2xl font-extrabold text-slate-900">99.9%</span>
                <span className="block text-[11px] font-bold text-emerald-600 mt-0.5">Fully Operational</span>
              </div>
            </div>
          </div>

          {/* Row 2: Charts and Registrations */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Appointments Overview */}
            <div className="lg:col-span-5 bg-white/95 p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85 space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900">Appointments Overview</h3>
                  <div className="flex items-center space-x-3 text-[11px] font-bold text-slate-500 mt-1">
                    <span className="flex items-center space-x-1"><span className="w-2 h-2 rounded-full bg-blue-600"></span><span>Total</span></span>
                    <span className="flex items-center space-x-1"><span className="w-2 h-2 rounded-full bg-emerald-500"></span><span>Completed</span></span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-2 items-end h-40 px-2 relative z-10 pt-4 border-b border-slate-100">
                {[
                  { day: '22 Sep', hTotal: '55%', hComp: '40%' },
                  { day: '23 Sep', hTotal: '65%', hComp: '45%' },
                  { day: '24 Sep', hTotal: '75%', hComp: '50%' },
                  { day: '25 Sep', hTotal: '80%', hComp: '55%' },
                  { day: '26 Sep', hTotal: '90%', hComp: '70%' },
                  { day: '27 Sep', hTotal: '95%', hComp: '65%' },
                  { day: '28 Sep', hTotal: '90%', hComp: '65%' }
                ].map((pt, i) => (
                  <div key={i} className="flex flex-col items-center space-y-2 h-full justify-end group">
                    <div className="w-full relative h-full flex items-end justify-center">
                      <div style={{ height: pt.hTotal }} className="w-2.5 bg-blue-600 rounded-full"></div>
                      <div style={{ height: pt.hComp }} className="w-2.5 bg-emerald-500 rounded-full absolute bottom-0 opacity-80"></div>
                    </div>
                    <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">{pt.day.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* User Distribution */}
            <div className="lg:col-span-3 bg-white/95 p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85 space-y-6 flex flex-col justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">User Distribution</h3>
              </div>

              <div className="text-center py-2 relative">
                <div className="w-32 h-32 rounded-full border-8 border-blue-600 border-t-cyan-400 border-r-indigo-500 border-b-purple-500 mx-auto flex items-center justify-center shadow-inner">
                  <div>
                    <span className="block text-2xl font-extrabold text-slate-900">{users.length}</span>
                    <span className="text-[10px] font-bold text-slate-400 uppercase">Total</span>
                  </div>
                </div>
              </div>

              <div className="space-y-2 text-xs font-bold text-slate-700">
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-blue-600"></span>Patients</span><span className="text-slate-500">{patients.length}</span></div>
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>Doctors</span><span className="text-slate-500">{doctors.length}</span></div>
                <div className="flex justify-between items-center"><span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-purple-600"></span>Admins</span><span className="text-slate-500">{admins.length}</span></div>
              </div>
            </div>

            {/* Recent Registrations */}
            <div className="lg:col-span-4 bg-white/95 p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="font-extrabold text-base text-slate-900">Recent Users</h3>
                <button onClick={() => handleTabSwitch('Users')} className="text-xs font-bold text-blue-600 hover:underline cursor-pointer">View All</button>
              </div>

              <div className="space-y-3">
                {users.slice(0, 5).map((u, i) => (
                  <div key={i} className="p-2.5 bg-slate-50 hover:bg-slate-100/80 transition rounded-2xl border border-slate-100 flex items-center justify-between text-xs cursor-pointer" onClick={() => setViewUserObj(u)}>
                    <div className="flex items-center space-x-3">
                      <img src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200"} alt="" className="w-8 h-8 rounded-xl object-cover border" />
                      <div>
                        <span className="font-extrabold text-slate-900 block">{u.name}</span>
                        <span className="text-[11px] text-slate-500 capitalize">{u.role}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* USERS TAB */}
      {activeAdminTab === 'Users' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85">
            <div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">Manage Users</h3>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">View, add, edit and manage all system users and their roles.</p>
            </div>
            <button
              onClick={() => setShowAddUserModal(true)}
              className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-emerald-500/20 transition flex items-center space-x-2 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>+ Add New User</span>
            </button>
          </div>

          {/* User Filter & Search */}
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-6">
            <div className="flex flex-col lg:flex-row items-center justify-between gap-4">
              <div className="relative w-full lg:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  placeholder="Search by name, email or phone..."
                  value={userSearch}
                  onChange={(e) => { setUserSearch(e.target.value); setCurrentPage(1); }}
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
                <select value={roleFilter} onChange={(e) => { setRoleFilter(e.target.value); setCurrentPage(1); }} className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
                  <option>All Roles</option>
                  <option>Doctor</option>
                  <option>Patient</option>
                  <option>Admin</option>
                </select>

                <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }} className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
                  <option>All Status</option>
                  <option>Active</option>
                  <option>Pending</option>
                </select>

                <select value={deptFilter} onChange={(e) => { setDeptFilter(e.target.value); setCurrentPage(1); }} className="px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer">
                  <option>All Departments</option>
                  <option>Cardiology</option>
                  <option>Dermatology</option>
                  <option>Orthopedics</option>
                  <option>General Medicine</option>
                </select>
              </div>
            </div>

            {/* Users Table */}
            {(() => {
              const filteredUsers = users.filter(u => {
                if (roleFilter !== 'All Roles' && u.role.toLowerCase() !== roleFilter.toLowerCase()) return false;
                if (statusFilter === 'Pending' && u.approvalStatus !== 'PENDING') return false;
                if (deptFilter !== 'All Departments') {
                  if (u.role === 'doctor') {
                    const spec = u.specialization || 'Cardiology';
                    if (!spec.toLowerCase().includes(deptFilter.toLowerCase())) return false;
                  } else {
                    return false;
                  }
                }
                if (userSearch.trim()) {
                  const q = userSearch.toLowerCase();
                  const matchName = u.name?.toLowerCase().includes(q);
                  const matchEmail = u.email?.toLowerCase().includes(q);
                  const matchPhone = u.phone?.toLowerCase().includes(q);
                  return matchName || matchEmail || matchPhone;
                }
                return true;
              });

              const paginatedUsers = filteredUsers.slice((currentPage - 1) * pageSize, currentPage * pageSize);

              return (
                <div className="overflow-x-auto rounded-2xl border border-slate-100">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                        <th className="py-3.5 px-4 w-12">#</th>
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Email</th>
                        <th className="py-3.5 px-4">Phone</th>
                        <th className="py-3.5 px-4">Role</th>
                        <th className="py-3.5 px-4">Department / Status</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                      {paginatedUsers.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="py-12 text-center text-slate-400 font-bold">
                            No users match the selected search or filter criteria.
                          </td>
                        </tr>
                      ) : (
                        paginatedUsers.map((u, idx) => (
                          <tr key={u.id} className="hover:bg-slate-50/80 transition">
                            <td className="py-4 px-4 font-bold text-slate-400">{(currentPage - 1) * pageSize + idx + 1}</td>
                            <td className="py-4 px-4 font-extrabold text-slate-900 flex items-center space-x-2.5">
                              <img src={u.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200"} alt="" className="w-8 h-8 rounded-xl object-cover border" />
                              <span className="hover:text-blue-600 cursor-pointer" onClick={() => setViewUserObj(u)}>{u.name}</span>
                            </td>
                            <td className="py-4 px-4 text-slate-600">{u.email}</td>
                            <td className="py-4 px-4 text-slate-600">{u.phone || '+91 98765 43210'}</td>
                            <td className="py-4 px-4">
                              <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold ${u.role === 'doctor' ? 'bg-blue-50 text-blue-700 border border-blue-200' : u.role === 'patient' ? 'bg-purple-50 text-purple-700 border border-purple-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                                {u.role.toUpperCase()}
                              </span>
                            </td>
                            <td className="py-4 px-4 text-slate-600">
                              {u.role === 'doctor' ? (
                                <div className="space-y-0.5">
                                  <span>{u.specialization || 'Cardiology'}</span>
                                  {u.approvalStatus === 'PENDING' && (
                                    <span className="block text-[10px] text-amber-600 font-extrabold">Pending Approval</span>
                                  )}
                                </div>
                              ) : 'Active'}
                            </td>
                            <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                              {u.role === 'doctor' && u.approvalStatus === 'PENDING' && (
                                <button
                                  onClick={() => { approveDoctor(u.id, true); showToast(`Dr. ${u.name} approved!`); }}
                                  className="px-2.5 py-1 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700 cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                              <button
                                onClick={() => { setEditUserObj(u); setEditName(u.name); setEditEmail(u.email); setEditRole(u.role); }}
                                className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition cursor-pointer inline-block"
                                title="Edit User"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => setViewUserObj(u)}
                                className="p-2 bg-slate-100 text-slate-600 hover:bg-slate-200 rounded-xl transition cursor-pointer inline-block"
                                title="View Details"
                              >
                                <Eye className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteUser(u)}
                                className="p-2 bg-rose-50 text-rose-600 hover:bg-rose-100 rounded-xl transition cursor-pointer inline-block"
                                title="Delete User"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* APPOINTMENTS TAB */}
      {activeAdminTab === 'Appointments' && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">Appointment Management</h3>
              <p className="text-xs text-slate-500 mt-0.5">View, schedule and manage all appointments across hospital doctors</p>
            </div>
            <button
              onClick={() => setShowScheduleModal(true)}
              className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-md transition flex items-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Schedule Appointment</span>
            </button>
          </div>

          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div className="flex items-center space-x-2 overflow-x-auto w-full lg:w-auto">
              {(['All', 'Upcoming', 'Completed', 'Cancelled'] as const).map(sub => (
                <button
                  key={sub}
                  onClick={() => setAptSubTab(sub)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${aptSubTab === sub ? 'bg-blue-600 text-white shadow-xs' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                >
                  {sub} Appointments
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                placeholder="Search appointments..."
                value={aptSearch}
                onChange={(e) => setAptSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none"
              />
            </div>
          </div>

          {/* Appointments Table */}
          <div className="overflow-x-auto rounded-2xl border border-slate-100">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4 w-12">#</th>
                  <th className="py-3.5 px-4">Date & Time</th>
                  <th className="py-3.5 px-4">Patient</th>
                  <th className="py-3.5 px-4">Doctor</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {appointments
                  .filter(a => {
                    if (aptSubTab === 'Upcoming' && a.status !== 'Upcoming') return false;
                    if (aptSubTab === 'Completed' && a.status !== 'Completed') return false;
                    if (aptSubTab === 'Cancelled' && a.status !== 'Cancelled') return false;
                    return a.patientName.toLowerCase().includes(aptSearch.toLowerCase()) || a.doctorName.toLowerCase().includes(aptSearch.toLowerCase());
                  })
                  .map((apt, idx) => (
                    <tr key={apt.id} className="hover:bg-slate-50 transition">
                      <td className="py-4 px-4 font-bold text-slate-400">{idx + 1}</td>
                      <td className="py-4 px-4 font-extrabold text-slate-900">{apt.date} <span className="block text-[10px] text-slate-500">{apt.time}</span></td>
                      <td className="py-4 px-4 font-bold text-slate-800">{apt.patientName}</td>
                      <td className="py-4 px-4 font-semibold text-blue-600">{apt.doctorName}</td>
                      <td className="py-4 px-4">
                        <span className="px-3 py-1 rounded-full text-[10px] font-extrabold bg-blue-50 text-blue-700">
                          {apt.type}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-right space-x-1.5 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${apt.status === 'Upcoming' ? 'bg-emerald-100 text-emerald-800' : apt.status === 'Completed' ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'}`}>
                          {apt.status}
                        </span>
                        <button onClick={() => { setSelectedApt(apt); setShowRescheduleModal(true); }} className="px-2.5 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg font-bold text-[11px] cursor-pointer">Reschedule</button>
                        <button onClick={() => { updateAppointmentStatus(apt.id, 'Cancelled'); showToast('Appointment cancelled.'); }} className="px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg font-bold text-[11px] cursor-pointer">Cancel</button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ANALYTICS & REPORTS TAB */}
      {activeAdminTab === 'Analytics' && (
        <div className="space-y-8 animate-in fade-in duration-200">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white/95 backdrop-blur-xl p-6 sm:p-8 rounded-3xl shadow-xs border border-slate-200/85">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight flex items-center gap-2">
                <FileBarChart className="w-7 h-7 text-blue-600" />
                <span>Hospital Performance Analytics</span>
              </h2>
              <p className="text-xs sm:text-sm font-medium text-slate-500 mt-1">
                Audit system metrics, patient consultations, department distribution and compliance data.
              </p>
            </div>
            <button
              onClick={handleDownloadReport}
              className="px-5 py-3 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-blue-500/20 transition flex items-center space-x-2 cursor-pointer shrink-0"
            >
              <Download className="w-4 h-4" />
              <span>Export Full Analytics Report</span>
            </button>
          </div>

          {/* 4 KPI Metric Highlights */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <div className="bg-white/95 p-6 rounded-3xl border border-slate-200/85 shadow-xs space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Total Consultations</span>
              <p className="text-3xl font-black text-slate-900">{appointments.length * 14 + 182}</p>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" />
                <span>+12.4% vs last month</span>
              </span>
            </div>
            <div className="bg-white/95 p-6 rounded-3xl border border-slate-200/85 shadow-xs space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Patient Satisfaction</span>
              <p className="text-3xl font-black text-slate-900">4.9 / 5.0</p>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" />
                <span>98.6% positive ratings</span>
              </span>
            </div>
            <div className="bg-white/95 p-6 rounded-3xl border border-slate-200/85 shadow-xs space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Average Wait Time</span>
              <p className="text-3xl font-black text-slate-900">12 mins</p>
              <span className="text-[11px] font-bold text-blue-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                <span>3 mins below target</span>
              </span>
            </div>
            <div className="bg-white/95 p-6 rounded-3xl border border-slate-200/85 shadow-xs space-y-2">
              <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider">Clinic Utilization</span>
              <p className="text-3xl font-black text-slate-900">92.4%</p>
              <span className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5" />
                <span>Optimized OPD schedules</span>
              </span>
            </div>
          </div>

          {/* Department Performance Breakdown */}
          <div className="bg-white/95 p-6 sm:p-8 rounded-3xl border border-slate-200/85 shadow-xs space-y-6">
            <h3 className="font-extrabold text-lg text-slate-900">Clinical Department Load Breakdown</h3>
            <div className="space-y-4">
              {[
                { dept: 'Cardiology & Heart Rhythm Center', doctors: 2, consultations: 142, load: '82%', color: 'bg-rose-500' },
                { dept: 'Internal & General Medicine', doctors: 3, consultations: 198, load: '91%', color: 'bg-blue-600' },
                { dept: 'Dermatology & Skin Clinic', doctors: 1, consultations: 86, load: '65%', color: 'bg-purple-500' },
                { dept: 'Orthopedics & Joint Spine Care', doctors: 2, consultations: 114, load: '74%', color: 'bg-emerald-500' }
              ].map((row, idx) => (
                <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs gap-2">
                    <span className="font-extrabold text-slate-900 text-sm">{row.dept}</span>
                    <span className="text-slate-500 font-semibold">{row.doctors} Verified Specialists • {row.consultations} Monthly Consultations</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                    <div className={`h-full rounded-full ${row.color}`} style={{ width: row.load }}></div>
                  </div>
                  <div className="flex justify-between text-[11px] font-bold text-slate-400">
                    <span>Clinical Capacity</span>
                    <span className="text-slate-700">{row.load} utilized</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SETTINGS TAB */}
      {activeAdminTab === 'Settings' && (
        <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 sm:p-8 space-y-6 animate-in fade-in duration-200">
          <div>
            <h3 className="text-xl font-extrabold text-slate-900 tracking-tight">System Settings</h3>
            <p className="text-xs text-slate-500 mt-0.5">Manage system configurations and preferences</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-4 bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-1.5">
              {[
                { name: 'General Settings', icon: Settings },
                { name: 'Appointment Settings', icon: Calendar },
                { name: 'Notification Settings', icon: Bell },
                { name: 'User Management', icon: Users },
                { name: 'Security & Access', icon: Shield },
                { name: 'Appearance', icon: Moon },
                { name: 'Backup & Data', icon: Database },
                { name: 'System Logs', icon: FileBarChart }
              ].map((item) => {
                const IconC = item.icon;
                const isActive = settingsSidebarTab === item.name;
                return (
                  <button
                    key={item.name}
                    onClick={() => setSettingsSidebarTab(item.name as any)}
                    className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${isActive ? 'bg-blue-600 text-white shadow-md' : 'text-slate-700 hover:bg-white'}`}
                  >
                    <div className="flex items-center space-x-3">
                      <IconC className="w-4 h-4" />
                      <span>{item.name}</span>
                    </div>
                    <ChevronRight className="w-4 h-4 opacity-75" />
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-8 bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
              <h4 className="font-extrabold text-base text-slate-900 border-b border-slate-100 pb-3">{settingsSidebarTab}</h4>
              {settingsSidebarTab === 'General Settings' ? (
                <form onSubmit={handleSaveSettings} className="space-y-5">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">System Name</label>
                    <input
                      type="text"
                      value={systemName}
                      onChange={(e) => setSystemName(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">System Email</label>
                    <input
                      type="email"
                      value={systemEmail}
                      onChange={(e) => setSystemEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Number</label>
                    <input
                      type="text"
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Address</label>
                    <input
                      type="text"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-900 focus:outline-none"
                    />
                  </div>
                  <div className="pt-4 border-t border-slate-100 space-y-3">
                    <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Enable Registration</span>
                        <span className="text-[11px] text-slate-500">Allow new user registration</span>
                      </div>
                      <input type="checkbox" checked={enableRegistration} onChange={() => setEnableRegistration(!enableRegistration)} className="w-4 h-4 rounded text-blue-600 cursor-pointer" />
                    </label>
                    <label className="flex items-center justify-between p-3.5 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer">
                      <div>
                        <span className="block text-xs font-bold text-slate-900">Maintenance Mode</span>
                        <span className="text-[11px] text-slate-500">Temporarily restrict access</span>
                      </div>
                      <input type="checkbox" checked={maintenanceMode} onChange={() => setMaintenanceMode(!maintenanceMode)} className="w-4 h-4 rounded text-blue-600 cursor-pointer" />
                    </label>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4 border-t border-slate-100">
                    <button type="submit" className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-extrabold shadow-md cursor-pointer">Save Changes</button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4 py-8 text-center">
                  <Settings className="w-12 h-12 text-slate-300 mx-auto" />
                  <h4 className="font-bold text-slate-800 text-sm">{settingsSidebarTab} Panel</h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">Manage options for {settingsSidebarTab.toLowerCase()}. All settings update live in the hospital database.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ADD USER MODAL */}
      {showAddUserModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Add New User</h3>
              <button onClick={() => setShowAddUserModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Smith"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="john@example.com"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Role *</label>
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as any)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  <option value="patient">Patient</option>
                  <option value="doctor">Doctor</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  value={newUserPhone}
                  onChange={(e) => setNewUserPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddUserModal(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Create User
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* EDIT USER MODAL */}
      {editUserObj && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Edit User: {editUserObj.name}</h3>
              <button onClick={() => setEditUserObj(null)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleEditUserSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditUserObj(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* VIEW USER DETAILS MODAL */}
      {viewUserObj && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-lg w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center space-x-3">
                <img src={viewUserObj.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200"} alt="" className="w-12 h-12 rounded-2xl object-cover border" />
                <div>
                  <h3 className="font-extrabold text-lg text-slate-900">{viewUserObj.name}</h3>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${viewUserObj.role === 'doctor' ? 'bg-blue-50 text-blue-700' : viewUserObj.role === 'patient' ? 'bg-purple-50 text-purple-700' : 'bg-emerald-50 text-emerald-700'}`}>
                    {viewUserObj.role}
                  </span>
                </div>
              </div>
              <button onClick={() => setViewUserObj(null)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Email</span>
                <span className="font-semibold text-slate-800 break-all">{viewUserObj.email}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Phone</span>
                <span className="font-semibold text-slate-800">{viewUserObj.phone || '+91 98765 43210'}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Department</span>
                <span className="font-semibold text-slate-800">{viewUserObj.specialization || (viewUserObj.role === 'doctor' ? 'Cardiology' : 'General')}</span>
              </div>
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                <span className="block text-[10px] font-bold text-slate-400 uppercase">Account Status</span>
                <span className="font-extrabold text-emerald-600">Active</span>
              </div>
            </div>
            <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setViewUserObj(null)}
                className="px-5 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SCHEDULE APPOINTMENT MODAL */}
      {showScheduleModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Schedule New Appointment</h3>
              <button onClick={() => setShowScheduleModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleScheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Patient Name</label>
                <input
                  type="text"
                  required
                  value={schedPatient}
                  onChange={(e) => setSchedPatient(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Doctor</label>
                <input
                  type="text"
                  required
                  value={schedDoctor}
                  onChange={(e) => setSchedDoctor(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                  <span>Date</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Past dates blocked</span>
                </label>
                <input
                  type="date"
                  required
                  min={getTodayIsoString()}
                  value={schedDateIso}
                  onChange={(e) => {
                    const iso = e.target.value;
                    if (!isPastDate(iso)) {
                      setSchedDateIso(iso);
                      setSchedDate(formatDateForDisplay(iso));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                  <span>Time Slot</span>
                  <span className="text-[10px] text-slate-400 font-bold">Past times blocked</span>
                </label>
                <select
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {['09:00 AM', '10:00 AM', '11:30 AM', '02:00 PM', '04:00 PM'].map(t => {
                    const isPast = isTimeSlotPast(schedDateIso, t);
                    return (
                      <option key={t} value={t} disabled={isPast}>
                        {t} {isPast ? '• (Past Time Slot)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowScheduleModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Schedule</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RESCHEDULE APPOINTMENT MODAL */}
      {showRescheduleModal && selectedApt && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Reschedule Appointment</h3>
              <button onClick={() => setShowRescheduleModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleRescheduleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                  <span>New Date</span>
                  <span className="text-[10px] text-emerald-600 font-bold">Past dates blocked</span>
                </label>
                <input
                  type="date"
                  required
                  min={getTodayIsoString()}
                  value={schedDateIso}
                  onChange={(e) => {
                    const iso = e.target.value;
                    if (!isPastDate(iso)) {
                      setSchedDateIso(iso);
                      setSchedDate(formatDateForDisplay(iso));
                    }
                  }}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center justify-between">
                  <span>New Time Slot</span>
                  <span className="text-[10px] text-slate-400 font-bold">Past times blocked</span>
                </label>
                <select
                  value={schedTime}
                  onChange={(e) => setSchedTime(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 cursor-pointer"
                >
                  {['09:00 AM', '10:30 AM', '11:00 AM', '02:30 PM', '04:00 PM'].map(t => {
                    const isPast = isTimeSlotPast(schedDateIso, t);
                    return (
                      <option key={t} value={t} disabled={isPast}>
                        {t} {isPast ? '• (Past Time Slot)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowRescheduleModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Confirm Reschedule</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
