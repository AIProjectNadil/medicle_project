import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
    size?: 'sm' | 'md' | 'lg';
    isLoading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className = '', variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {

        const baseStyles = "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98]";

        const variants = {
            primary: "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-soft hover:shadow-lg hover:-translate-y-0.5",
            secondary: "bg-white text-secondary-700 border border-secondary-200 hover:bg-secondary-50 hover:text-secondary-900 focus:ring-secondary-400 shadow-sm hover:shadow-md",
            outline: "border-2 border-primary-100 text-primary-700 hover:border-primary-600 hover:bg-primary-50 focus:ring-primary-500 bg-transparent",
            ghost: "text-secondary-600 hover:bg-secondary-100 hover:text-secondary-900",
        };

        const sizes = {
            sm: "px-3 py-1.5 text-sm",
            md: "px-5 py-2.5 text-sm",
            lg: "px-7 py-3.5 text-base",
        };

        return (
            <button
                ref={ref}
                className={`
                    ${baseStyles} 
                    ${variants[variant]} 
                    ${sizes[size]} 
                    ${className}
                `}
                disabled={disabled || isLoading}
                {...props}
            >
                {isLoading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {children}
            </button>
        );
    }
);

Button.displayName = "Button";
