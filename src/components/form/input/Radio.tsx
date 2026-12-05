import { useRef } from 'react';
import { cn } from '../../../utils/cn';

interface RadioProps {
  id: string; // Unique ID for the radio button
  name: string; // Radio group name
  value: string; // Value of the radio button
  checked: boolean; // Whether the radio button is checked
  label: string; // Label for the radio button
  onChange: (value: string) => void; // Handler for value change
  className?: string; // Optional additional classes
  disabled?: boolean; // Optional disabled state for the radio button
  labelPosition?: 'left' | 'right'; // Optional label position
}

const Radio: React.FC<RadioProps> = ({
  id,
  name,
  value,
  checked,
  label,
  onChange,
  className = '',
  disabled = false,
  labelPosition = 'left',
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
      onChange(value);
    }
  };

  return (
    <div
      className={cn(
        `relative flex cursor-pointer select-none items-center gap-3 text-xs sm:text-sm font-medium outline-none ${
          disabled
            ? 'text-gray-300 dark:text-gray-600 cursor-not-allowed'
            : 'text-gray-700 dark:text-gray-400'
        }`,
        className,
      )}
      onClick={handleClick}
    >
      <input
        id={id}
        name={name}
        type="radio"
        value={value}
        checked={checked}
        onChange={() => !disabled && onChange(value)} // Prevent onChange when disabled
        className="peer sr-only"
        disabled={disabled} // Disable input
      />
      <div className="absolute inset-0  rounded-xl ring-2 ring-brand-500 ring-offset-2 opacity-0 transition-opacity peer-focus:opacity-100 pointer-events-none dark:ring-offset-gray-900"></div>
      <label htmlFor={id} className="flex items-center gap-3 cursor-pointer w-full">
        {labelPosition === 'right' ? label : null}
        <span
          className={`flex sm:h-5 sm:w-5 h-4 w-4 items-center justify-center rounded-full border-[1.25px] ${
            checked
              ? 'border-brand-500 bg-brand-500'
              : 'bg-transparent border-gray-300 dark:border-gray-700'
          } ${
            disabled ? 'bg-gray-100 dark:bg-gray-700 border-gray-200 dark:border-gray-700' : ''
          } ${labelPosition === 'right' ? ' absolute right-4' : ''}`}
        >
          <span
            className={`sm:h-2 sm:w-2 h-1.5 w-1.5 rounded-full bg-white ${
              checked ? 'block' : 'hidden'
            }`}
          ></span>
        </span>
        {labelPosition === 'left' ? label : null}
      </label>
    </div>
  );
};

export default Radio;
