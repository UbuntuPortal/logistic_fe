interface StepHeaderProps {
  stepNumber: number;
  totalSteps: number;
  title: string;
  description: string;
}

export default function StepHeader({
  stepNumber,
  totalSteps,
  title,
  description,
}: StepHeaderProps) {
  return (
    <div className="mb-4">
      <div className="mb-1">
        <span className="text-sm font-medium tracking-wide text-muted-foreground">
          STEP {String(stepNumber).padStart(2, "0")} OF{" "}
          {String(totalSteps).padStart(2, "0")}
        </span>
      </div>
      <div>
        <h1 className="mb-1 text-2xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-600">{description}</p>
      </div>
    </div>
  );
}
