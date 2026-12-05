import Employee from '../models/Employee.js';
import { savePicture, discardPicture } from './employeeUpload.js';
import { ApiError } from '../utils/errors.js';
import { log } from '../utils/logger.js';

async function requireOwned(eid, user) {
  const owned = await Employee.findOne({ _id: eid, user }).select('+profile_picture_id');
  if (owned) return owned;
  if (await Employee.exists({ _id: eid })) {
    log('authorization_failure', { userId: String(user), employeeId: eid });
    throw new ApiError(403, 'Access to this employee is forbidden');
  }
  throw new ApiError(404, 'Employee not found');
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function list(req, res) {
  const { department, position } = req.validated.query;
  const filter = { user: req.user._id };
  if (department) filter.department = { $regex: escapeRegex(department), $options: 'i' };
  if (position) filter.position = { $regex: escapeRegex(position), $options: 'i' };
  const employees = await Employee.find(filter).sort({ created_at: -1 });
  res.json({ employees });
}

export async function create(req, res) {
  const picture = await savePicture(req.file);
  let employee;
  try {
    employee = await Employee.create({ ...req.validated.body, ...picture, user: req.user._id });
  } catch (error) {
    await discardPicture(picture.profile_picture_id);
    throw error;
  }
  log('employee_created', { employeeId: String(employee._id), userId: String(req.user._id) });
  res.status(201).json({ employee });
}

export async function get(req, res) {
  const employee = await requireOwned(req.validated.params.eid, req.user._id);
  res.json({ employee });
}

async function updateOwned(req, changes) {
  const eid = req.validated.params.eid;
  const previous = await requireOwned(eid, req.user._id);
  const picture = await savePicture(req.file);
  const filter = { _id: eid, user: req.user._id };
  if (req.file) filter.profile_picture_id = previous.profile_picture_id ?? null;

  let employee;
  try {
    employee = await Employee.findOneAndUpdate(filter, { ...changes, ...picture }, {
      new: true, runValidators: true
    });
    if (!employee) {
      await requireOwned(eid, req.user._id);
      throw new ApiError(409, 'The profile picture changed. Reload the employee and try again.');
    }
  } catch (error) {
    await discardPicture(picture.profile_picture_id);
    throw error;
  }
  if (req.file) await discardPicture(previous.profile_picture_id);
  log('employee_updated', { employeeId: eid });
  return employee;
}

export async function update(req, res) {
  const employee = await updateOwned(req, req.validated.body);
  res.json({ employee });
}

export async function uploadProfilePicture(req, res) {
  if (!req.file) throw new ApiError(400, 'Profile picture is required');
  const employee = await updateOwned(req, {});
  res.json({ message: 'Profile picture uploaded successfully', employee });
}

export async function remove(req, res) {
  const eid = req.validated.query.eid;
  await requireOwned(eid, req.user._id);
  const employee = await Employee.findOneAndDelete({ _id: eid, user: req.user._id })
    .select('+profile_picture_id');
  if (!employee) throw new ApiError(404, 'Employee not found');
  await discardPicture(employee.profile_picture_id);
  log('employee_deleted', { employeeId: eid });
  res.status(204).end();
}
