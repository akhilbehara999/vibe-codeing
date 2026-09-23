import React from 'react';
import { usePasswordStrength } from '../hooks/usePasswordStrength';

interface PasswordStrengthMeterProps {
  password: string;
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({ password }) => {
  const { score, feedback } = usePasswordStrength(password);

  if (!password) return null;

  const getDetails = (s: number) => {
    switch (s) {
      case 1:
        return { label: 'Very Weak', dotColor: 'bg-[#E06C75]' };
      case 2:
        return { label: 'Weak', dotColor: 'bg-[#D9A441]' };
      case 3:
        return { label: 'Moderate', dotColor: 'bg-[#D9A441]' };
      case 4:
        return { label: 'Strong', dotColor: 'bg-[#43C98B]' };
      default:
        return { label: 'Too Short', dotColor: 'bg-[#626975]' };
    }
  };

  const details = getDetails(score);

  return (
    <div className="flex items-center justify-between text-xs text-[#9299A5] pt-1">
      <div className="flex items-center gap-1.5">
        <span className={`w-1.5 h-1.5 rounded-full ${details.dotColor}`} />
        <span>Password strength: <span className="text-[#F1F3F5] font-medium">{details.label}</span></span>
      </div>
      {feedback && (
        <span className="text-[#626975] text-[11px] truncate max-w-[160px] sm:max-w-none">
          {feedback}
        </span>
      )}
    </div>
  );
};
