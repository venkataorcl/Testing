import express from 'express'
import Expense from '../models/Expense.js'
import { requireAuth } from '../middleware/auth.js'

const router = express.Router()

router.use(requireAuth)

router.get('/', async (req, res) => {
  try {
    const items = await Expense.find({ userId: req.user._id }).sort({ date: -1, createdAt: -1 })
    return res.json({ expenses: items })
  } catch {
    return res.status(500).json({ error: 'Failed to fetch expenses' })
  }
})

router.post('/', async (req, res) => {
  try {
    const { title, amount, category, method, date, note } = req.body

    if (!title?.trim() || !amount || !category || !method || !date) {
      return res.status(400).json({ error: 'Missing required expense fields' })
    }

    const expense = await Expense.create({
      userId: req.user._id,
      title: title.trim(),
      amount: Number(amount),
      category,
      method,
      date,
      note: note?.trim() || '',
    })

    return res.status(201).json({ expense })
  } catch {
    return res.status(500).json({ error: 'Failed to create expense' })
  }
})

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const { title, amount, category, method, date, note } = req.body

    if (!title?.trim() || !amount || !category || !method || !date) {
      return res.status(400).json({ error: 'Missing required expense fields' })
    }

    const expense = await Expense.findOneAndUpdate(
      { _id: id, userId: req.user._id },
      {
        title: title.trim(),
        amount: Number(amount),
        category,
        method,
        date,
        note: note?.trim() || '',
      },
      { new: true },
    )

    if (!expense) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    return res.json({ expense })
  } catch {
    return res.status(500).json({ error: 'Failed to update expense' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Expense.findOneAndDelete({ _id: req.params.id, userId: req.user._id })

    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found' })
    }

    return res.json({ success: true })
  } catch {
    return res.status(500).json({ error: 'Failed to delete expense' })
  }
})

export default router
