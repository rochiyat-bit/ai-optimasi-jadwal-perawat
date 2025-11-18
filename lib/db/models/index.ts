import sequelize from '../sequelize';
import Nurse from './Nurse';
import Unit from './Unit';
import ShiftPattern from './ShiftPattern';
import NursePreference from './NursePreference';
import Schedule from './Schedule';
import ShiftSwapRequest from './ShiftSwapRequest';
import AuditLog from './AuditLog';

// Define associations
Nurse.hasMany(NursePreference, {
  foreignKey: 'nurse_id',
  as: 'preferences'
});
NursePreference.belongsTo(Nurse, {
  foreignKey: 'nurse_id',
  as: 'nurse'
});

Nurse.hasMany(Schedule, {
  foreignKey: 'nurse_id',
  as: 'schedules'
});
Schedule.belongsTo(Nurse, {
  foreignKey: 'nurse_id',
  as: 'nurse'
});

Unit.hasMany(Schedule, {
  foreignKey: 'unit_id',
  as: 'schedules'
});
Schedule.belongsTo(Unit, {
  foreignKey: 'unit_id',
  as: 'unit'
});

ShiftPattern.hasMany(Schedule, {
  foreignKey: 'shift_pattern_id',
  as: 'schedules'
});
Schedule.belongsTo(ShiftPattern, {
  foreignKey: 'shift_pattern_id',
  as: 'shiftPattern'
});

Schedule.hasMany(ShiftSwapRequest, {
  foreignKey: 'requester_schedule_id',
  as: 'swapRequestsAsRequester'
});
Schedule.hasMany(ShiftSwapRequest, {
  foreignKey: 'target_schedule_id',
  as: 'swapRequestsAsTarget'
});

ShiftSwapRequest.belongsTo(Schedule, {
  foreignKey: 'requester_schedule_id',
  as: 'requesterSchedule'
});
ShiftSwapRequest.belongsTo(Schedule, {
  foreignKey: 'target_schedule_id',
  as: 'targetSchedule'
});

ShiftSwapRequest.belongsTo(Nurse, {
  foreignKey: 'approved_by',
  as: 'approver'
});

export {
  sequelize,
  Nurse,
  Unit,
  ShiftPattern,
  NursePreference,
  Schedule,
  ShiftSwapRequest,
  AuditLog
};

export default {
  sequelize,
  Nurse,
  Unit,
  ShiftPattern,
  NursePreference,
  Schedule,
  ShiftSwapRequest,
  AuditLog
};
