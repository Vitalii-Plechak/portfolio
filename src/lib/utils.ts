import { createCn } from "cn/config";

export const cn = createCn({
  extend: {
    theme: {
      text: ["display", "h1", "h2", "h3", "h4", "h5", "h6", "lead", "body", "small", "label"],
      ease: ["overshoot", "emphasized"],
    },
  },
});
