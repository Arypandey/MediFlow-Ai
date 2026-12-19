import { Request, Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { departmentService } from '../services/departmentService';

export const departmentController = {
  listDepartments: async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const search = (req.query.search as string) || '';
      const result = await departmentService.listDepartments({}, page, limit, search);
      res.json({ success: true, data: result });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  getDepartmentById: async (req: Request, res: Response) => {
    try {
      const department = await departmentService.getDepartmentById(req.params.id);
      if (!department) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }
      res.json({ success: true, data: { department } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  createDepartment: async (req: Request, res: Response) => {
    try {
      const department = await departmentService.createDepartment(req.body);
      res.status(201).json({ success: true, data: { department } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  updateDepartment: async (req: Request, res: Response) => {
    try {
      const department = await departmentService.updateDepartment(req.params.id, req.body);
      if (!department) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }
      res.json({ success: true, data: { department } });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },

  deleteDepartment: async (req: Request, res: Response) => {
    try {
      const department = await departmentService.deleteDepartment(req.params.id);
      if (!department) {
        res.status(404).json({ success: false, message: 'Department not found' });
        return;
      }
      res.json({ success: true, message: 'Department deleted' });
    } catch (error: any) {
      res.status(500).json({ success: false, message: error.message });
    }
  },
};

export default departmentController;
