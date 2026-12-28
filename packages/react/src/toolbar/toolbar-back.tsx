import { registerComponent } from "../utils/register-component.util";

const ToolbarBackBase = () => {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 12 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="mr-0.5 h-[18px] w-[11px] overflow-visible"
    >
      <path d="M10 1.5 1.5 10l8.5 8.5" />
    </svg>
  );
};

const ToolbarBack = registerComponent("ToolbarBack", ToolbarBackBase);

export { ToolbarBack };
