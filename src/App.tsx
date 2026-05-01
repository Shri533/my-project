import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate, Link, useLocation } from 'react-router-dom';
import { 
  Users, 
  Heart, 
  LayoutDashboard, 
  Activity, 
  Plus, 
  LogOut, 
  Menu, 
  X,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Resident, Donation, User, Stats } from './types';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Components ---

const SidebarItem = ({ icon: Icon, label, to }: { icon: any, label: string, to: string }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  
  return (
    <Link 
      to={to} 
      className={cn(
        "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
        isActive 
          ? "bg-natural-green text-white shadow-lg shadow-natural-green/20" 
          : "text-natural-text-main hover:bg-natural-green/10"
      )}
    >
      <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-natural-text-light group-hover:text-natural-green")} />
      <span className="font-medium">{label}</span>
    </Link>
  );
};

const StatCard = ({ label, value, icon: Icon, color, trend }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-6 rounded-[20px] border border-natural-border shadow-[0_4px_12px_rgba(0,0,0,0.02)] flex flex-col gap-2"
  >
    <div className="flex justify-between items-start mb-1">
      <div className={cn("stat-label text-[10px] font-bold uppercase tracking-wider text-natural-text-light")}>
        {label}
      </div>
      {trend && (
        <span className="text-[10px] font-bold text-natural-green bg-natural-sage px-2 py-0.5 rounded-lg">
          {trend}
        </span>
      )}
    </div>
    <div className="flex items-center gap-4">
      <div className={cn("p-2 rounded-xl", color || "bg-natural-green")}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <h3 className="text-2xl font-bold text-natural-green">{value}</h3>
    </div>
  </motion.div>
);

// --- Pages ---

