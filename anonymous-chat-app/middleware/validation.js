const Joi = require('joi');

const validateMessage = (data) => {
  const schema = Joi.object({
    sender_name: Joi.string().min(1).max(100).required(),
    message_text: Joi.string().min(1).max(1000).required(),
    group_name: Joi.string().min(1).max(255).required(),
    is_anonymous: Joi.boolean().default(true)
  });

  return schema.validate(data);
};

const validateGroup = (data) => {
  const schema = Joi.object({
    group_name: Joi.string().min(1).max(255).required(),
    description: Joi.string().max(500).allow('').optional()
  });

  return schema.validate(data);
};

const validateUser = (data) => {
  const schema = Joi.object({
    username: Joi.string().alphanum().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required()
  });

  return schema.validate(data);
};

module.exports = {
  validateMessage,
  validateGroup,
  validateUser
};