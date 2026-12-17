import type { PolicyChoice } from '../../../shared/policyChoice';

const CHOICES: Array<{ value: PolicyChoice; name: string; about: string }> = [
  { value: 'script', name: 'Script', about: 'Follows fixed steps using the cubes’ exact positions. Checks the setup for free.' },
  { value: 'script-drop', name: 'Script that drops a cube', about: 'Fails on purpose, to check that failures are scored as failures.' },
  { value: 'model', name: 'AI model', about: 'Looks through the cameras and decides each move. Hosted models cost money.' },
];

export function PolicyPicker({ value, onChange }: { value: PolicyChoice; onChange: (value: PolicyChoice) => void }) {
  return (
    <fieldset className="policies">
      <legend>What drives the robot?</legend>
      {CHOICES.map((choice) => (
        <label key={choice.value} className={choice.value === value ? 'selected' : ''}>
          <input type="radio" name="policy" checked={choice.value === value} onChange={() => onChange(choice.value)} />
          <span><strong>{choice.name}</strong>{choice.about}</span>
        </label>
      ))}
    </fieldset>
  );
}
