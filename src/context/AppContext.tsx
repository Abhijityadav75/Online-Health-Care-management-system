import React, { createContext, useContext, useState, useEffect } from 'react';
import { User, Appointment, MedicalRecord, NotificationItem, FeedbackItem, UserRole, DaySchedule, BlockedDate } from '../types';
import { INITIAL_USERS, INITIAL_APPOINTMENTS, INITIAL_MEDICAL_RECORDS, INITIAL_NOTIFICATIONS, INITIAL_FEEDBACK } from '../mockData';
import { syncAppointmentStatuses, isPastDateTime } from '../utils/dateUtils';

interface AppContextType {
  currentUser: User | null;
  users: User[];
  appointments: Appointment[];
  medicalRecords: MedicalRecord[];
  notifications: NotificationItem[];
  feedbackList: FeedbackItem[];
  currentScreen: string;
  mobileNavTab: string;
  selectedDoctorIdForBooking: string | null;
  setSelectedDoctorIdForBooking: (id: string | null) => void;
  startBookingWithDoctor: (doctorId: string) => void;
  selectedPatientForDetail: any | null;
  setSelectedPatientForDetail: (patient: any | null) => void;
  adminActiveTab: 'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics';
  setAdminActiveTab: (tab: 'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics') => void;
  login: (identifier: string, password: string, role: UserRole) => { success: boolean; message?: string };
  registerUser: (userData: Partial<User>) => boolean;
  logout: () => void;
  setCurrentScreen: (screen: string) => void;
  goBack: () => void;
  canGoBack: boolean;
  setMobileNavTab: (tab: string) => void;
  bookAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'status'>) => Appointment;
  updateAppointmentStatus: (id: string, status: 'Upcoming' | 'Completed' | 'Cancelled') => void;
  rescheduleAppointment: (id: string, date: string, time: string) => void;
  addMedicalRecord: (record: Omit<MedicalRecord, 'id'>) => void;
  updateUserProfile: (userId: string, updatedFields: Partial<User>) => void;
  changePassword: (currentPass: string, newPass: string, confirmPass: string) => { success: boolean; message: string };
  addUserByAdmin: (userData: Partial<User>) => User;
  deleteUserByAdmin: (userId: string) => void;
  approveDoctor: (doctorId: string, approve: boolean) => void;
  markNotificationRead: (notifId: string) => void;
  markAllNotificationsRead: () => void;
  addFeedback: (feedback: Omit<FeedbackItem, 'id' | 'createdAt'>) => void;
  viewScreenReferenceModal: boolean;
  setViewScreenReferenceModal: (show: boolean) => void;
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  weeklySchedule: DaySchedule[];
  setWeeklySchedule: React.Dispatch<React.SetStateAction<DaySchedule[]>>;
  blockedDates: BlockedDate[];
  setBlockedDates: React.Dispatch<React.SetStateAction<BlockedDate[]>>;
  slotDuration: string;
  setSlotDuration: React.Dispatch<React.SetStateAction<string>>;
  maxPatientsPerSlot: string;
  setMaxPatientsPerSlot: React.Dispatch<React.SetStateAction<string>>;
  bufferTime: string;
  setBufferTime: React.Dispatch<React.SetStateAction<string>>;
  doctorSearchQuery: string;
  setDoctorSearchQuery: (query: string) => void;
  doctorSpecialtyFilter: string;
  setDoctorSpecialtyFilter: (filter: string) => void;
}

export const SCREEN_PATH_MAP: Record<string, string> = {
  'landing': '/',
  'about': '/about',
  'services': '/services',
  'doctors': '/doctors',
  'contact': '/contact',
  'login': '/signin',
  'register': '/signup',
  'patient-dashboard': '/patient/dashboard',
  'patient-book': '/patient/book',
  'patient-appointments': '/patient/appointments',
  'patient-records': '/patient/records',
  'patient-profile': '/patient/profile',
  'doctor-dashboard': '/doctor/dashboard',
  'doctor-appointments': '/doctor/appointments',
  'doctor-calendar': '/doctor/calendar',
  'doctor-patients': '/doctor/patients',
  'patient-record-detail': '/doctor/patient-detail',
  'doctor-availability': '/doctor/availability',
  'admin-dashboard': '/admin/dashboard',
  'admin-users': '/admin/users',
  'admin-appointments': '/admin/appointments',
  'notifications': '/notifications',
  'settings': '/settings',
};

