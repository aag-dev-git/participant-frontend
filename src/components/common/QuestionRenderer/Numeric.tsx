import InputField from '../../form/input/InputField';

interface NumericProps {
  question: {
    placeholder?: string;
    min?: number;
    max?: number;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const Numeric = ({ question, value, onChange }: NumericProps) => {
  return (
    <InputField
      type="number"
      value={(value as string) || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.placeholder || 'Enter a number'}
      min={question.min?.toString()}
      max={question.max?.toString()}
      className="w-full"
    />
  );
};

export default Numeric;
