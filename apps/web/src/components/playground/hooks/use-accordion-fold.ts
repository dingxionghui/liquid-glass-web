import { useLayoutEffect, useRef, useState } from "react";

function useAccordionFold() {
  const [open, setOpen] = useState<number | null>(0);
  const [folding, setFolding] = useState(false);
  const [room, setRoom] = useState(0);
  const content = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const element = content.current;
    if (!element) {
      return;
    }
    const answers = Array.from(
      element.querySelectorAll<HTMLElement>("[data-answer]"),
    );
    const observer = new ResizeObserver(() => {
      const shown = answers.reduce(
        (sum, { parentElement }) => sum + (parentElement?.offsetHeight ?? 0),
        0,
      );
      const tallest = Math.max(...answers.map((answer) => answer.offsetHeight));
      setRoom(element.offsetHeight - shown + tallest + 1);
    });
    for (const answer of answers) {
      observer.observe(answer);
    }
    return () => observer.disconnect();
  }, []);

  const toggle = (index: number) => {
    setOpen(open === index ? null : index);
    setFolding(true);
  };

  return {
    content,
    folding,
    open,
    room,
    settle: () => setFolding(false),
    toggle,
  };
}

export { useAccordionFold };
