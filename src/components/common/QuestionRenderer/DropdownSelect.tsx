import Select from '../../form/Select';

interface DropdownSelectProps {
  question: {
    options?: Array<{ id: string; value: string; label: string }>;
    placeholder?: string;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const DropdownSelect = ({ question, value, onChange }: DropdownSelectProps) => {
  if (!question.options) return null;

  const options = question.options.map((opt) => ({
    value: opt.value,
    label: opt.label,
  }));

  return (
    <div className="relative">
      <Select
        options={options}
        value={(value as string) || ''}
        onChange={(val) => onChange(val)}
        placeholder={question.placeholder || 'Select an option'}
        className="w-full"
      />
      <div className="absolute right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
        <svg
          className="w-5 h-5 text-gray-500"
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M4.79175 7.39551L10.0001 12.6038L15.2084 7.39551" />
        </svg>
      </div>
    </div>
  );
};

export default DropdownSelect;
