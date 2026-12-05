
import { Router } from 'express';

import * as users from '../controllers/users.js';
import * as employees from '../controllers/employees.js';
import * as v from '../validators/index.js';

import upload from '../middleware/upload.js';

import { authenticate } from '../middleware/auth.js';

const picture = upload.single('profile_picture');

function parseMultipart(req, res, next) {
  if (!req.is('multipart/form-data')) return next();
  picture(req, res, error => {
    if (error) return next(error);
    const salary = req.body.salary;
    if (typeof salary === 'string' && salary.trim()) req.body.salary = Number(salary);
    next();
  });
}

export function routes(secret, expiresIn, authLimiter) {

  // User routes
  const user = Router();

  user.use(
    authLimiter,
    v.validate(v.emptyQuery, 'query')
  );

  user.post(
    '/signup',
    v.validate(v.signup),
    users.signup
  );

  user.post(
    '/login',
    v.validate(v.login),
    users.login(secret, expiresIn)
  );

  // Protected employee routes
  const emp = Router();

  emp.use(authenticate(secret));

  emp.route('/employees')

    // Get employees and search
    .get(
      v.validate(v.searchQuery, 'query'),
      employees.list
    )

    // Create employee
    .post(
      v.validate(v.emptyQuery, 'query'),
      parseMultipart,
      v.validate(v.employee),
      employees.create
    )

    // Delete employee
    .delete(
      v.validate(v.deleteQuery, 'query'),
      employees.remove
    );

  emp.get('/employees/search', v.validate(v.searchQuery, 'query'), employees.list);

  // Employee operations by ID
  emp.route('/employees/:eid')

    .all(
      v.validate(v.emptyQuery, 'query'),
      v.validate(v.employeeParams, 'params')
    )

    .get(employees.get)

    .put(
      parseMultipart,
      v.validate(v.employee),
      employees.update
    );

  // Upload employee profile picture
  emp.post(
    '/employees/:eid/upload',
    v.validate(v.emptyQuery, 'query'),
    v.validate(v.employeeParams, 'params'),
    picture,
    employees.uploadProfilePicture
  );

  return { user, emp };
}