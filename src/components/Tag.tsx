interface TagProps {
  children: React.ReactNode;
  variant?: "default" | "primary" | "success";
  size?: "sm" | "md";
}

export function Tag({ children, variant = "default", size = "sm" }: TagProps) {
  const variants = {
    default: "border-border text-muted-foreground",
    primary: "border-primary/25 bg-primary/10 text-primary",
    success: "border-success/25 bg-success/10 text-success",
  };

  const sizes = {
    sm: "px-2 py-0.5 text-xs",
    md: "px-3 py-1 text-sm",
  };

  return (
    <span className={`inline-flex items-center rounded border ${variants[variant]} ${sizes[size]}`}>
      {children}
    </span>
  );
}
