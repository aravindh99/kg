// Activation utility functions
export const validateTvCode = (code) => {
  return code && code.length >= 3 && code.length <= 20;
};

export const formatTvCode = (code) => {
  return code.toUpperCase().replace(/[^A-Z0-9]/g, "");
};
