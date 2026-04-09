import { forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "icon";
type ButtonColor = "indigo" | "purple" | "emerald" | "blue" | "red";
type ButtonSize = "sm" | "md" | "lg";

const colorMap: Record<ButtonColor, { primary: string; icon: string }> = {
  indigo: {
    primary: "bg-indigo-600 hover:bg-indigo-700",
    icon: "text-indigo-600 hover:bg-indigo-50",
  },
  purple: {
    primary: "bg-purple-600 hover:bg-purple-700",
    icon: "text-purple-600 hover:bg-purple-50",
  },
  emerald: {
    primary: "bg-emerald-600 hover:bg-emerald-700",
    icon: "text-emerald-600 hover:bg-emerald-50",
  },
  blue: {
    primary: "bg-blue-600 hover:bg-blue-700",
    icon: "text-blue-600 hover:bg-blue-50",
  },
  red: {
    primary: "bg-red-600 hover:bg-red-700",
    icon: "text-red-600 hover:bg-red-50",
  },
};

const sizeMap: Record<ButtonSize, string> = {
  sm: "px-4 py-2 text-xs",
  md: "px-5 py-2.5 text-sm",
  lg: "px-8 py-2.5 text-sm",
};

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  color?: ButtonColor;
  size?: ButtonSize;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      color = "indigo",
      size = "md",
      className = "",
      children,
      ...props
    },
    ref
  ) => {
    let base: string;

    switch (variant) {
      case "primary":
        base = `${colorMap[color].primary} text-white font-medium rounded-lg shadow-sm ${sizeMap[size]}`;
        break;
      case "secondary":
        base = `bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 ${sizeMap[size]}`;
        break;
      case "icon":
        base = `${colorMap[color].icon} p-2 rounded-lg`;
        break;
    }

    return (
      <button
        ref={ref}
        className={`transition-colors ${base} ${className}`.trim()}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";

export default Button;
