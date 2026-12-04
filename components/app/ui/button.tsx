import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// Buttons from mpldigitalservices.com (components/blocks.tsx): black pill and outline pill.
export const buttonStyles = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-medium transition-[transform,background-color,color,border-color] duration-300 disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-ink text-white hover:-translate-y-0.5",
        ghost: "border border-ink/20 text-ink hover:border-ink hover:bg-ink hover:text-white",
        quiet: "text-ink-2 hover:bg-black/5 hover:text-ink",
        light: "bg-white text-ink hover:-translate-y-0.5",
      },
      size: {
        lg: "px-7 py-4 text-[16px]",
        md: "px-5 py-2.5 text-[15px]",
        sm: "px-3.5 py-1.5 text-[13px]",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonStyles> & { asChild?: boolean };

export function Button({ className, variant, size, asChild, ...props }: Props) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonStyles({ variant, size }), className)} {...props} />;
}
