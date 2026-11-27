import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { 
  ArrowLeft, Printer, Share2, Edit3, Heart, Activity, Shield,
  Plus, Phone, Mail, MapPin, AlertCircle, X, Package 
} from 'lucide-react';

interface PatientRecordProps {
  patient?: any;
  onBack?: () => void;
}

export const PatientRecordDetailScreen: React.FC<PatientRecordProps> = ({ patient, onBack }) => {
  const { setCurrentScreen, selectedPatientForDetail } = useApp();
  const effectivePatient = patient || selectedPatientForDetail;

  const [activeTab, setActiveTab] = useState<'Overview' | 'Medical History' | 'Appointments' | 'Clinical Notes'>('Overview');
  const [patientData, setPatientData] = useState(effectivePatient || {
    id: 'p-1',
    patientId: 'P001',
    name: 'Riya Gupta',
    age: '25 years',
    gender: 'Female',
    contact: '+1 98765 43210',
    email: 'riya.gupta@mail.com',
    address: 'Noida, Uttar Pradesh',
    bloodGroup: 'B+',
    status: 'Active',
    lastVisit: '25 Sep 2026',
    nextAppointment: '29 Sep 2026 09:00 AM',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    bloodPressure: '120/80 mmHg',
    heartRate: '72 bpm',
    weight: '56 kg',
    height: '165 cm'
  });

  const [allergies, setAllergies] = useState<string[]>(['Penicillin', 'Dust']);
  const [newAllergy, setNewAllergy] = useState('');
  const [showAddAllergyModal, setShowAddAllergyModal] = useState(false);

  const [medications, setMedications] = useState([
    { name: 'Amlodipine 5mg', freq: 'Once daily', purpose: 'For Blood Pressure' },
    { name: 'Atorvastatin 10mg', freq: 'Once daily', purpose: 'For Cholesterol' },
    { name: 'Vitamin D3 60,000 IU', freq: 'Once weekly', purpose: 'Supplement' }
  ]);
  const [showAddMedModal, setShowAddMedModal] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newMedFreq, setNewMedFreq] = useState('Once daily');
  const [newMedPurpose, setNewMedPurpose] = useState('General');

  const [medicalHistory] = useState([
    { date: '12 Jan 2024', condition: 'Hypertension', desc: 'Diagnosed with hypertension. Advised lifestyle changes and medication.' },
    { date: '05 Aug 2024', condition: 'Chest Pain', desc: 'Mild chest pain reported. ECG and blood tests done.' },
    { date: '18 Feb 2025', condition: 'Routine Checkup', desc: 'BP stable. Continue current medication.' },
    { date: '10 Jun 2025', condition: 'High Cholesterol', desc: 'Cholesterol level slightly high. Diet and exercise advised.' },
    { date: '25 Sep 2026', condition: 'Follow-up', desc: 'Patient reported improvement. Continue same dosage.' }
  ]);

  const [appointments] = useState([
    { date: '29 Sep 2026 09:00 AM', type: 'Consultation / Follow-up', status: 'Confirmed' },
    { date: '25 Sep 2026', type: 'Consultation / Follow-up', status: 'Past' },
    { date: '10 Aug 2026', type: 'Consultation / Routine Checkup', status: 'Past' },
    { date: '12 Jun 2026', type: 'Consultation / Initial Consultation', status: 'Past' }
  ]);

  const [doctorNotes, setDoctorNotes] = useState([
    { date: '25 Sep 2026', note: 'Patient reported mild chest pain since 2 days. Advised ECG and lifestyle changes.' },
    { date: '10 Aug 2026', note: 'BP stable. Continue medication. Review after 3 months.' },
    { date: '12 Jun 2026', note: 'Initial consultation. Ordered blood tests and ECG.' }
  ]);
  const [showAddNoteModal, setShowAddNoteModal] = useState(false);
  const [newNoteText, setNewNoteText] = useState('');

  const [showEditProfileModal, setShowEditProfileModal] = useState(false);
  const [editName, setEditName] = useState(patientData.name);
  const [editContact, setEditContact] = useState(patientData.contact);
  const [editEmail, setEditEmail] = useState(patientData.email);

  const handleAddAllergy = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAllergy.trim()) return;
    setAllergies([...allergies, newAllergy.trim()]);
    setNewAllergy('');
    setShowAddAllergyModal(false);
    alert('Allergy added successfully.');
  };

  const handleAddMedication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName.trim()) return;
    setMedications([...medications, { name: newMedName, freq: newMedFreq, purpose: newMedPurpose }]);
    setNewMedName('');
    setShowAddMedModal(false);
    alert('Medication added successfully.');
  };

  const handleAddNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteText.trim()) return;
    setDoctorNotes([{ date: 'Today', note: newNoteText }, ...doctorNotes]);
    setNewNoteText('');
    setShowAddNoteModal(false);
    alert('Doctor note added successfully.');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setPatientData({ ...patientData, name: editName, contact: editContact, email: editEmail });
    setShowEditProfileModal(false);
    alert('Patient profile updated successfully.');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    alert('Patient record secure link copied to clipboard!');
  };

  const handleDownloadReport = (title: string) => {
    const blob = new Blob([`Medical Report Document: ${title}\nPatient: ${patientData.name} (${patientData.patientId})\nGenerated from MediCare Portal`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/\s+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="w-full px-4 sm:px-8 lg:px-12 py-8 space-y-8 bg-gradient-to-br from-slate-50 via-blue-50/20 to-indigo-50/30 min-h-screen">
      {/* Top Navigation & Actions Bar */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white/95 backdrop-blur-xl p-6 rounded-3xl shadow-xs border border-slate-200/80">
        <div className="flex items-center space-x-3">
          <button
            onClick={() => onBack ? onBack() : setCurrentScreen('doctor-patients')}
            className="p-2.5 bg-slate-100 hover:bg-slate-200 rounded-2xl text-slate-700 transition cursor-pointer flex items-center space-x-1.5 text-xs font-bold"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Patients</span>
          </button>
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Electronic Health Record (EHR)
            </h2>
            <p className="text-xs font-medium text-slate-500">
              View, update and manage patient medical records, vitals & history
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2.5 w-full md:w-auto justify-end">
          <button
            onClick={handlePrint}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 transition flex items-center space-x-2 cursor-pointer shadow-2xs"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            <span>Print EHR</span>
          </button>
          <button
            onClick={handleShare}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 rounded-2xl text-xs font-bold text-slate-700 transition flex items-center space-x-2 cursor-pointer shadow-2xs"
          >
            <Share2 className="w-4 h-4 text-slate-600" />
            <span>Share</span>
          </button>
          <button
            onClick={() => setShowEditProfileModal(true)}
            className="px-5 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-white rounded-2xl text-xs font-extrabold shadow-md shadow-blue-500/20 transition flex items-center space-x-2 cursor-pointer"
          >
            <Edit3 className="w-4 h-4" />
            <span>Edit Profile</span>
          </button>
        </div>
      </div>

      {/* Patient Info Header Card */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex items-center space-x-5">
            <div className="relative">
              <img src={patientData.avatar} alt={patientData.name} className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-blue-500/30 shadow-md" />
              <span className="absolute -bottom-1 -right-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 border-2 border-white shadow-xs">
                {patientData.status}
              </span>
            </div>
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900">{patientData.name}</h3>
              <p className="text-xs font-bold text-slate-500">{patientData.age} | {patientData.gender}</p>
              
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-medium text-slate-600">
                <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-blue-600" />{patientData.contact}</span>
                <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-blue-600" />{patientData.email}</span>
                <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-blue-600" />{patientData.address}</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
              <span className="block text-[10px] font-extrabold text-slate-400 uppercase">Patient ID</span>
              <span className="text-sm font-extrabold text-slate-900">{patientData.patientId}</span>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
              <span className="block text-[10px] font-extrabold text-slate-400 uppercase">Blood Group</span>
              <span className="text-sm font-extrabold text-rose-600 flex items-center justify-center gap-1">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                {patientData.bloodGroup}
              </span>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
              <span className="block text-[10px] font-extrabold text-slate-400 uppercase">Last Visit</span>
              <span className="text-xs font-extrabold text-slate-900">{patientData.lastVisit}</span>
            </div>
            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-center">
              <span className="block text-[10px] font-extrabold text-slate-400 uppercase">Next Appointment</span>
              <span className="text-xs font-extrabold text-blue-600">{patientData.nextAppointment}</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center space-x-2 border-b border-slate-100 pt-4 overflow-x-auto pb-2">
          {(['Overview', 'Medical History', 'Appointments', 'Clinical Notes'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition cursor-pointer whitespace-nowrap ${activeTab === tab ? 'bg-blue-600 text-white shadow-md shadow-blue-500/20' : 'text-slate-600 hover:bg-slate-100'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <h4 className="font-extrabold text-base text-slate-900">Health Summary</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-extrabold uppercase">
                  <Heart className="w-3.5 h-3.5 text-rose-500" />
                  <span>Blood Pressure</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">{patientData.bloodPressure}</span>
                <span className="block text-[10px] text-slate-400 font-medium">25 Sep 2026</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-extrabold uppercase">
                  <Activity className="w-3.5 h-3.5 text-blue-500" />
                  <span>Heart Rate</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">{patientData.heartRate}</span>
                <span className="block text-[10px] text-slate-400 font-medium">25 Sep 2026</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-extrabold uppercase">
                  <span>Weight</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">{patientData.weight}</span>
                <span className="block text-[10px] text-slate-400 font-medium">25 Sep 2026</span>
              </div>
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/70 space-y-1">
                <div className="flex items-center space-x-1.5 text-slate-400 text-[10px] font-extrabold uppercase">
                  <span>Height</span>
                </div>
                <span className="text-lg font-extrabold text-slate-900">{patientData.height}</span>
                <span className="block text-[10px] text-slate-400 font-medium">25 Sep 2026</span>
              </div>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Medical History</h4>
              <button onClick={() => setActiveTab('Medical History')} className="text-xs font-extrabold text-blue-600 hover:text-blue-700 cursor-pointer">View All</button>
            </div>
            <div className="space-y-3.5">
              {medicalHistory.slice(0, 4).map((hist, idx) => (
                <div key={idx} className="flex items-start space-x-3 text-xs">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold shrink-0 mt-0.5">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="flex-1 space-y-0.5">
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-slate-900">{hist.condition}</span>
                      <span className="text-[10px] font-bold text-slate-400">{hist.date}</span>
                    </div>
                    <p className="text-slate-500 font-medium">{hist.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Allergies</h4>
              <button 
                onClick={() => setShowAddAllergyModal(true)}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-extrabold transition flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Allergy</span>
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {allergies.map((alg, idx) => (
                <span key={idx} className="px-3.5 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs font-extrabold flex items-center space-x-1">
                  <AlertCircle className="w-3.5 h-3.5" />
                  <span>{alg}</span>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Current Medications</h4>
              <button 
                onClick={() => setShowAddMedModal(true)}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-extrabold transition flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Medication</span>
              </button>
            </div>
            <div className="space-y-3">
              {medications.map((med, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-9 h-9 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center shrink-0">
                      <Package className="w-4 h-4" />
                    </div>
                    <div>
                      <h5 className="font-extrabold text-xs text-slate-900">{med.name}</h5>
                      <p className="text-[10px] text-slate-500 font-medium">{med.freq} • {med.purpose}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Clinical Consultations</h4>
              <button onClick={() => setActiveTab('Appointments')} className="text-xs font-extrabold text-blue-600 hover:text-blue-700 cursor-pointer">View All</button>
            </div>
            <div className="space-y-3">
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-extrabold text-blue-600">25 Sep 2026</span>
                  <h5 className="font-extrabold text-xs text-slate-900 mt-0.5">Dr. Ananya Sharma</h5>
                  <p className="text-[11px] text-slate-500">Cardiac evaluation & routine follow-up</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800">In-Clinic</span>
              </div>
              <div className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex items-center justify-between">
                <div>
                  <span className="block text-[10px] font-extrabold text-blue-600">10 Aug 2026</span>
                  <h5 className="font-extrabold text-xs text-slate-900 mt-0.5">Dr. Rohan Mehta</h5>
                  <p className="text-[11px] text-slate-500">General medical examination</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-blue-100 text-blue-800">In-Clinic</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-4 space-y-6">
          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Upcoming Appointments</h4>
              <button onClick={() => setCurrentScreen('doctor-calendar')} className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-extrabold transition flex items-center space-x-1 cursor-pointer">
                <Plus className="w-3.5 h-3.5" />
                <span>Schedule</span>
              </button>
            </div>
            <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200/60 flex items-center justify-between">
              <div className="space-y-1">
                <span className="font-extrabold text-xs text-slate-900">29 Sep 2026 09:00 AM</span>
                <p className="text-[11px] text-slate-600 font-medium">Consultation • Follow-up</p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">Confirmed</span>
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Past Appointments</h4>
              <button onClick={() => setActiveTab('Appointments')} className="text-xs font-extrabold text-blue-600 hover:text-blue-700 cursor-pointer">View All</button>
            </div>
            <div className="space-y-2.5">
              {appointments.filter(a => a.status === 'Past').map((apt, idx) => (
                <div key={idx} className="p-3 bg-slate-50/80 rounded-2xl border border-slate-200/60 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-extrabold text-slate-900 block">{apt.date}</span>
                    <span className="text-[11px] text-slate-500">{apt.type}</span>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-slate-200 text-slate-700">Past</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white/95 backdrop-blur-md rounded-3xl shadow-xs border border-slate-200/80 p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h4 className="font-extrabold text-base text-slate-900">Doctor's Notes</h4>
              <button 
                onClick={() => setShowAddNoteModal(true)}
                className="px-3 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl text-xs font-extrabold transition flex items-center space-x-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Note</span>
              </button>
            </div>
            <div className="space-y-3">
              {doctorNotes.map((note, idx) => (
                <div key={idx} className="p-3.5 bg-slate-50/80 rounded-2xl border border-slate-200/60 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-extrabold text-blue-600">{note.date}</span>
                  </div>
                  <p className="text-xs text-slate-700 font-medium">{note.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* MODALS */}
      {/* Add Allergy Modal */}
      {showAddAllergyModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Add Patient Allergy</h3>
              <button onClick={() => setShowAddAllergyModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddAllergy} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Allergy Name / Substance</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sulfa drugs, Peanuts"
                  value={newAllergy}
                  onChange={(e) => setNewAllergy(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAddAllergyModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Save Allergy</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Medication Modal */}
      {showAddMedModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Add Current Medication</h3>
              <button onClick={() => setShowAddMedModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddMedication} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Medication Name & Dosage</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Metformin 500mg"
                  value={newMedName}
                  onChange={(e) => setNewMedName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Frequency</label>
                <input
                  type="text"
                  value={newMedFreq}
                  onChange={(e) => setNewMedFreq(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Purpose / Condition</label>
                <input
                  type="text"
                  value={newMedPurpose}
                  onChange={(e) => setNewMedPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAddMedModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Save Medication</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Doctor Note Modal */}
      {showAddNoteModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Add Doctor's Note</h3>
              <button onClick={() => setShowAddNoteModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAddNote} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Clinical Note & Observation</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Enter observation, advice, or follow-up instructions..."
                  value={newNoteText}
                  onChange={(e) => setNewNoteText(e.target.value)}
                  className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                ></textarea>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAddNoteModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Save Note</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {showEditProfileModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 max-w-md w-full space-y-6 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-lg text-slate-900">Edit Patient Profile</h3>
              <button onClick={() => setShowEditProfileModal(false)} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 cursor-pointer"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                <input
                  type="email"
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowEditProfileModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer">Save Changes</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
