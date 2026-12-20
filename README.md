# 📚 Lecturas para Todos

**Evaluación Final Transversal — Semana 9**

**Asignatura:** Desarrollo Frontend II (PFY2202)  
**Proyecto:** Sistema de consulta para biblioteca  
**Desarrollador:** Felipe Hidalgo Soldado

## Descripción

Lecturas para Todos es una aplicación web desarrollada con React que permite consultar un catálogo de libros, su disponibilidad y los préstamos asociados a los usuarios de una biblioteca.

El sistema es de solo lectura y utiliza servicios REST y GraphQL simulados mediante Mock Service Worker (MSW). No requiere autenticación ni un servidor backend externo.

## Funcionalidades

- Consultar el catálogo de libros con título, autor, ISBN y género literario.
- Filtrar libros por género, con un máximo de diez resultados por género.
- Buscar libros por título, autor o ISBN.
- Consultar las copias totales, disponibles y prestadas.
- Visualizar los detalles individuales de cada libro.
- Consultar los usuarios que tienen préstamos activos.
- Visualizar usuarios, libros prestados y fechas de préstamo y devolución.
- Filtrar préstamos según su estado: activo o devuelto.
- Consultar mensajes de carga, error y resultados vacíos.

## Tecnologías utilizadas

| Tecnología | Utilización |
|---|---|
| React | Construcción de interfaces |
| JavaScript | Lógica de la aplicación |
| Vite | Desarrollo y compilación |
| Tailwind CSS | Diseño responsivo |
| React Router | Navegación entre páginas |
| Redux Toolkit | Administración de filtros |
| Apollo Client | Consultas GraphQL |
| MSW | Simulación de REST y GraphQL |
| Jest | Pruebas automatizadas |
| React Testing Library | Pruebas de componentes |
| Cypress | Pruebas de extremo a extremo |
| Istanbul y NYC | Medición de cobertura |

## Datos simulados

La aplicación contiene doce libros distribuidos en cuatro géneros literarios, seis usuarios registrados y ocho préstamos, de los cuales seis están activos.

Los datos se almacenan en `src/mocks/datosBiblioteca.js` y se consultan a través de los servicios simulados.

## Instalación y ejecución

**1. Clonar el repositorio**

```bash
git clone https://github.com/Fhidalgos/lecturas-para-todos-eft-PFY2202.git
```

**2. Entrar al proyecto**

```bash
cd lecturas-para-todos-eft-PFY2202
```

**3. Instalar dependencias**

```bash
npm ci
```

**4. Iniciar la aplicación**

```bash
npm run dev
```

Abrir en el navegador la dirección que indique Vite, normalmente:

`http://localhost:5173/`

## Pruebas unitarias y de componentes

Ejecutar:

```bash
npx jest --runInBand
```

Para medir cobertura:

```bash
npx jest --coverage --runInBand
```

### Resultados obtenidos

| Indicador | Resultado |
|---|---:|
| Pruebas aprobadas | 67 de 67 |
| Cobertura de sentencias | 91,30 % |
| Cobertura de ramas | 90,90 % |
| Cobertura de funciones | 89,06 % |
| Cobertura de líneas | 92,71 % |

## Pruebas E2E con Cypress

Iniciar previamente la aplicación:

```bash
npm run dev
```

En otra terminal ejecutar:

```bash
npx cypress run --browser chrome
```

### Resultados obtenidos

| Indicador | Resultado |
|---|---:|
| Pruebas aprobadas | 8 de 8 |
| Cobertura de sentencias | 87,70 % |
| Cobertura de ramas | 77,52 % |
| Cobertura de funciones | 84,93 % |
| Cobertura de líneas | 89,94 % |

### Medición de cobertura E2E

En PowerShell, iniciar Vite con la instrumentación activada:

```powershell
$env:VITE_COVERAGE = 'true'
npm.cmd run dev
```

En otra terminal:

```powershell
npx.cmd cypress run --browser chrome
npx.cmd nyc report --reporter=text
```

La cobertura de Cypress se registra por separado de la cobertura unitaria de Jest.

## Verificación del proyecto

Comprobar ESLint:

```bash
npm run lint
```

Generar la compilación de producción:

```bash
npm run build
```

El proyecto fue verificado localmente mediante pruebas automatizadas, ESLint y compilación de Vite.

## Organización principal

| Ruta | Contenido |
|---|---|
| `src/pages/` | Páginas de la aplicación |
| `src/services/` | Servicios REST y consultas GraphQL |
| `src/store/` | Configuración de Redux Toolkit |
| `src/mocks/` | Datos y servicios simulados |
| `src/test/` | Configuración de pruebas Jest |
| `cypress/e2e/` | Pruebas de navegador |
| `public/` | Recursos estáticos y Service Worker |

## Consideraciones

Esta aplicación utiliza datos ficticios exclusivamente para fines académicos.

REST y GraphQL son simulados mediante MSW, por lo que no requiere instalar una base de datos ni levantar un backend independiente.

La aplicación no permite crear, modificar ni eliminar registros.

---

**Desarrollo Frontend II — PFY2202 | EFT Semana 9**
