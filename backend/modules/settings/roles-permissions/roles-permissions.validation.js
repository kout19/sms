const Joi = require("joi");
const AppError = require("../../../utils/AppError");

const validate = (schema, payload) => {
  const { error, value } = schema.validate(payload, {
    abortEarly: false,
    stripUnknown: false,
    convert: true,
  });
  if (error) {
    throw new AppError(
      "Validation failed",
      400,
      error.details.map((item) => item.message),
    );
  }
  return value;
};

exports.validateCreateRole = (payload) =>
  validate(Joi.object({
    name: Joi.string().trim().min(2).max(80).required(),
    description: Joi.string().trim().allow("").max(300).default(null),
  }).unknown(false), payload);

exports.validateUpdateRole = (payload) =>
  validate(Joi.object({
    name: Joi.string().trim().min(2).max(80).optional(),
    description: Joi.string().trim().allow("").max(300).optional(),
  }).min(1).unknown(false), payload);

exports.validatePermissions = (payload) =>
  validate(Joi.object({
    permissions: Joi.array().items(Joi.string().trim().min(1).max(100)).default([]),
  }).unknown(false), payload);
