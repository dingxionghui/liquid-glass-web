import { useEffect, useState } from "react";
import { Microphone } from "@liquid-glass/core/siri";

function useMicrophone() {
  const [microphone] = useState(() => new Microphone());

  useEffect(() => () => microphone.stop(), [microphone]);

  return microphone;
}

export { useMicrophone };
