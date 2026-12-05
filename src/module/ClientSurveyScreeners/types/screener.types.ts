import { ScreenerType } from '../../../constants/survey.constant';

export interface ScreenerOption {
  id: number;
  optionText: string;
  optionValue: string;
  optionOrder: number;
  isActive?: boolean; //  optional, defaults to true if not provided
}

export interface ScreenerQuestion {
  id: number;
  questionText: string;
  questionOrder: number;
  isRequired: number;
  options: ScreenerOption[];
}

export interface ScreenerQuestionsResponse {
  screenerId: string;
  screenerName: string;
  screenerTypeName: ScreenerType;
  surveyLiveUrl: string;
  surveyTestUrl: string;
  questions: ScreenerQuestion[];
}
