export function DataTable({ columns, data = [], keyExtractor, emptyMessage = 'No records found.' }) {
  if (!data.length) {
    return (
      <div className="glass-card rounded-3xl p-10 text-center text-sm text-slate-500 bg-white">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="glass-card overflow-hidden rounded-3xl bg-white">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50">
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={`px-5 py-4 text-xs font-bold uppercase tracking-wider text-slate-500 ${
                    col.className || ''
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((row, idx) => (
              <tr
                key={keyExtractor ? keyExtractor(row) : row._id || idx}
                className="transition-colors hover:bg-slate-50/90"
              >
                {columns.map((col) => (
                  <td key={col.key} className={`px-5 py-4 align-middle ${col.cellClassName || ''}`}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
