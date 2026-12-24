
import React, { useEffect, useState } from 'react';
import {
  Routes, Route, Link, Navigate, useNavigate, useLocation
} from 'react-router-dom';
import {
  ShieldCheck, LogOut, ArrowRight, Search, CheckCircle2,
  AlertCircle, ClipboardList, LockKeyhole, Check, X, Award
} from 'lucide-react';
import { STATES } from './data';
import { apiRequest } from './api';

function Header() {
  const loc = useLocation();
  const admin = !!sessionStorage.getItem('cv_token');

  return (
    <header className="topbar">
      <Link to="/" className="brand">
        <span className="brand-mark"><ShieldCheck size={18}/></span>
        CredVault
      </Link>
      <nav>
        <Link className={loc.pathname === '/' ? 'active' : ''} to="/">Home</Link>
        {admin ? (
          <button className="nav-logout" onClick={() => {
            sessionStorage.removeItem('cv_token');
            window.location.href = '/admin/login';
          }}>
            <LogOut size={14}/> Logout
          </button>
        ) : (
          <Link to="/admin/login">Admin</Link>
        )}
      </nav>
    </header>
  );
}

function Shell({ children }) {
  return <>
    <Header/>
    <main className="main-wrap">{children}</main>
    <footer>© 2026 CredVault <span>Secure certificate services</span></footer>
  </>;
}

function Home() {
  return (
    <section className="hero">
      <div className="hero-glow"/>
      <div className="hero-icon"><ShieldCheck size={34}/></div>
      <p className="eyebrow">TRUSTED · SECURE · VERIFIED</p>
      <h1>Cred<span>Vault</span></h1>
      <p className="hero-copy">
        The digital platform for secure certificate issuance and verification.
      </p>
      <div className="hero-actions">
        <Link className="btn primary" to="/request">
          Request Certificate <ArrowRight size={16}/>
        </Link>
        <Link className="btn secondary" to="/track">Track Application</Link>
        <Link className="btn secondary" to="/verify">Verify Certificate</Link>
      </div>
      <div className="trust-row">
        <span><CheckCircle2 size={14}/> Easy application</span>
        <span><LockKeyhole size={14}/> Secure verification</span>
      </div>
    </section>
  );
}

function Card({ title, subtitle, children }) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <h2>{title}</h2>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

function Notice({ type = 'success', children }) {
  return (
    <div className={`notice ${type}`}>
      <span>
        {type === 'success'
          ? <CheckCircle2 size={17}/>
          : <AlertCircle size={17}/>}
      </span>
      {children}
    </div>
  );
}

