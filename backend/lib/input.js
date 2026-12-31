import AppError from "./AppError.js";

// Request values that reach a Mongo filter must be plain strings: an object such as
// { "$ne": null } would be read as a query operator. The routers already validate
// bodies with zod; these guards also cover query strings and act as a last line of defence.

export function text(value, name = "value") {
  if (typeof value !== "string")
    throw new AppError(400, `${name} must be a string`, "VALIDATION");
  return value;
}

const OBJECT_ID = /^[a-f\d]{24}$/i;

export function id(value) {
  if (typeof value !== "string" || !OBJECT_ID.test(value))
    throw new AppError(400, "Invalid id", "BAD_ID");
  return value;
}
