import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import Field from '../components/common/Field';
import { Spinner } from '../components/common/Feedback';
import { useAuth } from '../context/AuthContext';
import { errorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [f, setF] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const user = await login(f);
      navigate(state?.from || (user.role === 'ADMIN' ? '/admin' : '/account'), { replace: true });
    } catch (err) { toast.error(errorMessage(err)); } finally { setBusy(false); }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <h1 className="text-center text-4xl text-pine-900">Welcome back</h1>
      <form onSubmit={submit} className="card mt-8 space-y-4 p-6">
        <Field label="Email"><input type="email" className="input" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></Field>
        <Field label="Password"><input type="password" className="input" autoComplete="current-password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required /></Field>
        <button className="btn btn-primary w-full" disabled={busy}>{busy && <Spinner />} Log in</button>
      </form>
      <p className="mt-5 text-center text-sm text-slate-600">New here? <Link to="/register" state={state} className="font-semibold text-pine-800 underline">Create an account</Link></p>
    </div>
  );
}
