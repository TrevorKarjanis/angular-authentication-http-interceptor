/**
 * A static collection of utility functions
 */
export class Utility {
  /** Format a tokenized string using a percent syntax. */
  static format(target: string, ...values: Array<string | number | null>) {
      values.forEach((value, index) => target = target.replace(new RegExp(`%${index}`), value as string));
      return target;
  }
}