import MultiSelectCheckbox from './MultiSelectCheckbox';

interface MultiSelectProps {
  question: {
    options?: Array<{ id: string; value: string; label: string }>;
    placeholder?: string;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const MultiSelectRenderer = ({ question, value, onChange }: MultiSelectProps) => {
  if (!question.options) return null;

  const selectedValues = (value as string[]) || [];

  const handleToggle = (optionValue: string) => {
    const newSelected = selectedValues.includes(optionValue)
      ? selectedValues.filter((v) => v !== optionValue)
      : [...selectedValues, optionValue];
    onChange(newSelected);
  };

  return (
    <div className="flex flex-col gap-3 sm:gap-4">
      {question.options.map((option) => (
        <MultiSelectCheckbox
          key={option.id}
          id={option.id}
          label={option.label}
          checked={selectedValues.includes(option.value)}
          onChange={() => handleToggle(option.value)}
          labelPosition="left"
        />
      ))}
    </div>
  );
};

export default MultiSelectRenderer;
