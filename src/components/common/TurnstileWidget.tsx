import { useEffect, useRef, useState } from 'react';

const TURNSTILE_SCRIPT_ID = 'cloudflare-turnstile-api';
const TURNSTILE_SCRIPT_URL =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

interface TurnstileApi {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      action: string;
      theme: 'auto';
      callback: (token: string) => void;
      'error-callback': () => void;
      'expired-callback': () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let scriptPromise: Promise<void> | null = null;

const loadTurnstileScript = (): Promise<void> => {
  if (window.turnstile) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise<void>((resolve, reject) => {
    let script = document.getElementById(TURNSTILE_SCRIPT_ID) as HTMLScriptElement | null;
    const isNewScript = !script;

    if (!script) {
      script = document.createElement('script');
      script.id = TURNSTILE_SCRIPT_ID;
      script.src = TURNSTILE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
    }

    const handleLoad = () => {
      if (window.turnstile) resolve();
      else {
        script?.remove();
        reject(new Error('Turnstile did not initialize'));
      }
    };
    const handleError = () => {
      script?.remove();
      reject(new Error('Turnstile script failed to load'));
    };

    script.addEventListener('load', handleLoad, { once: true });
    script.addEventListener('error', handleError, { once: true });

    if (window.turnstile) {
      resolve();
    } else if (isNewScript) {
      document.head.appendChild(script);
    }
  }).catch((error: unknown) => {
    scriptPromise = null;
    throw error;
  });

  return scriptPromise;
};

interface TurnstileWidgetProps {
  siteKey: string;
  resetKey: number;
  onToken: (token: string) => void;
  onTokenInvalid: () => void;
}

const TurnstileWidget = ({ siteKey, resetKey, onToken, onTokenInvalid }: TurnstileWidgetProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const callbacksRef = useRef({ onToken, onTokenInvalid });
  const [status, setStatus] = useState<'loading' | 'ready' | 'verified' | 'error'>('loading');
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    callbacksRef.current = { onToken, onTokenInvalid };
  }, [onToken, onTokenInvalid]);

  useEffect(() => {
    if (!siteKey.trim()) {
      setStatus('error');
      return;
    }

    let cancelled = false;
    let widgetId: string | undefined;
    setStatus('loading');

    void loadTurnstileScript()
      .then(() => {
        if (cancelled || !containerRef.current || !window.turnstile) return;

        widgetId = window.turnstile.render(containerRef.current, {
          sitekey: siteKey,
          action: 'participant_transaction_create',
          theme: 'auto',
          callback: (token) => {
            callbacksRef.current.onToken(token);
            setStatus('verified');
          },
          'error-callback': () => {
            callbacksRef.current.onTokenInvalid();
            setStatus('error');
          },
          'expired-callback': () => {
            callbacksRef.current.onTokenInvalid();
            setStatus('ready');
          },
        });
        setStatus('ready');
      })
      .catch(() => {
        if (!cancelled) {
          callbacksRef.current.onTokenInvalid();
          setStatus('error');
        }
      });

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) {
        window.turnstile.remove(widgetId);
      }
    };
  }, [siteKey, resetKey, retryKey]);

  const statusText = !siteKey.trim()
    ? 'Security verification is not configured. Please contact support.'
    : status === 'loading'
      ? 'Loading security verification...'
      : status === 'verified'
        ? 'Security check complete.'
        : status === 'error'
          ? 'Security verification could not load. Please refresh and try again.'
          : 'Complete the security check to continue.';

  return (
    <div className="flex flex-col items-center gap-2" aria-live="polite">
      <div ref={containerRef} />
      <p className="text-sm text-gray-600 dark:text-gray-300">{statusText}</p>
      {status === 'error' && siteKey.trim() && (
        <button
          type="button"
          className="text-sm text-purple-700 underline hover:text-purple-800 dark:text-purple-300 dark:hover:text-purple-200"
          onClick={() => setRetryKey((current) => current + 1)}
        >
          Retry security check
        </button>
      )}
    </div>
  );
};

export default TurnstileWidget;
