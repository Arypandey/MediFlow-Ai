import { Router } from 'express';
import auth from './auth';
import users from './users';
import patients from './patients';
import doctors from './doctors';
import appointments from './appointments';
import medicalRecords from './medicalRecords';
import prescriptions from './prescriptions';
import labReports from './labReports';
import payments from './payments';
import notifications from './notifications';
import departments from './departments';
import dashboard from './dashboard';
import chat from './chat';

const router = Router();

router.use('/auth', auth);
router.use('/users', users);
router.use('/patients', patients);
router.use('/doctors', doctors);
router.use('/appointments', appointments);
router.use('/medical-records', medicalRecords);
router.use('/prescriptions', prescriptions);
router.use('/lab-reports', labReports);
router.use('/payments', payments);
router.use('/notifications', notifications);
router.use('/departments', departments);
router.use('/dashboard', dashboard);
router.use('/chat', chat);

export default router;
