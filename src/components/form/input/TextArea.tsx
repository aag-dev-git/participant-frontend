import React from 'react';

interface TextareaProps {
  placeholder?: string; // Placeholder text
  rows?: number; // Number of rows
  value?: string; // Current value
  onChange?: (value: string) => void; // Change handler
  className?: string; // Additional CSS classes
  disabled?: boolean; // Disabled state
  error?: boolean; // Error state
  hint?: string; // Hint text to display
  maxLength?: number; // Maximum character count
  showCharCount?: boolean; // Show character count
  minLength?: number; // Minimum character count
}

const TextArea: React.FC<TextareaProps> = ({
  placeholder = 'Enter your message', // Default placeholder
  rows = 3, // Default number of rows
  value = '', // Default value
  onChange, // Callback for changes
  className = '', // Additional custom styles
  disabled = false, // Disabled state
  error = false, // Error state
  hint = '', // Default hint text
  maxLength, // Maximum character count
  showCharCount = false, // Show character count
  minLength, // Minimum character count
}) => {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newValue = e.target.value;
    if (maxLength && newValue.length > maxLength) {
      return;
    }
    if (onChange) {
      onChange(newValue);
    }
  };

  const hasMinLengthError = minLength && value.length > 0 && value.length < minLength;

  let textareaClasses = `w-full rounded-lg border px-4 py-2.5 text-sm shadow-theme-xs focus:outline-hidden ${className} `;

  if (disabled) {
    textareaClasses += ` bg-gray-100 opacity-50 text-gray-500 border-gray-300 cursor-not-allowed opacity40 dark:bg-gray-800 dark:text-gray-400 dark:border-gray-700`;
  } else if (error || hasMinLengthError) {
    textareaClasses += ` bg-transparent  border-gray-300 focus:border-error-300 focus:ring-3 focus:ring-error-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-error-800`;
  } else {
    textareaClasses += ` bg-transparent text-gray-900 dark:text-gray-300 text-gray-900 border-gray-300 focus:border-brand-300 focus:ring-3 focus:ring-brand-500/10 dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:focus:border-brand-800`;
  }

  return (
    <div className="relative">
      <textarea
        placeholder={placeholder}
        rows={rows}
        value={value}
        onChange={handleChange}
        disabled={disabled}
        maxLength={maxLength}
        className={textareaClasses}
      />
      {(hint || showCharCount || hasMinLengthError || minLength) && (
        <div className="mt-2 flex justify-between items-center">
          <div className="flex-1">
            {hint && (
              <p
                className={`text-sm ${
                  error ? 'text-error-500' : 'text-gray-500 dark:text-gray-400'
                }`}
              >
                {hint}
              </p>
            )}
            {hasMinLengthError ? (
              <p className="text-sm text-error-500">Min {minLength} required</p>
            ) : (
              minLength && (
                <p className="text-sm text-gray-500 dark:text-gray-400">Min {minLength} required</p>
              )
            )}
          </div>
          {showCharCount && maxLength && (
            <p
              className={`text-sm ${
                value.length > maxLength ? 'text-error-500' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              {value.length}/{maxLength}
            </p>
          )}
        </div>
      )}
    </div>
  );
};

export default TextArea;
