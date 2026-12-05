import { useStepper } from '../../context/useStepper';
import type { ScreenerAnswer } from '../../context/StepperContext';
import Button from '../../../../components/ui/button/Button';
import Stepper from '../../../../components/common/Stepper';
import Card from '../../../../components/common/Card';
import Badge from '../../../../components/ui/badge/Badge';
import { ArrowRightIcon } from '../../../../icons';
import QuestionRenderer from '../../../../components/common/QuestionRenderer/QuestionRenderer';
import { ScreenerType, ScreenerTypeLabels } from '../../../../constants/survey.constant';
import useFocusToFirstElement from '../../../../hooks/useFocusTrap';
import { useRef } from 'react';

const Screener = () => {
  const {
    questions,
    isQuestionsLoading,
    currentStep,
    totalSteps,
    nextStep,
    prevStep,
    goToStep,
    answers,
    setAnswer,
    isLastStep,
    isTrackUserIsLoading,
    isReplyLoading,
    onFinish,
  } = useStepper();
  const cardBodyRef = useRef<HTMLDivElement>(null);
  useFocusToFirstElement({ containerRef: cardBodyRef, deps: [currentStep] });

  const currentQuestion = questions[currentStep];

  if (isQuestionsLoading) {
    return (
      <div className="flex w-full flex-col items-center justify-center min-h-screen">
        <p className="text-gray-600 dark:text-gray-400">Loading questions...</p>
      </div>
    );
  }

  if (!currentQuestion) {
    return (
      <div className="flex w-full flex-col items-center justify-center min-h-screen">
        <p className="text-gray-600 dark:text-gray-400">No questions available.</p>
      </div>
    );
  }

  const isAnswerProvided = (answer: unknown) => {
    if (answer === undefined || answer === null) return false;
    if (currentQuestion.type === ScreenerType.MULTI_SELECT) {
      return Array.isArray(answer) && answer.length > 0;
    }
    if (typeof answer === 'string') return answer.trim().length > 0;
    if (typeof answer === 'number') return true;
    if (typeof answer === 'object') return Object.keys(answer as object).length > 0;
    return true;
  };

  const isAnswerValid = () => {
    const answer = answers[currentStep];
    if (currentQuestion.isRequired && !isAnswerProvided(answer)) return false;
    if (currentQuestion.type === ScreenerType.OPEN_ENDED && currentQuestion.minLength) {
      const answerStr = (answer as string) || '';
      if (answerStr.length < currentQuestion.minLength) return false;
    }
    return true;
  };

  const handleNext = async () => {
    if (!isAnswerValid()) return;

    const wasLastStep = isLastStep;
    const currentAnswer = answers[currentStep];

    const advanced = await nextStep(currentAnswer);
    if (!advanced) return;

    if (wasLastStep) {
      onFinish();
    }
  };

  const handleBack = () => {
    prevStep();
  };

  const handleStepClick = (step: number) => {
    goToStep(step);
  };

  return (
    <div className="flex w-full flex-col items-center justify-center min-h-screen relative">
      <Card className="w-full max-w-2xl">
        <Card.Header>
          <Stepper
            currentStep={currentStep}
            totalSteps={totalSteps}
            onStepClick={handleStepClick}
          />
        </Card.Header>
        <Card.Body ref={cardBodyRef}>
          <Badge variant="light" size="sm">
            {ScreenerTypeLabels[currentQuestion.type]}
          </Badge>

          <h2 className="text-lg sm:text-2xl font-semibold text-gray-900 dark:text-white my-2">
            {currentQuestion.title}
            {currentQuestion.isRequired && <span className="text-red-500 ml-1">*</span>}
          </h2>
          <p className="text-gray-600 text-sm sm:text-base mb-6 sm:mb-8 dark:text-gray-400">
            {currentQuestion.description}
          </p>
          <QuestionRenderer
            question={currentQuestion}
            value={answers[currentStep]}
            onChange={(value) => setAnswer(currentStep, value as ScreenerAnswer)}
          />
        </Card.Body>
        <Card.Footer>
          <div className="flex justify-between items-center">
            <Button
              variant="outline"
              onClick={handleBack}
              disabled={currentStep === 0 || isTrackUserIsLoading || isReplyLoading}
              size="sm"
            >
              <ArrowRightIcon className="text-xl rotate-180" />
              Back
            </Button>
            <Button
              variant="primary"
              onClick={handleNext}
              size="sm"
              disabled={!isAnswerValid() || isTrackUserIsLoading || isReplyLoading}
            >
              {isLastStep ? 'Finish' : 'Next'} <ArrowRightIcon className="text-xl" />
            </Button>
          </div>
        </Card.Footer>
      </Card>
    </div>
  );
};

export default Screener;