export const PATH_SCREEN_MAP: Record<string, string> = {
  '/': 'landing',
  '/about': 'about',
  '/services': 'services',
  '/doctors': 'doctors',
  '/contact': 'contact',
  '/signin': 'login',
  '/login': 'login',
  '/signup': 'register',
  '/register': 'register',
  '/patient/dashboard': 'patient-dashboard',
  '/patient/book': 'patient-book',
  '/patient/appointments': 'patient-appointments',
  '/patient/records': 'patient-records',
  '/patient/profile': 'patient-profile',
  '/doctor/dashboard': 'doctor-dashboard',
  '/doctor/appointments': 'doctor-appointments',
  '/doctor/calendar': 'doctor-calendar',
  '/doctor/patients': 'doctor-patients',
  '/doctor/patient-detail': 'patient-record-detail',
  '/doctor/availability': 'doctor-availability',
  '/admin/dashboard': 'admin-dashboard',
  '/admin/users': 'admin-users',
  '/admin/appointments': 'admin-appointments',
  '/notifications': 'notifications',
  '/settings': 'settings',
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('medicare_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('medicare_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('medicare_appointments');
    let raw: Appointment[] = saved ? JSON.parse(saved) : INITIAL_APPOINTMENTS;
    const existingIds = new Set(raw.map(a => a.id));
    for (const initApt of INITIAL_APPOINTMENTS) {
      if (!existingIds.has(initApt.id)) {
        raw.push(initApt);
        existingIds.add(initApt.id);
      }
    }
    const synced = syncAppointmentStatuses(raw);
    localStorage.setItem('medicare_appointments', JSON.stringify(synced));
    return synced;
  });

  const [medicalRecords, setMedicalRecords] = useState<MedicalRecord[]>(() => {
    const saved = localStorage.getItem('medicare_records');
    return saved ? JSON.parse(saved) : INITIAL_MEDICAL_RECORDS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('medicare_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>(() => {
    const saved = localStorage.getItem('medicare_feedback');
    return saved ? JSON.parse(saved) : INITIAL_FEEDBACK;
  });

  const [currentScreen, setCurrentScreenState] = useState<string>(() => {
    const path = window.location.pathname;
    const mapped = PATH_SCREEN_MAP[path];
    const savedUser = localStorage.getItem('medicare_current_user');
    const user = savedUser ? JSON.parse(savedUser) : null;
    if (user) {
      if (!mapped || mapped === 'login' || mapped === 'register' || mapped === 'landing') {
        return `${user.role}-dashboard`;
      }
      return mapped;
    }
    return mapped || 'landing';
  });

  const [screenHistory, setScreenHistory] = useState<string[]>([]);
  const [mobileNavTab, setMobileNavTab] = useState<string>('home');
  const [selectedDoctorIdForBooking, setSelectedDoctorIdForBooking] = useState<string | null>(null);
  const [selectedPatientForDetail, setSelectedPatientForDetail] = useState<any | null>(null);
  const [adminActiveTab, setAdminActiveTab] = useState<'Dashboard' | 'Users' | 'Appointments' | 'Settings' | 'Analytics'>('Dashboard');
  const [viewScreenReferenceModal, setViewScreenReferenceModal] = useState<boolean>(false);
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [doctorSearchQuery, setDoctorSearchQuery] = useState<string>('');
  const [doctorSpecialtyFilter, setDoctorSpecialtyFilter] = useState<string>('All');

  // Doctor Availability States
  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>(() => {
    const saved = localStorage.getItem('medicare_weekly_schedule');
    return saved ? JSON.parse(saved) : [
      { day: 'Monday', available: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
      { day: 'Tuesday', available: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
      { day: 'Wednesday', available: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
      { day: 'Thursday', available: true, startTime: '09:00 AM', endTime: '05:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
      { day: 'Friday', available: true, startTime: '09:00 AM', endTime: '04:00 PM', breakStart: '01:00 PM', breakEnd: '02:00 PM' },
      { day: 'Saturday', available: false, startTime: '10:00 AM', endTime: '02:00 PM', breakStart: 'None', breakEnd: 'None' },
      { day: 'Sunday', available: false, startTime: '10:00 AM', endTime: '02:00 PM', breakStart: 'None', breakEnd: 'None' },
    ];
  });

  const [blockedDates, setBlockedDates] = useState<BlockedDate[]>(() => {
    const saved = localStorage.getItem('medicare_blocked_dates');
    return saved ? JSON.parse(saved) : [
      { id: 'b-1', date: '2026-10-02', reason: 'National Holiday / Annual Cardiology Seminar', fullDay: true },
      { id: 'b-2', date: '2026-10-15', reason: 'Personal Leave', fullDay: true },
    ];
  });

  const [slotDuration, setSlotDuration] = useState<string>(() => {
    return localStorage.getItem('medicare_slot_duration') || '30 mins';
  });

  const [maxPatientsPerSlot, setMaxPatientsPerSlot] = useState<string>(() => {
    return localStorage.getItem('medicare_max_patients') || '1 Patient';
  });

  const [bufferTime, setBufferTime] = useState<string>(() => {
    return localStorage.getItem('medicare_buffer_time') || '5 mins';
  });

  useEffect(() => {
    localStorage.setItem('medicare_weekly_schedule', JSON.stringify(weeklySchedule));
  }, [weeklySchedule]);

  useEffect(() => {
    localStorage.setItem('medicare_blocked_dates', JSON.stringify(blockedDates));
  }, [blockedDates]);

  useEffect(() => {
    localStorage.setItem('medicare_slot_duration', slotDuration);
  }, [slotDuration]);

  useEffect(() => {
    localStorage.setItem('medicare_max_patients', maxPatientsPerSlot);
  }, [maxPatientsPerSlot]);

  useEffect(() => {
    localStorage.setItem('medicare_buffer_time', bufferTime);
  }, [bufferTime]);

  const toggleSidebar = () => setSidebarOpen(prev => !prev);

  const setCurrentScreen = (screen: string) => {
    if (screen === currentScreen) return;
    setScreenHistory(prev => [...prev, currentScreen]);
    setCurrentScreenState(screen);
    if (screen === 'admin-users') {
      setAdminActiveTab('Users');
    } else if (screen === 'admin-dashboard') {
      setAdminActiveTab('Dashboard');
    } else if (screen === 'admin-appointments') {
      setAdminActiveTab('Appointments');
    }
    const path = SCREEN_PATH_MAP[screen] || (currentUser ? `/${currentUser.role}/dashboard` : '/');
    try {
      window.history.pushState({ screen }, '', path);
    } catch (e) {
      // Ignore if iframe restricts pushState
    }
  };

  const goBack = () => {
    if (currentUser) {
      const defaultDashboard = `${currentUser.role}-dashboard`;
      setScreenHistory(prev => {
        const nextHistory = [...prev];
        let targetScreen: string | null = null;
        while (nextHistory.length > 0) {
          const prevScreen = nextHistory.pop()!;
          if (prevScreen === currentScreen) continue;
          if (prevScreen === 'login' || prevScreen === 'register' || prevScreen === 'landing') {
            continue;
          }
          targetScreen = prevScreen;
          break;
        }
        if (!targetScreen) {
          targetScreen = defaultDashboard;
        }
        if (targetScreen !== currentScreen) {
          setCurrentScreenState(targetScreen);
          const path = SCREEN_PATH_MAP[targetScreen] || `/${currentUser.role}/dashboard`;
          try {
            window.history.replaceState({ screen: targetScreen }, '', path);
          } catch (e) {}
        }
        return nextHistory;
      });
    } else {
      setScreenHistory(prev => {
        const nextHistory = [...prev];
        let targetScreen: string | null = null;
        while (nextHistory.length > 0) {
          const prevScreen = nextHistory.pop()!;
          if (prevScreen === currentScreen) continue;
          targetScreen = prevScreen;
          break;
        }
        if (!targetScreen) {
          targetScreen = 'landing';
        }
        if (targetScreen !== currentScreen) {
          setCurrentScreenState(targetScreen);
          const path = SCREEN_PATH_MAP[targetScreen] || '/';
          try {
            window.history.replaceState({ screen: targetScreen }, '', path);
          } catch (e) {}
        }
        return nextHistory;
      });
    }
  };

  useEffect(() => {
    const handlePopState = (e: PopStateEvent) => {
      const path = window.location.pathname;
      const targetFromState = e.state?.screen;
      const targetFromPath = PATH_SCREEN_MAP[path];
      const targetScreen = targetFromState || targetFromPath || 'landing';
      if (currentUser) {
        if (targetScreen === 'login' || targetScreen === 'register' || targetScreen === 'landing') {
          const dashboard = `${currentUser.role}-dashboard`;
          setCurrentScreenState(dashboard);
          const dashPath = SCREEN_PATH_MAP[dashboard];
          try {
            window.history.replaceState({ screen: dashboard }, '', dashPath);
          } catch (e) {}
          return;
        }
      }
      setCurrentScreenState(targetScreen);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('medicare_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('medicare_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('medicare_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('medicare_appointments', JSON.stringify(appointments));
  }, [appointments]);

  useEffect(() => {
    localStorage.setItem('medicare_records', JSON.stringify(medicalRecords));
  }, [medicalRecords]);

  useEffect(() => {
    localStorage.setItem('medicare_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('medicare_feedback', JSON.stringify(feedbackList));
  }, [feedbackList]);

  const login = (identifier: string, passwordInput: string, role: UserRole): { success: boolean; message?: string } => {
    const cleanId = identifier.trim().toLowerCase();
    const found = users.find(u => {
      if (u.role !== role) return false;
      const uEmail = u.email.toLowerCase();
      const uPhone = (u.phone || '').replace(/\s+/g, '').toLowerCase();
      const inputClean = cleanId.replace(/\s+/g, '').toLowerCase();
      return (uEmail === cleanId) || (uPhone && inputClean && uPhone === inputClean);
    });

    if (!found) {
      return { success: false, message: 'Invalid email/phone or password.' };
    }

    const correctPassword = found.password || 'password123';
    if (passwordInput !== correctPassword) {
      return { success: false, message: 'Invalid email/phone or password.' };
    }

    if (found.role === 'doctor' && found.approvalStatus === 'PENDING') {
      return { success: false, message: 'Your doctor account is pending admin approval. You cannot access the doctor portal until approved.' };
    }

    if (found.role === 'doctor' && found.approvalStatus === 'REJECTED') {
      return { success: false, message: 'Your doctor account application has been reviewed and rejected by hospital administration.' };
    }

    const isFirstTime = !found.hasLoggedIn;
    const updatedUser: User = {
      ...found,
      hasLoggedIn: true,
      isFirstLoginSession: isFirstTime
    };

    const newUsersList = users.map(u => u.id === found.id ? { ...u, hasLoggedIn: true } : u);
    setUsers(newUsersList);
    localStorage.setItem('medicare_users', JSON.stringify(newUsersList));

    setScreenHistory([]);
    setCurrentUser(updatedUser);
    localStorage.setItem('medicare_current_user', JSON.stringify(updatedUser));

    const dash = updatedUser.role === 'patient'
      ? (selectedDoctorIdForBooking ? 'patient-book' : 'patient-dashboard')
      : updatedUser.role === 'doctor' ? 'doctor-dashboard' : 'admin-dashboard';
    setCurrentScreenState(dash);
    const path = SCREEN_PATH_MAP[dash];
    try {
      window.history.pushState({ screen: dash }, '', path);
    } catch (e) {}

    return { success: true };
  };

  const registerUser = (userData: Partial<User>): boolean => {
    const exists = users.some(u => u.email.toLowerCase() === userData.email?.toLowerCase());
    if (exists) {
      alert('Email already registered.');
      return false;
    }

    const newUser: User = {
      id: `${userData.role?.[0] || 'u'}-${Date.now()}`,
      name: userData.name || 'New User',
      email: userData.email || '',
      phone: userData.phone || '',
      password: userData.password || 'password123',
      role: userData.role || 'patient',
      avatar: userData.avatar || (userData.role === 'doctor'
        ? 'https://images.unsplash.com/photo-1594824813578-834419999a42?auto=format&fit=crop&q=80&w=200'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'),
      dob: userData.dob || '01 Jan 1990',
      gender: userData.gender || 'Other',
      address: userData.address || 'New Delhi, India',
      emergencyContact: userData.emergencyContact || '',
      emergencyRelation: userData.emergencyRelation || '',
      specialization: userData.specialization,
      qualification: userData.qualification,
      experience: userData.experience,
      hospital: userData.hospital,
      consultationFee: userData.consultationFee,
      approvalStatus: userData.role === 'doctor' ? 'PENDING' : undefined,
      rating: 5.0,
      reviewsCount: 1
    };

    setUsers([...users, newUser]);

    if (newUser.role === 'doctor') {
      alert('Doctor registration successful! Pending admin approval.');
      setCurrentScreen('login');
    } else {
      setScreenHistory([]);
      setCurrentUser(newUser);
      setCurrentScreenState('patient-dashboard');
      try {
        window.history.pushState({ screen: 'patient-dashboard' }, '', '/patient/dashboard');
      } catch (e) {}
    }
    return true;
  };

  const logout = () => {
    setScreenHistory([]);
    setCurrentUser(null);
    setCurrentScreenState('landing');
    try {
      window.history.pushState({ screen: 'landing' }, '', '/');
    } catch (e) {}
  };

  const bookAppointment = (data: Omit<Appointment, 'id' | 'createdAt' | 'status'>): Appointment => {
    if (isPastDateTime(data.date, data.time)) {
      alert('Error: You cannot book an appointment for a past date or time. Please select an upcoming date and time.');
      throw new Error('Past date/time');
    }

    const uniqueId = `APT-${new Date().toISOString().slice(0,10).replace(/-/g,'')}-${Math.floor(1000 + Math.random() * 9000)}`;
    const newApt: Appointment = {
      ...data,
      id: uniqueId,
      status: 'Upcoming',
      createdAt: new Date().toISOString().split('T')[0]
    };

    setAppointments([newApt, ...appointments]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: data.patientId,
      title: 'Appointment Confirmed',
      message: `Your appointment with ${data.doctorName} is confirmed for ${data.date} at ${data.time}.`,
      type: 'appointment',
      timestamp: 'Just now',
      read: false
    };
    setNotifications([newNotif, ...notifications]);

    return newApt;
  };

  const changePassword = (currentPass: string, newPass: string, confirmPass: string): { success: boolean; message: string } => {
    if (!currentUser) return { success: false, message: 'No user logged in.' };
    if (!currentPass || !newPass || !confirmPass) {
      return { success: false, message: 'Please fill in all password fields.' };
    }

    const masterUser = users.find(u => u.id === currentUser.id);
    const currentStoredPassword = masterUser?.password || currentUser.password || 'password123';
    
    if (currentPass !== currentStoredPassword) {
      return { success: false, message: 'Current password is incorrect.' };
    }
    if (newPass !== confirmPass) {
      return { success: false, message: 'New password and confirm password do not match.' };
    }
    if (newPass.length < 4) {
      return { success: false, message: 'New password must be at least 4 characters long.' };
    }

    const updatedUsers = users.map(u => u.id === currentUser.id ? { ...u, password: newPass } : u);
    setUsers(updatedUsers);
    localStorage.setItem('medicare_users', JSON.stringify(updatedUsers));

    const updatedCurr = { ...currentUser, password: newPass };
    setCurrentUser(updatedCurr);
    localStorage.setItem('medicare_current_user', JSON.stringify(updatedCurr));

    return { success: true, message: 'Password updated successfully.' };
  };

  const updateAppointmentStatus = (id: string, status: 'Upcoming' | 'Completed' | 'Cancelled') => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a));
  };

  const rescheduleAppointment = (id: string, date: string, time: string) => {
    if (isPastDateTime(date, time)) {
      alert('Error: You cannot reschedule an appointment to a past date or time. Please choose an upcoming date and time.');
      return;
    }
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, date, time, status: 'Upcoming' } : a));
  };

  const addMedicalRecord = (record: Omit<MedicalRecord, 'id'>) => {
    const newRec: MedicalRecord = {
      ...record,
      id: `rec-${Date.now()}`
    };
    setMedicalRecords([newRec, ...medicalRecords]);

    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}`,
      userId: record.patientId,
      title: 'New Medical Record Added',
      message: `${record.doctorName} added a new ${record.type.toLowerCase()} record to your profile.`,
      type: 'medical',
      timestamp: 'Just now',
      read: false
    };
    setNotifications([newNotif, ...notifications]);
  };

  const updateUserProfile = (userId: string, updatedFields: Partial<User>) => {
    setUsers(prev => {
      const updated = prev.map(u => u.id === userId ? { ...u, ...updatedFields } : u);
      localStorage.setItem('medicare_users', JSON.stringify(updated));
      return updated;
    });

    if (currentUser && currentUser.id === userId) {
      const updatedCurr = { ...currentUser, ...updatedFields };
      setCurrentUser(updatedCurr);
      localStorage.setItem('medicare_current_user', JSON.stringify(updatedCurr));
    }
  };

  const addUserByAdmin = (userData: Partial<User>): User => {
    const newUser: User = {
      id: `${userData.role?.[0] || 'u'}-${Date.now()}`,
      name: userData.name || 'New User',
      email: userData.email || '',
      phone: userData.phone || '+91 98765 43210',
      role: userData.role || 'patient',
      avatar: userData.avatar || (userData.role === 'doctor'
        ? 'https://images.unsplash.com/photo-1594824813578-834419999a42?auto=format&fit=crop&q=80&w=200'
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'),
      dob: '01 Jan 1990',
      gender: 'Other',
      address: 'New Delhi, India',
      specialization: userData.specialization || (userData.role === 'doctor' ? 'Cardiology' : undefined),
      approvalStatus: userData.role === 'doctor' ? 'APPROVED' : undefined,
      rating: 5.0,
      reviewsCount: 1
    };

    setUsers(prev => {
      const updated = [newUser, ...prev];
      localStorage.setItem('medicare_users', JSON.stringify(updated));
      return updated;
    });
    return newUser;
  };

  const deleteUserByAdmin = (userId: string) => {
    setUsers(prev => {
      const updated = prev.filter(u => u.id !== userId);
      localStorage.setItem('medicare_users', JSON.stringify(updated));
      return updated;
    });
  };

  const approveDoctor = (doctorId: string, approve: boolean) => {
    const status: 'APPROVED' | 'REJECTED' = approve ? 'APPROVED' : 'REJECTED';
    setUsers(prev => {
      const updated = prev.map(u => u.id === doctorId ? { ...u, approvalStatus: status } : u);
      localStorage.setItem('medicare_users', JSON.stringify(updated));
      return updated;
    });
  };

  const markNotificationRead = (notifId: string) => {
    setNotifications(notifications.map(n => n.id === notifId ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(notifications.map(n => (!currentUser || n.userId === currentUser.id) ? { ...n, read: true } : n));
  };

  const addFeedback = (feedback: Omit<FeedbackItem, 'id' | 'createdAt'>) => {
    const newFb: FeedbackItem = {
      ...feedback,
      id: `fb-${Date.now()}`,
      createdAt: new Date().toISOString().split('T')[0]
    };
    setFeedbackList([newFb, ...feedbackList]);
  };

  const startBookingWithDoctor = (doctorId: string) => {
    setSelectedDoctorIdForBooking(doctorId);
    if (!currentUser || currentUser.role !== 'patient') {
      const defaultPatient = users.find(u => u.role === 'patient') || INITIAL_USERS[0];
      setCurrentUser(defaultPatient);
      localStorage.setItem('medicare_current_user', JSON.stringify(defaultPatient));
    }
    setCurrentScreen('patient-book');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        appointments,
        medicalRecords,
        notifications,
        feedbackList,
        currentScreen,
        mobileNavTab,
        selectedDoctorIdForBooking,
        setSelectedDoctorIdForBooking,
        startBookingWithDoctor,
        selectedPatientForDetail,
        setSelectedPatientForDetail,
        adminActiveTab,
        setAdminActiveTab,
        login,
        registerUser,
        logout,
        setCurrentScreen,
        goBack,
        canGoBack: screenHistory.length > 0,
        setMobileNavTab,
        bookAppointment,
        updateAppointmentStatus,
        rescheduleAppointment,
        addMedicalRecord,
        updateUserProfile,
        changePassword,
        addUserByAdmin,
        deleteUserByAdmin,
        approveDoctor,
        markNotificationRead,
        markAllNotificationsRead,
        addFeedback,
        viewScreenReferenceModal,
        setViewScreenReferenceModal,
        sidebarOpen,
        toggleSidebar,
        weeklySchedule,
        setWeeklySchedule,
        blockedDates,
        setBlockedDates,
        slotDuration,
        setSlotDuration,
        maxPatientsPerSlot,
        setMaxPatientsPerSlot,
        bufferTime,
        setBufferTime,
        doctorSearchQuery,
        setDoctorSearchQuery,
        doctorSpecialtyFilter,
        setDoctorSpecialtyFilter
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within an AppProvider');
  return context;
};