const Dashboard = () => {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch('/api/stats')
      .then(res => res.json())
      .then(setStats);
  }, []);

  if (!stats) return <div className="p-8">Loading dashboard...</div>;

  const COLORS = ['#7D8F69', '#D68C7A', '#3E4238'];
  const pieData = stats.healthBreakdown.map(item => ({
    name: item.health_status,
    value: item.count
  }));

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8">
      <div>
        <h1 className="text-3xl font-normal text-natural-text-main font-serif">Welcome Back</h1>
        <p className="text-natural-text-light mt-1 text-lg italic font-serif">Here's how things are looking at FreeCare Connect today.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard label="Total Residents" value={stats.residentCount} icon={Users} color="bg-natural-green" trend="+2 this week" />
        <StatCard label="Total Donations" value={`$${stats.totalDonations.toLocaleString()}`} icon={DollarSign} color="bg-natural-terracotta" trend="+15% vs last month" />
        <StatCard label="Critical Cases" value={stats.healthBreakdown.find(h => h.health_status === 'Critical')?.count || 0} icon={AlertCircle} color="bg-rose-500" />
        <StatCard label="Health Checkups" value={stats.residentCount} icon={Activity} color="bg-emerald-600" trend="All completed" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
        <div className="bg-white p-8 rounded-[24px] border border-natural-border shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
          <h3 className="text-xl font-normal text-natural-text-main mb-6 font-serif">Resident Health Status</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((_entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', background: '#FDFCF8', color: '#3E4238' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-6 mt-4">
            {pieData.map((item, i) => (
              <div key={item.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                <span className="text-xs font-semibold uppercase tracking-wider text-natural-text-light">{item.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-8 rounded-[24px] border border-natural-border shadow-[0_4px_12px_rgba(0,0,0,0.02)]">
          <h3 className="text-xl font-normal text-natural-text-main mb-6 font-serif">Donation Trends (Last 7 Days)</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.recentDonations}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E4DC" />
                <XAxis dataKey="date" stroke="#7A7E74" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#7A7E74" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(val) => `$${val}`} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: '1px solid #E2E4DC', background: '#FDFCF8', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.05)' }}
                />
                <Line 
                  type="monotone" 
                  dataKey="total" 
                  stroke="#7D8F69" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#7D8F69', strokeWidth: 2, stroke: '#fff' }} 
                  activeDot={{ r: 6 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

const ResidentsList = () => {
  const [residents, setResidents] = useState<Resident[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newResident, setNewResident] = useState({ name: '', age: '', health_status: 'Stable' });

  const fetchResidents = () => {
    fetch('/api/residents').then(res => res.json()).then(setResidents);
  };

  useEffect(fetchResidents, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/residents', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newResident, age: parseInt(newResident.age) })
    }).then(() => {
      fetchResidents();
      setShowForm(false);
      setNewResident({ name: '', age: '', health_status: 'Stable' });
    });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-normal text-natural-text-main font-serif">Residents</h1>
          <p className="text-natural-text-light italic font-serif">Manage individuals and their health records.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-natural-green text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-natural-green/90 transition-colors shadow-lg shadow-natural-green/20"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Add Resident</span>
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-natural-text-main/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <div className="bg-natural-cream w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative border border-natural-border">
              <button 
                onClick={() => setShowForm(false)}
                className="absolute top-6 right-6 p-2 text-natural-text-light hover:text-natural-text-main"
              >
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-normal text-natural-text-main mb-6 font-serif">New Resident</h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] font-bold text-natural-text-light mb-1 block uppercase tracking-wider">Full Name</label>
                  <input 
                    required
                    type="text" 
                    value={newResident.name}
                    onChange={e => setNewResident({...newResident, name: e.target.value})}
                    className="w-full bg-white border border-natural-border rounded-xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none"
                    placeholder="Enter name"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-natural-text-light mb-1 block uppercase tracking-wider">Age</label>
                  <input 
                    required
                    type="number" 
                    value={newResident.age}
                    onChange={e => setNewResident({...newResident, age: e.target.value})}
                    className="w-full bg-white border border-natural-border rounded-xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none"
                    placeholder="Enter age"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-natural-text-light mb-1 block uppercase tracking-wider">Health Status</label>
                  <select 
                    value={newResident.health_status}
                    onChange={e => setNewResident({...newResident, health_status: e.target.value as any})}
                    className="w-full bg-white border border-natural-border rounded-xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none appearance-none"
                  >
                    <option value="Stable">Stable</option>
                    <option value="Need Attention">Need Attention</option>
                    <option value="Critical">Critical</option>
                  </select>
                </div>
                <button type="submit" className="w-full bg-natural-green text-white p-4 rounded-xl font-bold mt-4 hover:bg-natural-green/90 transition-colors">
                  Complete Registration
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[24px] border border-natural-border shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-natural-sage/50">
            <tr>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">ID</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">Name</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">Age</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">Status</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border text-right">Added On</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-natural-border">
            {residents.map((resident) => (
              <tr key={resident.id} className="hover:bg-natural-sage/20 transition-colors group">
                <td className="px-6 py-5 text-natural-text-light font-mono text-xs">#{resident.id.toString().padStart(4, '0')}</td>
                <td className="px-6 py-5">
                  <div className="font-bold text-natural-text-main">{resident.name}</div>
                </td>
                <td className="px-6 py-5 text-natural-text-main/80">{resident.age} years</td>
                <td className="px-6 py-5">
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider",
                    resident.health_status === 'Stable' && "bg-[#ECFDF5] text-[#065F46]",
                    resident.health_status === 'Need Attention' && "bg-amber-100 text-amber-700",
                    resident.health_status === 'Critical' && "bg-[#FEE2E2] text-[#991B1B] animate-pulse"
                  )}>
                    {resident.health_status}
                  </span>
                </td>
                <td className="px-6 py-5 text-natural-text-light text-xs text-right italic font-serif">
                  {new Date(resident.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const DonationsList = () => {
  const [donations, setDonations] = useState<Donation[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [newDonation, setNewDonation] = useState({ donor_name: '', amount: '' });

  const fetchDonations = () => {
    fetch('/api/donations').then(res => res.json()).then(setDonations);
  };

  useEffect(fetchDonations, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/donations', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newDonation, amount: parseFloat(newDonation.amount) })
    }).then(() => {
      fetchDonations();
      setShowForm(false);
      setNewDonation({ donor_name: '', amount: '' });
    });
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-normal text-natural-text-main font-serif">Donations</h1>
          <p className="text-natural-text-light italic font-serif">Track and manage support from donors.</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="bg-natural-terracotta text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-natural-terracotta/90 transition-colors shadow-lg shadow-natural-terracotta/20"
        >
          <Plus className="w-5 h-5" />
          <span className="font-semibold">Record Donation</span>
        </button>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-natural-text-main/20 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <div className="bg-natural-cream w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl relative border border-natural-border">
              <button 
                onClick={() => setShowForm(false)}
                className="absolute top-6 right-6 p-2 text-natural-text-light hover:text-natural-text-main"
              >
                <X className="w-6 h-6" />
              </button>
              <h2 className="text-2xl font-normal text-natural-text-main mb-6 font-serif">Record Donation</h2>
              <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                <div>
                  <label className="text-[10px] font-bold text-natural-text-light mb-1 block uppercase tracking-wider">Donor Name</label>
                  <input 
                    required
                    type="text" 
                    value={newDonation.donor_name}
                    onChange={e => setNewDonation({...newDonation, donor_name: e.target.value})}
                    className="w-full bg-white border border-natural-border rounded-xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none"
                    placeholder="Enter donor name"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-natural-text-light mb-1 block uppercase tracking-wider">Amount ($)</label>
                  <input 
                    required
                    type="number" 
                    step="0.01"
                    value={newDonation.amount}
                    onChange={e => setNewDonation({...newDonation, amount: e.target.value})}
                    className="w-full bg-white border border-natural-border rounded-xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none"
                    placeholder="0.00"
                  />
                </div>
                <button type="submit" className="w-full bg-natural-terracotta text-white p-4 rounded-xl font-bold mt-4 hover:bg-natural-terracotta/90 transition-colors">
                  Record Entry
                </button>
              </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="bg-white rounded-[24px] border border-natural-border shadow-[0_4px_12px_rgba(0,0,0,0.02)] overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-natural-sage/50">
            <tr>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">ID</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">Donor</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border">Amount</th>
              <th className="px-6 py-4 text-[11px] font-bold text-natural-text-light uppercase tracking-widest border-b border-natural-border text-right">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-natural-border">
            {donations.map((donation) => (
              <tr key={donation.id} className="hover:bg-natural-sage/20 transition-colors">
                <td className="px-6 py-5 text-natural-text-light font-mono text-xs">D-{donation.id.toString().padStart(4, '0')}</td>
                <td className="px-6 py-5 font-bold text-natural-text-main">{donation.donor_name}</td>
                <td className="px-6 py-5">
                  <span className="text-natural-terracotta font-bold">${donation.amount.toLocaleString()}</span>
                </td>
                <td className="px-6 py-5 text-natural-text-light text-xs text-right italic font-serif">
                  {new Date(donation.created_at).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const Login = ({ onLogin }: { onLogin: (u: User) => void }) => {
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    })
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(onLogin)
      .catch(() => setError('Invalid username or password'));
  };

  return (
    <div className="min-h-screen bg-natural-cream flex items-center justify-center p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-[1000px] grid grid-cols-1 lg:grid-cols-2 bg-white rounded-[3rem] shadow-2xl overflow-hidden border border-natural-border"
      >
        <div className="hidden lg:flex bg-natural-green p-16 flex-col justify-between text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="bg-white/20 w-fit p-4 rounded-3xl backdrop-blur-md mb-8">
              <Heart className="w-10 h-10 text-white fill-white" />
            </div>
            <h1 className="text-5xl font-normal leading-tight font-serif italic text-white">Making a <br />Better Life for Them.</h1>
            <p className="mt-6 text-natural-sage text-xl font-medium opacity-80 leading-relaxed font-serif">
              Dedicated management platform for orphanages and old-age centers.
            </p>
          </div>
          <div className="relative z-10">
            <p className="text-xs opacity-60 font-bold uppercase tracking-widest text-white">© 2026 FreeCare Connect. Empowering Kindness.</p>
          </div>
          {/* Decorative shapes */}
          <div className="absolute top-[-10%] right-[-10%] w-64 h-64 bg-white/10 rounded-full blur-3xl" />
          <div className="absolute bottom-[-5%] left-[-5%] w-48 h-48 bg-natural-terracotta/20 rounded-full blur-2xl" />
        </div>

        <div className="p-8 lg:p-16 flex flex-col justify-center bg-natural-cream/30">
          <div className="max-w-sm mx-auto w-full">
            <h2 className="text-3xl font-normal text-natural-text-main font-serif">Welcome back</h2>
            <p className="text-natural-text-light mt-2 mb-8 italic font-serif">Please enter your details to sign in.</p>

            <form onSubmit={handleLogin} className="flex flex-col gap-6">
              <div>
                <label className="text-[10px] font-bold text-natural-text-light mb-2 block uppercase tracking-wider">Username</label>
                <input 
                  type="text" 
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  className="w-full bg-white border border-natural-border rounded-2xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none transition-all"
                  placeholder="admin"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-natural-text-light mb-2 block uppercase tracking-wider">Password</label>
                <input 
                  type="password" 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-white border border-natural-border rounded-2xl p-4 text-natural-text-main focus:ring-2 focus:ring-natural-green outline-none transition-all"
                  placeholder="••••••••"
                />
              </div>
              {error && <p className="text-natural-terracotta text-sm font-bold">{error}</p>}
              <button 
                type="submit" 
                className="w-full bg-natural-green text-white p-5 rounded-2xl font-bold text-lg hover:bg-natural-green/90 transition-all transform active:scale-[0.98] shadow-lg shadow-natural-green/20"
              >
                Sign In
              </button>
            </form>

            <div className="mt-8 pt-8 border-t border-natural-border flex flex-col items-center gap-2">
              <p className="text-natural-text-light text-[10px] font-bold uppercase tracking-wider">Demo Access:</p>
              <div className="flex gap-4">
                <span className="text-[9px] font-bold bg-natural-sage text-natural-text-main px-3 py-1 rounded-full border border-natural-border">Admin: admin123</span>
                <span className="text-[9px] font-bold bg-natural-sage text-natural-text-main px-3 py-1 rounded-full border border-natural-border">Staff: staff123</span>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

// --- App Root ---

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const saved = localStorage.getItem('user');
    if (saved) setUser(JSON.parse(saved));
  }, []);

  const handleLogin = (u: User) => {
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u));
    navigate('/');
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('user');
    navigate('/login');
  };

  if (!user) {
    return (
      <Routes>
        <Route path="*" element={<Login onLogin={handleLogin} />} />
      </Routes>
    );
  }

  return (
    <div className="min-h-screen bg-natural-cream flex">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 bottom-0 w-72 bg-natural-sage border-r border-natural-border hidden lg:flex flex-col p-8 z-30">
        <div className="flex items-center gap-3 mb-12 px-2">
          <div className="bg-natural-green p-2 rounded-xl">
            <Heart className="w-6 h-6 text-white fill-white" />
          </div>
          <span className="text-xl font-normal text-natural-text-main tracking-tight font-serif italic">FreeCare Connect</span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          <SidebarItem icon={LayoutDashboard} label="Overview" to="/" />
          <SidebarItem icon={Users} label="Residents" to="/residents" />
          <SidebarItem icon={DollarSign} label="Donations" to="/donations" />
          {user.role === 'admin' && (
            <div className="mt-8 pt-8 border-t border-natural-border">
              <p className="px-4 text-[10px] font-bold text-natural-text-light uppercase tracking-widest mb-4">Management</p>
              <SidebarItem icon={Activity} label="Care Logs" to="/logs" />
            </div>
          )}
        </nav>

        <div className="mt-auto pt-6 border-t border-natural-border">
          <div className="flex items-center gap-3 px-2 mb-6">
            <div className="w-10 h-10 rounded-2xl bg-natural-green text-white flex items-center justify-center font-bold uppercase shadow-sm">
              {user.username[0]}
            </div>
            <div>
              <p className="text-sm font-bold text-natural-text-main">{user.username}</p>
              <p className="text-[10px] font-bold text-natural-text-light uppercase tracking-wider">{user.role}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-natural-terracotta hover:bg-natural-terracotta/10 rounded-xl transition-colors font-semibold"
          >
            <LogOut className="w-5 h-5" />
            <span className="text-sm">Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:ml-72 min-h-screen relative">
        <header className="sticky top-0 right-0 left-0 h-20 bg-natural-cream/80 backdrop-blur-md border-b border-natural-border px-8 flex items-center justify-between lg:justify-end z-20">
          <div className="lg:hidden flex items-center gap-3">
            <Heart className="w-6 h-6 text-natural-green fill-natural-green" />
            <span className="font-serif italic font-bold">FreeCare</span>
          </div>
          <div className="flex items-center gap-6">
            <div className="hidden md:flex items-center gap-2 bg-white border border-natural-border px-4 py-2 rounded-xl text-natural-text-light text-sm shadow-sm">
              <Search className="w-4 h-4" />
              <input type="text" placeholder="Search records..." className="bg-transparent outline-none border-none w-48 text-natural-text-main" />
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-sm font-bold text-natural-text-main uppercase tracking-tight leading-none">{user.username}</div>
                <div className="text-[10px] font-bold text-natural-text-light uppercase tracking-widest">{user.role}</div>
              </div>
              <div className="w-10 h-10 rounded-full bg-natural-sage border border-natural-border flex items-center justify-center cursor-pointer shadow-inner">
                <Users className="w-5 h-5 text-natural-green" />
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-[1400px] mx-auto pb-12">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/residents" element={<ResidentsList />} />
            <Route path="/donations" element={<DonationsList />} />
            <Route path="*" element={<Dashboard />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}