function Request() {
  const [form, setForm] = useState({
    name: '', phone: '', gender: 'Male', city: '', state: ''
  });
  const [result, setResult] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const change = e =>
    setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError('');
    setResult('');

    if (
      !form.name.trim() ||
      !/^\d{10}$/.test(form.phone) ||
      !form.city.trim() ||
      !form.state
    ) {
      setError('Please complete all fields. Enter a valid 10-digit phone number.');
      return;
    }

    try {
      setLoading(true);

      const data = await apiRequest('/applications', {
        method: 'POST',
        body: JSON.stringify(form)
      });

      setResult(data.applicationId);
      setForm({
        name: '', phone: '', gender: 'Male', city: '', state: ''
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title="Request Certificate"
      subtitle="Enter your details to submit a new certificate application.">
      <form onSubmit={submit} className="form">
        <label>Full Name
          <input name="name" value={form.name} onChange={change}
            placeholder="Enter your full name"/>
        </label>

        <label>Phone Number
          <input name="phone" value={form.phone} onChange={change}
            inputMode="numeric" maxLength="10"
            placeholder="10-digit mobile number"/>
        </label>

        <fieldset>
          <legend>Gender</legend>
          <div className="radio-row">
            {['Male', 'Female', 'Other'].map(g => (
              <label className="radio" key={g}>
                <input type="radio" name="gender" value={g}
                  checked={form.gender === g} onChange={change}/>
                {g}
              </label>
            ))}
          </div>
        </fieldset>

        <label>City
          <input name="city" value={form.city} onChange={change}
            placeholder="Enter your city"/>
        </label>

        <label>State
          <select name="state" value={form.state} onChange={change}>
            <option value="">Select State</option>
            {STATES.map(s => <option key={s}>{s}</option>)}
          </select>
        </label>

        <button className="btn primary full" disabled={loading}>
          {loading ? 'Submitting...' : 'Submit Application'}
          <ArrowRight size={16}/>
        </button>

        {error && <Notice type="error">{error}</Notice>}

        {result && (
          <Notice>
            Your application was submitted successfully!
            <br/>
            Application ID: <b>{result}</b>
            <br/>
            Please save this ID to track your application.
          </Notice>
        )}
      </form>
    </Card>
  );
}

function Lookup({ verify = false }) {
  const [id, setId] = useState('');
  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError('');
    setItem(null);

    const value = id.trim().toUpperCase();

    if (!value) {
      setError('Please enter an ID.');
      return;
    }

    try {
      setLoading(true);

      const data = verify
        ? await apiRequest(`/certificates/verify/${encodeURIComponent(value)}`)
        : await apiRequest(`/applications/track/${encodeURIComponent(value)}`);

      setItem(verify
        ? {
            id: data.certificateId,
            name: data.name,
            phone: data.phone,
            issuedOn: data.issuedOn,
            status: data.status
          }
        : {
            id: data.applicationId,
            name: data.name,
            submittedAt: data.submittedAt,
            status: data.status
          }
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title={verify ? 'Verify Certificate' : 'Track Application'}
      subtitle={verify
        ? 'Check the authenticity and current status of a certificate.'
        : 'Enter your Application ID to check the latest status.'}>

      <form className="form" onSubmit={submit}>
        <label>{verify ? 'Certificate ID' : 'Application ID'}
          <input value={id} onChange={e => setId(e.target.value)}
            placeholder={verify ? 'Enter Certificate ID' : 'Enter Application ID'}/>
        </label>

        <button className="btn primary full" disabled={loading}>
          {loading ? 'Checking...' : verify ? 'Verify' : 'Track'}
          <Search size={16}/>
        </button>
      </form>

      {error && <Notice type="error">{error}</Notice>}

      {item && (
        <div className="result-card">
          <div className="result-head">
            <b>{verify ? 'Certificate Details' : 'Application Details'}</b>
            <span className={`status ${item.status.toLowerCase()}`}>
              {item.status}
            </span>
          </div>

          <div className="details-grid">
            <div><small>Name</small><b>{item.name}</b></div>
            {item.phone && <div><small>Phone</small><b>{item.phone}</b></div>}

            {verify ? (
              <>
                <div><small>Issued On</small><b>{item.issuedOn}</b></div>
                <div><small>Certificate ID</small><b>{item.id}</b></div>
              </>
            ) : (
              <>
                <div><small>Submitted On</small><b>{item.submittedAt}</b></div>
                <div><small>Application ID</small><b>{item.id}</b></div>
              </>
            )}
          </div>

          {verify && item.status === 'Revoked' && (
            <Notice type="error">
              This certificate has been revoked and is no longer valid.
            </Notice>
          )}
        </div>
      )}
    </Card>
  );
}

function AdminLogin() {
  const nav = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function login(e) {
    e.preventDefault();
    setError('');

    try {
      setLoading(true);

      const data = await apiRequest('/admin/login', {
        method: 'POST',
        body: JSON.stringify({ username, password })
      });

      sessionStorage.setItem('cv_token', data.token);
      nav('/admin/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card title="Admin Login"
      subtitle="Sign in to manage certificate applications.">
      <form className="form" onSubmit={login}>
        <label>Username
          <input value={username}
            onChange={e => setUsername(e.target.value)}/>
        </label>

        <label>Password
          <input type="password" value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="Enter your admin password"/>
        </label>

        <button className="btn primary full" disabled={loading}>
          {loading ? 'Signing in...' : 'Login'}
          <ArrowRight size={16}/>
        </button>

        {error && <Notice type="error">{error}</Notice>}
      </form>
    </Card>
  );
}

function Protected({ children }) {
  return sessionStorage.getItem('cv_token')
    ? children
    : <Navigate to="/admin/login" replace/>;
}

function AdminDashboard() {
  const [tab, setTab] = useState('applications');
  const [apps, setApps] = useState([]);
  const [certs, setCerts] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    try {
      setError('');
      const [appData, certData] = await Promise.all([
        apiRequest('/admin/applications'),
        apiRequest('/admin/certificates')
      ]);

      setApps(appData.applications);
      setCerts(certData.certificates);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function action(path) {
    try {
      setError('');

      await apiRequest(path, { method: 'PATCH' });

      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  if (loading) return <Card title="Admin Dashboard">Loading data...</Card>;

  return (
    <div className="admin-page">
      <div className="admin-title">
        <div>
          <p className="eyebrow">CONTROL CENTER</p>
          <h1>Admin Dashboard</h1>
          <p>Review applications and manage issued certificates.</p>
        </div>

        <div className="admin-stats">
          <span><b>{apps.length}</b>Applications</span>
          <span><b>{certs.length}</b>Certificates</span>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'applications' ? 'selected' : ''}
          onClick={() => setTab('applications')}>
          <ClipboardList size={15}/> Applications
        </button>

        <button className={tab === 'certificates' ? 'selected' : ''}
          onClick={() => setTab('certificates')}>
          <Award size={15}/> Certificates
        </button>
      </div>

      {error && <Notice type="error">{error}</Notice>}

      {tab === 'applications' ? (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>APP ID</th><th>NAME</th><th>PHONE</th>
                <th>GENDER</th><th>CITY</th><th>STATE</th>
                <th>STATUS</th><th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {apps.map(a => (
                <tr key={a.applicationId}>
                  <td className="id-cell">{a.applicationId}</td>
                  <td>{a.name}</td>
                  <td>{a.phone}</td>
                  <td>{a.gender}</td>
                  <td>{a.city}</td>
                  <td>{a.state}</td>
                  <td>
                    <span className={`status ${a.status.toLowerCase()}`}>
                      {a.status}
                    </span>
                  </td>
                  <td>
                    <div className="actions">
                      <button disabled={a.status !== 'Pending'}
                        className="mini issue"
                        onClick={() => action(
                          `/admin/applications/${encodeURIComponent(a.applicationId)}/approve`
                        )}>
                        <Check size={13}/> Issue
                      </button>

                      <button disabled={a.status !== 'Pending'}
                        className="mini reject"
                        onClick={() => action(
                          `/admin/applications/${encodeURIComponent(a.applicationId)}/reject`
                        )}>
                        <X size={13}/> Reject
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {apps.length === 0 && <p className="empty">No applications yet.</p>}
        </div>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>CERT ID</th><th>NAME</th><th>PHONE</th>
                <th>CITY</th><th>STATE</th><th>ISSUED ON</th>
                <th>STATUS</th><th>ACTION</th>
              </tr>
            </thead>

            <tbody>
              {certs.map(c => (
                <tr key={c.certificateId}>
                  <td className="id-cell">{c.certificateId}</td>
                  <td>{c.name}</td>
                  <td>{c.phone}</td>
                  <td>{c.city}</td>
                  <td>{c.state}</td>
                  <td>{c.issuedOn}</td>
                  <td>
                    <span className={`status ${c.status.toLowerCase()}`}>
                      {c.status}
                    </span>
                  </td>
                  <td>
                    <button disabled={c.status === 'Revoked'}
                      className="mini reject"
                      onClick={() => action(
                        `/admin/certificates/${encodeURIComponent(c.certificateId)}/revoke`
                      )}>
                      Revoke
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {certs.length === 0 && <p className="empty">No certificates issued yet.</p>}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/request" element={<Request/>}/>
        <Route path="/track" element={<Lookup/>}/>
        <Route path="/verify" element={<Lookup verify/>}/>
        <Route path="/admin/login" element={<AdminLogin/>}/>
        <Route path="/admin/dashboard"
          element={<Protected><AdminDashboard/></Protected>}/>
        <Route path="*" element={<Navigate to="/" replace/>}/>
      </Routes>
    </Shell>
  );
}
