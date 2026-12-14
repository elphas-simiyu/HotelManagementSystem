import { Link } from 'react-router-dom';
export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-24 text-center">
      <h1 className="text-5xl text-pine-900">Page not found</h1>
      <p className="mt-3 text-slate-600">That page does not exist or has moved.</p>
      <Link to="/" className="btn btn-primary mt-6">Back to home</Link>
    </div>
  );
}
