const Joi = require('joi');

const tripSchema = Joi.object({
  destination: Joi.string().min(2).max(200).required(),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref('startDate')).required(),
  budget: Joi.number().min(0).required(),
  travelType: Joi.string().valid('solo', 'couple', 'family', 'group', 'business').default('solo'),
  interests: Joi.array().items(Joi.string()),
  notes: Joi.string().max(1000),
  isGroupTrip: Joi.boolean(),
  country: Joi.string(),
  coverImage: Joi.string().uri().allow(''),
});

const validate = (schema) => (req, res, next) => {
  const { error } = schema.validate(req.body, { abortEarly: false });
  if (error) {
    return res.status(400).json({
      success: false,
      message: 'Validation error',
      errors: error.details.map((d) => d.message),
    });
  }
  next();
};

module.exports = {
  validateTrip: validate(tripSchema),
};
