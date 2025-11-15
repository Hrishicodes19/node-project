import express, { Response } from 'express';
import { query, param, validationResult } from 'express-validator';
import Screen from '../models/Screen';
import { authenticate, requireEditor, AuthRequest } from '../middleware/auth';

const router = express.Router();

/**
 * GET /api/screens?search=&page=&limit=
 * Query params: search (optional), page (default 1), limit (default 10)
 * Response: { screens: Screen[], total: number, page: number, limit: number }
 */
router.get(
  '/',
  [
    query('search').optional().isString().trim(),
    query('page').optional().isInt({ min: 1 }).toInt(),
    query('limit').optional().isInt({ min: 1, max: 100 }).toInt()
  ],
  authenticate,
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const search = (req.query.search as string) || '';
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 10;
      const skip = (page - 1) * limit;

      let query: any = {};
      if (search) {
        // Case-insensitive search on name
        query.name = { $regex: search, $options: 'i' };
      }

      const [screens, total] = await Promise.all([
        Screen.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Screen.countDocuments(query)
      ]);

      res.json({
        screens,
        total,
        page,
        limit
      });
    } catch (error) {
      console.error('Get screens error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

/**
 * PUT /api/screens/:id
 * Toggle isActive field
 * Requires: EDITOR or ADMIN role
 * Response: { screen: Screen }
 */
router.put(
  '/:id',
  [
    param('id').isMongoId().withMessage('Invalid screen ID')
  ],
  authenticate,
  requireEditor,
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ 
          error: 'Validation failed',
          details: errors.array()
        });
      }

      const screen = await Screen.findById(req.params.id);
      if (!screen) {
        return res.status(404).json({ error: 'Screen not found' });
      }

      screen.isActive = !screen.isActive;
      await screen.save();

      res.json({ screen });
    } catch (error) {
      console.error('Toggle screen error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;

