const BASE_URL = import.meta.env.BASE_URL

export async function obtenerLibros({
  genero = 'Todos',
  signal,
} = {}) {
  const parametros = new URLSearchParams()

  if (genero !== 'Todos') {
    parametros.set('genero', genero)
  }

  const consulta = parametros.toString()

  const url = `${BASE_URL}api/libros${
    consulta ? `?${consulta}` : ''
  }`

  const respuesta = await fetch(url, { signal })

  if (!respuesta.ok) {
    throw new Error(
      `No se pudieron cargar los libros. Código: ${respuesta.status}`
    )
  }

  const datos = await respuesta.json()

  if (!Array.isArray(datos)) {
    throw new Error('La API devolvió datos incorrectos.')
  }

  return datos
}

export async function obtenerGeneros({ signal } = {}) {
  const respuesta = await fetch(
    `${BASE_URL}api/generos`,
    { signal }
  )

  if (!respuesta.ok) {
    throw new Error(
      'No se pudieron cargar los géneros literarios.'
    )
  }

  const datos = await respuesta.json()

  if (!Array.isArray(datos)) {
    throw new Error('La API devolvió géneros incorrectos.')
  }

  return datos
}

export async function obtenerLibroPorId(id, { signal } = {}) {
  const respuesta = await fetch(
    `${BASE_URL}api/libros/${id}`,
    { signal }
  )

  if (respuesta.status === 404) {
    return null
  }

  if (!respuesta.ok) {
    throw new Error(
      `No se pudo consultar el libro. Código: ${respuesta.status}`
    )
  }

  return respuesta.json()
}
