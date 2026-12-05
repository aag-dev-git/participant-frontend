import { cn } from '../../../utils/cn';

interface MultiSelectCheckboxProps {
  id: string;
  label: string;
  checked: boolean;
  onChange: () => void;
  labelPosition?: 'left' | 'right';
}

const MultiSelectCheckbox = ({
  id,
  label,
  checked,
  onChange,
  labelPosition = 'right',
}: MultiSelectCheckboxProps) => {
  return (
    <label
      className={cn(
        'sm:p-4 p-3 border dark:border-gray-700 border-gray-200 rounded-xl hover:border-purple-300 dark:hover:border-purple-600 dark:hover:bg-purple-900/10 hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-3',
        checked && 'border-purple-400 dark:border-purple-600 dark:bg-purple-900/20 bg-purple-50',
        labelPosition === 'left' && 'justify-between',
      )}
    >
      {labelPosition === 'left' && (
        <span className=" text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-200">
          {label}
        </span>
      )}
      <div className="relative w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0 flex items-center justify-center">
        <input
          type="checkbox"
          id={id}
          checked={checked}
          onChange={onChange}
          className="absolute w-4 h-4 sm:w-5 sm:h-5 appearance-none cursor-pointer dark:border-gray-600 border border-gray-300 checked:border-transparent rounded checked:bg-purple-500"
        />
        {checked && (
          <svg
            className="pointer-events-none w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 z-10"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 14 14"
            fill="none"
          >
            <path
              d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
              stroke="white"
              strokeWidth="1.94437"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      {labelPosition === 'right' && (
        <span className="text-xs sm:text-sm font-medium text-gray-800 dark:text-gray-200">
          {label}
        </span>
      )}
    </label>
  );
};

export default MultiSelectCheckbox;
