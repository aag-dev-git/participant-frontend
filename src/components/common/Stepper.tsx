import { CheckLineIcon } from '../../icons';

interface StepperProps {
  currentStep: number;
  totalSteps: number;
  onStepClick?: (step: number) => void;
}

function getProgressPercent(currentStep: number, totalSteps: number) {
  if (totalSteps <= 1) return totalSteps === 0 ? 0 : 100;
  return Math.round((currentStep / (totalSteps - 1)) * 100);
}

const Stepper = ({ currentStep, totalSteps, onStepClick }: StepperProps) => {
  const progressPercent = getProgressPercent(currentStep, totalSteps);

  return (
    <div className="">
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs  font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
          Step {currentStep + 1} of {totalSteps}
        </span>
        <span className="text-xs font-medium text-slate-400">{progressPercent}% Complete</span>
      </div>

      {/* Stepper Progress Bar & Indicator circles */}
      <div className="relative hidden flex items-center justify-between">
        {/* Background progress bar line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0" />

        {/* Dynamic active line */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500 ease-in-out z-0"
          style={{ width: `${progressPercent}%` }}
        />

        {/* Steps nodes */}
        {Array.from({ length: totalSteps }).map((_, idx) => {
          const isCompleted = idx < currentStep;
          const isActive = idx === currentStep;
          const isUpcoming = idx > currentStep;

          return (
            <div key={idx} className="relative z-10 flex flex-col items-center">
              <button
                onClick={() => {
                  onStepClick?.(idx);
                }}
                disabled={isUpcoming}
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                  isCompleted
                    ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20'
                    : isActive
                      ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950/50 shadow-lg shadow-indigo-600/30 font-extrabold'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isCompleted ? <CheckLineIcon /> : <span>{idx + 1}</span>}
              </button>
            </div>
          );
        })}
      </div>
      <div className="relative flex items-center justify-between">
        {/* Background progress bar line */}
        <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-slate-200 dark:bg-slate-800 rounded-full z-0" />

        {/* Dynamic active line */}
        <div
          className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 dark:bg-indigo-500 rounded-full transition-all duration-500 ease-in-out z-0"
          style={{ width: `${progressPercent}%` }}
        />
      </div>
    </div>
  );
};

export default Stepper;
