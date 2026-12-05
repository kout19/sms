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

exports.validateList = (query) =>
  validate(Joi.object({
    search: Joi.string().trim().max(100).allow("").default(""),
    role: Joi.string().trim().max(100).allow("all", "").default("all"),
    status: Joi.string().trim().valid("all", "active", "inactive", "suspended", "pending").default("all"),
    page: Joi.number().integer().min(1).default(1),
    pageSize: Joi.number().integer().min(1).max(100).default(10),
    sortBy: Joi.string().valid("createdAt", "lastLogin", "firstName", "email").default("createdAt"),
    sortOrder: Joi.string().valid("asc", "desc").default("desc"),
  }).unknown(false), query);

exports.validateCreate = (payload) =>
  validate(Joi.object({
    firstName: Joi.string().trim().min(1).max(80).required(),
    lastName: Joi.string().trim().min(1).max(80).required(),
    email: Joi.string().trim().email().max(254).required(),
    phone: Joi.string().trim().allow("", null).max(30).default(null),
    roleId: Joi.string().guid().required(),
    role: Joi.string().trim().max(100).optional(),
    status: Joi.string().valid("active", "inactive", "pending", "suspended").default("active"),
  }).unknown(false), payload);

exports.validateUpdate = (payload) =>
  validate(Joi.object({
    firstName: Joi.string().trim().min(1).max(80).optional(),
    lastName: Joi.string().trim().min(1).max(80).optional(),
    email: Joi.string().trim().email().max(254).optional(),
    phone: Joi.string().trim().allow("", null).max(30).optional(),
    roleId: Joi.string().guid().optional(),
    role: Joi.string().trim().max(100).optional(),
    status: Joi.string().valid("active", "inactive", "pending", "suspended").optional(),
  }).min(1).unknown(false), payload);

exports.validateStatus = (payload) =>
  validate(Joi.object({
    status: Joi.string().valid("active", "inactive", "pending", "suspended").required(),
  }).unknown(false), payload);

exports.validateRole = (payload) =>
  validate(Joi.object({
    roleId: Joi.string().guid().required(),
  }).unknown(false), payload);
