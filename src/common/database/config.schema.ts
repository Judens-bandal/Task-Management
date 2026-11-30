import * as Joi from '@hapi/joi';

// export const configValidationSchema = Joi.object({
//   STAGE: Joi.string().valid('dev', 'prod', 'docker').required(),
//   DB_HOST: Joi.string().required(),
//   DB_PORT: Joi.number().default(3306).required(),
//   DB_USERNAME: Joi.string().required(),
//   DB_PASSWORD: Joi.string().required(),
//   DB_DATABASE: Joi.string().required(),
//   JWT_SECRET: Joi.string().required(),
//   REDIS_HOST: Joi.string().required(),
//   REDIS_PORT: Joi.number().default(6379).required(),
//   REDIS_USERNAME: Joi.string().allow('').optional(),
//   REDIS_PASSWORD: Joi.string().allow('').optional(),
// });

// import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  STAGE: Joi.string().valid('dev', 'prod', 'docker').required(),
  DB_HOST: Joi.string().required(),
  DB_PORT: Joi.number().default(3306).required(),
  DB_USERNAME: Joi.string().required(),
  DB_PASSWORD: Joi.string().required(),
  DB_DATABASE: Joi.string().required(),
  JWT_SECRET: Joi.string().required(),
  REDIS_HOST: Joi.string().required(),
  REDIS_PORT: Joi.number().default(6379).required(),
  REDIS_USERNAME: Joi.string().allow('').optional(),
  REDIS_PASSWORD: Joi.string().allow('').optional(),
});

export const validateEnv = (
  env: Record<string, unknown>,
): Record<string, unknown> => {
  const { error, value } = configValidationSchema.validate(env, {
    allowUnknown: true,
    abortEarly: false,
  });

  if (error) {
    throw new Error(`Config validation error: ${error.message}`);
  }

  return value as Record<string, unknown>;
};
