import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router';

export const useGetSurveyInfoFromQueryParams = () => {
  const [searchParams] = useSearchParams();
  const [isValid, setIsValid] = useState(true);

  const entries = Array.from(searchParams.entries());
  const vendorId = searchParams.get('vendorId');

  // Filter out vendorId to get positional parameters
  const nonVendorEntries = entries.filter(([key]) => key !== 'vendorId');

  const studyVariableName = nonVendorEntries[0]?.[0];
  const surveyId = nonVendorEntries[0]?.[1];
  const variable2 = nonVendorEntries[1]?.[0]; // e.g. 'uid'
  const variable2Value = nonVendorEntries[1]?.[1];
  const variable3 = nonVendorEntries[2]?.[0]; // e.g. 'pid'
  const variable3Value = nonVendorEntries[2]?.[1];

  const entryUrl = window.location.href;

  useEffect(() => {
    const hasRequiredParams = surveyId && vendorId && variable2 && variable2Value;

    if (!hasRequiredParams) {
      console.warn('❌ Missing required parameters:', {
        surveyId,
        vendorId,
        variable2,
        variable2Value,
        entryUrl,
      });
      setIsValid(false);
    } else {
      console.log(' Valid URL parameters:', {
        surveyId,
        vendorId,
        studyVariableName,
        uid: variable2 === 'uid' ? variable2Value : variable2Value,
        pid: variable3 === 'pid' ? variable3Value : null,
        entryUrl,
      });
      setIsValid(true);
    }
  }, [surveyId, vendorId, variable2, variable2Value, entryUrl, studyVariableName]);

  return {
    surveyId: surveyId || '',
    vendorId: vendorId || '',
    studyVariableName: studyVariableName || '',
    variable2: variable2 || '',
    variable2Value: variable2Value || '',
    variable3,
    variable3Value,
    entryUrl,
    isValid,
  } satisfies {
    surveyId: string;
    vendorId: string;
    studyVariableName: string;
    variable2: string;
    variable2Value: string;
    variable3?: string;
    variable3Value?: string;
    entryUrl: string;
    isValid: boolean;
  };
};
