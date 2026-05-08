import { useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import './App.css'

const categories = [
  'Food',
  'Transport',
  'Shopping',
  'Bills',
  'Health',
  'Entertainment',
  'Education',
  'Travel',
  'Other',
]

const paymentMethods = ['UPI', 'Card', 'Cash', 'Net Banking', 'Wallet']

const TOKEN_KEY = 'expense-tracker-token-v1'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
})

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(value)

const formatDate = (value) => new Date(value).toLocaleDateString('en-IN')

const currentMonthKey = () => {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
}

const createDefaultForm = () => ({
  title: '',
  amount: '',
  category: categories[0],
  method: paymentMethods[0],
  date: new Date().toISOString().split('T')[0],
  note: '',
})

const createAuthForm = () => ({
  name: '',
  email: '',
  password: '',
})

function App() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY) || '')
  const [user, setUser] = useState(null)
  const [entries, setEntries] = useState([])
  const [budgetByMonth, setBudgetByMonth] = useState({})
  const [loading, setLoading] = useState(true)
  const [apiError, setApiError] = useState('')

  const [form, setForm] = useState(createDefaultForm())
  const [editingId, setEditingId] = useState(null)
  const [selectedMonth, setSelectedMonth] = useState(currentMonthKey())
  const [filterCategory, setFilterCategory] = useState('All')
  const [searchText, setSearchText] = useState('')

  const [authMode, setAuthMode] = useState('login')
  const [authForm, setAuthForm] = useState(createAuthForm())
  const [authError, setAuthError] = useState('')
  const [authLoading, setAuthLoading] = useState(false)

  useEffect(() => {
    if (!token) {
      delete api.defaults.headers.common.Authorization
      setLoading(false)
      return
    }

    setLoading(true)
    api.defaults.headers.common.Authorization = `Bearer ${token}`

    const loadAppData = async () => {
      try {
        const [me, expensesRes, budgetsRes] = await Promise.all([
          api.get('/api/auth/me'),
          api.get('/api/expenses'),
          api.get('/api/budgets'),
        ])

        setUser(me.data.user)
        setEntries(expensesRes.data.expenses || [])
        setBudgetByMonth(budgetsRes.data.budgetByMonth || {})
        setApiError('')
      } catch {
        localStorage.removeItem(TOKEN_KEY)
        setToken('')
        setUser(null)
        setEntries([])
        setBudgetByMonth({})
        setApiError('Session expired. Please login again.')
      } finally {
        setLoading(false)
      }
    }

    loadAppData()
  }, [token])

  const monthEntries = useMemo(
    () => entries.filter((item) => item.date.startsWith(selectedMonth)),
    [entries, selectedMonth],
  )

  const filteredEntries = useMemo(() => {
    return monthEntries
      .filter((item) => filterCategory === 'All' || item.category === filterCategory)
      .filter((item) => {
        if (!searchText.trim()) return true
        const value = `${item.title} ${item.note} ${item.method}`.toLowerCase()
        return value.includes(searchText.toLowerCase())
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [monthEntries, filterCategory, searchText])

  const stats = useMemo(() => {
    const total = monthEntries.reduce((sum, item) => sum + item.amount, 0)
    const monthBudget = budgetByMonth[selectedMonth] || 0
    const remaining = monthBudget - total
    const today = new Date().toISOString().split('T')[0]
    const todaySpend = entries
      .filter((item) => item.date === today)
      .reduce((sum, item) => sum + item.amount, 0)

    const breakdownMap = monthEntries.reduce((acc, item) => {
      acc[item.category] = (acc[item.category] || 0) + item.amount
      return acc
    }, {})

    const breakdown = Object.entries(breakdownMap)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)

    return {
      total,
      monthBudget,
      remaining,
      todaySpend,
      breakdown,
    }
  }, [entries, monthEntries, budgetByMonth, selectedMonth])

  const progress = stats.monthBudget ? Math.min(100, (stats.total / stats.monthBudget) * 100) : 0

  const handleAuthChange = (event) => {
    const { name, value } = event.target
    setAuthForm((prev) => ({ ...prev, [name]: value }))
  }

  const submitAuth = async (event) => {
    event.preventDefault()
    setAuthError('')
    setAuthLoading(true)

    try {
      const payload = {
        email: authForm.email.trim(),
        password: authForm.password,
      }

      if (authMode === 'register') {
        payload.name = authForm.name.trim()
      }

      const endpoint = authMode === 'register' ? '/api/auth/register' : '/api/auth/login'
      const response = await api.post(endpoint, payload)

      const newToken = response.data.token
      localStorage.setItem(TOKEN_KEY, newToken)
      setToken(newToken)
      setAuthForm(createAuthForm())
    } catch (error) {
      setAuthError(error.response?.data?.error || 'Authentication failed. Try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY)
    delete api.defaults.headers.common.Authorization
    setToken('')
    setUser(null)
    setEntries([])
    setBudgetByMonth({})
    setForm(createDefaultForm())
    setEditingId(null)
  }

  const handleFormChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const amount = Number(form.amount)

    if (!form.title.trim() || !amount || amount <= 0) return

    const payload = {
      title: form.title.trim(),
      amount,
      category: form.category,
      method: form.method,
      date: form.date,
      note: form.note.trim(),
    }

    try {
      setApiError('')
      if (editingId) {
        const res = await api.put(`/api/expenses/${editingId}`, payload)
        setEntries((prev) => prev.map((item) => (item._id === editingId ? res.data.expense : item)))
      } else {
        const res = await api.post('/api/expenses', payload)
        setEntries((prev) => [res.data.expense, ...prev])
      }

      setForm(createDefaultForm())
      setEditingId(null)
    } catch (error) {
      setApiError(error.response?.data?.error || 'Unable to save expense right now.')
    }
  }

  const handleEdit = (id) => {
    const found = entries.find((item) => item._id === id)
    if (!found) return

    setForm({
      title: found.title,
      amount: String(found.amount),
      category: found.category,
      method: found.method,
      date: found.date,
      note: found.note,
    })
    setEditingId(found._id)
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/api/expenses/${id}`)
      setEntries((prev) => prev.filter((item) => item._id !== id))

      if (editingId === id) {
        setEditingId(null)
        setForm(createDefaultForm())
      }
    } catch {
      setApiError('Unable to delete expense right now.')
    }
  }

  const updateBudget = async (value) => {
    const numeric = Math.max(0, Number(value || 0))

    setBudgetByMonth((prev) => ({ ...prev, [selectedMonth]: Number.isNaN(numeric) ? 0 : numeric }))

    try {
      await api.put(`/api/budgets/${selectedMonth}`, { amount: numeric })
    } catch {
      setApiError('Unable to sync budget right now.')
    }
  }

  const exportCsv = () => {
    if (!entries.length) return

    const rows = [
      ['Date', 'Title', 'Amount', 'Category', 'Payment Method', 'Note'],
      ...entries.map((item) => [item.date, item.title, item.amount, item.category, item.method, item.note]),
    ]

    const csv = rows
      .map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = 'expenses.csv'
    link.click()
    URL.revokeObjectURL(link.href)
  }

  if (!token) {
    return (
      <div className="auth-shell">
        <section className="auth-card">
          <h1>Expense Tracker</h1>
          <p>Sign in to sync your expenses across devices.</p>

          <form onSubmit={submitAuth} className="entry-form">
            {authMode === 'register' && (
              <label>
                Name
                <input name="name" value={authForm.name} onChange={handleAuthChange} required />
              </label>
            )}

            <label>
              Email
              <input name="email" type="email" value={authForm.email} onChange={handleAuthChange} required />
            </label>

            <label>
              Password
              <input name="password" type="password" value={authForm.password} onChange={handleAuthChange} required />
            </label>

            {authError && <p className="error-text">{authError}</p>}
            {apiError && <p className="error-text">{apiError}</p>}

            <button type="submit" disabled={authLoading}>
              {authLoading ? 'Please wait...' : authMode === 'login' ? 'Login' : 'Create Account'}
            </button>
          </form>

          <button
            className="ghost"
            onClick={() => {
              setAuthError('')
              setAuthMode((prev) => (prev === 'login' ? 'register' : 'login'))
            }}
          >
            {authMode === 'login' ? 'New user? Create account' : 'Already have an account? Login'}
          </button>
        </section>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="auth-shell">
        <section className="auth-card">
          <h2>Loading your account...</h2>
        </section>
      </div>
    )
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>Expense Tracker</h1>
          <p>Track daily spending, stay on budget, and sync across your devices.</p>
        </div>
        <div className="header-actions">
          <span className="welcome">{user?.name || 'User'}</span>
          <button className="ghost" onClick={logout}>Logout</button>
        </div>
      </header>

      <main className="app-grid">
        <section className="panel form-panel">
          <h2>{editingId ? 'Edit Expense' : 'Add Expense'}</h2>
          <form onSubmit={handleSubmit} className="entry-form">
            <label>
              Title
              <input name="title" value={form.title} onChange={handleFormChange} placeholder="Groceries, fuel, coffee..." required />
            </label>

            <div className="row two-col">
              <label>
                Amount (INR)
                <input name="amount" type="number" min="1" value={form.amount} onChange={handleFormChange} required />
              </label>
              <label>
                Date
                <input name="date" type="date" value={form.date} onChange={handleFormChange} required />
              </label>
            </div>

            <div className="row two-col">
              <label>
                Category
                <select name="category" value={form.category} onChange={handleFormChange}>
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Payment Method
                <select name="method" value={form.method} onChange={handleFormChange}>
                  {paymentMethods.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <label>
              Note (optional)
              <input name="note" value={form.note} onChange={handleFormChange} placeholder="Any details to remember..." />
            </label>

            <div className="actions">
              <button type="submit">{editingId ? 'Update' : 'Add Expense'}</button>
              {editingId && (
                <button
                  type="button"
                  className="ghost"
                  onClick={() => {
                    setEditingId(null)
                    setForm(createDefaultForm())
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="panel insights-panel">
          <h2>Monthly Insights</h2>

          <div className="row two-col">
            <label>
              Month
              <input type="month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)} />
            </label>
            <label>
              Budget
              <input
                type="number"
                min="0"
                value={budgetByMonth[selectedMonth] || ''}
                placeholder="Set monthly budget"
                onChange={(event) => updateBudget(event.target.value)}
              />
            </label>
          </div>

          <div className="metrics">
            <article>
              <span>Total spent</span>
              <strong>{formatCurrency(stats.total)}</strong>
            </article>
            <article>
              <span>Remaining</span>
              <strong className={stats.remaining < 0 ? 'danger' : ''}>{formatCurrency(stats.remaining)}</strong>
            </article>
            <article>
              <span>Today</span>
              <strong>{formatCurrency(stats.todaySpend)}</strong>
            </article>
          </div>

          <div className="budget-progress" aria-label="Budget usage">
            <div className="bar" style={{ width: `${progress}%` }} />
          </div>
          <p className="budget-note">
            {stats.monthBudget
              ? `${progress.toFixed(0)}% of budget used`
              : 'Set a monthly budget to track progress'}
          </p>

          <h3>Category Breakdown</h3>
          <div className="breakdown">
            {stats.breakdown.length ? (
              stats.breakdown.map((item) => {
                const width = stats.total ? (item.amount / stats.total) * 100 : 0
                return (
                  <div key={item.category} className="breakdown-item">
                    <div className="breakdown-label">
                      <span>{item.category}</span>
                      <span>{formatCurrency(item.amount)}</span>
                    </div>
                    <div className="breakdown-track">
                      <div className="breakdown-fill" style={{ width: `${width}%` }} />
                    </div>
                  </div>
                )
              })
            ) : (
              <p className="muted">No spending in this month yet.</p>
            )}
          </div>
        </section>

        <section className="panel full-width">
          <div className="table-head">
            <h2>Expenses</h2>
            <div className="controls">
              <select value={filterCategory} onChange={(event) => setFilterCategory(event.target.value)}>
                <option value="All">All Categories</option>
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <input
                type="search"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
                placeholder="Search title, note, method"
              />
              <button className="ghost" onClick={exportCsv}>Export CSV</button>
            </div>
          </div>

          {apiError && <p className="error-text list-error">{apiError}</p>}

          <div className="list">
            {filteredEntries.length ? (
              filteredEntries.map((item) => (
                <article key={item._id} className="expense-card">
                  <div>
                    <h4>{item.title}</h4>
                    <p>{item.category} • {item.method} • {formatDate(item.date)}</p>
                    {item.note && <small>{item.note}</small>}
                  </div>
                  <div className="expense-end">
                    <strong>{formatCurrency(item.amount)}</strong>
                    <div className="row-actions">
                      <button className="ghost" onClick={() => handleEdit(item._id)}>Edit</button>
                      <button className="danger-btn" onClick={() => handleDelete(item._id)}>Delete</button>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <p className="muted">No matching entries found.</p>
            )}
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
