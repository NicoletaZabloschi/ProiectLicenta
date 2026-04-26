// Modal open/close hook
import { useState } from "react";

export const useModal = (initial = false) => {
  const [open, setOpen] = useState(initial);

  const show = () => setOpen(true);
  const hide = () => setOpen(false);

  return { open, show, hide };
};