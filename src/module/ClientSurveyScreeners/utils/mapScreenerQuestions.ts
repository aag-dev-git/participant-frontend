import { ScreenerType } from '../../../constants/survey.constant';
import { ScreenerOption, ScreenerQuestion, ScreenerQuestionsResponse } from '../types';

/** Shape expected by QuestionRenderer / Screener step UI. */
export interface MappedScreenerQuestion {
  id: string;
  type: ScreenerType;
  title: string;
  description: string;
  isRequired: boolean;
  options?: Array<{
    id: string;
    value: string;
    label: string;
    isActive: boolean;
  }>;
  maxLength?: number;
  minLength?: number;
  showCharCount?: boolean;
  terminationOptions?: string[];
  terminationTextPatterns?: RegExp[];
  [key: string]: unknown;
}

/** Maps API option fields to the { id, value, label, isActive } shape used by question components. */
function mapOption(option: ScreenerOption) {
  return {
    id: String(option.id),
    value: option.optionValue,
    label: option.optionText,
    //  isActive defaults to true if not provided by the API
    isActive: option.isActive !== undefined ? option.isActive : true,
  };
}

/**
 * Maps a single API question into a step-ready question.
 * `type` comes from the parent screener's `screenerTypeName`, not the question row.
 */
function mapQuestion(
  question: ScreenerQuestion,
  screenerTypeName: ScreenerType,
): MappedScreenerQuestion {
  const mapped: MappedScreenerQuestion = {
    id: String(question.id),
    type: screenerTypeName,
    title: question.questionText,
    description: '',
    isRequired: question.isRequired === 1,
  };

  if (question.options.length > 0) {
    const sortedOptions = [...question.options].sort((a, b) => a.optionOrder - b.optionOrder);

    mapped.options = sortedOptions.map(mapOption);

    //  Build termination options list (options where isActive === false)
    mapped.terminationOptions = sortedOptions
      .filter((opt: ScreenerOption) => opt.isActive === false)
      .map((opt: ScreenerOption) => opt.optionValue);
  }

  //  For text-based questions, add pattern matching for termination
  if (
    screenerTypeName === ScreenerType.OPEN_ENDED ||
    screenerTypeName === ScreenerType.TEXT_FIELD
  ) {
    mapped.terminationTextPatterns = [
      /^no$/i,
      /^never$/i,
      /^none$/i,
      /^not interested$/i,
      /^skip$/i,
      /^pass$/i,
      /^i don't know$/i,
    ];
  }

  return mapped;
}

/**
 * Flattens nested survey screener responses into a single ordered question list
 * for the stepper. Screeners keep API order; questions and options are sorted
 * by `questionOrder` and `optionOrder` respectively.
 */
export function mapScreenerQuestionsToFlat(
  screeners: ScreenerQuestionsResponse[],
): MappedScreenerQuestion[] {
  return screeners.flatMap((screener) =>
    [...screener.questions]
      .sort((a, b) => a.questionOrder - b.questionOrder)
      .map((question) => mapQuestion(question, screener.screenerTypeName)),
  );
}
