# Documento de Especificación de Requerimientos de Software (ERS)
## Proyecto: Zupply (Surtesoft)

**Versión:** 1.0
**Referencia normativa:** IEEE 830 (adaptación ligera)
**Tipo de sistema:** Plataforma B2B / ERP / Ecosistema Logístico con Inteligencia Artificial

---

## 1. Introducción

### 1.1 Propósito
Este documento especifica los requerimientos funcionales, no funcionales y generales del sistema **Zupply**, una plataforma B2B tipo ERP orientada a la integración, automatización y optimización de la gestión operativa entre restaurantes, comercios y sus proveedores. El documento sirve como base formal para las etapas de desarrollo, verificación y sustentación del proyecto.

### 1.2 Alcance
Zupply centraliza la gestión de pedidos, inventario, facturación electrónica y logística de distribución, incorporando un motor de inteligencia artificial (Zupply IA) para la predicción de demanda, generación de reportes y asistencia conversacional. El sistema está dirigido al mercado colombiano de restaurantes y comercios de alimentos, con proyección de escalabilidad a múltiples sucursales y mercados internacionales.

### 1.3 Definiciones, siglas y abreviaturas

| Término | Definición |
|---|---|
| RF | Requerimiento Funcional |
| RNF | Requerimiento No Funcional |
| RBAC | Role-Based Access Control (Control de Acceso Basado en Roles) |
| POS | Point of Sale (Punto de Venta) |
| GPS | Global Positioning System |
| DIAN | Dirección de Impuestos y Aduanas Nacionales (Colombia) |
| CUFE | Código Único de Facturación Electrónica |
| IVA | Impuesto al Valor Agregado |
| Impoconsumo | Impuesto Nacional al Consumo (Colombia) |
| FEFO | First Expired, First Out (control de inventario por caducidad) |
| ERS | Especificación de Requerimientos de Software |

### 1.4 Perspectiva del producto
Zupply es un sistema propio (no derivado), concebido como plataforma independiente que actúa como intermediario digital entre el ecosistema de restaurantes/comercios y sus proveedores, sustituyendo procesos manuales de pedidos, inventario y facturación por un flujo automatizado y trazable.

---

## 2. Perfiles de Usuario y Modelo de Roles (RBAC)

| # | Rol | Ámbito | Descripción del acceso |
|---|---|---|---|
| 1 | **Administrador** | Restaurante | Acceso total al sistema: configuración global, métricas, gestión de usuarios y parámetros del negocio |
| 2 | **Gerente** | Restaurante | Gestión de pedidos, generación de reportes y control de facturación |
| 3 | **Empleado** | Restaurante/Inventario | Acceso operativo de lectura y actualización sobre stock y comandas |
| 4 | **Proveedor (Administrador)** | Proveedor | Gestión de catálogo digital, recepción de pedidos y control de despachos |
| 5 | **Domiciliario** | Proveedor/Logística | Acceso a rutas asignadas, entregas y consola de logística/GPS |

El sistema debe implementar segregación estricta de privilegios: cada rol únicamente accede a los módulos y operaciones que le correspondan según la matriz de permisos definida.

---

## 3. Requerimientos Funcionales (RF)

| ID | Módulo | Descripción | Roles asociados |
|---|---|---|---|
| **RF-01** | Autenticación y Control de Acceso | El sistema debe autenticar usuarios y aplicar control de acceso basado en roles (RBAC), restringiendo módulos y acciones según el perfil asignado. | Todos |
| **RF-02** | Gestión de Inventario por Recetas | El sistema debe descontar automáticamente del inventario general las cantidades exactas de ingredientes consumidos por cada venta de producto final, aplicando cálculos de proporciones (recetas) y porcentajes de merma. | Admin, Gerente, Empleado |
| **RF-03** | Alertas de Stock Mínimo | El sistema debe generar alertas automáticas cuando un insumo alcance o esté próximo a un umbral mínimo configurado. | Admin, Gerente, Empleado |
| **RF-04** | Registro de Comandas en Tiempo Real | El sistema debe permitir el registro de comandas de mesa en tiempo real, con sincronización inmediata entre el punto de toma de pedido, cocina y caja. | Gerente, Empleado |
| **RF-05** | Flujo de Caja | El sistema debe integrar el registro de comandas con el módulo de caja, reflejando ingresos, egresos y cierres de turno. | Admin, Gerente |
| **RF-06** | Emisión de Tickets Térmicos | El sistema debe generar e imprimir tickets térmicos diferenciados para cliente y cocina a partir de cada comanda registrada. | Gerente, Empleado |
| **RF-07** | Facturación Electrónica | El sistema debe generar y emitir facturación electrónica de forma automatizada, incluyendo el cálculo de IVA e Impoconsumo, y contemplando la simulación/integración de validación tipo DIAN/CUFE conforme a la normativa colombiana vigente. | Admin, Gerente |
| **RF-08** | Envío de Facturas por Correo | El sistema debe enviar automáticamente el comprobante de facturación electrónica al correo del cliente mediante integración con EmailJS. | Sistema (automático) |
| **RF-09** | Dashboard Ejecutivo | El sistema debe presentar un panel centralizado con ventas del día, estado de pedidos, alertas de stock mínimo y ranking de proveedores. | Admin, Gerente |
| **RF-10** | Asistente Conversacional (Zupply IA) | El sistema debe permitir consultas en lenguaje natural a través de un asistente de IA, capaz de interpretar preguntas del usuario sobre el estado operativo del negocio. | Admin, Gerente |
| **RF-11** | Predicción de Inventario (Stock Inteligente) | El motor de IA debe predecir necesidades futuras de inventario con base en el histórico y flujo de ventas, sugiriendo cantidades y momentos de reabastecimiento. | Admin, Gerente |
| **RF-12** | Generación Automatizada de Reportes | El sistema debe generar reportes automatizados (ventas, inventario, desempeño de proveedores) a partir del motor de IA. | Admin, Gerente |
| **RF-13** | Catálogo Digital B2B | El sistema debe permitir a los proveedores publicar productos con imágenes, precios y disponibilidad en un catálogo digital visible para los restaurantes. | Proveedor (Admin) |
| **RF-14** | Pedidos Automatizados a Proveedores | El sistema debe permitir a los restaurantes generar pedidos directos a proveedores desde el catálogo B2B, con confirmación y trazabilidad del estado del pedido. | Gerente, Proveedor |
| **RF-15** | Gestión de Despachos | El sistema debe permitir al proveedor administrar y confirmar el despacho de los pedidos recibidos. | Proveedor (Admin) |
| **RF-16** | Rastreo GPS en Tiempo Real | El sistema debe rastrear en tiempo real la ubicación de las flotas de distribución y domiciliarios sobre un mapa interactivo. | Domiciliario, Proveedor |
| **RF-17** | Optimización de Rutas de Entrega | El sistema debe apoyar la planificación y optimización de rutas entre proveedor y restaurante, minimizando tiempos de entrega. | Domiciliario, Proveedor |
| **RF-18** | Consola de Logística para Domiciliario | El sistema debe ofrecer una interfaz dedicada al domiciliario con las entregas asignadas, estado de ruta y navegación. | Domiciliario |

