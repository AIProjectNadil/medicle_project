import { type HTMLAttributes, forwardRef } from 'react';

interface CardProps extends HTMLAttributes<HTMLDivElement> { }

export const Card = forwardRef<HTMLDivElement, CardProps>(
    ({ className = '', children, ...props }, ref) => {
        return (
            <div
                ref={ref}
                className={`bg-white rounded-2xl border border-secondary-100 shadow-card hover:shadow-float transition-all duration-300 ${className}`}
                {...props}
            >
                {children}
            </div>
        );
    }
);
Card.displayName = "Card";

export const CardHeader = ({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div className={`p-6 pb-3 ${className}`} {...props}>{children}</div>
)

export const CardTitle = ({ className = '', children, ...props }: HTMLAttributes<HTMLHeadingElement>) => (
    <h3 className={`text-lg font-display font-semibold text-secondary-900 tracking-tight ${className}`} {...props}>{children}</h3>
)

export const CardContent = ({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) => (
    <div className={`p-6 pt-0 ${className}`} {...props}>{children}</div>
)
