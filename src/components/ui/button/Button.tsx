import { ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  size?: 'sm' | 'md' | 'icon' | 'lg';
  variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'cta' | 'ghost';
  startIcon?: ReactNode;
  endIcon?: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  children,
  size = 'md',
  variant = 'primary',
  startIcon,
  endIcon,
  onClick,
  className = '',
  disabled = false,
  type = 'button',
  loading = false,
}) => {
  const sizeClasses = {
    sm: 'sm:px-4 sm:py-3 px-3 py-2 text-sm ',
    md: 'px-5 py-3.5 text-sm',
    lg: 'px-4 py-3 text-md',
    icon: 'p-2',
  };

  const variantClasses = {
    primary:
      'bg-emerald-500 text-white shadow-theme-xs hover:bg-emerald-600 disabled:bg-emerald-300',
    secondary: 'bg-gray-200 text-gray-700 shadow-theme-xs hover:bg-gray-300 disabled:bg-gray-100',
    destructive: 'bg-red-500 text-white shadow-theme-xs hover:bg-red-600 disabled:bg-red-300',
    outline:
      'bg-white text-gray-700 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300',
    cta: 'px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-md transition-all shadow-sm disabled:cursor-not-allowed disabled:opacity-70',
    ghost:
      'text-gray-700 ring-inset hover:bg-gray-50 dark:text-gray-400 dark:ring-gray-700 dark:hover:bg-white/[0.03] dark:hover:text-gray-300',
  };

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg transition ${className} ${
        sizeClasses[size]
      } ${variantClasses[variant]} ${disabled || loading ? 'cursor-not-allowed opacity-50' : ''}`}
      onClick={onClick}
      disabled={disabled || loading}
    >
      {loading && <span className="animate-spin">⏳</span>}
      {startIcon && <span className="flex items-center">{startIcon}</span>}
      {children}
      {endIcon && <span className="flex items-center">{endIcon}</span>}
    </button>
  );
};

export default Button;
