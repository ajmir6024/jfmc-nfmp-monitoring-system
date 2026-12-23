
import ApiError from '../utils/ApiError.js';

const ROLE_PERMISSIONS = {
  project_director: [
    'users:view',
    'users:approve',
    'users:reject',
    'users:assign_role',
    'users:suspend',
    'administrators:manage',

    'forest_divisions:view',
    'forest_divisions:manage',
    'jfmcs:view',
    'jfmcs:manage',
  ],

  administrator: [
    'users:view',
    'users:approve',
    'users:reject',
    'users:assign_role',
    'users:suspend',

    'forest_divisions:view',
    'forest_divisions:manage',
    'jfmcs:view',
    'jfmcs:manage',
  ],

  monitoring_officer: [
    'forest_divisions:view',
    'jfmcs:view',
  ],

  district_officer: [
    'forest_divisions:view',
    'jfmcs:view',
  ],

  training_coordinator: [
    'forest_divisions:view',
    'jfmcs:view',
  ],
};

export const authorizeRoles = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action.')
      );
    }

    next();
  };
};

export const authorizePermissions = (...requiredPermissions) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required.'));
    }

    const userPermissions = ROLE_PERMISSIONS[req.user.role] || [];

    const hasAllPermissions = requiredPermissions.every((permission) =>
      userPermissions.includes(permission)
    );

    if (!hasAllPermissions) {
      return next(
        new ApiError(403, 'You do not have permission to perform this action.')
      );
    }

    next();
  };
};
