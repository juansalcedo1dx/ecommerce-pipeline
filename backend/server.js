require('dotenv').config({ path: __dirname + '/.env' })

const express = require('express')
const cors = require('cors')
const { auth } = require('express-oauth2-jwt-bearer')

const { sequelize } = require('./dal')
const productRoutes = require('./api/routes/productRoutes')
const customerRoutes = require('./api/routes/customerRoutes')
const orderRoutes = require('./api/routes/orderRoutes')

const app = express()

const checkJwt = auth({
  audience: process.env.AUTH0_AUDIENCE,
  issuerBaseURL: process.env.AUTH0_ISSUER_BASE_URL,
})

app.use(
  cors({
    origin: process.env.FRONTEND_ORIGIN || 'http://localhost:5173',
  }),
)

app.use(express.json())

app.get('/health', async (req, res) => {
  try {
    await sequelize.authenticate()
    res.json({ ok: true, db: 'connected' })
  } catch (error) {
    res.status(500).json({ ok: false, error: error.message })
  }
})

app.get('/ping', (req, res) => {
  res.json({ ok: true })
})

app.get('/api/public', (req, res) => {
  res.json({ ok: true, message: 'Ruta pública' })
})

app.get('/api/private', checkJwt, (req, res) => {
  res.json({
    ok: true,
    message: 'Ruta privada',
    auth: req.auth,
  })
})

app.use('/api', productRoutes)
app.use('/api', customerRoutes)
app.use('/api', orderRoutes)

app.listen(process.env.PORT || 3000, () => {
  console.log(`Servidor en http://localhost:${process.env.PORT || 3000}`)
})