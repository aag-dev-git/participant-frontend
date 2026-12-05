export const screeningOptions = [
  { id: 'ageScreener', label: 'Age Screener' },
  { id: 'householdIncome', label: 'Household Income' },
  { id: 'genderScreener', label: 'Gender Screener' },
  { id: 'employmentStatus', label: 'Employment Status' },
  { id: 'locationScreener', label: 'Location Screener' },
];

export const deviceOptions = [
  { value: 'both', label: 'Both' },
  { value: 'mobile_tablet', label: 'Mobile' },
  { value: 'desktop_laptop', label: 'Desktop' },
];

export const recontactOptions = [
  { value: 'No', label: 'No' },
  { value: 'Yes', label: 'Yes' },
];

export const studyTypeOptions = [
  { value: 'Adhoc', label: 'Adhoc' },
  { value: 'Tracker', label: 'Tracker' },
];

export const surveyStatusOptions = [
  { value: 'live', label: 'Live' },
  { value: 'on_hold', label: 'On Hold' },
  { value: 'complete', label: 'Complete' },
  { value: 'complete_approved', label: 'Complete Approved' },
];

export enum ScreenerType {
  SINGLE_SELECT = 'single_select',
  MULTI_SELECT = 'multi_select',
  TEXT_FIELD = 'text_field',
  DROPDOWN_SELECT = 'dropdown_select',
  NUMERIC = 'numeric',
  RATING_SCALE = 'rating_scale',
  MATRIX = 'matrix',
  YES_NO = 'yes_no',
  OPEN_ENDED = 'open_ended',
  RANKING = 'ranking',
}

export const ScreenerTypeLabels: Record<ScreenerType, string> = {
  [ScreenerType.SINGLE_SELECT]: 'Single Select',
  [ScreenerType.MULTI_SELECT]: 'Multi Select',
  [ScreenerType.TEXT_FIELD]: 'Text Field',
  [ScreenerType.DROPDOWN_SELECT]: 'Dropdown Select',
  [ScreenerType.NUMERIC]: 'Numeric',
  [ScreenerType.RATING_SCALE]: 'Rating Scale',
  [ScreenerType.MATRIX]: 'Matrix',
  [ScreenerType.YES_NO]: 'Yes/No',
  [ScreenerType.OPEN_ENDED]: 'Open Ended',
  [ScreenerType.RANKING]: 'Ranking',
};
