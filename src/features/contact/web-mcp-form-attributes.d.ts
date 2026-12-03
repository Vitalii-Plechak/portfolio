import "react";

declare module "react" {
  /* eslint-disable @typescript-eslint/no-unused-vars -- the type parameter must match the React declaration */
  interface FormHTMLAttributes<T> {
    toolname?: string;
    tooldescription?: string;
  }
  interface InputHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  interface TextareaHTMLAttributes<T> {
    toolparamdescription?: string;
  }
  /* eslint-enable @typescript-eslint/no-unused-vars */
}
