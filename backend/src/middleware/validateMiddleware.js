import { ApiError } from '../utils/ApiError.js';

export function validate(schema, source = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = {};
      for (const issue of result.error.issues) {
        const key = issue.path.join('.') || source;
        if (!details[key]) {
          details[key] = issue.message;
        }
      }

      return next(new ApiError(400, 'Please check your input and try again.', details));
    }

    if (source === 'body') {
      req.body = result.data;
    } else {
      req.validated = { ...(req.validated || {}), [source]: result.data };
    }

    return next();
  };
}
