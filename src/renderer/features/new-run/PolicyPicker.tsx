import type { PolicyChoice } from '../../../shared/policyChoice';
import type { PolicyOption } from '../../../shared/tasks/taskProfile';

interface PolicyPickerProps {
  options: PolicyOption[];
  value: PolicyChoice;
  onChange: (value: PolicyChoice) => void;
}

export function PolicyPicker({ options, value, onChange }: PolicyPickerProps) {
  return (
    <fieldset className="policies">
      <legend>What drives the robot?</legend>
      {options.map((choice) => (
        <label key={choice.value} className={choice.value === value ? 'selected' : ''}>
          <input type="radio" name="policy" checked={choice.value === value} onChange={() => onChange(choice.value)} />
          <span><strong>{choice.name}</strong>{choice.about}</span>
        </label>
      ))}
    </fieldset>
  );
}
