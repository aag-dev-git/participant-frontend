import SingleSelect from './SingleSelect';
import MultiSelect from './MultiSelect';
import TextField from './TextField';
import DropdownSelect from './DropdownSelect';
import Numeric from './Numeric';
import RatingScale from './RatingScale';
import Matrix from './Matrix';
import YesNo from './YesNo';
import OpenEnded from './OpenEnded';
import Ranking from './Ranking';
import { ScreenerType } from '../../../constants/survey.constant';

const registry = {
  [ScreenerType.SINGLE_SELECT]: SingleSelect,
  [ScreenerType.MULTI_SELECT]: MultiSelect,
  [ScreenerType.TEXT_FIELD]: TextField,
  [ScreenerType.DROPDOWN_SELECT]: DropdownSelect,
  [ScreenerType.NUMERIC]: Numeric,
  [ScreenerType.RATING_SCALE]: RatingScale,
  [ScreenerType.MATRIX]: Matrix,
  [ScreenerType.YES_NO]: YesNo,
  [ScreenerType.OPEN_ENDED]: OpenEnded,
  [ScreenerType.RANKING]: Ranking,
};

interface QuestionRendererProps {
  question: {
    type: ScreenerType;
    options?: Array<{ id: string; value: string; label: string }>;
    [key: string]: unknown;
  };
  value: unknown;
  onChange: (value: unknown) => void;
}

const QuestionRenderer = ({ question, value, onChange }: QuestionRendererProps) => {
  const Component = registry[question.type as keyof typeof registry];
  if (!Component) return <div>Unknown type: {question.type}</div>;
  return <Component question={question} value={value} onChange={onChange} />;
};

export default QuestionRenderer;
