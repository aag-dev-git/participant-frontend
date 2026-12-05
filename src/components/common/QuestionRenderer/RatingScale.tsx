interface RatingScaleProps {
  question: {
    min?: number;
    max?: number;
    minLabel?: string;
    maxLabel?: string;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const RatingScale = ({ question, value, onChange }: RatingScaleProps) => {
  const min = question.min || 1;
  const max = question.max || 5;
  const rating = (value as number) || min;

  return (
    <div className="w-full">
      <div className="flex justify-between items-center mb-2">
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {question.minLabel || 'Poor'}
        </span>
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {question.maxLabel || 'Excellent'}
        </span>
      </div>
      <div className="flex justify-between">
        {Array.from({ length: max - min + 1 }, (_, i) => {
          const num = min + i;
          return (
            <button
              key={num}
              type="button"
              onClick={() => onChange(num)}
              className={`sm:w-12 sm:h-12 w-10 h-10 rounded-full border-1 font-semibold transition-colors ${
                rating === num
                  ? 'bg-purple-500 border-purple-500 text-white'
                  : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-purple-400 dark:hover:border-purple-500'
              }`}
            >
              {num}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default RatingScale;
