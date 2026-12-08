const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

const hubCache = new NodeCache({ stdTTL: 60 });
const HUBS_CACHE_KEY = 'hubs:all';

// GET /api/v1/hubs (Public, cached for 60s)
router.get('/', async (req, res, next) => {
  try {
    const cachedHubs = hubCache.get(HUBS_CACHE_KEY);
    if (cachedHubs !== undefined) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        data: cachedHubs,
      });
    }

    const hubs = await Hub.find().sort({ createdAt: 1 }).lean();
    hubCache.set(HUBS_CACHE_KEY, hubs, 60);
    res.set('X-Cache', 'MISS');

    return res.status(200).json({
      success: true,
      data: hubs,
    });
  } catch (error) {
    return next(error);
  }
});

// PATCH /api/v1/hubs/:id (Agent only, invalidates hubs cache)
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    const updatedHub = await Hub.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    if (!updatedHub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    hubCache.del(HUBS_CACHE_KEY);

    return res.status(200).json({
      success: true,
      data: updatedHub,
    });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
