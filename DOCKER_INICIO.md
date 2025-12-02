# 🐳 MIGRACIÓN A DOCKER - GUÍA DE INICIO

## ✅ Cambios Realizados

1. ✅ **Dockerfile** creado - Express en contenedor Node.js 18-alpine
2. ✅ **docker-compose.yaml** actualizado - Express + MongoDB + Redis + PostgreSQL + PostgREST
3. ✅ **.dockerignore** creado - Optimiza tamaño de imagen
4. ✅ **mongoDb.service.js** - Variables .env (MONGODB_URL)
5. ✅ **redis.service.js** - Variables .env (REDIS_HOST, REDIS_PORT)
6. ✅ **firebase.service.js** - Ruta absoluta al archivo de credenciales
7. ✅ **.env** actualizado - URLs para Docker Compose
8. ✅ **.env.example** actualizado - Documentación de variables

---

## 🚀 CÓMO ARRANCAR TODO EN DOCKER

### Opción 1: Primer Arranque (CON BUILD)

```powershell
# Limpia contenedores previos y construye todo
docker-compose down
docker-compose up -d --build

# Ver logs en tiempo real
docker-compose logs -f
```

**Esto tarda 2-3 minutos la primera vez (descarga dependencias).**

---

### Opción 2: Arranques Posteriores (SIN BUILD)

```powershell
# Inicia los servicios existentes
docker-compose up -d

# Ver logs
docker-compose logs -f express
```

---

## 📊 Verificar que TODO está corriendo

```powershell
# Ver estado de todos los contenedores
docker-compose ps

# Debería mostrar:
# NAME              STATUS
# express-app       Up
# mongodb           Up
# redis             Up
# postgres          Up
# postgrest         Up
```

---

## 🧪 Probar que Express está funcionando

### Desde PowerShell:

```powershell
# Test simple
curl http://localhost:3000

# Test con login
curl -X POST http://localhost:3000/api/auth/register `
  -H "Content-Type: application/json" `
  -d '{"username":"test","email":"test@test.com","password":"password123","passwordConfirm":"password123"}'
```

### Desde Postman/Insomnia:
- Base URL: `http://localhost:3000`
- Endpoints disponibles en: `http://localhost:3000/`

---

## 📁 Estructura Final

```
proyecto/
├── Dockerfile                          ← NUEVO
├── .dockerignore                       ← NUEVO
├── docker-compose.yaml                 ← ACTUALIZADO (con Express)
├── .env                                ← ACTUALIZADO (URLs para Docker)
├── .env.example                        ← ACTUALIZADO (con comentarios)
├── package.json
├── src/
│   ├── services/
│   │   ├── mongoDb.service.js         ← ACTUALIZADO (variables .env)
│   │   ├── redis.service.js           ← ACTUALIZADO (variables .env)
│   │   └── firebase.service.js        ← ACTUALIZADO (ruta absoluta)
│   └── ...otros archivos...
└── ...demás archivos...
```

---

## 🔍 Ver logs de un servicio específico

```powershell
# Express
docker-compose logs -f express

# MongoDB
docker-compose logs -f mongodb

# Redis
docker-compose logs -f redis

# Todos
docker-compose logs -f
```

---

## ⚠️ Si algo falla

### Error: "Cannot find module"
```powershell
# Reconstruir (fuerza npm install)
docker-compose down
docker-compose up -d --build
```

### Error: "Port already in use"
```powershell
# Ver qué ocupa el puerto
netstat -ano | findstr :3000

# Cambiar puerto en docker-compose.yaml
# Línea: ports: - "3001:3000"
```

### Error: "MongoDB/Redis connection refused"
```powershell
# Esperar a que los servicios inicien (pueden tardar 5-10 seg)
# Ver logs
docker-compose logs mongodb
docker-compose logs redis

# Si persiste, reinicia
docker-compose restart
```

---

## 🛑 Detener TODO

```powershell
# Detiene pero mantiene datos
docker-compose stop

# Detiene y elimina contenedores (datos persisten en volúmenes)
docker-compose down

# Detiene y elimina TODO incluyendo volúmenes (¡CUIDADO!)
docker-compose down -v
```

---

## 📈 Monitoreo

```powershell
# Ver recursos (CPU, memoria) en tiempo real
docker stats

# Ver detalles de un contenedor
docker inspect express-app

# Ejecutar comando dentro del contenedor
docker exec -it express-app npm --version
```

---

## 🌐 Acceso a Servicios

| Servicio | URL | Usuario | Pass |
|----------|-----|---------|------|
| Express API | http://localhost:3000 | - | - |
| MongoDB | mongodb://localhost:27017 | admin | adminpassword |
| Redis | redis://localhost:6379 | - | - |
| PostgreSQL | localhost:5432 | postgrest | pgpassword |
| PostgREST | http://localhost:3001 | - | - |

---

## 📝 Variables de Entorno (.env)

Los valores IMPORTANTES ya están configurados:

```
MONGODB_URL=mongodb://mongodb:27017     ← Usa nombre del servicio
REDIS_HOST=redis                        ← Usa nombre del servicio
REDIS_PORT=6379
JWT_EXPIRATION=5m                       ← 5 minutos (como pediste)
NODE_ENV=development
```

**NO cambies `mongodb://mongodb:27017` a localhost. Usa el nombre del servicio.**

---

## ✨ Ventajas ahora

- ✅ Express en contenedor (reproducible)
- ✅ Sin instalar Node.js en host
- ✅ Comunicación entre servicios por nombre
- ✅ Desarrollo idéntico a producción
- ✅ Fácil de escalar
- ✅ Todo aislado y controlado

---

## 🚀 RESUMEN: COMANDOS ESENCIALES

```powershell
# PRIMER ARRANQUE
docker-compose up -d --build

# VERIFICAR
docker-compose ps

# LOGS
docker-compose logs -f express

# PROBAR
curl http://localhost:3000

# DETENER
docker-compose down

# RECONSTRUIR
docker-compose down
docker-compose up -d --build
```

---

**¡Migración completada! Ya tienes Express en Docker.** 🎉

Ejecuta: `docker-compose up -d --build`

Luego: `docker-compose logs -f express`

Deberías ver: `✅ Conectado a MongoDB` y `✅ Conectado a Redis`
