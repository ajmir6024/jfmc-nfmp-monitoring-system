
import apiClient from './api';

export const authService = {
  login: async (email, password) => {
    try {
      const response = await apiClient.post('/auth/login', {
        email: email.trim(),
        password
      });

      return response.data.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Unable to connect to the server. Please try again.';

      throw new Error(message);
    }
  },

  register: async (registrationData) => {
    try {
      const payload = {
        fullName: registrationData.fullName.trim(),
        email: registrationData.email.trim(),
        password: registrationData.password
      };

      if (registrationData.mobile?.trim()) {
        payload.mobile = registrationData.mobile.trim();
      }

      if (registrationData.designation?.trim()) {
        payload.designation = registrationData.designation.trim();
      }

      if (registrationData.forestDivision?.trim()) {
        payload.forestDivision = registrationData.forestDivision.trim();
      }

      if (registrationData.district?.trim()) {
        payload.district = registrationData.district.trim();
      }

      const response = await apiClient.post('/auth/register', payload);
      return response.data;
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Registration failed. Please try again.';

      throw new Error(message);
    }
  },

  logout: async () => {
    localStorage.removeItem('jfmc_user');
    localStorage.removeItem('jfmc_auth_token');
    return true;
  }
};
