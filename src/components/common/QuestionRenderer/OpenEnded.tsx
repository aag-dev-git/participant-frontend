import TextArea from '../../form/input/TextArea';

interface OpenEndedProps {
  question: {
    placeholder?: string;
    rows?: number;
    maxLength?: number;
    showCharCount?: boolean;
    minLength?: number;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const OpenEnded = ({ question, value, onChange }: OpenEndedProps) => {
  return (
    <TextArea
      value={(value as string) || ''}
      onChange={(val) => onChange(val)}
      placeholder={question.placeholder || 'Enter your answer'}
      rows={question.rows || 4}
      maxLength={question.maxLength}
      showCharCount={question.showCharCount}
      minLength={question.minLength}
      className="w-full"
    />
  );
};

export default OpenEnded;
