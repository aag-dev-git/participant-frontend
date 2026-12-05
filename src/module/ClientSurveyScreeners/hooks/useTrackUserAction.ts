import { useCallback, useState } from 'react';

interface TrackUserActionOptions {
  actionType: string;
  step?: number;
  metadata?: Record<string, unknown>;
}

const useTrackUserAction = () => {
  const [isLoading, setIsLoading] = useState(false);

  const trackAction = useCallback(async (options: TrackUserActionOptions) => {
    const { actionType, step, metadata } = options;

    setIsLoading(true);

    try {
      // TODO: Replace with actual API call when available
      // Example:
      // await fetch('/api/user-action', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     actionType,
      //     step,
      //     metadata,
      //     timestamp: new Date().toISOString(),
      //   }),
      // });

      console.log('User action tracked:', {
        actionType,
        step,
        metadata,
        timestamp: new Date().toISOString(),
      });
    } finally {
      setIsLoading(false);
    }
  }, []);

  return { trackAction, isLoading };
};

export default useTrackUserAction;
