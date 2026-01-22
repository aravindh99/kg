// Login logic utilities can be added here if needed
export const validateUsername = (username) => {
  return username && username.trim().length >= 3;
};

export const validatePassword = (password) => {
  return password.length >= 6;
};
