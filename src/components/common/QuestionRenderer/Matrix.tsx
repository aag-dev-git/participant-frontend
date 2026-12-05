interface MatrixProps {
  question: {
    rows?: Array<{ id: string; label: string }>;
    columns?: Array<{ id: string; label: string }>;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const Matrix = ({ question, value, onChange }: MatrixProps) => {
  const rows = question.rows || [
    { id: 'frontend', label: 'Frontend' },
    { id: 'backend', label: 'Backend' },
    { id: 'devops', label: 'DevOps' },
  ];
  const columns = question.columns || [
    { id: '1', label: 'Poor' },
    { id: '2', label: 'Fair' },
    { id: '3', label: 'Good' },
    { id: '4', label: 'Very Good' },
    { id: '5', label: 'Excellent' },
  ];
  const ratings = (value as Record<string, string>) || {};

  const handleRatingChange = (rowId: string, columnId: string) => {
    onChange({ ...ratings, [rowId]: columnId });
  };

  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full border-collapse bg-white dark:bg-gray-900">
        <thead>
          <tr>
            <th className="p-3 text-left border-b border-gray-200 dark:border-gray-700 sticky left-0 bg-white dark:bg-gray-900 z-10"></th>
            {columns.map((col) => (
              <th
                key={col.id}
                className="p-3 text-center border-b border-gray-200 dark:border-gray-700 text-xs sm:text-sm min-w-[80px] text-gray-900 dark:text-white"
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td className="p-3 border-b border-r text-xs sm:text-sm border-gray-200 dark:border-gray-700 font-medium sticky left-0 bg-white dark:bg-gray-900 z-10 text-gray-900 dark:text-white">
                {row.label}
              </td>
              {columns.map((col) => (
                <td
                  key={col.id}
                  className="p-3 border-b border-gray-200 dark:border-gray-700 text-center min-w-[80px] bg-white dark:bg-gray-900"
                >
                  <label className="relative flex cursor-pointer items-center justify-center">
                    <input
                      type="radio"
                      name={`matrix-${row.id}`}
                      checked={ratings[row.id] === col.id}
                      onChange={() => handleRatingChange(row.id, col.id)}
                      className="sr-only peer"
                    />
                    <span
                      className={`flex sm:h-5 sm:w-5 h-4 w-4 items-center justify-center rounded-full border-[1.25px] transition-all ${
                        ratings[row.id] === col.id
                          ? 'border-purple-500 bg-purple-500 peer-focus:ring-2 peer-focus:ring-purple-500 peer-focus:ring-offset-2 peer-focus:ring-offset-white dark:peer-focus:ring-offset-gray-900'
                          : 'bg-transparent border-gray-300 dark:border-gray-700 peer-focus:ring-2 peer-focus:ring-purple-500 peer-focus:ring-offset-2 peer-focus:ring-offset-white dark:peer-focus:ring-offset-gray-900'
                      }`}
                    >
                      <span
                        className={`sm:h-2 sm:w-2 h-1.5 w-1.5 rounded-full bg-white ${
                          ratings[row.id] === col.id ? 'block' : 'hidden'
                        }`}
                      ></span>
                    </span>
                  </label>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Matrix;
