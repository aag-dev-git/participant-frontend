import InputField from '../../form/input/InputField';

interface TextFieldProps {
  question: {
    placeholder?: string;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const TextField = ({ question, value, onChange }: TextFieldProps) => {
  return (
    <InputField
      type="text"
      value={(value as string) || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder={question.placeholder || 'Enter your answer'}
      className="w-full"
    />
  );
};

export default TextField;
