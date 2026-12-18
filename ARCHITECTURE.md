# Arquitectura del Sistema: Historial Clínico

Este documento define la estructura y principios arquitectónicos de la aplicación `historial-clinico`.

## 1. Principios de Diseño
- **Arquitectura por Capas**: Separación clara entre la capa de UI (Server Actions), capa de Negocio (Servicios) y capa de Infraestructura (Repositorios).
- **Inyección de Dependencias**: Los servicios consumen repositorios para gestionar los datos.
- **Inmutabilidad**: Cumplimiento estricto de las reglas de código, evitando la mutación de estados.
- **Validación**: Todas las entradas son validadas mediante `zod`.

## 2. Flujo de Datos
```mermaid
graph TD
    UI[Frontend Components] --> SA[Server Actions]
    SA --> SVC[Service Layer]
    SVC --> REP[Repository Layer]
    REP --> DB[(Database / Prisma)]
    
    subgraph "Application Layer"
    SA
    SVC
    end
    
    subgraph "Infrastructure Layer"
    REP
    DB
    end
```

## 3. Estructura de Capas
- `src/app/actions.ts`: Punto de entrada para el frontend. Actúa como controlador delegando la lógica.
- `src/services/`: Contiene la lógica de negocio, validaciones complejas y orquestación.
- `src/repositories/`: Contiene todo el acceso a datos (Prisma). Ningún otro nivel debe ejecutar consultas directas de base de datos.
