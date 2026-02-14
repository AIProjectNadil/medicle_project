import { type InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    label?: string;
    error?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
    ({ className = '', label, error, ...props }, ref) => {
        return (
            <div className="flex flex-col space-y-1.5">
                {label && (
                    <label className="text-sm font-semibold text-secondary-700 ml-1">
                        {label}
                    </label>
                )}
                <input
                    ref={ref}
                    className={`flex h-11 w-full rounded-xl border border-secondary-200 bg-surface-50 px-4 py-2 text-sm text-secondary-900
                    placeholder:text-secondary-400 
                    transition-all duration-200
                    focus:outline-none focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 focus:bg-white
                    disabled:cursor-not-allowed disabled:opacity-50 
                    hover:border-secondary-300
                    ${error ? 'border-error ring-error focus:ring-error/10' : ''} 
                    ${className}`}
                    {...props}
                />
                {error && (
                    <span className="text-xs text-error font-medium ml-1">{error}</span>
                )}
            </div>
        );
    }
);

Input.displayName = "Input";
