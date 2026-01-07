import React from "react";

export interface SeparatorProps {
  isHorizontal?: boolean;
  index?: number;
  onPointerDown?: (
    e: React.PointerEvent<HTMLDivElement>,
    index: number,
  ) => void;
  style?: React.CSSProperties;
  className?: string;
  isDragging?: boolean;
}

export default function Separator({
  isHorizontal,
  index,
  onPointerDown,
  style,
  className,
  isDragging,
}: SeparatorProps) {
  const [isHovering, setIsHovering] = React.useState(false);

  const handleStyle: React.CSSProperties = {
    flex: "0 0 6px",
    cursor: isHorizontal ? "col-resize" : "row-resize",
    touchAction: "none",
    userSelect: "none",
    backgroundColor: "darkgray",
    ...style,
  };

  let state = "inactive";
  if (isDragging) {
    state = "drag";
  } else if (isHovering) {
    state = "hover";
  }

  return (
    <div
      className={className}
      style={handleStyle}
      onPointerDown={(e) => onPointerDown?.(e, index ?? 0)}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
      data-separator-state={state}
    />
  );
}
