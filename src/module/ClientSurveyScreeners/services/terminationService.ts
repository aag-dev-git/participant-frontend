import { MappedScreenerQuestion, ScreenerAnswer } from '../context/StepperContext';

export interface TerminationResult {
  shouldTerminate: boolean;
  reason?: string;
  statusCode: 'SCREENER_TERMINATE' | 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL';
  callbackStatus?: string;
  step?: number;
  questionId?: string;
  selectedOption?: string;
}

export class TerminationService {
  static checkTermination(
    questions: MappedScreenerQuestion[],
    answers: Record<number, ScreenerAnswer>,
  ): TerminationResult {
    for (let i = 0; i < questions.length; i++) {
      const question = questions[i];
      const answer = answers[i];
      if (!question || answer === undefined || answer === null) continue;
      const result = this.checkQuestionTermination(question, answer, i);
      if (result.shouldTerminate) {
        return result;
      }
    }
    return { shouldTerminate: false, statusCode: 'SCREENER_TERMINATE' };
  }

  static checkQuestionTermination(
    question: MappedScreenerQuestion,
    answer: ScreenerAnswer,
    step: number,
  ): TerminationResult {
    let matchedOption: string | undefined;
    let statusCode: 'SCREENER_TERMINATE' | 'QUOTA_FULL' | 'SECURITY_FAIL' = 'SCREENER_TERMINATE';

    switch (question.type) {
      case 'single_select':
      case 'dropdown_select':
      case 'yes_no':
        matchedOption = this.getSelectTerminationOption(question, answer);
        break;
      case 'multi_select':
        matchedOption = this.getMultiSelectTerminationOption(question, answer);
        break;
      case 'open_ended':
      case 'text_field':
        matchedOption = this.getTextTerminationOption(question, answer);
        break;
      default:
        return { shouldTerminate: false, statusCode: 'SCREENER_TERMINATE' };
    }

    if (matchedOption) {
      statusCode = this.determineStatusCode(question, matchedOption);
      const callbackStatus = this.getCallbackStatus(statusCode);

      return {
        shouldTerminate: true,
        reason: `Terminated at question: ${question.title}`,
        statusCode,
        callbackStatus,
        step,
        questionId: question.id,
        selectedOption: matchedOption,
      };
    }

    return { shouldTerminate: false, statusCode: 'SCREENER_TERMINATE' };
  }

  private static getSelectTerminationOption(
    question: MappedScreenerQuestion,
    answer: ScreenerAnswer,
  ): string | undefined {
    const selectedValue = typeof answer === 'string' ? answer : String(answer);
    const selectedOption = question.options?.find(
      (opt: { value: string; isActive: boolean }) => opt.value === selectedValue,
    );
    if (selectedOption && !selectedOption.isActive) {
      return selectedOption.value;
    }
    if (question.terminationOptions?.includes(selectedValue)) {
      return selectedValue;
    }
    return undefined;
  }

  private static getMultiSelectTerminationOption(
    question: MappedScreenerQuestion,
    answer: ScreenerAnswer,
  ): string | undefined {
    const selectedValues = Array.isArray(answer)
      ? answer.map(String)
      : typeof answer === 'object' && answer !== null
        ? Object.values(answer).map(String)
        : [];

    for (const selectedValue of selectedValues) {
      const selectedOption = question.options?.find(
        (opt: { value: string; isActive: boolean }) => opt.value === selectedValue,
      );
      if (selectedOption && !selectedOption.isActive) {
        return selectedValue;
      }
      if (question.terminationOptions?.includes(selectedValue)) {
        return selectedValue;
      }
    }
    return undefined;
  }

  private static getTextTerminationOption(
    question: MappedScreenerQuestion,
    answer: ScreenerAnswer,
  ): string | undefined {
    const text =
      typeof answer === 'string'
        ? answer
        : typeof answer === 'object' && answer !== null
          ? JSON.stringify(answer)
          : String(answer);

    const trimmedText = text.trim().toLowerCase();

    if (question.terminationTextPatterns) {
      for (const pattern of question.terminationTextPatterns) {
        if (pattern.test(trimmedText)) {
          return trimmedText;
        }
      }
    }
    return undefined;
  }

  private static determineStatusCode(
    question: MappedScreenerQuestion,
    matchedOption: string,
  ): 'SCREENER_TERMINATE' | 'QUOTA_FULL' | 'SECURITY_FAIL' {
    const lowerTitle = question.title.toLowerCase();
    const lowerOption = matchedOption.toLowerCase();

    if (
      lowerTitle.includes('security') ||
      lowerTitle.includes('fraud') ||
      lowerTitle.includes('proxy') ||
      lowerOption.includes('fraud') ||
      lowerOption.includes('security')
    ) {
      return 'SECURITY_FAIL';
    }

    if (
      lowerTitle.includes('quota') ||
      lowerTitle.includes('filled') ||
      lowerTitle.includes('cap') ||
      lowerOption.includes('quota') ||
      lowerOption.includes('filled')
    ) {
      return 'QUOTA_FULL';
    }

    return 'SCREENER_TERMINATE';
  }

  static getCallbackStatus(
    statusCode: 'SCREENER_TERMINATE' | 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL',
  ): string {
    switch (statusCode) {
      case 'QUOTA_FULL':
        return 'overquota';
      case 'SECURITY_FAIL':
        return 'security';
      default:
        return 'terminate';
    }
  }

  static getCallbackDisplayName(
    statusCode: 'SCREENER_TERMINATE' | 'TERMINATED' | 'QUOTA_FULL' | 'SECURITY_FAIL',
  ): string {
    switch (statusCode) {
      case 'QUOTA_FULL':
        return 'Over Quota';
      case 'SECURITY_FAIL':
        return 'Security Termination';
      case 'SCREENER_TERMINATE':
        return 'Screener Terminate';
      default:
        return 'Terminate';
    }
  }

  static getAllCallbackStatuses(): { value: string; label: string }[] {
    return [
      { value: 'complete', label: 'Complete' },
      { value: 'terminate', label: 'Terminate' },
      { value: 'overquota', label: 'Over Quota' },
      { value: 'security', label: 'Security Termination' },
    ];
  }
}
