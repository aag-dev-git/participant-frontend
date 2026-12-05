interface RankingProps {
  question: {
    options?: Array<{ id: string; value: string; label: string }>;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const Ranking = ({ question, value, onChange }: RankingProps) => {
  if (!question.options) return null;

  const rankings =
    (value as Array<{ id: string; rank: number }>) ||
    question.options.map((opt, idx) => ({ id: opt.id, rank: idx + 1 }));

  const handleRankChange = (id: string, newRank: number) => {
    const updated = rankings.map((item) => {
      if (item.id === id) return { ...item, rank: newRank };
      if (item.rank === newRank) return { ...item, rank: item.rank || 1 };
      return item;
    });
    onChange(updated);
  };

  const sortedOptions = [...question.options].sort((a, b) => {
    const rankA = rankings.find((r) => r.id === a.id)?.rank || 999;
    const rankB = rankings.find((r) => r.id === b.id)?.rank || 999;
    return rankA - rankB;
  });

  return (
    <div className="w-full space-y-2 sm:space-y-3">
      {sortedOptions.map((option, index) => {
        const ranking = rankings.find((r) => r.id === option.id);
        return (
          <div
            key={option.id}
            className="flex items-center gap-2 sm:gap-3 p-2 sm:p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-800"
          >
            <span className="w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center bg-purple-500 text-white rounded-full font-semibold text-xs sm:text-sm">
              {index + 1}
            </span>
            <span className="flex-1 text-sm sm:text-base truncate text-gray-900 dark:text-white">
              {option.label}
            </span>
            <select
              value={ranking?.rank || index + 1}
              onChange={(e) => handleRankChange(option.id, parseInt(e.target.value))}
              className="px-2 py-1.5 sm:px-3 sm:py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-xs sm:text-sm min-w-[3rem] sm:min-w-[4rem]"
            >
              {question.options?.map((opt, idx) => (
                <option key={opt.id} value={idx + 1}>
                  {idx + 1}
                </option>
              ))}
            </select>
          </div>
        );
      })}
    </div>
  );
};

export default Ranking;