---

## 4. Requerimientos No Funcionales (RNF)

| ID | Categoría | Descripción |
|---|---|---|
| **RNF-01** | Rendimiento | Las consultas al motor de IA y el rastreo GPS deben operar con latencia mínima, garantizando sincronización en tiempo real entre caja, cocina y proveedores. |
| **RNF-02** | Escalabilidad | La arquitectura debe soportar el crecimiento a múltiples sucursales por restaurante y la expansión futura a mercados internacionales, sin degradación del servicio. |
| **RNF-03** | Usabilidad | La interfaz debe ser limpia, intuitiva y responsive, con adaptación específica a pantallas de punto de venta (POS) y a dispositivos móviles para domiciliarios. |
| **RNF-04** | Compatibilidad tecnológica | El sistema debe desarrollarse sobre HTML5, CSS3, JavaScript, TypeScript y PHP, con persistencia en bases de datos relacionales MySQL debidamente normalizadas. |
| **RNF-05** | Disponibilidad | Los módulos críticos (caja, comandas, pedidos) deben mantener alta disponibilidad durante el horario operativo del restaurante. |
| **RNF-06** | Seguridad | El sistema debe proteger datos sensibles (facturación, información de clientes y proveedores) mediante control de acceso por roles, y validaciones que prevengan accesos o modificaciones no autorizadas. |
| **RNF-07** | Cumplimiento normativo | El módulo de facturación debe ajustarse a los lineamientos fiscales colombianos vigentes (IVA, Impoconsumo, requisitos de facturación electrónica tipo DIAN/CUFE). |
| **RNF-08** | Mantenibilidad | El modelo de datos debe estar normalizado y documentado mediante diagramas Entidad-Relación, facilitando el mantenimiento y la extensión del sistema. |
| **RNF-09** | Interoperabilidad | El sistema debe integrarse con servicios externos (EmailJS para notificaciones/facturación, servicios de mapas para geolocalización) mediante APIs. |
| **RNF-10** | Portabilidad | La interfaz debe funcionar correctamente en distintos navegadores y tamaños de pantalla (desktop POS y móvil). |

---

## 5. Requerimientos Generales del Sistema

| ID | Descripción |
|---|---|
| **RG-01** | El sistema debe implementar un modelo de datos relacional normalizado en MySQL, soportado por diagramas Entidad-Relación que reflejen las entidades: usuarios, roles, restaurantes, sucursales, proveedores, productos, inventario, recetas, pedidos, facturas y rutas. |
| **RG-02** | El sistema debe mantener trazabilidad completa del ciclo de vida de un pedido: creación → confirmación → despacho → entrega → facturación. |
| **RG-03** | El sistema debe centralizar la operación de múltiples actores (restaurante, proveedor, domiciliario) en una única plataforma, evitando silos de información. |
| **RG-04** | El sistema debe estar preparado arquitectónicamente para incorporar nuevos módulos de IA sin afectar los módulos operativos existentes (diseño desacoplado). |
| **RG-05** | El sistema debe registrar auditoría básica de operaciones críticas (movimientos de inventario, emisión de facturas, cambios de estado de pedidos). |

---

## 6. Matriz de Trazabilidad Rol–Módulo (resumen)

| Módulo | Admin | Gerente | Empleado | Proveedor | Domiciliario |
|---|:---:|:---:|:---:|:---:|:---:|
| Inventario y Recetas | ✔ | ✔ | ✔ | — | — |
| Comandas y Caja | ✔ | ✔ | ✔ | — | — |
| Facturación Electrónica | ✔ | ✔ | — | — | — |
| Dashboard Ejecutivo | ✔ | ✔ | — | — | — |
| Zupply IA (predicción/reportes) | ✔ | ✔ | — | — | — |
| Catálogo B2B | — | ✔ (compra) | — | ✔ (publica) | — |
| Pedidos y Despachos | — | ✔ | — | ✔ | — |
| Logística y GPS | — | — | — | ✔ | ✔ |

---

## 7. Consideraciones Finales

Este documento constituye la base formal de requerimientos para el desarrollo y sustentación del proyecto Zupply. Cualquier requerimiento adicional identificado durante las iteraciones de desarrollo deberá incorporarse mediante control de versiones de este documento, indicando el ID correlativo correspondiente (RF-xx, RNF-xx, RG-xx).
