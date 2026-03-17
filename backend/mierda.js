// backend/api/routes/orderRoutes.js

router.post('/orders', async (req, res) => { 
    // ❌ ACÁ YA ESTÁ MAL:
    // Esta función anónima larga convierte la ruta en controlador+servicio+DB+respuesta.
    // En routes debería ir algo como:
    // router.post('/orders', orderController.createOrder)
  
    try {
      const userId = req.auth?.payload?.sub
      // ❌ QUÉ HACE:
      // Lee el usuario autenticado desde Auth0/Express.
      //
      // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
      // Porque la ruta no debería manejar identidad directamente.
      // Eso debería resolverse en middleware o, como mucho, en el controlador.
      // La ruta debería solo enrutar.
  
      const { customerId, items } = req.body
      // ⚠️ QUÉ HACE:
      // Saca datos del request.
      //
      // ✅ ESTO SÍ PUEDE PASAR EN CONTROLADOR.
      // ❌ PERO NO EN UNA RUTA GORDA como esta, donde además hace negocio, DB y respuestas.
      // En routes, idealmente ni siquiera debería estar esto.
  
      if (!userId) {
        return res.status(401).json({ error: 'No autenticado' })
        // ❌ QUÉ HACE:
        // Decide una regla de acceso y arma la respuesta HTTP.
        //
        // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
        // La autenticación debería cortarse antes con middleware.
        // Ejemplo correcto:
        // router.post('/orders', checkJwt, orderController.createOrder)
        // Así la ruta no decide auth ni arma este 401.
      }
  
      if (!customerId || !items?.length) {
        return res.status(400).json({ error: 'Datos inválidos' })
        // ❌ QUÉ HACE:
        // Valida reglas del caso de uso:
        // - customerId es obligatorio
        // - items debe existir y tener elementos
        //
        // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
        // Esto ya es validación de negocio/entrada.
        // Debería vivir en un validador o en el servicio/controlador.
        // Si mañana cambian las reglas, no debería tocarse routes.
      }
  
      // lógica de negocio metida acá
      const total = items.reduce((sum, item) => sum + item.price * item.qty, 0)
      // ❌ QUÉ HACE:
      // Calcula el total de la orden.
      //
      // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
      // Esto es lógica de negocio pura.
      // "Cómo se calcula una orden" no es trabajo de routes.
      // Debería vivir en orderService.
      //
      // Además, si mañana hay:
      // - descuentos
      // - impuestos
      // - promociones
      // - precios tomados desde DB
      // esta línea cambia.
      // Y esa clase de cambio no debería tocar el archivo de routes.
  
      const order = await Order.create({
        customerId,
        items: JSON.stringify(items),
        total,
        createdBy: userId,
      })
      // ❌ QUÉ HACE:
      // Guarda la orden en base de datos.
      //
      // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
      // Routes no debería tocar ORM/modelos/DB.
      // Esto debería vivir en service/repository/dal.
      //
      // También mezcla demasiadas cosas:
      // - usa datos del body
      // - usa auth
      // - usa total calculado
      // - persiste
      //
      // Si cambia Sequelize, cambia esta ruta.
      // Si cambia la estructura de Order, cambia esta ruta.
      // Mal acoplamiento.
  
      return res.status(201).json(order)
      // ❌ QUÉ HACE:
      // Devuelve la respuesta HTTP final.
      //
      // ⚠️ ESTO EN SÍ NO ES EL PROBLEMA.
      // El problema es que ESTA MISMA FUNCIÓN también hizo:
      // - auth
      // - validación
      // - negocio
      // - DB
      //
      // O sea: arma la respuesta en el mismo bloque donde hizo todo lo demás.
      // Eso es lo que no debería pasar.
    } catch (error) {
      return res.status(500).json({ error: error.message })
      // ❌ QUÉ HACE:
      // Maneja error y decide formato/status de error.
      //
      // ❌ POR QUÉ NO DEBERÍA ESTAR ACÁ:
      // Porque otra vez mezcla manejo HTTP con toda la lógica anterior.
      // Idealmente esto se resuelve con error handler central o en controlador.
    }
  })


  // backend/api/routes/orderRoutes.js

const express = require('express')
const router = express.Router()

const orderController = require('../controllers/orderController')

// Solo define la ruta y delega al controlador
router.post('/orders', orderController.createOrder)

module.exports = router