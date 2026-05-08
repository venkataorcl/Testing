import express from 'express'
import Budget from '../models/Budget.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const budgets = await Budget.find({ userId: req.user._id })
    const budgetByMonth = budgets.reduce((acc, item) => {
      acc[item.month] = item.amount
      return acc
    }, {})

    return res.json({ budgetByMonth })
  } catch {
    return res.status(500).json({ error: 'Failed to fetch budgets' })
  }
})

router.put('/:month', async (req, res) => {
  try {
    const month = req.params.month
    const amount = Math.max(0, Number(req.body.amount || 0))

    if (!/^\d{4}-\d{2}$/.test(month)) {
      return res.status(400).json({ error: 'Invalid month format' })
    }

    const updated = await Budget.findOneAndUpdate(
      { userId: req.user._id, month },
      { amount },
      { upsert: true, new: true },
    )

    return res.json({ month: updated.month, amount: updated.amount })
  } catch {
    return res.status(500).json({ error: 'Failed to update budget' })
  }
})

export default router
