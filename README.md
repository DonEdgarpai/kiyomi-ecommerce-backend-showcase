# Kiyomi E-Commerce Backend


[![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Clean Architecture](https://img.shields.io/badge/Clean-Architecture-blue?style=for-the-badge)](https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html)

## High-Availability & Transactional Backend Platform

**Kiyomi** es una infraestructura backend diseñada para la operación de un e‑commerce de alta fidelidad y criticidad transaccional. El sistema está construido bajo **Clean Architecture** y principios de **Domain‑Driven Design (DDD Lite)**, priorizando la integridad atómica de las operaciones, la seguridad criptográfica en los flujos de pago y una arquitectura orientada a eventos para garantizar **consistencia eventual, escalabilidad y resiliencia operativa**.

Este proyecto no está concebido como un backend académico, sino como una base realista para entornos productivos con tráfico concurrente, integraciones financieras externas y requisitos estrictos de trazabilidad.

---

## Principios Arquitectónicos

* **Clean Architecture estricta**: separación clara entre Dominio, Casos de Uso, Adaptadores e Infraestructura.
* **DDD Lite**: entidades ricas en comportamiento, reglas de negocio centralizadas y servicios de dominio bien delimitados.
* **Diseño defensivo**: el sistema asume fallos parciales, reintentos, duplicidad de eventos y ataques externos.
* **Event‑Driven Core**: desacoplamiento entre pagos, ventas y notificaciones mediante un Event Bus interno.

---

## Arquitectura de Seguridad y Defensa en Profundidad

### 1. Protección contra Replay Attacks

En el ecosistema de pagos, la reutilización maliciosa de mensajes es un vector crítico de ataque. Kiyomi implementa múltiples capas de defensa:

* **Idempotencia Transaccional**: cada webhook y transición de estado valida el estado actual de la orden y el `transaction_id`. Cualquier intento de reprocesar un evento previamente consumido es descartado de forma segura.
* **Estados Inmutables**: una orden en estado `PAID` o `DECLINED` no puede ser modificada nuevamente por eventos entrantes.
* **Time‑Window Validation**: las firmas HMAC incluyen `timestamp` y ventanas de expiración estrictas, invalidando mensajes fuera del rango temporal permitido.

Esto mitiga ataques de tipo *replay* incluso si el payload original fue interceptado.

---

### 2. Integración Financiera con Double‑Check Pattern

El sistema **no confía ciegamente** en los webhooks de la pasarela de pagos. El flujo sigue un protocolo de verificación de tres fases:

1. **Verificación Criptográfica**: validación de firmas HMAC SHA‑256 para garantizar autenticidad e integridad del mensaje.
2. **Validación de Monto**: comparación cruzada entre el monto pagado en la pasarela y el total registrado internamente, evitando manipulaciones del lado cliente.
3. **Doble Verificación Server‑to‑Server**: consulta directa al API oficial del proveedor (Wompi) antes de marcar una orden como `PAID`.

> **Nota para reclutadores:**
> Se implementó un patrón de **Double‑Check + Firma de Integridad** para mitigar ataques Man‑in‑the‑Middle y garantizar consistencia financiera en el e‑commerce.

---

## Decisiones de Ingeniería de Alto Nivel

### Gestión de Concurrencia y Consistencia Atómica

Para prevenir *double spending* y sobre‑venta en escenarios de alta concurrencia:

* **Pessimistic Locking** en PostgreSQL durante transiciones críticas de inventario.
* **Transacciones ACID** coordinadas desde los casos de uso.
* **Snapshot Pattern**: persistencia inmutable del estado del producto (precio, SKU, nombre, imagen) en el momento de la compra, protegiendo la integridad histórica de la orden.

---

### Resiliencia y Auto‑Recuperación (Self‑Healing)

El backend incorpora mecanismos activos de mantenimiento y recuperación:

* **Background Jobs** desacoplados para:

  * Expiración automática de órdenes pendientes.
  * Liberación de stock bloqueado.
  * Limpieza de tokens y sesiones expiradas.
* **Retries con Exponential Backoff** en integraciones externas.
* **Circuit Breaker lógico** para evitar cascadas de fallos ante indisponibilidad temporal de servicios externos.

---

## Observabilidad y Auditoría

* **Request ID Tracking**: cada request HTTP es identificado de forma única para trazabilidad completa.
* **Logging estructurado** con contexto de negocio (orderId, transactionId, userId).
* **Auditoría de estados** en órdenes y pagos para análisis forense y debugging productivo.

---
## Cloud / Deployment

Platform: Desplegado en Railway con soporte de Trust Proxy para la correcta identificación de IPs y gestión de Rate Limiting.

Persistence: PostgreSQL gestionado vía Supabase, aprovechando pools de conexión eficientes.

CI/CD: Pipeline configurado para validación de tipos y linting previo al despliegue.

---

## Stack Tecnológico

* **Runtime:** Node.js (ES Modules)
* **Lenguaje:** TypeScript (Strict Mode)
* **Framework HTTP:** Express.js
* **ORM:** TypeORM
* **Base de Datos:** PostgreSQL (Supabase)
* **Autenticación:** JWT + OAuth 2.0 (Google) con Passport.js
* **Seguridad:** HMAC SHA‑256, HttpOnly Cookies, SameSite
* **Jobs & Mantenimiento:** Background Jobs custom
* **Infraestructura de Pagos:** Wompi (Adapter Pattern)

---

 ## Decisiones de Diseño (Trade-offs)
  **Monolito Modular vs Microservicios:** Se optó por un monolito modular para reducir la latencia de red y la complejidad de despliegue inicial, manteniendo los contextos de dominio (Auth, Sales, Catalog, Payments) estrictamente separados para una futura migración a microservicios si el tráfico lo requiere.

  **Pessimistic Locking:** Se prefirió sobre el Optimistic Locking en el inventario para garantizar consistencia absoluta en ráfagas de venta, sacrificando una fracción mínima de throughput en favor de la integridad de datos.

## Organización del Proyecto (High‑Level Overview)

```text
src/
├── app/                  # Orquestación del servidor y middlewares globales
├── modules/
│   ├── auth/             # Identidad, OAuth2 y seguridad
│   ├── catalog/          # Productos, inventario y dominio central
│   ├── payments/         # Integraciones financieras y webhooks
│   └── sales/            # Carritos, órdenes, eventos y consistencia
├── shared/               # Logger, DB, Event Bus, middlewares comunes
└── main.ts               # Bootstrap y punto de entrada
```

---

## Ciclo de Vida del Servidor

* Inicialización de la base de datos.
* Registro de subscribers de dominio.
* Arranque de jobs de mantenimiento.
* Configuración de middlewares globales.
* Exposición de rutas por contexto de negocio.
* Manejo centralizado de errores.

---

## Estado del Proyecto

La arquitectura permite realizar pruebas unitarias aisladas de casos de uso y lógica de dominio.
Las pruebas de integración se centran en flujos críticos como el pago, la confirmación de pago y el procesamiento de webhooks.

Kiyomi Backend está diseñado como una base sólida para crecimiento horizontal, incorporación de nuevos proveedores de pago y extensión de dominios sin acoplamiento estructural.

Este backend está diseñado para evolucionar hacia un sistema distribuido sin reescrituras arquitectónicas.

El sistema prioriza **seguridad, consistencia y claridad arquitectónica** sobre soluciones rápidas o acopladas.
