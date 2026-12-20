describe('Lecturas para Todos - Pruebas E2E', () => {

 it('permite navegar desde Inicio hasta el catálogo', () => {
  // Abrir la página de inicio.
  cy.visit('/#/')

  // Verificar que el menú principal esté visible.
  cy.contains('a', 'Catálogo')
    .should('be.visible')

  // Navegar al catálogo.
  cy.contains('a', 'Catálogo')
    .click()

  // Comprobar que React Router cambió la ruta.
  cy.location('hash')
    .should('eq', '#/catalogo')

  // Esperar a que se carguen los libros desde REST.
  cy.contains('El faro de papel', {
    timeout: 15000,
  }).should('be.visible')
})


  it('muestra los libros del catálogo REST', () => {
    cy.visit('/#/catalogo')

    cy.contains('El faro de papel')
      .should('be.visible')

    cy.contains('La torre de cristal')
      .should('be.visible')

    cy.contains('Órbita silenciosa')
      .should('be.visible')

    cy.contains('La última llave')
      .should('be.visible')
  })

  it('filtra los libros por género Fantasía', () => {
    cy.visit('/#/catalogo')

    cy.contains('El faro de papel')
      .should('be.visible')

    cy.get('select').select('Fantasía')

    cy.contains('La torre de cristal')
      .should('be.visible')

    cy.contains('El faro de papel')
      .should('not.exist')
  })

  it('permite buscar libros por título', () => {
    cy.visit('/#/catalogo')

    cy.contains('El faro de papel')
      .should('be.visible')

    cy.get('input[type="search"], input[type="text"]')
      .first()
      .type('El faro')

    cy.contains('El faro de papel')
      .should('be.visible')

    cy.contains('La torre de cristal')
      .should('not.exist')
  })

  it('muestra los préstamos activos de un libro', () => {
    cy.visit('/#/libros/1')

    cy.contains('h1', 'El faro de papel')
      .should('be.visible')

    cy.contains('Camila Torres')
      .should('be.visible')

    cy.contains('Felipe Rojas')
      .should('be.visible')

    cy.contains('Copias disponibles')
      .should('be.visible')
  })

  it('informa cuando un libro no tiene préstamos activos', () => {
    cy.visit('/#/libros/6')

    cy.contains('Guardianes del amanecer')
      .should('be.visible')

    cy.contains('Este libro no tiene préstamos activos.')
      .should('be.visible')
  })

  it('muestra usuarios y permite buscar por nombre', () => {
    cy.visit('/#/usuarios')

    cy.contains('Usuarios y préstamos')
      .should('be.visible')

    cy.contains('Camila Torres')
      .should('be.visible')

    cy.get('input[type="search"]')
      .type('Camila')

    cy.contains('Camila Torres')
      .should('be.visible')

    cy.contains('Diego Herrera')
      .should('not.exist')
  })

  it('permite filtrar préstamos devueltos', () => {
    cy.visit('/#/usuarios')

    cy.contains('Camila Torres')
      .should('be.visible')

    cy.get('select').select('Devuelto')

    cy.contains('Camila Torres')
      .should('be.visible')

    cy.contains('Valentina Muñoz')
      .should('be.visible')

    cy.contains('Diego Herrera')
      .should('not.exist')
  })

})
