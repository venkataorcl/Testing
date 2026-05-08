import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import mongoose from 'mongoose'
import authRoutes from './routes/auth.js'
import expenseRoutes from './routes/expenses.js'
import budgetRoutes from './routes/budgets.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 3000
const MONGODB_URI = process.env.MONGODB_URI

app.use(
  cors({
    origin: process.env.CLIENT_URL || '*',
  }),
)
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ status: 'Server is running', timestamp: new Date().toISOString() })
})

app.use('/api/auth', authRoutes)
app.use('/api/expenses', expenseRoutes)
app.use('/api/budgets', budgetRoutes)

app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: 'Internal server error' })
})

const startServer = async () => {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is missing in environment')
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is missing in environment')
  }

  await mongoose.connect(MONGODB_URI)
  console.log('Connected to MongoDB')

  app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`)
  })
}

startServer().catch((error) => {
  console.error('Startup error:', error.message)
  process.exit(1)
})
