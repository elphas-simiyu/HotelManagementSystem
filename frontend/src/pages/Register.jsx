import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Field from '../components/common/Field';
import { Spinner } from '../components/common/Feedback';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '' });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try { await register({ ...f, phone: f.phone || undefined }); toast.success('Account created'); navigate(state?.from || '/account', { replace: true }); }
    catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-center text-4xl text-pine-900">Create your account</h1>
      <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
        <Field label="Full name"><input className="input" autoComplete="name" value={f.name} onChange={set('name')} required minLength="2" /></Field>
        <Field label="Email"><input type="email" className="input" autoComplete="email" value={f.email} onChange={set('email')} required /></Field>
        <Field label="Phone (optional)"><input type="tel" className="input" autoComplete="tel" value={f.phone} onChange={set('phone')} /></Field>
        <Field label="Password" hint="At least 8 characters."><input type="password" className="input" autoComplete="new-password" value={f.password} onChange={set('password')} required minLength="8" /></Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner />} Sign up</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">Already registered? <Link to="/login" state={state} className="font-semibold text-pine-800 underline">Log in</Link></p>
    </div>
  );
}
