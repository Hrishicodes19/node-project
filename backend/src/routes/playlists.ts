import express, { Response } from 'express';
import { query, body, validationResult } from 'express-validator';
import Playlist from '../models/Playlist';
import { authenticate, AuthRequest } from '../middleware/auth';

const router = express.Router();

// URL validation helper
const isValidUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
  } catch {
    return false;
  }
};

/**
 * GET /api/playlists?search=&page=&limit=
 * Query params: search (optional), page (default 1), limit (default 10)
 * Response: { playlists: Array<{ _id, name, itemCount }>, total: number, page: number, limit: number }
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

      const [playlists, total] = await Promise.all([
        Playlist.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
        Playlist.countDocuments(query)
      ]);

      // Transform to include itemCount
      const playlistsWithCount = playlists.map(playlist => ({
        _id: playlist._id,
        name: playlist.name,
        itemCount: playlist.itemUrls.length
      }));

      res.json({
        playlists: playlistsWithCount,
        total,
        page,
        limit
      });
    } catch (error) {
      console.error('Get playlists error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

/**
 * POST /api/playlists
 * Body: { name: string, itemUrls?: string[] }
 * - itemUrls is optional, max 10 items, each must be a valid URL
 * Response: { playlist: Playlist }
 */
router.post(
  '/',
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('itemUrls').optional().isArray().withMessage('itemUrls must be an array'),
    body('itemUrls.*').optional().isString().trim().custom((url) => {
      if (!isValidUrl(url)) {
        throw new Error('Each itemUrl must be a valid HTTP/HTTPS URL');
      }
      return true;
    })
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

      const { name, itemUrls = [] } = req.body;

      // Additional validation: max 10 items
      if (itemUrls.length > 10) {
        return res.status(400).json({ 
          error: 'Validation failed',
          details: [{ msg: 'Playlist cannot have more than 10 items', param: 'itemUrls' }]
        });
      }

      const playlist = new Playlist({
        name,
        itemUrls
      });

      await playlist.save();

      res.status(201).json({ playlist });
    } catch (error: any) {
      console.error('Create playlist error:', error);
      if (error.code === 11000) {
        return res.status(400).json({ error: 'Playlist with this name already exists' });
      }
      res.status(500).json({ error: 'Internal server error' });
    }
  }
);

export default router;

