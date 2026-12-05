import Radio from '../../form/input/Radio';
import { cn } from '../../../utils/cn';

interface SingleSelectProps {
  question: {
    options?: Array<{ id: string; value: string; label: string }>;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const SingleSelect = ({ question, value, onChange }: SingleSelectProps) => {
  if (!question.options) return null;
  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {question.options.map((option) => (
        <Radio
          key={option.id}
          id={option.id}
          name={`single_select_${option.id}`}
          value={option.value}
          checked={value === option.value}
          onChange={(v) => onChange(v)}
          label={option.label}
          labelPosition="right"
          className={cn(
            'sm:p-4 p-3 border dark:border-gray-700 border-gray-200 rounded-xl hover:border-purple-300 dark:hover:border-purple-600 dark:hover:bg-purple-900/10 hover:bg-purple-50 transition-colors',
            value === option.value &&
              'border-purple-400 dark:border-purple-600 dark:bg-purple-900/20 bg-purple-50',
          )}
        />
      ))}
    </div>
  );
};

export default SingleSelect;
