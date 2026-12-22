import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { Department } from '../models/Department';
import { Doctor } from '../models/Doctor';
import { User } from '../models/User';
import { doctorService } from '../services/doctorService';

export const doctorController = {
  listDoctors: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const result = await doctorService.listDoctors({}, page, limit, search);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDoctorById: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.getDoctorById(req.params.id);
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor not found' });
        return;
      }
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDoctorByUserId: async (req: AuthRequest, res: Response) => {
    try {
      const doctor = await doctorService.getDoctorByUserId(req.userId || '');
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor profile not found' });
        return;
      }
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createDoctor: async (req: Request, res: Response) => {
    let createdUserId: string | undefined;
    try {
      const {
        name,
        email,
        password,
        phone,
        department,
        specialization,
        experience,
        consultationFee,
        availableDays = [],
        availableSlots = [],
      } = req.body;
      const departmentRecord = await Department.findOne({ name: department, status: 'active' }).select('_id');
      if (!departmentRecord) {
        res.status(400).json({ success: false, message: 'Select an active department' });
        return;
      }

      let userId: string;
      if (req.body.userId) {
        const existingUser = await User.findById(req.body.userId).select('_id role');
        if (!existingUser || existingUser.role !== 'doctor') {
          res.status(400).json({ success: false, message: 'Select an existing doctor account' });
          return;
        }
        userId = existingUser._id.toString();
      } else {
        const user = await User.create({
          name,
          email,
          password,
          phone,
          role: 'doctor',
          department,
          specialization,
        });
        createdUserId = user._id.toString();
        userId = createdUserId;
      }
      const doctor = await doctorService.createDoctor({
        userId,
        doctorId: req.body.doctorId || `DOC${userId.slice(-6).toUpperCase()}`,
        department,
        specialization,
        experience: Number(experience),
        consultationFee: Number(consultationFee),
        availableDays,
        availableSlots,
      });
      res.status(201).json({ success: true, data: { doctor } });
    } catch (error: any) {
      if (createdUserId) {
        try {
          await User.findByIdAndDelete(createdUserId);
        } catch (cleanupError) {
          console.error('Failed to remove doctor account after profile creation failed:', cleanupError);
          res.status(500).json({ success: false, message: 'Doctor creation failed and account cleanup could not be completed' });
          return;
        }
      }
      if (error?.code === 11000) {
        res.status(409).json({ success: false, message: 'A user with this email already exists' });
        return;
      }
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateDoctor: async (req: Request, res: Response) => {
    try {
      if (req.body.department) {
        const department = await Department.findOne({ name: req.body.department, status: 'active' }).select('_id');
        if (!department) {
          res.status(400).json({ success: false, message: 'Select an active department' });
          return;
        }
      }
      const existingDoctor = await Doctor.findById(req.params.id).select('userId');
      if (!existingDoctor) {
        res.status(404).json({ success: false, message: 'Doctor not found' });
        return;
      }
      const doctor = await doctorService.updateDoctor(req.params.id, req.body);
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor not found' });
        return;
      }
      await User.findByIdAndUpdate(existingDoctor.userId, {
        department: doctor.department,
        specialization: doctor.specialization,
      });
      res.json({ success: true, data: { doctor } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteDoctor: async (req: Request, res: Response) => {
    try {
      const doctor = await doctorService.deleteDoctor(req.params.id);
      if (!doctor) {
        res.status(404).json({ success: false, message: 'Doctor not found' });
        return;
      }
      res.json({ success: true, message: 'Doctor deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default doctorController;
