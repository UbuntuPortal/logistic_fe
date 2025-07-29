<<<<<<< HEAD
"use client";

import * as React from "react";
import * as SeparatorPrimitive from "@radix-ui/react-separator";

import { cn } from "@/lib/utils";
=======
"use client"

import * as React from "react"
import * as SeparatorPrimitive from "@radix-ui/react-separator"

import { cn } from "@/lib/utils"
>>>>>>> becba7c48c298ea538a7d10adb0c38f30050b882

const Separator = React.forwardRef<
  React.ElementRef<typeof SeparatorPrimitive.Root>,
  React.ComponentPropsWithoutRef<typeof SeparatorPrimitive.Root>
>(
  (
    { className, orientation = "horizontal", decorative = true, ...props },
    ref
  ) => (
    <SeparatorPrimitive.Root
      ref={ref}
      decorative={decorative}
      orientation={orientation}
      className={cn(
<<<<<<< HEAD
        "shrink-0 bg-gray-200",
=======
        "shrink-0 bg-border",
>>>>>>> becba7c48c298ea538a7d10adb0c38f30050b882
        orientation === "horizontal" ? "h-[1px] w-full" : "h-full w-[1px]",
        className
      )}
      {...props}
    />
  )
<<<<<<< HEAD
);
Separator.displayName = SeparatorPrimitive.Root.displayName;

export { Separator };
=======
)
Separator.displayName = SeparatorPrimitive.Root.displayName

export { Separator }
>>>>>>> becba7c48c298ea538a7d10adb0c38f30050b882
