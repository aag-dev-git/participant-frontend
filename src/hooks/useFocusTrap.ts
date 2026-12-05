import { useEffect, RefObject, useRef } from 'react';

interface UseFocusToFirstElementOptions {
  containerRef: RefObject<HTMLElement | null>;
  deps?: React.DependencyList;
}

const useFocusToFirstElement = ({ containerRef, deps = [] }: UseFocusToFirstElementOptions) => {
  const lastInteractionWasKeyboard = useRef(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab' || (e.shiftKey && e.key === 'Tab')) {
        lastInteractionWasKeyboard.current = true;
      }
    };

    const handleMouseDown = () => {
      lastInteractionWasKeyboard.current = false;
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleMouseDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  useEffect(() => {
    if (!containerRef.current || !lastInteractionWasKeyboard.current) return;

    // Use setTimeout to ensure React has fully rendered the new content
    const timeoutId = setTimeout(() => {
      const container = containerRef.current;
      if (!container) return;

      const focusableElements = container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements[0] as HTMLElement;

      firstElement?.focus();
    }, 50);

    return () => clearTimeout(timeoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps]);
};

export default useFocusToFirstElement;
