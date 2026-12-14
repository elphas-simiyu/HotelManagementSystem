import { Spinner } from '../common/Feedback';

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
    <div><h1 className="text-2xl font-bold text-slate-900">{title}</h1>{subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}</div>
    {action}
  </div>
);

export function DataTable({ columns, rows, loading, empty = 'Nothing here yet.', rowKey = (r) => r.id }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[40rem] text-left text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
          <tr>{columns.map((c) => <th key={c.header} className={`px-4 py-3 ${c.className || ''}`}>{c.header}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading ? <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500"><Spinner className="mx-auto h-5 w-5" /></td></tr>
            : !rows?.length ? <tr><td colSpan={columns.length} className="px-4 py-10 text-center text-slate-500">{empty}</td></tr>
            : rows.map((r) => <tr key={rowKey(r)} className="align-top hover:bg-slate-50">{columns.map((c) => <td key={c.header} className={`px-4 py-3 ${c.className || ''}`}>{c.render ? c.render(r) : r[c.key]}</td>)}</tr>)}
        </tbody>
      </table>
    </div>
  );
}

export const FilterBar = ({ children }) => <div className="mb-4 flex flex-wrap items-end gap-3">{children}</div>;
