import { cn } from '../../utils/cn';
import { forwardRef } from 'react';

interface CardProps {
  children?: React.ReactNode;
  className?: string;
}

const CardComponent = forwardRef<HTMLDivElement, CardProps>(({ children, className }, ref) => {
  return (
    <div
      ref={ref}
      className={cn(
        className,
        'bg-white dark:bg-gray-900 overflow-hidden rounded-3xl shadow-lg border border-gray-200 dark:border-gray-700',
      )}
    >
      {children}
    </div>
  );
});

CardComponent.displayName = 'Card';

const Card = CardComponent as typeof CardComponent & {
  Header: typeof CardHeader;
  Body: typeof CardBody;
  Footer: typeof CardFooter;
};

const CardHeader = ({ children }: { children?: React.ReactNode }) => {
  return (
    <div className=" border-b px-4 sm:p-8 py-4 sm:py-6 border-gray-200 dark:border-gray-700">
      {children}
    </div>
  );
};

Card.Header = CardHeader;

const CardBody = forwardRef<HTMLDivElement, { children?: React.ReactNode }>(({ children }, ref) => {
  return (
    <div ref={ref} className="px-4 sm:p-8 py-4 dark:bg-gray-900 bg-white">
      {children}
    </div>
  );
});

CardBody.displayName = 'Card.Body';

Card.Body = CardBody;

const CardFooter = ({ children }: { children?: React.ReactNode }) => {
  return (
    <div className="px-4 sm:p-8 py-4 sm:py-6 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
      {children}
    </div>
  );
};

Card.Footer = CardFooter;

export default Card;
