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

// PATCH /api/v1/hubs/:id (Agent only, toggles or updates isOperational and invalidates hubs cache)
router.patch('/:id', authGuard, authorize('agent'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) {
      return res.status(404).json({
        success: false,
        message: 'Hub not found.',
      });
    }

    const body = req.body || {};
    const allowedFields = ['name', 'city', 'pincode', 'isOperational'];
    let hasExplicitUpdate = false;

    for (const field of allowedFields) {
      if (body[field] !== undefined) {
        hub[field] = body[field];
        hasExplicitUpdate = true;
      }
    }

    if (!hasExplicitUpdate) {
      hub.isOperational = !hub.isOperational;
    }

    const updatedHub = await hub.save();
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
