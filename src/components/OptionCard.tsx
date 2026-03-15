'use client';

interface Option {
  label: string;
  text: string;
}

interface OptionCardProps {
  option: Option;
  onClick: (text: string) => void;
  disabled: boolean;
}

export default function OptionCard({ option, onClick, disabled }: OptionCardProps) {
  return (
    <button
      onClick={() => onClick(option.text)}
      disabled={disabled}
      className="w-full text-left p-3 border border-gray-200 rounded-lg hover:border-blue-400 hover:bg-blue-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
    >
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-sm font-semibold group-hover:bg-blue-200">
          {option.label}
        </span>
        <span className="text-gray-700 text-sm">{option.text}</span>
      </div>
    </button>
  );
}
